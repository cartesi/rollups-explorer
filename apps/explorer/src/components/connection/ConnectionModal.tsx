"use client";
import { Modal, Text } from "@mantine/core";
import { isNil } from "ramda";
import type { FC } from "react";
import { content } from "../../content";
import { checkNodeVersion } from "../../lib/supportedRollupsNode";
import ConnectionPanel from "./ConnectionPanel";
import ConnectionWelcome from "./ConnectionWelcome";
import { useNodeConnection, useShowConnectionModal } from "./hooks";

const ConnectionModal: FC = () => {
    const showModal = useShowConnectionModal();
    const { closeConnectionModal, getSelectedConnection, listConnections } =
        useNodeConnection();
    const selectedConnection = getSelectedConnection();

    if (isNil(selectedConnection)) {
        const hasSupportedConnection = listConnections().some(
            (connection) =>
                checkNodeVersion(connection.version).status === "supported",
        );

        return (
            <ConnectionWelcome
                opened={showModal}
                onClose={closeConnectionModal}
                hint={
                    hasSupportedConnection
                        ? content.connection.welcome.selectHintTxt
                        : undefined
                }
            >
                <ConnectionPanel />
            </ConnectionWelcome>
        );
    }

    return (
        <Modal
            size="xl"
            opened={showModal}
            onClose={closeConnectionModal}
            closeOnClickOutside={false}
            closeOnEscape={false}
            title={
                <Text tt="uppercase" fw="bold" size="lg">
                    {content.connection.modalTitle}
                </Text>
            }
        >
            <ConnectionPanel />
        </Modal>
    );
};

export default ConnectionModal;
