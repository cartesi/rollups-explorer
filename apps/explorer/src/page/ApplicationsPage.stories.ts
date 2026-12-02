import type { Meta, StoryObj } from "@storybook/nextjs";
import { content } from "../content";
import { applications } from "../stories/data";
import { ApplicationsPage } from "./ApplicationsPage";

const meta = {
    title: "Pages/Applications",
    component: ApplicationsPage,
    tags: ["autodocs"],
} satisfies Meta<typeof ApplicationsPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    args: {
        applications,
    },
};

export const FetchError: Story = {
    args: {
        applications: [],
        error: content.global.error.fetchApplications,
    },
};
