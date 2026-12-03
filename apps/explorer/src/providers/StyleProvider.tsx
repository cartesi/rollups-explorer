import { MantineProvider } from "@mantine/core";
import { Notifications } from "@mantine/notifications";
import type { FC, PropsWithChildren } from "react";
import theme, { cssVariablesResolver } from "./theme";

export const StyleProvider: FC<PropsWithChildren> = ({ children }) => {
    return (
        <MantineProvider
            defaultColorScheme="auto"
            theme={theme}
            cssVariablesResolver={cssVariablesResolver}
        >
            <Notifications />
            {children}
        </MantineProvider>
    );
};
