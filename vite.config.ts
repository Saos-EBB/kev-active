import { defineConfig, type Connect } from "vite";
import { fileURLToPath, URL } from "node:url";
import { mkdirSync, renameSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";

const root = (path: string) => fileURLToPath(new URL(path, import.meta.url));

// URL name -> folder. The build writes each page back to <URL name>.html in
// dist/ (see "page-urls" below), so the live URLs never depend on the folders.
const PAGES: Record<string, string> = {
  adhdActivated: "pages/adhdActivated",
};

// dev serves the sources (pages/<folder>/index.html), preview the build (dist/<name>.html)
const siteRoutes = (built: boolean): Connect.NextHandleFunction => (req, res, next) => {
  const [path, query = ""] = (req.url ?? "/").split(/(?=[?#])/);
  if (path === "/") {
    res.statusCode = 302;
    res.setHeader("location", "/adhdActivated");
    res.end();
    return;
  }
  if (path === "/agressiveIntro") {
    res.statusCode = 301;
    res.setHeader("location", "/adhdActivated");
    res.end();
    return;
  }
  // same rewrites as vercel.json: sub-paths of the page load the page itself
  let name = path.replace(/^\//, "").replace(/\.html$/, "").replace(/\/$/, "");
  const sub = /^(adhdActivated)\/.+/.exec(name);
  if (sub) name = sub[1];
  if (PAGES[name]) req.url = built ? `/${name}.html${query}` : `/${PAGES[name]}/index.html${query}`;
  next();
};

export default defineConfig({
  plugins: [
    // The same routes as vercel.json, for `npm run dev` and `npm run preview`.
    {
      name: "site-routes",
      configureServer: (server) => { server.middlewares.use(siteRoutes(false)); },
      configurePreviewServer: (server) => { server.middlewares.use(siteRoutes(true)); },
    },
    // Vite writes dist/pages/<folder>/index.html; move each page to its URL name.
    {
      name: "page-urls",
      apply: "build",
      writeBundle(options) {
        const out = options.dir ?? root("dist");
        for (const [name, dir] of Object.entries(PAGES)) {
          const to = join(out, `${name}.html`);
          mkdirSync(dirname(to), { recursive: true });
          renameSync(join(out, dir, "index.html"), to);
        }
        rmSync(join(out, "pages"), { recursive: true, force: true });
      },
    },
  ],
  build: {
    // fonts always as files, never inlined into the CSS
    assetsInlineLimit: (file) => (/\.woff2?$/.test(file) ? false : undefined),
    rollupOptions: {
      input: Object.fromEntries(
        Object.entries(PAGES).map(([name, dir]) => [name, root(`${dir}/index.html`)]),
      ),
      preserveEntrySignatures: "strict",
    },
  },
});
