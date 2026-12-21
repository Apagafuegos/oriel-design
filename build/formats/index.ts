import { cssFormat } from "./css.ts";
import type { PlatformFormat } from "./format.ts";
import { rustFormat } from "./rust.ts";
import { tsFormat } from "./ts.ts";

export const FORMATS: readonly PlatformFormat[] = [cssFormat, tsFormat, rustFormat];
