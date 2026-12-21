import { optimize } from "svgo";
import { BuildError } from "../errors.ts";
import { svgProblems } from "./validate.ts";

/** Upper limit of one optimized icon. */
export const ICON_LIMIT_BYTES = 2048;

/** Optimizes one master and checks it before and after. The result inherits the text color. */
export function renderStandalone(name: string, master: string): string {
  const refuse = (problems: readonly string[]) =>
    new BuildError(problems.map((problem) => `${name}: ${problem}`));

  const unsafe = svgProblems(master);
  if (unsafe.length > 0) throw refuse(unsafe);
  const { data } = optimize(master, {
    multipass: true,
    floatPrecision: 3,
    plugins: [
      "preset-default",
      // Lucide's license comment survives the preset. The license file ships with the icons.
      { name: "removeComments", params: { preservePatterns: false } },
      { name: "removeAttrs", params: { attrs: "svg:class" } },
    ],
  });
  const problems = svgProblems(data);
  const size = Buffer.byteLength(data);
  if (size > ICON_LIMIT_BYTES) {
    problems.push(`${size} bytes exceed the limit of ${ICON_LIMIT_BYTES}`);
  }
  if (problems.length > 0) throw refuse(problems);
  return `${data}\n`;
}

/** Splits an optimized icon into its inheritable root attributes and its shapes. */
export function splitIcon(svg: string): { presentation: string; shapes: string } {
  const [, attributes, shapes] = /^<svg ([^>]*)>(.*)<\/svg>\n$/.exec(svg) ?? [];
  if (attributes === undefined || shapes === undefined) throw new Error("not an optimized icon");
  const presentation = [...attributes.matchAll(/([\w-]+)="[^"]*"/g)]
    .filter(([, name]) => !["xmlns", "width", "height", "viewBox"].includes(name as string))
    .map(([text]) => text)
    .join(" ");
  return { presentation, shapes };
}
