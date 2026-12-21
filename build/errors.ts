/** Input that a generator refuses. Generators throw it before anything is written. */
export class BuildError extends Error {
  constructor(problems: readonly string[]) {
    super(problems.join("\n"));
  }
}
