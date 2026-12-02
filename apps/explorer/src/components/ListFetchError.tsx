import { Card, Center, Text } from "@mantine/core";
import type { FC } from "react";

type Props = {
    message: string;
};

/**
 * Error shown in place of a list, inside a page that otherwise loaded.
 * When the whole page cannot load, the container renders
 * `DisplayContainerError` instead.
 */
export const ListFetchError: FC<Props> = ({ message }) => (
    <Card shadow="md">
        <Center>
            <Text c="red">{message}</Text>
        </Center>
    </Card>
);
