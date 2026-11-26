/**
 * Describes every data type: its folder under data/, its schema and how the
 * first folder level ("group") is interpreted.
 */

export const KINDS = [
  "producers",
  "style-guides",
  "fermentables",
  "hops",
  "cultures",
  "miscs",
  "waters",
  "styles",
] as const;

export type Kind = (typeof KINDS)[number];

export type Grouping =
  /** data/<kind>/<slug>.yaml */
  | "none"
  /** group is a producer slug, or the special generic group */
  | "producer-or-generic"
  /** group must be a producer slug */
  | "producer"
  /** group is a free collection name, e.g. waters/classic */
  | "collection"
  /** group is a style-guide slug */
  | "style-guide";

export interface KindConfig {
  kind: Kind;
  schema: string;
  /** Singular name used in messages and by the scaffolder. */
  singular: string;
  grouping: Grouping;
  /** Name of the group that holds producer-independent entries. */
  genericGroup?: string;
  /** Field that links a product to its generic entry, and the kind/group it points to. */
  genericField?: string;
}

export const REGISTRY: Record<Kind, KindConfig> = {
  producers: { kind: "producers", schema: "producer.schema.json", singular: "producer", grouping: "none" },
  "style-guides": { kind: "style-guides", schema: "style-guide.schema.json", singular: "style-guide", grouping: "none" },
  fermentables: {
    kind: "fermentables",
    schema: "fermentable.schema.json",
    singular: "fermentable",
    grouping: "producer-or-generic",
    genericGroup: "generic",
    genericField: "generic",
  },
  hops: {
    kind: "hops",
    schema: "hop.schema.json",
    singular: "hop",
    grouping: "producer-or-generic",
    genericGroup: "varieties",
    genericField: "variety",
  },
  cultures: { kind: "cultures", schema: "culture.schema.json", singular: "culture", grouping: "producer" },
  miscs: {
    kind: "miscs",
    schema: "misc.schema.json",
    singular: "misc",
    grouping: "producer-or-generic",
    genericGroup: "generic",
    genericField: "generic",
  },
  waters: { kind: "waters", schema: "water.schema.json", singular: "water", grouping: "collection" },
  styles: { kind: "styles", schema: "style.schema.json", singular: "style", grouping: "style-guide" },
};

export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function slugify(text: string): string {
  return text
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[®™©]/g, "")
    .replace(/ß/g, "ss")
    .replace(/['’]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
