import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { argumentsOf, parseMessage } from "../i18n/message.ts";
import type { Registry } from "../icons/registry.ts";
import { isMain, REPO_ROOT } from "../paths.ts";

export type Version = readonly [major: number, minor: number, patch: number];

/** Parses `v1.2.3`. Every ecosystem gets the same version, so there are no pre-release suffixes. */
export function parseTag(tag: string): Version | undefined {
  const match = /^v(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.exec(tag);
  return match === null ? undefined : [Number(match[1]), Number(match[2]), Number(match[3])];
}

export const compareVersions = (a: Version, b: Version) =>
  a[0] - b[0] || a[1] - b[1] || a[2] - b[2];

/** The highest release below a version. */
export function previousTag(tags: readonly string[], version: Version): string | undefined {
  return tags
    .flatMap((tag) => {
      const parsed = parseTag(tag);
      return parsed !== undefined && compareVersions(parsed, version) < 0 ? [{ tag, parsed }] : [];
    })
    .sort((a, b) => compareVersions(b.parsed, a.parsed))[0]?.tag;
}

/** A version for dry runs, which any change may be released as. */
export function dryRunTag(tags: readonly string[]): string {
  const latest = previousTag(tags, [Number.POSITIVE_INFINITY, 0, 0]);
  return latest === undefined ? "v0.1.0" : `v${(parseTag(latest) as Version)[0] + 1}.0.0`;
}

/** Every name that client code can refer to. */
export interface Surface {
  readonly token: readonly string[];
  readonly icon: readonly string[];
  /** Copy keys with their arguments, because a changed argument breaks callers as well. */
  readonly "copy key": readonly string[];
}

export function readSurface(read: (path: string) => string): Surface {
  const json = (path: string) => JSON.parse(read(path));
  const copy = Object.entries(json("i18n/en.json") as Record<string, string>);
  return {
    token: Object.keys(json("generated/ts/tokens.normalized.json")),
    icon: Object.keys((json("icons/registry.json") as Registry).icons),
    "copy key": copy.map(([key, text]) => {
      const message = parseMessage(text);
      const plural = message.kind === "plural" ? [`${message.arg}: number`] : [];
      const names = argumentsOf(message).filter((name) => !plural.includes(`${name}: number`));
      return `${key}(${[...names, ...plural].sort().join(", ")})`;
    }),
  };
}

/** Names that the previous release had and this one lacks. A rename shows up as its old name. */
export function removedNames(previous: Surface, current: Surface): string[] {
  return (Object.keys(previous) as (keyof Surface)[]).flatMap((type) => {
    const names = new Set(current[type]);
    return previous[type].filter((name) => !names.has(name)).map((name) => `${type} ${name}`);
  });
}

export interface Release {
  readonly tag: string;
  readonly surface: Surface;
}

/** Problems that forbid the release. Applies to 0.x versions too: a removal needs a new major. */
export function checkRelease(current: Release, previous: Release | undefined): string[] {
  const version = parseTag(current.tag);
  if (version === undefined) return [`"${current.tag}" is not a version tag such as v1.2.3`];
  const before = previous === undefined ? undefined : parseTag(previous.tag);
  if (previous === undefined || before === undefined || version[0] > before[0]) return [];
  return removedNames(previous.surface, current.surface).map(
    (name) => `${name} was removed after ${previous.tag}; this needs v${before[0] + 1}.0.0`,
  );
}

const git = (...args: string[]) =>
  execFileSync("git", args, { cwd: REPO_ROOT, encoding: "utf8", maxBuffer: 16 * 1024 * 1024 });

export const releasedTags = () =>
  git("tag", "--list", "v*", "--merged", "HEAD").split("\n").filter(Boolean);

/** Compares the working tree with the newest earlier release in its history. */
export function checkTag(tag: string): { errors: string[]; previous: string | undefined } {
  const version = parseTag(tag);
  const tags = releasedTags();
  const before = version === undefined ? undefined : previousTag(tags, version);
  const newer = tags.find((other) => {
    const parsed = parseTag(other);
    return parsed !== undefined && version !== undefined && compareVersions(parsed, version) > 0;
  });
  const errors = checkRelease(
    { tag, surface: readSurface((path) => readFileSync(join(REPO_ROOT, path), "utf8")) },
    before === undefined
      ? undefined
      : { tag: before, surface: readSurface((path) => git("show", `${before}:${path}`)) },
  );
  if (newer !== undefined) errors.push(`${tag} is lower than ${newer}, which is already released`);
  return { errors, previous: before };
}

if (isMain(import.meta.url)) {
  const tag = process.argv[2] ?? "";
  const { errors, previous } = checkTag(tag);
  for (const error of errors) console.error(error);
  const base = previous === undefined ? "no earlier release" : `compared with ${previous}`;
  console.log(`semver: ${tag}, ${base}, ${errors.length} errors`);
  if (errors.length > 0) process.exitCode = 1;
}
