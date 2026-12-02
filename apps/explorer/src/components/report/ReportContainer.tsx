import type { ListReportsParams } from "@cartesi/client";
import { useReports } from "@cartesi/react";
import { Card, Center, Text } from "@mantine/core";
import { useState, type FC } from "react";
import { content } from "../../content";
import { ListFetchError } from "../ListFetchError";
import type { DecoderType } from "../types";
import { ReportList } from "./ReportList";

interface ReportContainerProps extends ListReportsParams {
    decoderType?: DecoderType;
}

const NoReports = () => (
    <Center>
        <Text c="dimmed" size="xl">
            No reports generated
        </Text>
    </Center>
);

export const ReportContainer: FC<ReportContainerProps> = ({
    application,
    descending = true,
    epochIndex,
    inputIndex,
    limit,
    offset = 0,
    decoderType = "raw",
}) => {
    const [newOffset, setNewOffset] = useState<number>(offset);
    const {
        data: result,
        isLoading,
        error,
    } = useReports({
        application,
        epochIndex,
        inputIndex,
        descending,
        limit,
        offset: newOffset,
    });

    if (isLoading) {
        return (
            <Card>
                <Center>
                    <Text c="dimmed">Checking for reports...</Text>
                </Center>
            </Card>
        );
    }

    if (error) {
        return <ListFetchError message={content.global.error.fetchReports} />;
    }

    if (!result || result.data.length === 0) {
        return <NoReports />;
    }

    return (
        <ReportList
            decoderType={decoderType}
            reports={result.data}
            pagination={result.pagination}
            onPaginationChange={setNewOffset}
        />
    );
};
