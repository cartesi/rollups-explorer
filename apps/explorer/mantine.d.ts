import * as core from "@mantine/core";

type ExtendedCustomColors =
    | "cartesi"
    | "cartesiTeal"
    | "cartesiCyan"
    | "open"
    | "disputed"
    | "closed"
    | "finalized"
    | "info"
    | "warning"
    | "foreclosed"
    | core.DefaultMantineColor;
declare module "@mantine/core" {
    export { core };

    /**
     * Making it optional as default values to the
     * declared interface members are added in the theme.
     */
    export interface SpoilerProps extends core.SpoilerProps {
        hideLabel?: core.SpoilerProps["hideLabel"];
        showLabel?: core.SpoilerProps["showLabel"];
    }
    export interface MantineThemeOther {
        xlgIconSize: number;
        lgIconSize: number;
        mdIconSize: number;
        smIconSize: number;
        xsIconSize: number;
        zIndexXS: number;
        zIndexSM: number;
        zIndexMD: number;
        zIndexLG: number;
        zIndexXL: number;
    }

    export interface MantineThemeColorsOverride {
        colors: Record<ExtendedCustomColors, core.MantineColorsTuple>;
    }
}
