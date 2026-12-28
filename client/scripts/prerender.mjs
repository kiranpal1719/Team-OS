import fs from "node:fs";
import { render } from "../dist-ssr/prerender.js";

const shell = fs.readFileSync("dist/index.html", "utf8");
fs.writeFileSync("dist/app.html", shell);
fs.writeFileSync(
  "dist/index.html",
  shell.replace('<div id="root"></div>', () => `<div id="root">${render()}</div>`)
);