import fs from "node:fs/promises";
import express from "express";
import { createServer as createViteServer } from "vite";

const port = Number(process.env.PORT) || 5173;
const app = express();

const vite = await createViteServer({
  server: { middlewareMode: true },
  appType: "custom",
});
app.use(vite.middlewares);

// text files built from data, not static files; they go before the page renderer
app.get("/sitemap.xml", async (_req, res) => {
  try {
    const { buildSitemap } = await vite.ssrLoadModule("/src/entry-server.ts");
    res.type("application/xml").send(await buildSitemap());
  } catch (e) {
    vite.ssrFixStacktrace(e as Error);
    console.error(e);
    res.status(500).end("Could not build the sitemap");
  }
});

app.get("/robots.txt", async (_req, res) => {
  const { buildRobots } = await vite.ssrLoadModule("/src/entry-server.ts");
  res.type("text/plain").send(buildRobots());
});

app.use("*all", async (req, res) => {
  try {
    const url = req.originalUrl;

    let template = await fs.readFile("./index.html", "utf-8");
    template = await vite.transformIndexHtml(url, template);

    const { render } = await vite.ssrLoadModule("/src/entry-server.ts");
    const { html, headTags, state, notFound } = await render(url);

    // escape "<" so data containing "</script>" cannot break out of the tag
    const stateScript = `<script>window.__PINIA__=${JSON.stringify(
      state
    ).replace(/</g, "\\u003c")}</script>`;

    const page = template
      .replace("<!--head-tags-->", headTags)
      .replace("<!--ssr-outlet-->", html)
      .replace("</body>", `${stateScript}</body>`);

    res.status(notFound ? 404 : 200).set({ "Content-Type": "text/html" }).send(page);
  } catch (e) {
    vite.ssrFixStacktrace(e as Error);
    console.error(e);
    res.status(500).end((e as Error).message);
  }
});

app.listen(port, () => console.log(`http://localhost:${port}`));
