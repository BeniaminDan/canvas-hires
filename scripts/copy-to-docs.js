// Copies the library and examples into the docs site, so its demos run the real code.
import { cpSync, mkdirSync } from "node:fs";

const to = "docs/public";
cpSync("src", `${to}/src`, { recursive: true });
cpSync("examples", `${to}/demo`, { recursive: true });
mkdirSync(`${to}/node_modules/three/build`, { recursive: true });
for (const file of ["three.module.js", "three.core.js"]) {
    cpSync(`node_modules/three/build/${file}`, `${to}/node_modules/three/build/${file}`);
}
