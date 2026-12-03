import { ReadonlyURLSearchParams } from "next/navigation";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { BondsContainer } from "../../src/containers/BondsContainer";
import type { BondsPageProps } from "../../src/page/BondsPage";
import { createBondEvent } from "../../src/stories/prt";
import { render, screen } from "../test-utils";

const mocks = vi.hoisted(() => ({
    useBondEvents: vi.fn(),
    useAllBondEvents: vi.fn(),
    refetchSummary: vi.fn(),
    useSearchParams: vi.fn(),
}));

vi.mock("@cartesi/react", () => ({
    useBondEvents: mocks.useBondEvents,
}));

vi.mock("../../src/hooks/useAllBondEvents", () => ({
    useAllBondEvents: mocks.useAllBondEvents,
}));

vi.mock("next/navigation", async (importOriginal) => ({
    ...(await importOriginal<typeof import("next/navigation")>()),
    useSearchParams: mocks.useSearchParams,
}));

vi.mock("../../src/page/BondsPage", () => ({
    BondsPage: ({ epochIndex, events, limit, pagination }: BondsPageProps) => (
        <div data-testid="bonds-page">
            {epochIndex?.toString() ?? "all"}/{events.length}/{limit}/
            {pagination.offset}/{pagination.totalCount}
        </div>
    ),
}));

const application = "0x1234567890abcdef1234567890abcdef12345678";
const pagination = { limit: 10, offset: 20, totalCount: 42 };

describe("BondsContainer", () => {
    beforeEach(() => {
        mocks.useBondEvents.mockReturnValue({
            data: { data: [createBondEvent()], pagination },
            isLoading: false,
            error: null,
        });
        mocks.useAllBondEvents.mockReturnValue({
            data: undefined,
            isLoading: false,
            refetch: mocks.refetchSummary,
        });
        mocks.refetchSummary.mockReset();
    });

    it("should request one page of every epoch by default", () => {
        mocks.useSearchParams.mockReturnValue(new ReadonlyURLSearchParams());

        render(<BondsContainer application={application} />);

        expect(screen.getByTestId("bonds-page")).toHaveTextContent(
            "all/1/50/20/42",
        );
        expect(mocks.useBondEvents).toHaveBeenCalledWith({
            application,
            epochIndex: undefined,
            limit: 50,
            offset: 0,
            descending: true,
        });
    });

    it("should read the epoch, limit and offset from the url", () => {
        mocks.useSearchParams.mockReturnValue(
            new ReadonlyURLSearchParams("epoch=3&lv=10&offset=20"),
        );

        render(<BondsContainer application={application} />);

        expect(mocks.useBondEvents).toHaveBeenCalledWith(
            expect.objectContaining({ epochIndex: 3n, limit: 10, offset: 20 }),
        );
        expect(mocks.useAllBondEvents).toHaveBeenCalledWith(
            expect.objectContaining({
                application,
                epochIndex: 3n,
                enabled: true,
            }),
        );
    });

    it("should not summarize without a selected epoch", () => {
        mocks.useSearchParams.mockReturnValue(new ReadonlyURLSearchParams());

        render(<BondsContainer application={application} />);

        expect(mocks.useAllBondEvents).toHaveBeenCalledWith(
            expect.objectContaining({
                application,
                epochIndex: undefined,
                enabled: false,
            }),
        );
    });

    it("should refresh the summary when the epoch's total changes", () => {
        mocks.useSearchParams.mockReturnValue(
            new ReadonlyURLSearchParams("epoch=3"),
        );
        const { rerender } = render(
            <BondsContainer application={application} />,
        );
        expect(mocks.refetchSummary).not.toHaveBeenCalled();

        mocks.useBondEvents.mockReturnValue({
            data: {
                data: [createBondEvent()],
                pagination: { ...pagination, totalCount: 43 },
            },
            isLoading: false,
            error: null,
        });
        rerender(<BondsContainer application={application} />);

        expect(mocks.refetchSummary).toHaveBeenCalledTimes(1);
    });

    it("should not refresh the summary when the epoch changes", () => {
        mocks.useSearchParams.mockReturnValue(
            new ReadonlyURLSearchParams("epoch=3"),
        );
        const { rerender } = render(
            <BondsContainer application={application} />,
        );

        mocks.useSearchParams.mockReturnValue(
            new ReadonlyURLSearchParams("epoch=4"),
        );
        mocks.useBondEvents.mockReturnValue({
            data: {
                data: [createBondEvent()],
                pagination: { ...pagination, totalCount: 7 },
            },
            isLoading: false,
            error: null,
        });
        rerender(<BondsContainer application={application} />);

        expect(mocks.refetchSummary).not.toHaveBeenCalled();
    });

    it("should ignore invalid url values", () => {
        mocks.useSearchParams.mockReturnValue(
            new ReadonlyURLSearchParams("epoch=abc&lv=7&offset=-1"),
        );

        render(<BondsContainer application={application} />);

        expect(mocks.useBondEvents).toHaveBeenCalledWith(
            expect.objectContaining({
                epochIndex: undefined,
                limit: 50,
                offset: 0,
            }),
        );
    });

    it("should display an error when the events can not be fetched", () => {
        mocks.useSearchParams.mockReturnValue(new ReadonlyURLSearchParams());
        mocks.useBondEvents.mockReturnValue({
            data: undefined,
            isLoading: false,
            error: new Error("boom"),
        });

        render(<BondsContainer application={application} />);

        expect(
            screen.getByText(
                `Something went wrong while fetching the bond events for application ${application}`,
            ),
        ).toBeInTheDocument();
    });
});
