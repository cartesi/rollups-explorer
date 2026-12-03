"use client";
import { ScrollArea, SegmentedControl, Stack } from "@mantine/core";
import { isEmpty, isNotNil } from "ramda";
import { Activity, useEffect, useRef, type FC } from "react";
import { content } from "../../content";
import CenteredText from "../CenteredText";
import ConnectionForm from "./ConnectionForm";
import ConnectionView from "./ConnectionView";
import { useConnectionModalMode, useNodeConnection } from "./hooks";
import type { ViewControl } from "./types";

const connectionListMaxHeight = 380;

/**
 * Switch between managing the saved connections and creating a new one.
 */
const ConnectionPanel: FC = () => {
    const viewMode = useConnectionModalMode();
    const { listConnections, getSelectedConnection, changeViewMode } =
        useNodeConnection();
    const selectedConnection = getSelectedConnection();
    const viewport = useRef<HTMLDivElement>(null);
    const connections = listConnections();
    const hasConnections = !isEmpty(connections);

    useEffect(() => {
        viewport.current?.scrollTo({
            top: 0,
            behavior: "smooth",
        });
    }, [selectedConnection?.timestamp]);

    return (
        <>
            <SegmentedControl
                value={viewMode}
                onChange={(value) => changeViewMode(value as ViewControl)}
                data={[
                    { value: "manage", label: content.connection.manageTxt },
                    { value: "create", label: content.connection.createTxt },
                ]}
            />

            <Activity mode={viewMode === "manage" ? "visible" : "hidden"}>
                <Stack py="lg" mah={connectionListMaxHeight}>
                    <ScrollArea.Autosize
                        viewportRef={viewport}
                        mah={connectionListMaxHeight}
                        type="scroll"
                        scrollbars="y"
                        offsetScrollbars
                    >
                        <Stack gap="sm" py="xs">
                            {isNotNil(selectedConnection) && (
                                <ConnectionView
                                    connection={selectedConnection}
                                    key={selectedConnection.id}
                                />
                            )}
                            {connections.map((connection) => (
                                <ConnectionView
                                    key={connection.id}
                                    connection={connection}
                                    hideIfSelected
                                />
                            ))}
                            {!hasConnections && (
                                <CenteredText
                                    key={"no-connections-manage-view"}
                                    text={content.connection.noConnectionsTxt}
                                    cardProps={{
                                        shadow: "sm",
                                    }}
                                />
                            )}
                        </Stack>
                    </ScrollArea.Autosize>
                </Stack>
            </Activity>

            <Stack py="lg">
                {viewMode === "create" && (
                    <ConnectionForm
                        onConnectionSaved={() => changeViewMode("manage")}
                    />
                )}
            </Stack>
        </>
    );
};

export default ConnectionPanel;
