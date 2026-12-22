import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

export const DEFAULT_APP_NAME = "AutoFix";
export const OG_SITE_REL_PATH = "src/lib/og/site.json";

const SHARE_META_KEYS = new Set([
  "og:title",
  "og:description",
  "og:image",
  "og:image:width",
  "og:image:height",
  "og:type",
  "og:url",
  "og:site_name",
  "twitter:card",
  "twitter:title",
  "twitter:image",
  "twitter:description",
  "x:creator",
  "x:creator:id",
  "x:game:image",
  "x:game:image:width",
  "x:game:image:height",
]);

export function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function unescapeHtml(value) {
  return String(value)
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&quot;", '"')
    .replaceAll("&#39;", "'")
    .replaceAll("&amp;", "&");
}

export function appNameFromHost() {
  return DEFAULT_APP_NAME;
}

function isVercelSystemHost(host) {
  return host === "vercel.app" || host.endsWith(".vercel.app") || host === "vercel.com" || host.endsWith(".vercel.com");
}

export function publicAppHost(hostHeader) {
  const host = String(hostHeader ?? "").split(",")[0].trim().split(":")[0].toLowerCase();
  if (!host || !/^[a-z0-9.-]+$/.test(host) || !host.includes(".")) return "";
  if (/^\d{1,3}(?:\.\d{1,3}){3}$/.test(host) || isVercelSystemHost(host)) return "";
  return host;
}

export function resolvePublicHost(hostHeader) {
  return publicAppHost(process.env?.VITE_PUBLIC_HOSTNAME) || publicAppHost(hostHeader);
}

export function isInstallQuery(url) {
  const params = new URLSearchParams(String(url ?? "").split("?", 2)[1] ?? "");
  const install = params.get("install");
  return (install === "1" || install === "true") && params.get("platform")?.toLowerCase() === "ios";
}

export function isDocumentPath(pathname) {
  const path = String(pathname ?? "");
  return !path.startsWith("/autofix/") && !path.startsWith("/api/") && !path.startsWith("/@") && !path.startsWith("/node_modules") && !/\.[a-z0-9]+$/i.test(path);
}

export function acceptsHtml(accept) {
  const value = String(accept ?? "");
  return value === "" || value.includes("text/html") || value.includes("*/*");
}

export function stripInstallParams(url) {
  const [path = "/", query = ""] = String(url ?? "/").split("?", 2);
  const params = new URLSearchParams(query);
  params.delete("install");
  params.delete("platform");
  const rest = params.toString();
  return rest ? `${path}?${rest}` : path;
}

export function renderInstallPageHtml(template, { url } = {}) {
  return String(template)
    .replaceAll("{{APP_NAME}}", escapeHtml(DEFAULT_APP_NAME))
    .replaceAll("{{APP_URL}}", escapeHtml(stripInstallParams(url)));
}

export function renderWebManifest() {
  return JSON.stringify(
    {
      name: DEFAULT_APP_NAME,
      short_name: DEFAULT_APP_NAME,
      id: "/",
      start_url: "/",
      scope: "/",
      display: "standalone",
      background_color: "#0b1110",
      theme_color: "#0b1110",
      icons: [{ src: "/autofix/icon-180.png", sizes: "180x180", type: "image/png" }],
    },
    null,
    2,
  );
}

export function pwaHeadTags(appName = DEFAULT_APP_NAME) {
  return [
    ["manifest", '<link rel="manifest" href="/autofix/manifest.webmanifest">'],
    ["apple-touch-icon", '<link rel="apple-touch-icon" href="/autofix/icon-180.png">'],
    ["apple-mobile-web-app-title", `<meta name="apple-mobile-web-app-title" content="${escapeHtml(appName)}">`],
    ["apple-mobile-web-app-status-bar-style", '<meta name="apple-mobile-web-app-status-bar-style" content="black">'],
    ["theme-color", '<meta name="theme-color" content="#0b1110">'],
  ];
}

export function readXCreator() {
  return String(process.env?.X_CREATOR ?? "").trim();
}

export function readXCreatorId() {
  return String(process.env?.X_CREATOR_ID ?? "").trim();
}

export function xCreatorHeadTags(creator = readXCreator(), creatorId = readXCreatorId()) {
  const name = String(creator ?? "").trim();
  const id = String(creatorId ?? "").trim();
  if (!name || !id) return [];
  return [
    `<meta property="x:creator" content="${escapeHtml(name)}">`,
    `<meta property="x:creator:id" content="${escapeHtml(id)}">`,
  ];
}

