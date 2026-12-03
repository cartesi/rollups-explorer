import { beforeEach, describe, expect, it, vi } from "vitest";
import ConnectionModal from "../../../src/components/connection/ConnectionModal";
import { content } from "../../../src/content";
import { render, screen } from "../../test-utils";

const mocks = vi.hoisted(() => ({
    getSelectedConnection: vi.fn(),
}));

vi.mock("../../../src/components/connection/hooks", () => ({
    useShowConnectionModal: () => true,
    useNodeConnection: () => ({
        closeConnectionModal: vi.fn(),
        getSelectedConnection: mocks.getSelectedConnection,
    }),
}));

vi.mock("../../../src/components/connection/ConnectionPanel", () => ({
    default: () => <div data-testid="connection-panel" />,
}));

const text = content.connection.welcome;

describe("ConnectionModal", () => {
    beforeEach(() => {
        mocks.getSelectedConnection.mockReset();
    });

    it("should welcome the user while no connection is selected", () => {
        mocks.getSelectedConnection.mockReturnValue(null);

        render(<ConnectionModal />);

        expect(screen.getByText(text.taglineTxt)).toBeInTheDocument();
        expect(
            screen.getByRole("link", { name: text.learnMoreTxt }),
        ).toHaveAttribute("href", text.learnMoreUrl);
        expect(screen.getByTestId("connection-panel")).toBeInTheDocument();
        expect(
            screen.queryByText(content.connection.modalTitle),
        ).not.toBeInTheDocument();
    });

    it("should show the regular modal once a connection is selected", () => {
        mocks.getSelectedConnection.mockReturnValue({ id: 1 });

        render(<ConnectionModal />);

        expect(
            screen.getByText(content.connection.modalTitle),
        ).toBeInTheDocument();
        expect(screen.getByTestId("connection-panel")).toBeInTheDocument();
        expect(screen.queryByText(text.taglineTxt)).not.toBeInTheDocument();
    });
});
