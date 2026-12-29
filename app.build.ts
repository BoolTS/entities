import type { BuildConfig } from "bun";

import { build } from "bun";
import { rm } from "node:fs/promises";

(async () => {
    const currentDir = import.meta.dir;

    await rm(`${currentDir}/dist`, { recursive: true, force: true });

    const commonConfig: BuildConfig = {
        entrypoints: [`${currentDir}/src/index.ts`],
        root: `${currentDir}/src`,
        outdir: `${currentDir}/dist`,
        sourcemap: "external",
        target: "node",
        packages: "external",
        minify: true
    };

    await Promise.all([
        build({ ...commonConfig, format: "esm", naming: "[name].mjs" }),
        build({ ...commonConfig, format: "cjs", naming: "[name].cjs" })
    ]);
})();
