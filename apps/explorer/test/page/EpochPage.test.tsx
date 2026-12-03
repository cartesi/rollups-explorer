import type { Application, Input } from "@cartesi/client";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { content } from "../../src/content";
import { EpochPage } from "../../src/page/EpochPage";
import { applications } from "../../src/stories/data";
import { createDepositInput } from "../../src/stories/deposits";
import { createTournament } from "../../src/stories/prt";
import { createApplication, fireEvent, render, screen } from "../test-utils";

const push = vi.hoisted(() => vi.fn());

vi.mock("next/navigation", () => ({
    usePathname: () => "/apps/app/epochs/3",
    useRouter: () => ({ push }),
    useSearchParams: () => new URLSearchParams(),
}));

vi.mock("../../src/components/input/InputCard", () => ({
    InputCard: ({ input, footer }: { input: Input; footer?: ReactNode }) => (
        <div data-testid="input-card">
            {input.index.toString()}
            {footer}
        </div>
    ),
}));

vi.mock("../../src/components/refund/RefundDepositAction", () => ({
    RefundDepositAction: () => <div data-testid="refund-action" />,
}));

const foreclosed = {
    ...createApplication(),
    consensusType: "PRT",
    forecloseBlock: 15498n,
    forecloseTransaction:
        "0x0000000000000000000000000000000000000000000000000000000000000012",
} satisfies Application;

const epoch = applications[0].epochs[3];

const application = {
    ...createApplication(),
    consensusType: "PRT",
} satisfies Application;

describe("EpochPage", () => {
    it("should show the inputs error in place of the input list", () => {
        render(
            <EpochPage
                limit={50}
                application={application}
                epoch={epoch}
                inputs={[]}
                inputsError={content.global.error.responseTooLarge}
            />,
        );

        expect(
            screen.getByText(content.global.error.responseTooLarge),
        ).toBeInTheDocument();
        expect(screen.queryByText("no inputs.")).not.toBeInTheDocument();
    });

    it("should change the page size and go back to the first page", () => {
        render(
            <EpochPage
                application={application}
                epoch={epoch}
                inputs={[]}
                limit={50}
            />,
        );

        fireEvent.click(
            screen.getByRole("textbox", {
                name: content.global.pageSize.ariaLabel,
            }),
        );
        fireEvent.click(
            screen.getByRole("option", {
                name: content.global.pageSize.optionTxt(10),
            }),
        );

        expect(push).toHaveBeenCalledWith("/apps/app/epochs/3?lv=10&offset=0", {
            scroll: false,
        });
    });

    it("should flag the epoch as disputed while root matches are active", () => {
        render(
            <EpochPage
                limit={50}
                application={application}
                epoch={epoch}
                inputs={[]}
                tournament={createTournament({
                    baseCycle: 0n,
                    log2step: 2n,
                    height: 3n,
                    snapshot: { standing: "MATCHES_ACTIVE" },
                })}
            />,
        );

        expect(screen.getByText("disputed")).toBeInTheDocument();
        expect(
            screen.getByText("Input #0 · mcycle 0 · ucycle 0 – 31"),
        ).toBeInTheDocument();
    });

    it("should not flag the epoch once the root tournament has no matches", () => {
        render(
            <EpochPage
                limit={50}
                application={application}
                epoch={epoch}
                inputs={[]}
                tournament={createTournament({
                    snapshot: { standing: "AWAITING_CLOSURE" },
                })}
            />,
        );

        expect(screen.queryByText("disputed")).not.toBeInTheDocument();
    });

    it("should offer the refund on deposits of a foreclosed application", () => {
        render(
            <EpochPage
                limit={50}
                application={foreclosed}
                epoch={{ ...epoch, status: "CLAIM_FORECLOSED" }}
                inputs={[createDepositInput({ epochIndex: epoch.index })]}
            />,
        );

        expect(screen.getByTestId("refund-action")).toBeInTheDocument();
    });

    it("should not offer the refund on an epoch accepted before foreclosure", () => {
        render(
            <EpochPage
                limit={50}
                application={foreclosed}
                epoch={{ ...epoch, status: "CLAIM_ACCEPTED" }}
                inputs={[createDepositInput({ epochIndex: epoch.index })]}
            />,
        );

        expect(screen.getByTestId("input-card")).toBeInTheDocument();
        expect(screen.queryByTestId("refund-action")).not.toBeInTheDocument();
    });

    it("should not mention refunds for an application that is not foreclosed", () => {
        render(
            <EpochPage
                limit={50}
                application={application}
                epoch={epoch}
                inputs={[createDepositInput({ epochIndex: epoch.index })]}
            />,
        );

        expect(screen.getByTestId("input-card")).toBeInTheDocument();
        expect(screen.queryByTestId("refund-action")).not.toBeInTheDocument();
    });
});
