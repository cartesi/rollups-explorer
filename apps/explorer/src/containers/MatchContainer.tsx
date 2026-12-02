"use client";
import {
    useCommitment,
    useMatch,
    useMatchAdvances,
    useTournament,
    useTournaments,
} from "@cartesi/react";
import { notFound, useSearchParams } from "next/navigation";
import { isNotNil } from "ramda";
import { useMemo, type FC } from "react";
import {
    Hierarchy,
    type HierarchyConfig,
} from "../components/navigation/Hierarchy";
import { MatchBreadcrumbSegment } from "../components/navigation/MatchBreadcrumbSegment";
import { TournamentBreadcrumbSegment } from "../components/navigation/TournamentBreadcrumbSegment";
import { useAllBondEvents } from "../hooks/useAllBondEvents";
import { useBlockTimestamps } from "../hooks/useBlockTimestamps";
import { useJoinBonds } from "../hooks/useJoinBonds";
import { useLeafStepProof } from "../hooks/useLeafStepProof";
import { useRefetchOnFinalizedBlock } from "../hooks/useRefetchOnFinalizedBlock";
import { useTournamentHierarchy } from "../hooks/useTournamentHierarchy";
import { isBondRefund } from "../lib/bondUtils";
import { ROLLUPS_NODE_LIST_ITEM_LIMIT } from "../lib/supportedRollupsNode";
import { getDeletionBlock, isTournamentSettled } from "../lib/prtUtils";
import { MatchPage } from "../page/MatchPage";
import { pathBuilder, type MatchParams } from "../routes/routePathBuilder";
import { ContainerSkeleton } from "./ContainerSkeleton";
import ContainerStack from "./ContainerStack";

export const MatchContainer: FC<MatchParams> = (params) => {
    const now = Date.now();
    const searchParams = useSearchParams();
    const tab = searchParams.get("tab") === "bonds" ? "bonds" : "overview";

    const tournamentQuery = useTournament({
        application: params.application,
        address: params.tournamentAddress,
    });

    const matchQuery = useMatch(params);
    const advancesQuery = useMatchAdvances({
        ...params,
        limit: ROLLUPS_NODE_LIST_ITEM_LIMIT,
    });
    const subTournamentQuery = useTournaments({
        ...params,
        parentTournamentAddress: params.tournamentAddress,
        parentMatchIdHash: params.idHash,
    });

    const commitmentParams = {
        application: params.application,
        epochIndex: params.epochIndex,
        tournamentAddress: params.tournamentAddress,
    };
    const commitmentOneQuery = useCommitment({
        ...commitmentParams,
        commitment: matchQuery.data?.commitmentOne,
        enabled: isNotNil(matchQuery.data),
    });
    const commitmentTwoQuery = useCommitment({
        ...commitmentParams,
        commitment: matchQuery.data?.commitmentTwo,
        enabled: isNotNil(matchQuery.data),
    });
    const commitments = [
        commitmentOneQuery.data,
        commitmentTwoQuery.data,
    ].filter(isNotNil);

    const bondEventsQuery = useAllBondEvents({
        application: params.application,
        epochIndex: params.epochIndex,
        tournamentAddress: params.tournamentAddress,
    });
    const refunds = useMemo(
        () =>
            new Map(
                (bondEventsQuery.data ?? [])
                    .filter(isBondRefund)
                    .map((refund) => [refund.txHash, refund]),
            ),
        [bondEventsQuery.data],
    );

    useRefetchOnFinalizedBlock(
        isNotNil(tournamentQuery.data) &&
            !isTournamentSettled(tournamentQuery.data),
        [
            tournamentQuery.refetch,
            matchQuery.refetch,
            advancesQuery.refetch,
            subTournamentQuery.refetch,
            commitmentOneQuery.refetch,
            commitmentTwoQuery.refetch,
            bondEventsQuery.refetch,
        ],
    );

    const isLoading =
        tournamentQuery.isLoading ||
        matchQuery.isLoading ||
        advancesQuery.isLoading ||
        subTournamentQuery.isLoading;
    const match = matchQuery.data ?? null;
    const tournament = tournamentQuery.data ?? null;
    const subTournament = subTournamentQuery.data?.data[0];

    const stepProof = useLeafStepProof(match);
    const joinBonds = useJoinBonds(tournament, commitments);

    const { timestamps, isLoading: timestampsLoading } = useBlockTimestamps([
        ...(advancesQuery.data?.data ?? []).map(
            ({ blockNumber }) => blockNumber,
        ),
        match ? getDeletionBlock(match) : undefined,
        subTournament?.startInstant,
    ]);

    const { matches: parentMatches, tournaments: parentTournaments } =
        useTournamentHierarchy({
            application: params.application,
            epochIndex: params.epochIndex,
            tournament: tournamentQuery?.data,
        });

    const hierarchyConfig: HierarchyConfig[] = [
        { title: "Home", href: "/" },
        {
            title: params.application,
            href: pathBuilder.application(params),
        },
        {
            title: "epochs",
            href: pathBuilder.epochs(params),
        },
        {
            title: `Epoch #${params.epochIndex}`,
            href: pathBuilder.epoch(params),
        },
        ...parentTournaments.flatMap((tournament, index) => {
            return [
                {
                    title: (
                        <TournamentBreadcrumbSegment
                            tournament={tournament}
                            variant="default"
                        />
                    ),
                    href: pathBuilder.tournament({
                        application: params.application,
                        epochIndex: params.epochIndex,
                        tournamentAddress: tournament.address,
                    }),
                },
                {
                    title: (
                        <MatchBreadcrumbSegment
                            match={parentMatches[index]}
                            variant="default"
                        />
                    ),
                    href: pathBuilder.match({
                        application: params.application,
                        epochIndex: params.epochIndex,
                        tournamentAddress: tournament.address,
                        idHash: parentMatches[index].idHash,
                    }),
                },
            ];
        }),
        {
            title: (
                <TournamentBreadcrumbSegment
                    tournament={tournament ?? undefined}
                    variant="default"
                />
            ),
            href: pathBuilder.tournament(params),
        },
        {
            title: <MatchBreadcrumbSegment match={match} variant="filled" />,
            href: pathBuilder.match(params),
        },
    ];

    if (!isLoading && !tournament && !match) {
        return notFound();
    }

    return (
        <ContainerStack>
            <Hierarchy hierarchyConfig={hierarchyConfig} />
            {isLoading && <ContainerSkeleton />}
            {tournament !== null && match !== null && (
                <MatchPage
                    advances={advancesQuery.data?.data ?? []}
                    commitments={commitments}
                    joinBonds={joinBonds.bonds}
                    joinBondsLoading={joinBonds.isLoading}
                    onActionConfirmed={() => {
                        tournamentQuery.refetch();
                        matchQuery.refetch();
                        advancesQuery.refetch();
                        subTournamentQuery.refetch();
                        commitmentOneQuery.refetch();
                        commitmentTwoQuery.refetch();
                        bondEventsQuery.refetch();
                    }}
                    tournament={tournament}
                    refunds={refunds}
                    subTournament={subTournament}
                    tab={tab}
                    stepProof={stepProof}
                    timestamps={timestamps}
                    timestampsLoading={timestampsLoading}
                    match={match}
                    now={now}
                />
            )}
        </ContainerStack>
    );
};
