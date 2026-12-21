import { loadTokenFiles, type Mode, type TokenFile } from "../build/token-source.ts";

export type MutableTree = { [key: string]: MutableTree } & { $value?: unknown };

/** A private copy of the real token files for a test to damage. */
export function copyTokenFiles(): TokenFile[] {
  return structuredClone(loadTokenFiles());
}

function treeOf(files: readonly TokenFile[], source: Mode | string): MutableTree {
  const found = files.find(
    ({ file, mode }) => mode === source || file === `tokens/primitive/${source}.json`,
  );
  if (found === undefined) throw new Error(`no token file "${source}"`);
  return found.tree as MutableTree;
}

/** Returns the parent group and last key of a token, creating groups on the way. */
export function locate(
  files: readonly TokenFile[],
  source: Mode | string,
  name: string,
): [parent: MutableTree, key: string] {
  const path = name.split(".");
  const key = path.pop() as string;
  let node = treeOf(files, source);
  for (const segment of path) {
    node[segment] ??= {} as MutableTree;
    node = node[segment];
  }
  return [node, key];
}

/** Merges fields into a token, or removes it when `fields` is undefined. */
export function patchToken(
  files: readonly TokenFile[],
  source: Mode | string,
  name: string,
  fields: Record<string, unknown> | undefined,
): void {
  const [parent, key] = locate(files, source, name);
  if (fields === undefined) delete parent[key];
  else parent[key] = { ...parent[key], ...fields } as MutableTree;
}
