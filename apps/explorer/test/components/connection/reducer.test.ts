import { describe, expect, it } from "vitest";
import { initState } from "../../../src/components/connection/ConnectionContexts";
import reducer from "../../../src/components/connection/reducer";
import type { Repository } from "../../../src/components/connection/types";

const state = {
    ...initState({} as Repository),
    fetching: false,
    showConnectionModal: true,
};

describe("connection reducer", () => {
    it("should close the modal when the first connection is selected", () => {
        const next = reducer(state, {
            type: "set_selected_connection",
            payload: { id: 1 },
        });

        expect(next.selectedConnection).toBe(1);
        expect(next.showConnectionModal).toBe(false);
    });

    it("should keep the modal open when switching connections", () => {
        const next = reducer(
            { ...state, selectedConnection: 1 },
            { type: "set_selected_connection", payload: { id: 2 } },
        );

        expect(next.selectedConnection).toBe(2);
        expect(next.showConnectionModal).toBe(true);
    });
});
