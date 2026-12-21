import { type CustomPlugin, optimize } from "svgo";

const SVG_NAMESPACE = "http://www.w3.org/2000/svg";
const PAINTS = new Set(["none", "currentColor"]);
const SHAPES = new Set(["path", "circle", "ellipse", "rect", "line", "polyline", "polygon"]);
const ELEMENTS = new Set(["svg", "g", ...SHAPES]);

const NUMBERS = /^[-+0-9.eE,\s]+$/;
const ATTRIBUTES: Readonly<Record<string, RegExp>> = {
  d: /^[MmZzLlHhVvCcSsQqTtAa0-9eE+\-.,\s]+$/,
  points: NUMBERS,
  transform: /^(?:(?:matrix|translate|scale|rotate|skewX|skewY)\([-+0-9.eE,\s]+\)\s*)+$/,
  "stroke-linecap": /^(?:butt|round|square)$/,
  "stroke-linejoin": /^(?:miter|round|bevel)$/,
  "fill-rule": /^(?:nonzero|evenodd)$/,
  "clip-rule": /^(?:nonzero|evenodd)$/,
  ...Object.fromEntries(
    [
      ...["x", "y", "x1", "y1", "x2", "y2", "cx", "cy", "r", "rx", "ry", "width", "height"],
      ...["stroke-width", "stroke-miterlimit"],
    ].map((name) => [name, NUMBERS]),
  ),
};
/** Allowed on the root of a master only. The optimizer drops `class`. */
const ROOT_ATTRIBUTES: Readonly<Record<string, RegExp>> = {
  viewBox: /^0 0 24 24$/,
  class: /^[a-z0-9\- ]*$/,
};

const REASONS: Readonly<Record<string, string>> = {
  script: "scripts are not allowed",
  style: "style elements are not allowed",
  foreignObject: "foreignObject is not allowed",
  image: "embedded images are not allowed",
};

function attributeProblem(element: string, name: string, value: string): string | undefined {
  if (/^on/i.test(name)) return `event handler "${name}" is not allowed`;
  if (/(?:^|:)href$|^src$/i.test(name)) return `reference "${name}" is not allowed`;
  if (name === "xmlns" && element === "svg") {
    return value === SVG_NAMESPACE ? undefined : `namespace "${value}" is not allowed`;
  }
  if (name === "fill" || name === "stroke") {
    if (PAINTS.has(value)) return undefined;
    return `${name}="${value}" does not inherit the text color; use currentColor or none`;
  }
  const pattern = ATTRIBUTES[name] ?? (element === "svg" ? ROOT_ATTRIBUTES[name] : undefined);
  if (pattern === undefined) return `attribute "${name}" is not allowed`;
  return pattern.test(value) ? undefined : `invalid value for "${name}"`;
}

/**
 * Lists everything in an SVG that is not plain geometry. This is an allowlist, so markup nobody
 * thought of is rejected too. Uses the optimizer's own strict parser, so both see the same document.
 */
export function svgProblems(svg: string): string[] {
  const problems: string[] = [];
  let root: string | undefined;
  let viewBox = false;
  let shapes = 0;
  const inspect: CustomPlugin = {
    name: "inspect",
    fn: () => ({
      doctype: { enter: () => void problems.push("document type declarations are not allowed") },
      instruction: { enter: () => void problems.push("processing instructions are not allowed") },
      cdata: { enter: () => void problems.push("CDATA sections are not allowed") },
      text: { enter: () => void problems.push("text content is not allowed") },
      element: {
        enter: ({ name, attributes }, parent) => {
          if (parent.type === "root") {
            root = name;
            viewBox = attributes.viewBox !== undefined;
          }
          if (SHAPES.has(name)) shapes++;
          if (!ELEMENTS.has(name) || (name === "svg" && parent.type !== "root")) {
            problems.push(REASONS[name] ?? `element <${name}> is not allowed`);
          }
          for (const [attribute, value] of Object.entries(attributes)) {
            const problem = attributeProblem(name, attribute, value);
            if (problem !== undefined) problems.push(`<${name}>: ${problem}`);
          }
        },
      },
    }),
  };
  try {
    optimize(svg, { plugins: [inspect] });
  } catch (error) {
    return [`not well-formed: ${(error as Error).message.split("\n")[0]}`];
  }
  if (root !== "svg") problems.push("root element is not <svg>");
  else if (!viewBox) problems.push('viewBox must be "0 0 24 24"');
  if (shapes === 0) problems.push("draws nothing");
  return [...new Set(problems)];
}
