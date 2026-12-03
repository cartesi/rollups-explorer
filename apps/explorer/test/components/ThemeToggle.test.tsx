import { useMantineColorScheme } from "@mantine/core";
import { describe, expect, it, vi } from "vitest";
import { ThemeToggle } from "../../src/components/ThemeToggle";
import { content } from "../../src/content";
import { fireEvent, render, screen } from "../test-utils";

vi.mock("@mantine/core", async () => {
    const actual =
        await vi.importActual<typeof import("@mantine/core")>("@mantine/core");
    return {
        ...actual,
        useMantineColorScheme: vi.fn(),
    };
});

const mockUseMantineColorScheme = vi.mocked(useMantineColorScheme, {
    partial: true,
});

const text = content.global.colorScheme;

describe("ThemeToggle component", () => {
    it("should select the current color scheme", () => {
        mockUseMantineColorScheme.mockReturnValue({
            colorScheme: "auto",
            setColorScheme: vi.fn(),
        });

        render(<ThemeToggle />);

        expect(screen.getByRole("radio", { name: text.auto })).toBeChecked();
        expect(
            screen.getByRole("radio", { name: text.dark }),
        ).not.toBeChecked();
    });

    it.each([
        [text.light, "light"],
        [text.dark, "dark"],
        [text.auto, "auto"],
    ])("should set the scheme when %s is picked", (name, scheme) => {
        const setColorScheme = vi.fn();
        const current = scheme === "light" ? "dark" : "light";
        mockUseMantineColorScheme.mockReturnValue({
            colorScheme: current,
            setColorScheme,
        });

        render(<ThemeToggle />);

        fireEvent.click(screen.getByRole("radio", { name }));
        expect(setColorScheme).toHaveBeenCalledWith(scheme);
    });
});
