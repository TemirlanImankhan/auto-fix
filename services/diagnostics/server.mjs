import { createServer } from "node:http";
import { pathToFileURL } from "node:url";
import { explanationInput, recallInput } from "./schema.mjs";
import { createNhtsaProvider, createOpenAIProvider, createOllamaProvider } from "./providers.mjs";

export function createDiagnosticsServer({ ai = createOpenAIProvider({
  key: process.env.OPENAI_API_KEY, model: process.env.OPENAI_MODEL,
}) ?? createOllamaProvider({ url: process.env.OLLAMA_URL, model: process.env.OLLAMA_MODEL }), vehicle = createNhtsaProvider() } = {}) {
  return createServer(async (req, res) => {
    const send = (status, body) => {
      res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
      res.end(JSON.stringify(body));
    };
    if (req.method === "GET" && req.url === "/health") return send(200, { status: "ok" });
    if (req.method !== "POST" || !["/v1/explain", "/v1/recalls"].includes(req.url)) {
      return send(404, { error: "not_found" });
    }
    let input;
    try {
      const chunks = [];
      let size = 0;
      for await (const chunk of req) {
        size += chunk.length;
        if (size > 20000) return send(413, { error: "too_large" });
        chunks.push(chunk);
      }
      const json = JSON.parse(Buffer.concat(chunks).toString());
      input = (req.url === "/v1/explain" ? explanationInput : recallInput).parse(json);
    } catch {
      return send(400, { error: "invalid_input" });
    }
    try {
      if (req.url === "/v1/explain") {
        if (!ai) return send(503, { error: "provider_unavailable" });
        return send(200, { provider: ai.name, ...await ai.explain(input) });
      }
      return send(200, { provider: vehicle.name, recalls: await vehicle.recalls(input) });
    } catch {
      return send(503, { error: "provider_unavailable" });
    }
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  createDiagnosticsServer().listen(Number(process.env.PORT || 3100), "0.0.0.0");
}
