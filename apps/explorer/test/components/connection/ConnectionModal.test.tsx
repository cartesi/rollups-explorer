import { beforeEach, describe, expect, it, vi } from "vitest";
import ConnectionModal from "../../../src/components/connection/ConnectionModal";
import { content } from "../../../src/content";
import { render, screen } from "../../test-utils";

const mocks = vi.hoisted(() => ({
    getSelectedConnection: vi.fn(),
    listConnections: vi.fn(),
}));

vi.mock("../../../src/components/connection/hooks", () => ({
    useShowConnectionModal: () => true,
    useNodeConnection: () => ({
        closeConnectionModal: vi.fn(),
        getSelectedConnection: mocks.getSelectedConnection,
        listConnections: mocks.listConnections,
    }),
}));

vi.mock("../../../src/components/connection/ConnectionPanel", () => ({
    default: () => <div data-testid="connection-panel" />,
}));

const text = content.connection.welcome;

describe("ConnectionModal", () => {
    beforeEach(() => {
        mocks.getSelectedConnection.mockReset();
        mocks.listConnections.mockReturnValue([]);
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
            screen.getByRole("dialog", { name: text.eyebrowTxt }),
        ).toBeInTheDocument();
        expect(
            screen.queryByText(content.connection.modalTitle),
        ).not.toBeInTheDocument();
        expect(screen.queryByText(text.selectHintTxt)).not.toBeInTheDocument();
    });

    it("should hint at the preferred connection when a supported one is saved", () => {
        mocks.getSelectedConnection.mockReturnValue(null);
        mocks.listConnections.mockReturnValue([
            { id: 1, version: "2.0.0-beta.1" },
        ]);

        render(<ConnectionModal />);

        expect(screen.getByText(text.selectHintTxt)).toBeInTheDocument();
    });

    it("should not hint when every saved connection is unsupported", () => {
        mocks.getSelectedConnection.mockReturnValue(null);
        mocks.listConnections.mockReturnValue([
            { id: 1, version: "2.0.0-alpha.14" },
        ]);

        render(<ConnectionModal />);

        expect(screen.queryByText(text.selectHintTxt)).not.toBeInTheDocument();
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
