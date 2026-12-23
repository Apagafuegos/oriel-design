import { execFileSync } from "node:child_process";
import {
  copyFileSync,
  cpSync,
  existsSync,
  globSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { gzipSync } from "node:zlib";
import ts from "typescript";
import { REPO_ROOT } from "../paths.ts";

interface NpmPackage {
  /** TypeScript that is compiled to JavaScript and declarations. */
  readonly compile: { readonly from: string; readonly to?: string };
  /** Files and directories copied as they are, by their path in the package. */
  readonly copy: Readonly<Record<string, string>>;
}

export const NPM_PACKAGES: Readonly<Record<string, NpmPackage>> = {
  "design-tokens": {
    compile: { from: "generated/ts" },
    copy: {
      "tokens.css": "generated/css/tokens.css",
      "fonts.css": "fonts/fonts.css",
      fonts: "fonts",
      brand: "brand",
    },
  },
  icons: {
    compile: { from: "generated/icons" },
    copy: {
      "sprite.svg": "generated/icons/sprite.svg",
      svg: "generated/icons/svg",
      LICENSE: "generated/icons/LICENSE",
    },
  },
  i18n: { compile: { from: "generated/i18n/ts" }, copy: {} },
  "autofill-lexicon": {
    compile: { from: "lexicon/reference", to: "reference" },
    copy: {
      "compact.json": "generated/lexicon/compact.json",
      "lexicon.json": "generated/lexicon/lexicon.json",
      vectors: "lexicon/vectors",
    },
  },
};

const run = (command: string, args: readonly string[], cwd: string, env = {}) =>
  execFileSync(command, args, {
    cwd,
    env: { ...process.env, ...env },
    encoding: "utf8",
    stdio: ["ignore", "pipe", "inherit"],
    maxBuffer: 64 * 1024 * 1024,
  });

function compileTypeScript(from: string, to: string): void {
  const files = readdirSync(from).filter((file) => file.endsWith(".ts"));
  const program = ts.createProgram(
    files.map((file) => join(from, file)),
    {
      target: ts.ScriptTarget.ES2024,
      module: ts.ModuleKind.NodeNext,
      moduleResolution: ts.ModuleResolutionKind.NodeNext,
      types: [],
      strict: true,
      exactOptionalPropertyTypes: true,
      noUncheckedIndexedAccess: true,
      declaration: true,
      rewriteRelativeImportExtensions: true,
      newLine: ts.NewLineKind.LineFeed,
      rootDir: from,
      outDir: to,
    },
  );
  const { diagnostics } = program.emit();
  const [problem] = [...ts.getPreEmitDiagnostics(program), ...diagnostics];
  if (problem !== undefined) {
    throw new Error(ts.flattenDiagnosticMessageText(problem.messageText, "\n"));
  }
}

function stampJson(file: string, version: string): void {
  const manifest = JSON.parse(readFileSync(file, "utf8"));
  writeFileSync(file, `${JSON.stringify({ ...manifest, version }, null, 2)}\n`);
}

/** Fails when the manifest promises a file that the package does not hold. */
function checkExports(stage: string): void {
  const targets = (value: unknown): string[] =>
    typeof value === "string" ? [value] : Object.values(value as object).flatMap(targets);
  const { name, exports } = JSON.parse(readFileSync(join(stage, "package.json"), "utf8"));
  for (const target of targets(exports)) {
    if (globSync(target, { cwd: stage }).length === 0) throw new Error(`${name}: no ${target}`);
  }
}

/** Packs `@oriel/<name>` and returns the name of the tarball. */
function packNpm(name: string, version: string, work: string, out: string): string {
  const { compile, copy } = NPM_PACKAGES[name] as NpmPackage;
  const stage = join(work, "npm", name);
  mkdirSync(stage, { recursive: true });
  copyFileSync(join(REPO_ROOT, "packages/npm", name, "package.json"), join(stage, "package.json"));
  stampJson(join(stage, "package.json"), version);
  compileTypeScript(join(REPO_ROOT, compile.from), join(stage, compile.to ?? "."));
  for (const [to, from] of Object.entries(copy)) {
    cpSync(join(REPO_ROOT, from), join(stage, to), { recursive: true });
  }
  checkExports(stage);
  run("npm", ["pack", "--silent", "--ignore-scripts", "--pack-destination", out], stage);
  return `oriel-${name}-${version}.tgz`;
}

/** Packs a directory so that the same content always gives the same bytes. */
function packTar(directory: string, prefix: string, out: string, epoch: string): string {
  const name = `${prefix}.tar.gz`;
  const tar = execFileSync(
    "tar",
    [
      ...["--create", "--format=ustar", "--sort=name", `--mtime=@${epoch}`],
      ...["--owner=0", "--group=0", "--numeric-owner", "--mode=u+rw,go+r-w"],
      ...[`--transform=s,^\\.,${prefix},`, "."],
    ],
    { cwd: directory, maxBuffer: 256 * 1024 * 1024 },
  );
  writeFileSync(join(out, name), gzipSync(tar, { level: 9 }));
  return name;
}

/** Copies only what git tracks, so that build output of a developer never gets into a package. */
function stageTracked(directory: string, stage: string): void {
  const files = run("git", ["ls-files", "-z", "--", "."], join(REPO_ROOT, directory));
  for (const file of files.split("\0").filter(Boolean)) {
    cpSync(join(REPO_ROOT, directory, file), join(stage, file));
  }
}

function packCrate(version: string, work: string, out: string): string {
  const stage = join(work, "oriel-theme");
  stageTracked("packages/oriel-theme", stage);
  for (const file of ["Cargo.toml", "Cargo.lock"]) {
    const path = join(stage, file);
    const text = readFileSync(path, "utf8");
    const stamped = text.replace(/^version = "0\.0\.0"$/m, `version = "${version}"`);
    if (stamped === text) throw new Error(`${file} has no version to replace`);
    writeFileSync(path, stamped);
  }
  const target = join(work, "target");
  // Started in the repository, so that rust-toolchain.toml selects the compiler.
  run(
    "cargo",
    [
      ...["package", "--quiet", "--locked", "--allow-dirty"],
      ...["--manifest-path", join(stage, "Cargo.toml")],
    ],
    REPO_ROOT,
    { CARGO_TARGET_DIR: target },
  );
  const name = `oriel-theme-${version}.crate`;
  copyFileSync(join(target, "package", name), join(out, name));
  return name;
}

function packApple(version: string, work: string, out: string, epoch: string): string {
  const stage = join(work, "apple");
  stageTracked("packages/apple", stage);
  return packTar(stage, `OrielDesign-${version}`, out, epoch);
}

/** Packs a Maven repository that holds one version of `com.oriel:oriel-design-android`. */
function packAndroid(version: string, work: string, out: string, epoch: string): string {
  const repository = join(work, "maven");
  run(
    join(REPO_ROOT, "gradlew"),
    [
      ...["-p", "packages/android", "--quiet", "--console=plain", `-Pversion=${version}`],
      ...[`-PreleaseRepository=${repository}`, "publishReleasePublicationToReleaseRepository"],
    ],
    REPO_ROOT,
  );
  // Only needed to look up version ranges, and different for every build.
  for (const file of readdirSync(repository, { recursive: true, encoding: "utf8" })) {
    if (/maven-metadata\.xml/.test(file)) rmSync(join(repository, file));
  }
  return packTar(repository, `oriel-design-android-${version}`, out, epoch);
}

export interface PackageOptions {
  readonly version: string;
  readonly out: string;
  /** The Android package needs an Android SDK. */
  readonly android: boolean;
}

/** Builds the files of a release from the current tree and returns their names. */
export function packageRelease({ version, out, android }: PackageOptions): string[] {
  const directory = resolve(out);
  if (existsSync(directory) && readdirSync(directory).length > 0) {
    throw new Error(`${directory} is not empty`);
  }
  mkdirSync(directory, { recursive: true });
  const epoch = run("git", ["log", "-1", "--format=%ct"], REPO_ROOT).trim();
  const work = mkdtempSync(join(tmpdir(), "oriel-design-release-"));
  try {
    return [
      ...Object.keys(NPM_PACKAGES).map((name) => packNpm(name, version, work, directory)),
      packCrate(version, work, directory),
      packApple(version, work, directory, epoch),
      ...(android ? [packAndroid(version, work, directory, epoch)] : []),
    ];
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
}