export function readOgSite(cwd = process.cwd()) {
  try {
    const raw = readFileSync(join(cwd, OG_SITE_REL_PATH), "utf8");
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

export function ogCardPublicPath(cwd = process.cwd()) {
  if (existsSync(join(cwd, "public/og.jpg"))) return "/og.jpg";
  if (existsSync(join(cwd, "public/og.png"))) return "/og.png";
  return "";
}

export function snapshotOgIdentity(cwd = process.cwd()) {
  const site = { ...readOgSite(cwd) };
  const card = ogCardPublicPath(cwd);
  if (card) {
    site.card = "custom";
    site.image = card;
  } else {
    delete site.card;
    delete site.image;
  }
  if (existsSync(join(cwd, "public/x-banner.jpg"))) site.banner = site.banner || "/x-banner.jpg";
  return { site };
}

export function resolveOgTitle(site = {}, appName = DEFAULT_APP_NAME, _host = "", documentTitle = "") {
  return String(site.title ?? "").trim() || String(documentTitle ?? "").trim() || String(appName ?? "").trim() || DEFAULT_APP_NAME;
}

export function siteHasCustomCard(site = {}) {
  return String(site.card ?? "").toLowerCase() === "custom";
}

export function resolveOgCardAsset(site = {}, cwd = process.cwd()) {
  return ogCardPublicPath(cwd) || (siteHasCustomCard(site) ? String(site.image ?? "").trim() : "");
}

export function appOgHeadTags({
  host = "",
  appName = DEFAULT_APP_NAME,
  site = {},
  documentTitle = "",
  cwd = process.cwd(),
} = {}) {
  const title = resolveOgTitle(site, appName, host, documentTitle);
  const publicHost = resolvePublicHost(host);
  const tags = [
    '<meta name="twitter:card" content="summary_large_image">',
    `<meta property="og:title" content="${escapeHtml(title)}">`,
  ];
  const description = String(site.description ?? "").trim();
  if (description) tags.push(`<meta property="og:description" content="${escapeHtml(description)}">`);
  if (String(site.type ?? "").toLowerCase() === "x:game") tags.push('<meta property="og:type" content="x:game">');
  const asset = resolveOgCardAsset(site, cwd);
  if (publicHost && asset) {
    const image = `https://${publicHost}${asset.startsWith("/") ? asset : `/${asset}`}`;
    tags.push(`<meta property="og:image" content="${escapeHtml(image)}">`);
    tags.push('<meta property="og:image:width" content="1200">');
    tags.push('<meta property="og:image:height" content="630">');
  }
  const banner = String(site.banner ?? "").trim();
  if (publicHost && banner) {
    const bannerUrl = `https://${publicHost}${banner.startsWith("/") ? banner : `/${banner}`}`;
    tags.push(`<meta property="x:game:image" content="${escapeHtml(bannerUrl)}">`);
    tags.push('<meta property="x:game:image:width" content="1200">');
    tags.push('<meta property="x:game:image:height" content="264">');
  }
  return tags;
}

export function stripShareMetaTags(html) {
  return String(html).replace(/<meta\b[^>]*>/gi, (tag) => {
    const attrs = [...tag.matchAll(/\b(?:property|name)\s*=\s*["']([^"']+)["']/gi)];
    return attrs.some((match) => SHARE_META_KEYS.has(String(match[1]).toLowerCase())) ? "" : tag;
  });
}

function insertAfterHeadOpen(html, snippet) {
  if (/<head\b[^>]*>/i.test(html)) return html.replace(/<head\b[^>]*>/i, (open) => `${open}${snippet}`);
  if (/<html\b[^>]*>/i.test(html)) return html.replace(/<html\b[^>]*>/i, (open) => `${open}<head>${snippet}</head>`);
  return `<!doctype html><html><head>${snippet}</head>${html}`;
}

function insertBeforeHeadClose(html, snippet) {
  if (/<\/head>/i.test(html)) return html.replace(/<\/head>/i, `${snippet}</head>`);
  return insertAfterHeadOpen(html, snippet);
}

export function normalizeHeadContext(ctx = {}) {
  const cwd = ctx.cwd ?? process.cwd();
  const bakedSite = ctx.site !== undefined ? ctx.site : snapshotOgIdentity(cwd).site;
  const site = { ...bakedSite };
  const diskCard = ogCardPublicPath(cwd);
  if (diskCard) {
    site.card = "custom";
    site.image = diskCard;
  }
  return {
    appName: resolveOgTitle(site, ctx.appName ?? DEFAULT_APP_NAME, ctx.host ?? ""),
    creator: ctx.creator ?? readXCreator(),
    creatorId: ctx.creatorId ?? readXCreatorId(),
    host: ctx.host ?? "",
    cwd,
    site,
  };
}

export function injectAppPwaHead(html, ctx = {}) {
  if (typeof html !== "string") return html;
  const normalized = normalizeHeadContext(ctx);
  const documentTitle = titleFromDocument(html);
  const appName = resolveOgTitle(normalized.site, normalized.appName, normalized.host, documentTitle);
  let next = stripShareMetaTags(html);
  const missing = pwaHeadTags(appName)
    .filter(([key]) => {
      if (key === "manifest") return !next.includes('href="/autofix/manifest.webmanifest"');
      if (key === "apple-touch-icon") return !next.includes('href="/autofix/icon-180.png"');
      return !next.includes(`name="${key}"`);
    })
    .map(([, tag]) => tag);
  next = insertAfterHeadOpen(
    next,
    appOgHeadTags({ ...normalized, appName, documentTitle }).join(""),
  );
  const creatorTags = xCreatorHeadTags(normalized.creator, normalized.creatorId);
  if (creatorTags.length && !next.includes('property="x:creator"')) missing.push(...creatorTags);
  return missing.length ? insertBeforeHeadClose(next, missing.join("")) : next;
}

function findHeadClose(buffer) {
  return buffer.toString("latin1").search(/<\/head>/i);
}

export function createHeadInjector(ctx = {}) {
  const normalized = normalizeHeadContext(ctx);
  let pending = [];
  let done = false;
  const apply = (html) => injectAppPwaHead(html, normalized);

  return {
    push(chunk) {
      const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      if (done) return [buffer];
      pending.push(buffer);
      const combined = Buffer.concat(pending);
      if (findHeadClose(combined) < 0) return [];
      done = true;
      pending = [];
      return [Buffer.from(apply(combined.toString("utf8")), "utf8")];
    },
    flush() {
      if (done || pending.length === 0) return [];
      done = true;
      const combined = Buffer.concat(pending);
      pending = [];
      return [Buffer.from(apply(combined.toString("utf8")), "utf8")];
    },
  };
}

export function titleFromDocument(html) {
  const match = String(html ?? "").match(/<title\b[^>]*>([^<]*)<\/title>/i);
  return match ? unescapeHtml(match[1]).trim() : "";
}