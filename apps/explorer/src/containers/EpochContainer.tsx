"use client";
import {
    useApplication,
    useEpoch,
    useInputs,
    useTournament,
} from "@cartesi/react";
import { notFound } from "next/navigation";
import { isNotNil } from "ramda";
import { type FC } from "react";
import {
    Hierarchy,
    type HierarchyConfig,
} from "../components/navigation/Hierarchy";
import { content } from "../content";
import { listErrorMessage } from "../lib/rpcErrors";
import { EpochPage } from "../page/EpochPage";
import { pathBuilder } from "../routes/routePathBuilder";
import { ContainerSkeleton } from "./ContainerSkeleton";
import ContainerStack from "./ContainerStack";

export type EpochContainerProps = {
    application: string;
    epochIndex: bigint;
    descending?: boolean;
    limit?: number;
    offset?: number;
};

export const EpochContainer: FC<EpochContainerProps> = (props) => {
    const { data: epoch, isLoading: isEpochLoading } = useEpoch(props);
    const {
        data: inputs,
        isLoading: isInputsLoading,
        error: inputsError,
    } = useInputs(props);
    const { data: application, isLoading: isApplicationLoading } =
        useApplication({ application: props.application });

    const { data: tournament } = useTournament({
        application: props.application,
        address: epoch?.tournamentAddress ?? undefined,
        enabled: isNotNil(epoch?.tournamentAddress),
    });

    const isLoading = isEpochLoading || isInputsLoading || isApplicationLoading;
    const showPage = isNotNil(epoch) && isNotNil(application);

    const hierarchyConfig: HierarchyConfig[] = [
        { title: "Home", href: "/" },
        {
            title: props.application,
            href: pathBuilder.application(props),
        },
        {
            title: "epochs",
            href: pathBuilder.epochs(props),
        },
        {
            title: `Epoch #${props.epochIndex}`,
            href: pathBuilder.epoch(props),
        },
    ];

    if (!isLoading && !epoch) {
        return notFound();
    }

    return (
        <ContainerStack>
            <Hierarchy hierarchyConfig={hierarchyConfig} />
            {isLoading && <ContainerSkeleton />}
            {showPage && (
                <EpochPage
                    epoch={epoch}
                    application={application}
                    inputs={inputs?.data ?? []}
                    inputsError={listErrorMessage(
                        inputsError,
                        content.global.error.fetchInputs,
                    )}
                    pagination={inputs?.pagination}
                    tournament={tournament}
                />
            )}
        </ContainerStack>
    );
};
