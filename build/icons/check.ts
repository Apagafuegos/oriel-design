import { gzipSync } from "node:zlib";
import { BuildError } from "../errors.ts";
import { isMain } from "../paths.ts";
import { renderIcons } from "./index.ts";

if (isMain(import.meta.url)) {
  try {
    const outputs = await renderIcons();
    const svgs = [...outputs].filter(([path]) => path.startsWith("generated/icons/svg/"));
    const largest = Math.max(...svgs.map(([, svg]) => Buffer.byteLength(svg)));
    const sprite = gzipSync(outputs.get("generated/icons/sprite.svg") as string, { level: 9 });
    console.log(
      `icons:check: ${svgs.length} icons, largest ${largest} bytes, sprite ${sprite.length} bytes gzipped`,
    );
  } catch (error) {
    if (!(error instanceof BuildError)) throw error;
    console.error(error.message);
    process.exitCode = 1;
  }
}
