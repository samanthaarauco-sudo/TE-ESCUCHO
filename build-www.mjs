// Genera www/ (index.html + css/ + js/) a partir de web-next/.
// Uso (desde la carpeta herramientas/):  npm i esbuild tailwindcss react react-dom  &&  node build-www.mjs
import { build } from "esbuild";
import { compile } from "tailwindcss";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const aqui = dirname(fileURLToPath(import.meta.url));
const raiz = resolve(aqui, "..");
const web = resolve(raiz, "web-next");
const www = resolve(raiz, "www");
const require = createRequire(import.meta.url);
mkdirSync(resolve(www, "js/vendor"), { recursive: true });
mkdirSync(resolve(www, "css"), { recursive: true });

/* ---------- 1. React (vendor) como globales ---------- */
await build({
  stdin: {
    contents: `import * as React from "react"; import * as RDC from "react-dom/client"; import * as JSX from "react/jsx-runtime";
      window.React = React; window.ReactDOMClient = RDC; window.ReactJSX = JSX;`,
    resolveDir: aqui,
  },
  bundle: true, minify: true, format: "iife", target: "es2017",
  define: { "process.env.NODE_ENV": '"production"' },
  outfile: resolve(www, "js/vendor/react.min.js"), legalComments: "none",
});

/* ---------- 2. Código de la app (legible, sin minificar) ---------- */
const reactGlobal = {
  name: "react-global",
  setup(b) {
    const mapa = { "react": "React", "react/jsx-runtime": "ReactJSX", "react/jsx-dev-runtime": "ReactJSX", "react-dom/client": "ReactDOMClient" };
    b.onResolve({ filter: /^react(-dom\/client|\/jsx(-dev)?-runtime)?$/ }, (a) => ({ path: a.path, namespace: "rg" }));
    b.onLoad({ filter: /.*/, namespace: "rg" }, (a) => ({ contents: `module.exports = window.${mapa[a.path]};`, loader: "js" }));
    // Tesseract se carga bajo demanda desde CDN (o localmente si lo copias a js/vendor/)
    b.onResolve({ filter: /^tesseract\.js$/ }, () => ({ path: "tess", namespace: "tess" }));
    b.onLoad({ filter: /.*/, namespace: "tess" }, () => ({
      loader: "js",
      contents: `
        const cargar = () => new Promise((ok, fallo) => {
          if (window.Tesseract) return ok(window.Tesseract);
          const s = document.createElement("script");
          s.src = (window.TE_CONFIG && window.TE_CONFIG.tesseractSrc) || "https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js";
          s.onload = () => ok(window.Tesseract); s.onerror = fallo; document.head.appendChild(s);
        });
        module.exports = { default: { recognize: async (...a) => (await cargar()).recognize(...a) } };`,
    }));
  },
};
// Entrada: monta la página en #root
const entrada = `import HomePage from "@/app/page";
import { createRoot } from "react-dom/client";
createRoot(document.getElementById("root")).render(<HomePage />);`;
await build({
  stdin: { contents: entrada, resolveDir: resolve(web, "src/app"), loader: "tsx", sourcefile: "main.tsx" },
  bundle: true, format: "iife", target: "es2017", jsx: "automatic", minify: false,
  tsconfig: resolve(web, "tsconfig.json"), plugins: [reactGlobal],
  define: { "process.env.NODE_ENV": '"production"' },
  outfile: resolve(www, "js/app.js"), logLevel: "warning", legalComments: "none",
});

// Rutas relativas para que funcione desde file:// y Cordova
const appPath = resolve(www, "js/app.js");
writeFileSync(appPath, readFileSync(appPath, "utf8").replaceAll('"/images/', '"images/'));

/* ---------- 3. Tailwind compilado (sin depender de Internet) ---------- */
const twDir = dirname(require.resolve("tailwindcss/package.json"));
const compilador = await compile('@import "tailwindcss";', {
  base: twDir,
  loadStylesheet: async (id, base) => {
    const ruta = id === "tailwindcss" ? resolve(twDir, "index.css")
      : id.startsWith("tailwindcss/") ? resolve(twDir, id.slice(12) + (id.endsWith(".css") ? "" : ".css"))
      : resolve(base, id);
    return { path: ruta, base: dirname(ruta), content: readFileSync(ruta, "utf8") };
  },
});
const fuentes = ["src/app/page.tsx", "src/app/layout.tsx"].map((f) => readFileSync(resolve(web, f), "utf8")).join("\n");
const candidatos = new Set(fuentes.split(/[\s"'`<>={}(),;]+/).filter(Boolean));
writeFileSync(resolve(www, "css/tailwind.css"), compilador.build([...candidatos]));
console.log("OK -> www/js/app.js, www/js/vendor/react.min.js, www/css/tailwind.css");
