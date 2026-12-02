import { describe, expect, it, vi } from "vitest";
import { content } from "../../src/content";
import { ApplicationsPage } from "../../src/page/ApplicationsPage";
import { createApplication, render, screen } from "../test-utils";

vi.mock("next/navigation", () => ({
    usePathname: () => "/",
    useRouter: () => ({ push: vi.fn() }),
    useSearchParams: () => new URLSearchParams(),
}));

describe("ApplicationsPage", () => {
    it("should show the error in place of the list", () => {
        render(
            <ApplicationsPage
                applications={[createApplication()]}
                error={content.global.error.fetchApplications}
            />,
        );

        expect(
            screen.getByText(content.global.error.fetchApplications),
        ).toBeInTheDocument();
        expect(
            screen.queryByText("no applications deployed"),
        ).not.toBeInTheDocument();
    });

    it("should show the empty state without an error", () => {
        render(<ApplicationsPage applications={[]} />);

        expect(
            screen.getByText("no applications deployed"),
        ).toBeInTheDocument();
    });
});
