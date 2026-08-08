import { cp, mkdir } from "node:fs/promises";

await mkdir("dist", { recursive: true });

for (const item of ["index.html", "apartments.html", "styles.css", "script.js", "assets"]) {
  await cp(item, `dist/${item}`, { recursive: true });
}
