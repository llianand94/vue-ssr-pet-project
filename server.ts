import fs from "node:fs/promises";
import express, { type RequestHandler } from "express";
import type { RenderResult } from './src/types/ssr'
import { renderErrorPage } from './src/config/errorPage'
import { createProxyMiddleware } from "http-proxy-middleware";

const isProd = process.env.NODE_ENV === "production";
const port = Number(process.env.PORT) || 5173;
const apiTarget = process.env.API_PROXY_TARGET;

// Shape of src/entry-server.ts. Declared here, not imported: importing src/ would pull
// the app into the Node tsconfig, which has no "@" alias.
interface Entry {
  render(url: string, cookie?: string): Promise<RenderResult>;
  buildSitemap(): Promise<string>;
  buildRobots(): string;
}

// What differs between dev and prod; the routes below do not care which one they got.
interface Runtime {
  middleware: RequestHandler;
  getTemplate(url: string): Promise<string>;
  loadEntry(): Promise<Entry>;
  onError(e: Error): void;
}

// dev: Vite transforms sources on the fly
async function createDevRuntime(): Promise<Runtime> {
  const { createServer } = await import("vite");
  const vite = await createServer({ server: { middlewareMode: true }, appType: "custom" });
  return {
    middleware: vite.middlewares,
    async getTemplate(url) {
      const template = await fs.readFile("./index.html", "utf-8");
      return vite.transformIndexHtml(url, template);
    },
    loadEntry: () => vite.ssrLoadModule("/src/entry-server.ts") as Promise<Entry>,
    onError: (e) => vite.ssrFixStacktrace(e),
  };
}

// prod: the built client and server bundles from dist/
async function createProdRuntime(): Promise<Runtime> {
  const template = await fs.readFile("./dist/client/index.html", "utf-8");
  const entry = await import(new URL("./dist/server/entry-server.js", import.meta.url).href);
  return {
    middleware: express.static("./dist/client", { index: false }),
    getTemplate: async () => template,
    loadEntry: async () => entry,
    onError: () => {},
  };
}

// escape "<" so data containing "</script>" cannot break out of the tag
function stateScript(state: unknown) {
  return `<script>window.__PINIA__=${JSON.stringify(state).replace(/</g, "\\u003c")}</script>`;
}

const runtime = await (isProd ? createProdRuntime() : createDevRuntime());
const app = express();
if (apiTarget) {
  app.use(createProxyMiddleware({
    target: apiTarget,
    pathFilter: "/api",
    changeOrigin: true,
    xfwd: true,
  }))
}
app.use(runtime.middleware);

// text files built from data, not static files; they go before the page renderer
app.get("/sitemap.xml", async (_req, res) => {
  try {
    const { buildSitemap } = await runtime.loadEntry();
    res.type("application/xml").send(await buildSitemap());
  } catch (e) {
    runtime.onError(e as Error);
    console.error(e);
    res.status(500).end("Could not build the sitemap");
  }
});

app.get("/robots.txt", async (_req, res) => {
  const { buildRobots } = await runtime.loadEntry();
  res.type("text/plain").send(buildRobots());
});

app.use("/admin", async (req, res) => {
  try {
    const url = req.originalUrl;
    const template = await runtime.getTemplate(url);

    const page = template
      .replace("<!--head-tags-->", "")
      .replace("<!--ssr-outlet-->", "");
    res
      .status(200)
      .set({ "Content-Type": "text/html", "X-Robots-Tag": "noindex", "Cache-Control": "no-store" })
      .send(page);
  } catch (e) {
    runtime.onError(e as Error);
    console.error(e);
    const template = await runtime
      .getTemplate(req.originalUrl)
      .catch(() => undefined);
    res
      .status(500)
      .set({ "Content-Type": "text/html", "Cache-Control": "no-store" })
      .send(
        renderErrorPage(template, isProd ? undefined : (e as Error).message)
      );
  }
});

app.use("*all", async (req, res) => {
  try {
    const url = req.originalUrl;
    const template = await runtime.getTemplate(url);
    const { render } = await runtime.loadEntry();
    const { html, headTags, state, notFound, unavailable } = await render(url, req.headers.cookie);

    const page = template
      .replace("<!--head-tags-->", headTags)
      .replace("<!--ssr-outlet-->", html)
      .replace("</body>", `${stateScript(state)}</body>`);

    res
      .status(unavailable ? 503 : notFound ? 404 : 200)
      .set({ "Content-Type": "text/html" })
      .send(page);
  } catch (e) {
    runtime.onError(e as Error);
    console.error(e);
    const template = await runtime.getTemplate(req.originalUrl).catch(() => undefined);
    res
      .status(500)
      .set({ 'Content-Type': 'text/html', 'Cache-Control': 'no-store' })
      .send(renderErrorPage(template, isProd ? undefined : (e as Error).message))
  }
});

app.listen(port, () => console.log(`http://localhost:${port}`));
