import type { Meta, StoryObj } from "@storybook/nextjs";
import * as OutputCardStories from "../components/output/OutputCard.stories";
import { content } from "../content";
import { OutputsPage } from "./OutputsPage";

const meta = {
    title: "Pages/Outputs",
    component: OutputsPage,
    tags: ["autodocs"],
} satisfies Meta<typeof OutputsPage>;

export default meta;
type Story = StoryObj<typeof meta>;

const outputs = [
    OutputCardStories.ExecutedVoucher.args.output,
    OutputCardStories.ExecutableVoucher.args.output,
    OutputCardStories.Notice.args.output,
];

export const Default: Story = {
    args: {
        application: OutputCardStories.ExecutedVoucher.args.application,
        outputs: { data: outputs, isLoading: false },
        pagination: { limit: 10, offset: 0, totalCount: outputs.length },
    },
};

export const OutputsTooLarge: Story = {
    args: {
        ...Default.args,
        outputs: {
            data: [],
            isLoading: false,
            error: content.global.error.responseTooLarge,
        },
        pagination: { limit: 10, offset: 0, totalCount: 0 },
    },
};
