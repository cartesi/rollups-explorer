import { describe, expect, it, vi } from "vitest";
import { content } from "../../src/content";
import { OutputsPage } from "../../src/page/OutputsPage";
import { createApplication, render, screen } from "../test-utils";

vi.mock("next/navigation", () => ({
    usePathname: () => "/",
    useRouter: () => ({ push: vi.fn() }),
    useSearchParams: () => new URLSearchParams(),
}));

describe("OutputsPage", () => {
    it("should show the error in place of the list and keep the page size", () => {
        render(
            <OutputsPage
                application={createApplication()}
                outputs={{
                    data: [],
                    isLoading: false,
                    error: content.global.error.responseTooLarge,
                }}
                pagination={{ limit: 10, offset: 0, totalCount: 0 }}
            />,
        );

        expect(
            screen.getByText(content.global.error.responseTooLarge),
        ).toBeInTheDocument();
        expect(screen.queryByText("No outputs found")).not.toBeInTheDocument();
        expect(
            screen.getByRole("textbox", { name: "Quantity of items per page" }),
        ).toBeInTheDocument();
    });
});
