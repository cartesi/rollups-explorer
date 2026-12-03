import type { Meta, StoryObj } from "@storybook/nextjs";
import { createRpcHandler, STORIES_RPC_URL } from "../../stories/util";

/**
 * No connection is selected, so the connection provider holds back the page
 * and opens the welcome itself, as the app does at startup.
 */
const meta = {
    title: "Pages/Connection Welcome",
    parameters: { withoutConnection: true },
    render: () => <></>,
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const mockedNode = [
    createRpcHandler("http://127.0.0.1:10011/rpc", {
        cartesi_getNodeInfo: {
            data: {
                chain_id: "0x7a69",
                version: "2.0.0-beta.1",
                default_block: "finalized",
            },
        },
    }),
    createRpcHandler(STORIES_RPC_URL, {
        eth_chainId: "0x7a69",
        eth_blockNumber: "0x2a",
    }),
];

/** Type http://127.0.0.1:10011/rpc as the URL: the mocked beta.1 node on chain 31337 and its chain RPC both answer. */
export const NoConnection: Story = {
    parameters: {
        msw: {
            handlers: mockedNode,
        },
    },
};

/** Saved connections, none marked as preferred: the welcome opens on Manage with a hint. */
export const NoneSelected: Story = {
    parameters: {
        msw: { handlers: mockedNode },
        savedConnections: [
            {
                id: 1,
                name: "local-node",
                url: "http://127.0.0.1:10011/rpc",
                version: "2.0.0-beta.1",
                chain: { id: 31337, rpcUrl: STORIES_RPC_URL },
                isDeletable: true,
                isPreferred: false,
                timestamp: Date.now(),
                type: "user",
            },
        ],
    },
};
