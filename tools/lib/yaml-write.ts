import fs from "node:fs";
import path from "node:path";
import { Document, isScalar, visit } from "yaml";

/** Serialises data the way files in data/ are written: ranges and sources inline where short. */
export function toYaml(data: Record<string, unknown>): string {
  const doc = new Document(data);
  visit(doc, {
    Map(_, node) {
      // Measurement objects ({ min, max, unit }) are written on one line.
      const keys = node.items.map((p) => (isScalar(p.key) ? String(p.key.value) : ""));
      if (keys.includes("unit") && keys.every((k) => ["min", "max", "typical", "unit"].includes(k))) node.flow = true;
    },
  });
  // Keep dates as quoted strings so YAML 1.1 parsers do not turn them into timestamps.
  visit(doc, {
    Scalar(_, node) {
      if (typeof node.value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(node.value)) node.type = "QUOTE_DOUBLE";
    },
  });
  return doc.toString({ lineWidth: 0 });
}

export function writeYamlFile(file: string, data: Record<string, unknown>): void {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, toYaml(data));
}
