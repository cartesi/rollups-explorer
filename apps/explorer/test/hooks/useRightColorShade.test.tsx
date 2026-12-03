import {
    useComputedColorScheme,
    useMantineTheme,
    type MantinePrimaryShade,
} from "@mantine/core";
import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import useRightColorShade from "../../src/hooks/useRightColorShade";
import theme from "../../src/providers/theme";

vi.mock("@mantine/core", async () => {
    const actual =
        await vi.importActual<typeof import("@mantine/core")>("@mantine/core");
    return {
        ...actual,
        useMantineTheme: vi.fn(),
        useComputedColorScheme: vi.fn(),
    };
});

const mockUseMantineTheme = vi.mocked(useMantineTheme);
const mockUseComputedColorScheme = vi.mocked(useComputedColorScheme);

describe("useRightColorShade", () => {
    it("should return the light shade color when colorScheme is light", () => {
        mockUseMantineTheme.mockReturnValue(theme);
        mockUseComputedColorScheme.mockReturnValue("light");

        const { result } = renderHook(() => useRightColorShade("blue"));

        const lightShade = (theme.primaryShade as MantinePrimaryShade).light;
        expect(result.current).toBe(theme.colors.blue[lightShade]);
    });

    it("should return the dark shade color when the shown scheme is dark, also when following the system", () => {
        mockUseMantineTheme.mockReturnValue(theme);
        mockUseComputedColorScheme.mockReturnValue("dark");

        const { result } = renderHook(() => useRightColorShade("blue"));

        const darkShade = (theme.primaryShade as MantinePrimaryShade).dark;
        expect(result.current).toBe(theme.colors.blue[darkShade]);
    });

    it("should fall back to gray when requested color is not in theme", () => {
        mockUseMantineTheme.mockReturnValue(theme);
        mockUseComputedColorScheme.mockReturnValue("light");

        const { result } = renderHook(() =>
            useRightColorShade("nonexistent-color"),
        );

        const lightShade = (theme.primaryShade as MantinePrimaryShade).light;
        expect(result.current).toBe(theme.colors.gray[lightShade]);
    });
});
