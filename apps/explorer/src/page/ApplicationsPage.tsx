import type { Application, Pagination } from "@cartesi/client";
import { Card, Center, Stack, Text } from "@mantine/core";
import { type FC } from "react";
import { TbCpu } from "react-icons/tb";
import { ApplicationList } from "../components/application/ApplicationList";
import { ListFetchError } from "../components/ListFetchError";
import PageTitle from "../components/layout/PageTitle";
import { NextPagination } from "../components/navigation/NextPagination";

type Props = {
    applications: Application[];
    pagination?: Pagination;
    /** Shown in place of the list when it could not be fetched. */
    error?: string;
};

const NoApplications = () => (
    <Card shadow="md">
        <Center>
            <Text c="dimmed" size="xl">
                no applications deployed
            </Text>
        </Center>
    </Card>
);

export const ApplicationsPage: FC<Props> = (props) => {
    const { applications, pagination, error } = props;

    return (
        <Stack>
            <PageTitle Icon={TbCpu} title="Applications" />
            {error ? (
                <ListFetchError message={error} />
            ) : applications.length > 0 ? (
                <ApplicationList applications={applications} />
            ) : (
                <NoApplications />
            )}
            {pagination && <NextPagination pagination={pagination} />}
        </Stack>
    );
};
