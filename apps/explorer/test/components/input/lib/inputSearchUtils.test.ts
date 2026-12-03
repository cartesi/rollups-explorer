import { describe, expect, it } from "vitest";
import {
    buildInputSearchLimit,
    buildInputSearchOffset,
} from "../../../../src/components/input/lib/inputSearchUtils";

describe("inputSearchUtils", () => {
    it("should keep an allowed limit", () => {
        expect(buildInputSearchLimit("10")).toBe(10);
    });

    it("should fall back to 50 for a missing, unknown or invalid limit", () => {
        expect(buildInputSearchLimit(null)).toBe(50);
        expect(buildInputSearchLimit("7")).toBe(50);
        expect(buildInputSearchLimit("abc")).toBe(50);
    });

    it("should keep a non-negative offset and reset anything else", () => {
        expect(buildInputSearchOffset("20")).toBe(20);
        expect(buildInputSearchOffset("-1")).toBe(0);
        expect(buildInputSearchOffset(null)).toBe(0);
    });
});
