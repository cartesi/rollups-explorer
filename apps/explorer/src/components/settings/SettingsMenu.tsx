"use client";
import {
    ActionIcon,
    Menu,
    useMantineTheme,
    type ActionIconProps,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import type { FC } from "react";
import { TbSettings } from "react-icons/tb";
import { ThemeToggle } from "../ThemeToggle";
import { ConnectionSettings } from "./ConnectionSettings";
import classes from "./Menu.module.css";

interface SettingsMenuProps {
    buttonSize?: ActionIconProps["size"];
}

const SettingsMenu: FC<SettingsMenuProps> = ({ buttonSize = "input-sm" }) => {
    const theme = useMantineTheme();
    const [opened, handlers] = useDisclosure(false);

    return (
        <Menu
            opened={opened}
            onClose={handlers.close}
            onDismiss={handlers.close}
            withArrow
            arrowSize={13}
            closeOnItemClick={false}
            withOverlay={false}
            classNames={{ item: classes.item }}
        >
            <Menu.Target>
                <ActionIcon
                    aria-label="Application settings menu"
                    size={buttonSize}
                    onClick={(evt) => {
                        evt.stopPropagation();
                        evt.preventDefault();
                        handlers.toggle();
                    }}
                >
                    <TbSettings size={theme.other.mdIconSize} />
                </ActionIcon>
            </Menu.Target>

            <Menu.Dropdown miw="18rem">
                <Menu.Label>Connection</Menu.Label>
                <Menu.Item component="div">
                    <ConnectionSettings onClick={handlers.close} />
                </Menu.Item>
                <Menu.Divider />
                <Menu.Item component="div">
                    <ThemeToggle />
                </Menu.Item>
            </Menu.Dropdown>
        </Menu>
    );
};

export default SettingsMenu;
