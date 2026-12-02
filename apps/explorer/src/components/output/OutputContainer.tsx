import type { ListOutputsParams } from "@cartesi/client";
import { useOutputs } from "@cartesi/react";
import { Card, Center, Text } from "@mantine/core";
import { useState, type FC } from "react";
import { content } from "../../content";
import { ListFetchError } from "../ListFetchError";
import type { DecoderType } from "../types";
import { OutputList } from "./OutputList";

interface OutputContainerProps extends ListOutputsParams {
    decoderType?: DecoderType;
}

const NoOutputs = () => (
    <Center>
        <Text c="dimmed" size="xl">
            No outputs generated
        </Text>
    </Center>
);

export const OutputContainer: FC<OutputContainerProps> = ({
    application,
    descending = true,
    inputIndex,
    epochIndex,
    limit = 50,
    outputType,
    offset = 0,
    voucherAddress,
    decoderType = "raw",
}) => {
    const [newOffSet, setNewOffset] = useState<number>(offset);
    const {
        data: result,
        isLoading,
        error,
    } = useOutputs({
        application,
        epochIndex,
        inputIndex,
        outputType,
        voucherAddress,
        limit,
        offset: newOffSet,
        descending,
    });

    if (isLoading) {
        return (
            <Card>
                <Center>
                    <Text c="dimmed">Checking for outputs...</Text>
                </Center>
            </Card>
        );
    }

    if (error) {
        return <ListFetchError message={content.global.error.fetchOutputs} />;
    }

    if (!result || result.data.length === 0) {
        return <NoOutputs />;
    }

    return (
        <OutputList
            application={application}
            outputs={result.data}
            pagination={result.pagination}
            decoderType={decoderType}
            onPaginationChange={(nextOffset) => {
                setNewOffset(nextOffset);
            }}
        />
    );
};
