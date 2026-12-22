import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import {
  createHeadInjector,
  injectAppPwaHead,
  isDocumentPath,
  isInstallQuery,
  renderWebManifest,
  stripInstallParams,
} from "./pwa-shared.mjs";
import { renderInstallPage } from "./pwa-plugin.mjs";

const ROOT = join(import.meta.dirname, "..");

test("manifest is AutoFix-owned and uses app-owned icons", () => {
  const manifest = JSON.parse(renderWebManifest());
  assert.equal(manifest.name, "AutoFix");
  assert.equal(manifest.display, "standalone");
  assert.equal(manifest.icons[0].src, "/autofix/icon-180.png");
});

test("head injection links the local manifest and share image", () => {
  const html = injectAppPwaHead("<html><head><title>AutoFix AI</title></head><body></body></html>", {
    host: "autofix.example.com",
    cwd: ROOT,
    site: { title: "AutoFix AI", card: "custom", image: "/og.jpg" },
  });
  assert.match(html, /href="\/autofix\/manifest\.webmanifest"/);
  assert.match(html, /href="\/autofix\/icon-180\.png"/);
  assert.match(html, /property="og:image" content="https:\/\/autofix\.example\.com\/og\.jpg"/);
});

test("head injection does not call an external image service when no custom card exists", () => {
  const html = injectAppPwaHead("<html><head></head><body></body></html>", {
    host: "autofix.example.com",
    cwd: mkdtempSync(join(tmpdir(), "autofix-og-")),
  });
  assert.match(html, /property="og:title"/);
  assert.doesNotMatch(html, /property="og:image"/);
  assert.doesNotMatch(html, /https:\/\/[^"]+\/v1\/card\.png/);
});

test("head injection replaces old share metadata and remains idempotent", () => {
  const input = '<html><head><title>Current title</title><meta property="og:title" content="Old"></head></html>';
  const once = injectAppPwaHead(input, { cwd: ROOT });
  const twice = injectAppPwaHead(once, { cwd: ROOT });
  assert.equal(once, twice);
  assert.doesNotMatch(once, /content="Old"/);
  assert.equal(once.split('rel="manifest"').length - 1, 1);
});

test("streaming injector handles a head split across chunks", () => {
  const injector = createHeadInjector({ cwd: ROOT });
  const chunks = [
    ...injector.push(Buffer.from("<html><head><title>AutoFix</title>")),
    ...injector.push(Buffer.from("</head><body>")),
    ...injector.push(Buffer.from("page</body></html>")),
    ...injector.flush(),
  ];
  const html = Buffer.concat(chunks).toString("utf8");
  assert.match(html, /rel="manifest"/);
  assert.match(html, /<body>page<\/body>/);
});

test("install query and document path helpers are scoped to iOS navigation", () => {
  assert.equal(isInstallQuery("/?install=1&platform=ios"), true);
  assert.equal(isInstallQuery("/?install=1&platform=android"), false);
  assert.equal(isDocumentPath("/autofix/icon-180.png"), false);
  assert.equal(isDocumentPath("/maintenance"), true);
  assert.equal(stripInstallParams("/cars?install=1&platform=ios&filter=active"), "/cars?filter=active");
});

test("iOS install guide uses AutoFix branding and safe app URL", () => {
  const html = renderInstallPage("autofix.example.com", "/?install=1&platform=ios&next=%3Cbad%3E");
  assert.match(html, /Add AutoFix to your/);
  assert.match(html, /href="\/autofix\/manifest\.webmanifest"/);
  assert.match(html, /Open AutoFix/);
  assert.doesNotMatch(html, /href="<bad>"/);
});
