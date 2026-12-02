import { RpcRequestError, UnknownRpcError } from "viem";
import { describe, expect, it } from "vitest";
import { content } from "../../src/content";
import {
    hasRpcErrorCode,
    listErrorMessage,
    responseSizeLimitExceeded,
    retryQuery,
} from "../../src/lib/rpcErrors";

const nodeError = (code: number) =>
    new RpcRequestError({
        body: {},
        url: "http://127.0.0.1:10011/rpc",
        error: { code, message: "Response size limit exceeded" },
    });

describe("rpcErrors", () => {
    describe("hasRpcErrorCode", () => {
        it("should find the code on the error viem throws", () => {
            expect(
                hasRpcErrorCode(
                    nodeError(responseSizeLimitExceeded),
                    responseSizeLimitExceeded,
                ),
            ).toBe(true);
        });

        it("should find the code in the error that caused it", () => {
            expect(
                hasRpcErrorCode(
                    new UnknownRpcError(nodeError(responseSizeLimitExceeded)),
                    responseSizeLimitExceeded,
                ),
            ).toBe(true);
        });

        it("should not match another code", () => {
            expect(
                hasRpcErrorCode(nodeError(-32603), responseSizeLimitExceeded),
            ).toBe(false);
        });

        it("should not match a value that is not an error", () => {
            expect(
                hasRpcErrorCode(
                    { code: responseSizeLimitExceeded },
                    responseSizeLimitExceeded,
                ),
            ).toBe(false);
        });
    });

    describe("retryQuery", () => {
        it("should retry other errors up to three times", () => {
            expect(retryQuery(0, nodeError(-32603))).toBe(true);
            expect(retryQuery(2, nodeError(-32603))).toBe(true);
            expect(retryQuery(3, nodeError(-32603))).toBe(false);
        });

        it("should not retry a response too large for the node", () => {
            expect(retryQuery(0, nodeError(responseSizeLimitExceeded))).toBe(
                false,
            );
        });
    });

    describe("listErrorMessage", () => {
        const fallback = content.global.error.fetchInputs;

        it("should return nothing without an error", () => {
            expect(listErrorMessage(null, fallback)).toBeUndefined();
        });

        it("should hint at a smaller page when the response is too large", () => {
            expect(
                listErrorMessage(
                    nodeError(responseSizeLimitExceeded),
                    fallback,
                ),
            ).toBe(content.global.error.responseTooLarge);
        });

        it("should fall back for any other error", () => {
            expect(listErrorMessage(new Error("offline"), fallback)).toBe(
                fallback,
            );
        });
    });
});
