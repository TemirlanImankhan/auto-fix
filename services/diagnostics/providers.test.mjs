import test from "node:test";
import assert from "node:assert/strict";
import { createNhtsaProvider, createOpenAIProvider, createOllamaProvider } from "./providers.mjs";
import { createDiagnosticsServer } from "./server.mjs";

test("providers are optional and validate generated explanations", async () => {
  assert.equal(createOpenAIProvider({ key: "", model: "" }), null);
  assert.equal(createOllamaProvider({ url: "", model: "" }), null);
  let openAIRequest;
  const openAI = createOpenAIProvider({
    key: "test-key",
    model: "test-model",
    fetcher: async (url, options) => {
      openAIRequest = { url, options };
      return Response.json({
        output: [{
          content: [{
            type: "output_text",
            text: JSON.stringify({ summary: "Проверьте систему.", checks: ["Осмотрите соединения."] }),
          }],
        }],
      });
    },
  });
  const explanation = await openAI.explain({ hypothesis: "Питание" });
  assert.equal(explanation.summary, "Проверьте систему.");
  assert.equal(openAIRequest.url, "https://api.openai.com/v1/responses");
  assert.equal(openAIRequest.options.headers.Authorization, "Bearer test-key");
  const openAIBody = JSON.parse(openAIRequest.options.body);
  assert.equal(openAIBody.model, "test-model");
  assert.equal(openAIBody.store, false);
  assert.equal(openAIBody.text.format.strict, true);

  const provider = createOllamaProvider({ url: "http://localhost", model: "test", fetcher: async () =>
    Response.json({ message: { content: JSON.stringify({ summary: "Проверка", checks: ["Осмотр"] }) } }) });
  assert.equal((await provider.explain({})).checks[0], "Осмотр");
  const invalid = createOpenAIProvider({ key: "test", model: "test", fetcher: async () =>
    Response.json({ output: [{ content: [{ type: "output_text", text: '{"summary":"x","checks":[]}' }] }] }) });
  await assert.rejects(invalid.explain({}));
});

test("recalls are cached and expire", async () => {
  let calls = 0, time = 0;
  const provider = createNhtsaProvider({ now: () => time, fetcher: async () => {
    calls++; return Response.json({ results: [{ NHTSACampaignNumber: "123", Component: "Engine" }] });
  } });
  const input = { make: "Acura", model: "RDX", year: 2012 };
  assert.equal((await provider.recalls(input))[0].campaign, "123");
  await provider.recalls(input); assert.equal(calls, 1);
  time = 3600001; await provider.recalls(input); assert.equal(calls, 2);
});

test("service handles missing AI and invalid input", async () => {
  const server = createDiagnosticsServer({ ai: null });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  try {
    assert.equal((await fetch(`${base}/health`)).status, 200);
    const post = (data) => fetch(`${base}/v1/explain`, { method: "POST", body: JSON.stringify(data) });
    assert.equal((await post({})).status, 400);
    assert.equal((await post({ hypothesis: "x", recommendation: "y", score: 0.5, symptoms: [], codes: [] })).status, 503);
  } finally { await new Promise((resolve) => server.close(resolve)); }
});
