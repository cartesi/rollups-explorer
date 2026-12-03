"use client";
import { cartesiLogoDarkDataUri } from "@cartesi/brand/logos";
import {
    Button,
    Image,
    Modal,
    Paper,
    Stack,
    Text,
    Title,
    useMantineTheme,
} from "@mantine/core";
import type { FC, ReactNode } from "react";
import { content } from "../../content";
import classes from "./ConnectionWelcome.module.css";

const text = content.connection.welcome;

type ConnectionWelcomeProps = {
    opened: boolean;
    onClose: () => void;
    /** Extra guidance shown under the description. */
    hint?: string;
    /** The connection controls shown in the card. */
    children: ReactNode;
};

/**
 * Full-screen welcome shown while no connection is selected.
 */
const ConnectionWelcome: FC<ConnectionWelcomeProps> = ({
    opened,
    onClose,
    hint,
    children,
}) => {
    const theme = useMantineTheme();

    return (
        <Modal.Root
            fullScreen
            opened={opened}
            onClose={onClose}
            closeOnClickOutside={false}
            closeOnEscape={false}
        >
            <Modal.Overlay />
            {/* Without a title, Mantine leaves the dialog unnamed. */}
            <Modal.Content
                className={classes.content}
                aria-label={text.eyebrowTxt}
            >
                <Modal.Body>
                    <Stack
                        mih="100%"
                        py="xl"
                        align="center"
                        justify="center"
                        gap="xl"
                    >
                        <Image
                            src={cartesiLogoDarkDataUri}
                            alt="Cartesi"
                            h={theme.other.xlgIconSize}
                            w="auto"
                        />
                        <Stack align="center" gap="xs" maw={560} ta="center">
                            <Text size="xs" className={classes.eyebrow}>
                                {text.eyebrowTxt}
                            </Text>
                            <Title order={1} className={classes.accent}>
                                {text.taglineTxt}
                            </Title>
                            <Text className={classes.text}>
                                {text.descriptionTxt}
                            </Text>
                            {hint && (
                                <Text className={classes.accent}>{hint}</Text>
                            )}
                        </Stack>
                        <Paper
                            variant="brand"
                            radius="lg"
                            w="100%"
                            maw={640}
                            p="lg"
                        >
                            <Stack gap="md">
                                <Text
                                    size="xs"
                                    c="dimmed"
                                    className={classes.eyebrow}
                                >
                                    {text.connectionsTxt}
                                </Text>
                                {children}
                            </Stack>
                        </Paper>
                        <Button
                            component="a"
                            href={text.learnMoreUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            variant="outline"
                            color="cartesiCyan.8"
                        >
                            {text.learnMoreTxt}
                        </Button>
                    </Stack>
                </Modal.Body>
            </Modal.Content>
        </Modal.Root>
    );
};

export default ConnectionWelcome;
