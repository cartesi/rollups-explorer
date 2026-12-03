"use client";
import {
    Group,
    SegmentedControl,
    useMantineColorScheme,
    type MantineColorScheme,
} from "@mantine/core";
import type { FC } from "react";
import type { IconType } from "react-icons";
import { TbDeviceDesktop, TbMoon, TbSun } from "react-icons/tb";
import { content } from "../content";

const text = content.global.colorScheme;

const options: { value: MantineColorScheme; label: string; Icon: IconType }[] =
    [
        { value: "light", label: text.light, Icon: TbSun },
        { value: "dark", label: text.dark, Icon: TbMoon },
        { value: "auto", label: text.auto, Icon: TbDeviceDesktop },
    ];

/**
 * Choose light or dark mode, or follow the system setting.
 */
export const ThemeToggle: FC = () => {
    const { colorScheme, setColorScheme } = useMantineColorScheme();

    return (
        <SegmentedControl
            aria-label={text.label}
            fullWidth
            value={colorScheme}
            onChange={(value) => setColorScheme(value as MantineColorScheme)}
            data={options.map(({ value, label, Icon }) => ({
                value,
                label: (
                    <Group gap={4} justify="center" wrap="nowrap">
                        <Icon />
                        {label}
                    </Group>
                ),
            }))}
        />
    );
};
