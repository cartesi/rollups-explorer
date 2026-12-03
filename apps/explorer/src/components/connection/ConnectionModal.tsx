"use client";
import { Modal, Text } from "@mantine/core";
import { isNil } from "ramda";
import type { FC } from "react";
import { content } from "../../content";
import ConnectionPanel from "./ConnectionPanel";
import ConnectionWelcome from "./ConnectionWelcome";
import { useNodeConnection, useShowConnectionModal } from "./hooks";

const ConnectionModal: FC = () => {
    const showModal = useShowConnectionModal();
    const { closeConnectionModal, getSelectedConnection } = useNodeConnection();
    const selectedConnection = getSelectedConnection();

    if (isNil(selectedConnection)) {
        return (
            <ConnectionWelcome
                opened={showModal}
                onClose={closeConnectionModal}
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
