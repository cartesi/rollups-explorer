"use client";

import { useApplications } from "@cartesi/react";
import type { FC } from "react";
import {
    Hierarchy,
    type HierarchyConfig,
} from "../components/navigation/Hierarchy";
import { content } from "../content";
import { ApplicationsPage } from "../page/ApplicationsPage";
import { ContainerSkeleton } from "./ContainerSkeleton";
import ContainerStack from "./ContainerStack";

export type HomeContainerProps = {
    descending?: boolean;
    limit?: number;
    offset?: number;
};

export const ApplicationsContainer: FC<HomeContainerProps> = (props) => {
    const { data, isLoading, error } = useApplications(props);
    const hierarchyConfig: HierarchyConfig[] = [{ title: "Home", href: "/" }];
    const applications = data?.data ?? [];

    return (
        <ContainerStack>
            <Hierarchy hierarchyConfig={hierarchyConfig} />

            {isLoading ? (
                <ContainerSkeleton />
            ) : (
                <ApplicationsPage
                    applications={applications}
                    pagination={data?.pagination}
                    error={
                        error
                            ? content.global.error.fetchApplications
                            : undefined
                    }
                />
            )}
        </ContainerStack>
    );
};
