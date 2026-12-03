import { buildSearchLimit, buildSearchOffset } from "../../../lib/searchUtils";

export const inputSearchUrlQueryName = {
    limitValue: "lv",
    offsetValue: "offset",
} as const;

export const inputSearchLimits = [10, 30, 50] as const;

export type InputSearchLimit = (typeof inputSearchLimits)[number];

export const buildInputSearchLimit = (
    limitValue: string | null,
): InputSearchLimit => buildSearchLimit(limitValue, inputSearchLimits, 50);

export const buildInputSearchOffset = (offsetValue: string | null) =>
    buildSearchOffset(offsetValue);
