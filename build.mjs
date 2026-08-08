import { cp, mkdir, writeFile } from "node:fs/promises";

await mkdir("dist", { recursive: true });
await mkdir("dist/server", { recursive: true });

for (const item of ["index.html", "apartments.html", "styles.css", "script.js", "assets", ".openai"]) {
  await cp(item, `dist/${item}`, { recursive: true });
}

await writeFile(
  "dist/server/index.js",
  `export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/") {
      url.pathname = "/index.html";
    }

    const assetResponse = await env.ASSETS.fetch(new Request(url, request));

    if (assetResponse.status !== 404) {
      return assetResponse;
    }

    return env.ASSETS.fetch(new Request(new URL("/index.html", request.url), request));
  }
};
`
);
