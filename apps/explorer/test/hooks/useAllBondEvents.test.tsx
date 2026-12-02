import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import type { BondEvent } from "@cartesi/client";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useAllBondEvents } from "../../src/hooks/useAllBondEvents";
import { ROLLUPS_NODE_LIST_ITEM_LIMIT } from "../../src/lib/supportedRollupsNode";
import { createBondEvent } from "../../src/stories/prt";

const client = vi.hoisted(() => ({ listBondEvents: vi.fn() }));

vi.mock("@cartesi/react", () => ({
    serverUrl: () => "http://127.0.0.1:10011/rpc",
    useCartesiClient: () => client,
}));

const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider
        client={
            new QueryClient({ defaultOptions: { queries: { retry: false } } })
        }
    >
        {children}
    </QueryClientProvider>
);

const params = {
    application: "honeypot",
    epochIndex: 3n,
    tournamentAddress: "0x0000000000000000000000000000000000000001",
} as const;

const page = (
    data: BondEvent[],
    totalCount: number,
    limit = ROLLUPS_NODE_LIST_ITEM_LIMIT,
) => ({
    data,
    pagination: { limit, offset: 0, totalCount },
});

const offsets = () =>
    client.listBondEvents.mock.calls.map(([{ offset }]) => offset);

const renderAllBondEvents = () =>
    renderHook(() => useAllBondEvents(params), { wrapper });

describe("useAllBondEvents", () => {
    beforeEach(() => {
        client.listBondEvents.mockReset();
    });

    it("should fetch every event of the tournament, newest first", async () => {
        const oldest = createBondEvent({ logIndex: 1n });
        const middle = createBondEvent({ logIndex: 2n });
        const newest = createBondEvent({ logIndex: 3n });
        client.listBondEvents
            .mockResolvedValueOnce(page([oldest, middle], 3))
            .mockResolvedValueOnce(page([newest], 3));

        const { result } = renderAllBondEvents();

        await waitFor(() => expect(result.current.isSuccess).toBe(true));
        expect(result.current.data).toEqual([newest, middle, oldest]);
        expect(client.listBondEvents).toHaveBeenNthCalledWith(1, {
            ...params,
            descending: false,
            limit: ROLLUPS_NODE_LIST_ITEM_LIMIT,
            offset: 0,
        });
        expect(client.listBondEvents).toHaveBeenNthCalledWith(2, {
            ...params,
            descending: false,
            limit: ROLLUPS_NODE_LIST_ITEM_LIMIT,
            offset: 2,
        });
    });

    it("should summarize every event of an epoch through select", async () => {
        client.listBondEvents.mockResolvedValueOnce(
            page([createBondEvent()], 1),
        );

        const { result } = renderHook(
            () =>
                useAllBondEvents({
                    application: params.application,
                    epochIndex: 3n,
                    select: (events) => events.length,
                }),
            { wrapper },
        );

        await waitFor(() => expect(result.current.isSuccess).toBe(true));
        expect(result.current.data).toBe(1);
        expect(client.listBondEvents).toHaveBeenCalledWith({
            application: params.application,
            epochIndex: 3n,
            tournamentAddress: undefined,
            descending: false,
            limit: ROLLUPS_NODE_LIST_ITEM_LIMIT,
            offset: 0,
        });
    });

    it("should not fetch while disabled", () => {
        renderHook(() => useAllBondEvents({ ...params, enabled: false }), {
            wrapper,
        });

        expect(client.listBondEvents).not.toHaveBeenCalled();
    });

    it("should follow a total that grows while paging", async () => {
        const [first, second, third] = [1n, 2n, 3n].map((logIndex) =>
            createBondEvent({ logIndex }),
        );
        client.listBondEvents
            .mockResolvedValueOnce(page([first], 2))
            .mockResolvedValueOnce(page([second], 3))
            .mockResolvedValueOnce(page([third], 3));

        const { result } = renderAllBondEvents();

        await waitFor(() => expect(result.current.isSuccess).toBe(true));
        expect(result.current.data).toEqual([third, second, first]);
        expect(offsets()).toEqual([0, 1, 2]);
    });

    it("should page by the rows returned when the node clamps the limit", async () => {
        const [first, second, third] = [1n, 2n, 3n].map((logIndex) =>
            createBondEvent({ logIndex }),
        );
        client.listBondEvents
            .mockResolvedValueOnce(page([first, second], 3, 2))
            .mockResolvedValueOnce(page([third], 3, 2));

        const { result } = renderAllBondEvents();

        await waitFor(() => expect(result.current.isSuccess).toBe(true));
        expect(result.current.data).toEqual([third, second, first]);
        expect(offsets()).toEqual([0, 2]);
    });

    it("should stop on an empty page", async () => {
        const event = createBondEvent();
        client.listBondEvents
            .mockResolvedValueOnce(page([event], 5))
            .mockResolvedValueOnce(page([], 5));

        const { result } = renderAllBondEvents();

        await waitFor(() => expect(result.current.isSuccess).toBe(true));
        expect(result.current.data).toEqual([event]);
        expect(offsets()).toEqual([0, 1]);
    });

    it("should make a single request when there are no events", async () => {
        client.listBondEvents.mockResolvedValue(page([], 0));

        const { result } = renderAllBondEvents();

        await waitFor(() => expect(result.current.isSuccess).toBe(true));
        expect(result.current.data).toEqual([]);
        expect(client.listBondEvents).toHaveBeenCalledTimes(1);
    });
});
