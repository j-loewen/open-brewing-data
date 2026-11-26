import { fileURLToPath } from "node:url";
import path from "node:path";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
export const DATA_DIR = path.join(ROOT, "data");
export const SCHEMA_DIR = path.join(ROOT, "schemas");
export const DIST_DIR = path.join(ROOT, "dist");
export const PACKAGE_DIR = path.join(ROOT, "packages", "js");
export const VENDOR_DIR = path.join(ROOT, "vendor");

/** Path relative to the repository root with forward slashes, for messages. */
export function rel(file: string): string {
  return path.relative(ROOT, file).split(path.sep).join("/");
}
