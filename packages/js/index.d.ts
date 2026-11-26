import type * as Source from "./types.generated.js";

export type { Range, Source as SourceReference } from "./types.generated.js";

/** Fields added to every record by the build. */
export interface Computed {
  /** Stable id, e.g. "fermentables/weyermann/caramunich-type-3". */
  id: string;
  /** File name without extension, e.g. "caramunich-type-3". */
  slug: string;
}

/** For types grouped by producer. `null` for generic entries and hop varieties. */
export interface ProducerRef {
  group: string;
  producer: string | null;
  producer_id: string | null;
}

export interface NormalisedColor {
  /** `color` converted to EBC. */
  color_ebc: Source.Range & { unit: "EBC" };
}

export type Producer = Source.Producer & Computed;
export type StyleGuide = Source.StyleGuide & Computed;
export type Fermentable = Source.Fermentable & Computed & ProducerRef & NormalisedColor & { generic_id?: string };
export type Hop = Source.Hop & Computed & ProducerRef & { variety_id?: string };
export type Culture = Source.Culture & Computed & ProducerRef;
export type Misc = Source.MiscellaneousIngredient & Computed & ProducerRef & { generic_id?: string };
export type Water = Source.WaterProfile & Computed & { group: string };
export type Style = Source.Style &
  Computed &
  NormalisedColor & {
    group: string;
    style_guide: string;
    style_guide_id: string;
  };

export interface Meta {
  name: string;
  version: string;
  license: string;
  license_url: string;
  contents_license: string;
  attribution: string;
  beerjson_version: string;
  counts: Record<string, number>;
}

export declare const producers: Producer[];
export declare const styleGuides: StyleGuide[];
export declare const fermentables: Fermentable[];
export declare const hops: Hop[];
export declare const cultures: Culture[];
export declare const miscs: Misc[];
export declare const waters: Water[];
export declare const styles: Style[];
export declare const meta: Meta;
