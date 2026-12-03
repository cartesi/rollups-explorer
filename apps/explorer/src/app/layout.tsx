import { ColorSchemeScript, mantineHtmlProps } from "@mantine/core";
import "@mantine/core/styles.css";
// prettier-ignore code-highlight styles must be imported after the core.
import "@mantine/code-highlight/styles.css";
import "@mantine/notifications/styles.css";
import "@cartesi/brand/styles.css";
import "@fontsource/inter/latin-500.css";
import { Analytics } from "@vercel/analytics/react";
import type { FC, ReactNode } from "react";
import { StrictMode } from "react";
import Layout from "../components/layout/Layout";
import { Providers } from "../providers/Providers";

interface RootLayoutProps {
    children: ReactNode;
}

const RootLayout: FC<RootLayoutProps> = ({ children }) => {
    return (
        <html lang="en" {...mantineHtmlProps}>
            <head>
                <ColorSchemeScript defaultColorScheme="auto" />
            </head>
            <body>
                <StrictMode>
                    <Providers>
                        <Layout>{children}</Layout>
                    </Providers>
                    <Analytics />
                </StrictMode>
            </body>
        </html>
    );
};

export default RootLayout;
