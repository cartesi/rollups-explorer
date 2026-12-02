"use client";
import type { BondEvent } from "@cartesi/client";
import { serverUrl, useCartesiClient } from "@cartesi/react";
import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import type { Address } from "viem";
import { ROLLUPS_NODE_LIST_ITEM_LIMIT } from "../lib/supportedRollupsNode";

export type UseAllBondEventsParams<T = BondEvent[]> = {
    application: string;
    epochIndex?: bigint;
    tournamentAddress?: Address;
} & Omit<UseQueryOptions<BondEvent[], Error, T>, "queryKey" | "queryFn">;

/**
 * Every bond event matching the filter, newest first. The events are read
 * oldest first, in pages of {@link ROLLUPS_NODE_LIST_ITEM_LIMIT}, so events emitted
 * while paging land after the rows already read instead of shifting them. The
 * offset moves by the rows each page returns, so a node that returns fewer
 * rows than requested never makes it skip any.
 */
export const useAllBondEvents = <T = BondEvent[]>(
    params: UseAllBondEventsParams<T>,
) => {
    const client = useCartesiClient();
    const { application, epochIndex, tournamentAddress, ...options } = params;

    return useQuery({
        queryKey: [
            serverUrl(client),
            "allBondEvents",
            application,
            epochIndex?.toString(),
            tournamentAddress,
        ],
        queryFn: async () => {
            const events: BondEvent[] = [];
            for (;;) {
                const { data, pagination } = await client.listBondEvents({
                    application,
                    epochIndex,
                    tournamentAddress,
                    descending: false,
                    limit: ROLLUPS_NODE_LIST_ITEM_LIMIT,
                    offset: events.length,
                });
                events.push(...data);
                if (
                    data.length === 0 ||
                    events.length >= pagination.totalCount
                ) {
                    return events.reverse();
                }
            }
        },
        ...options,
    });
};
