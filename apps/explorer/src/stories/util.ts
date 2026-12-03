import type {
    Match,
    MatchAdvanced,
    Tournament,
    WinnerCommitment,
} from "@cartesi/client";
import { http, HttpResponse } from "msw";
import {
    concat,
    encodeAbiParameters,
    hexToNumber,
    keccak256,
    numberToHex,
    slice,
    toBytes,
    type Address,
    type Hash,
    type Hex,
} from "viem";
import type { Claim } from "../components/types";
import { createMatch } from "./prt";

/**
 * Create a pseudo-random number generator from a seed
 * @param seed seed for the generator
 * @returns pseudo-random number generator
 */
export function mulberry32(seed: number) {
    return function () {
        seed |= 0;
        seed = (seed + 0x6d2b79f5) | 0;
        let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

/**
 * Create a claim with a hash and parent claims
 * @param i number to generate hash from
 * @param args numbers to generate parent claims from
 * @returns claim with a hash and parent claims
 */
export const claim = (i: number, ...args: number[]): Claim => ({
    hash: keccak256(toBytes(i)),
    parentClaims: args.map((i) => keccak256(toBytes(i))),
});

/**
 * Return a number between 0 and 1 from a hex value.
 * @param value hex value with arbitrary length
 * @returns number between 0 and 1
 */
const hexToFraction = (value: Hex): number => {
    const l = slice(value, 0, 1);
    const n = hexToNumber(l);
    return n / 256;
};

/**
 * Generate a random winner for a match, 20% chance of undefined, 40% chance of 1, 40% chance of 2
 * @returns
 */
const randomWinner = (claim1: Hash, claim2: Hash): WinnerCommitment => {
    const r = hexToFraction(keccak256(concat([claim1, claim2])));
    if (r < 0.2) return "NONE";
    if (r < 0.6) return "ONE";
    return "TWO";
};

/**
 * Create a pseudo-random list of ranges that bisect the given range n times
 * @param range range to bisect
 * @param n number of ranges to create
 * @returns list of ranges
 */
export const randomBisections = (n: number, seed: number = 0): (0 | 1)[] => {
    // initialize the random number generator
    const rand = mulberry32(seed);

    // initialize the list of ranges
    const ranges: (0 | 1)[] = [];

    // create the ranges
    for (let i = 0; i < n; i++) {
        // choose a random direction to bisect the range
        if (rand() < 0.5) {
            ranges.push(0);
        } else {
            ranges.push(1);
        }
    }
    // remove the first range, which is the original range
    return ranges;
};

/**
 * A match has an id, check [solidity code reference]{@link https://github.com/cartesi/dave/blob/feat/experiment-dave-ui/prt/contracts/src/tournament/abstracts/Tournament.sol#L350}
 * This function is a reference implementation from this [solidity struct ID]{@link https://github.com/cartesi/dave/blob/feat/experiment-dave-ui/prt/contracts/src/tournament/libs/Match.sol#L40}
 * used on dave PRT's solidity contracts.
 * @param claimOne  claim1 hash
 * @param claimTwo  claim2 hash
 * @returns {Hex}
 */
export const generateMatchID = (claimOne: Hex, claimTwo: Hex) => {
    const abiEncodedClaims = encodeAbiParameters(
        [{ type: "bytes32" }, { type: "bytes32" }],
        [claimOne, claimTwo],
    );

    return keccak256(abiEncodedClaims);
};

export const generateTournamentAddress = (n1: number, n2: number): Address => {
    //xxx handy cheat here...
    return slice(
        generateMatchID(
            numberToHex(n1, { size: 32 }),
            numberToHex(n2, { size: 32 }),
        ),
        0,
        20,
    );
};

/**
 * Create matches for a tournament
 * @param tournament Tournament to create matches for
 * @param claims Claims to create matches for
 * @returns Tournament with matches
 */
export const randomMatches = (
    timestamp: number,
    tournament: Tournament,
    claims: Hash[],
): Match[] => {
    const rng = mulberry32(0);

    const matches: Match[] = [];
    let danglingClaim: Hash | undefined = undefined;
    let claim = claims.shift();
    while (claim) {
        if (danglingClaim) {
            // create a match with the dangling claim
            const claim1 = danglingClaim;
            matches.push(
                createMatch({
                    idHash: generateMatchID(claim1, claim),
                    commitmentOne: claim1,
                    commitmentTwo: claim,
                    blockNumber: 1n,
                    createdAt: new Date(timestamp),
                    deletionBlockNumber: 0n,
                    deletionReason: "NOT_DELETED",
                    deletionTxHash: null,
                    epochIndex: 0n,
                    leftOfTwo:
                        "0x7b39d1c90850f72daa51599ec1ff041aa5b1eda8f6ef1d00ce853b8f89462002",
                    tournamentAddress: tournament.address,
                    txHash: "0x06ad8f0ce427010498fbb2388b432f6d578e4e1ffe5dbf20869629b09dcf0d70",
                    updatedAt: new Date(timestamp),
                    winnerCommitment: "NONE",
                }),
            );
            danglingClaim = undefined;
            timestamp++; // XXX: improve this timestamp increment
        } else {
            // assign the claim to the dangling slot
            danglingClaim = claim;
        }

        // get pending matches (without a winner) and pick one randomlly
        const pending = matches.filter(
            (match) => match.winnerCommitment === "NONE",
        );
        const match = pending[Math.floor(rng() * pending.length)];
        if (match) {
            // resolve a winner randomly
            const winner = randomWinner(
                match.commitmentOne,
                match.commitmentTwo,
            );
            match.winnerCommitment = winner;
            if (winner !== "NONE") {
                // assign the winner, and put the claim back to the list
                match.updatedAt = new Date(timestamp);
                timestamp++; // XXX: improve this timestamp incrementation
                claims.unshift(
                    winner === "ONE"
                        ? match.commitmentOne
                        : match.commitmentTwo,
                );
            }
        }

        claim = claims.shift();
    }

    if (danglingClaim) {
        tournament.snapshot = {
            ...tournament.snapshot,
            candidate: danglingClaim,
        };
    }

    // define tournament winner
    const pending = matches.filter(
        (match) => match.winnerCommitment === "NONE",
    );
    if (pending.length === 0) {
        // all matches are resolved, the winner is the last surviving claim
        const lastMatch = matches[matches.length - 1];
        const winner =
            lastMatch.winnerCommitment === "ONE"
                ? lastMatch.commitmentOne
                : lastMatch.commitmentTwo;
        tournament.snapshot = {
            ...tournament.snapshot,
            standing: tournament.level === 0n ? "ROOT_WINNER" : "INNER_WINNER",
            candidate: winner,
            winnerCommitment: winner,
        };
    }

    return matches;
};

/**
 * Use the record dates as the timestamps of the blocks the match events
 * happened in: advances, the match deletion and the sub-tournament creation.
 */
export const toBlockTimestamps = (
    advances: MatchAdvanced[],
    match?: Match,
    subTournament?: Tournament,
) =>
    new Map<bigint, number>([
        ...advances.map(
            (advance) =>
                [advance.blockNumber, advance.createdAt.getTime()] as const,
        ),
        ...(match?.deletionBlockNumber
            ? [[match.deletionBlockNumber, match.updatedAt.getTime()] as const]
            : []),
        ...(subTournament
            ? [
                  [
                      subTournament.startInstant,
                      subTournament.createdAt.getTime(),
                  ] as const,
              ]
            : []),
    ]);

export const STORIES_RPC_URL = "http://127.0.0.1:8545";

export type GenericJSONRPCRequest = {
    id: number | string | null;
    method: string;
    params?: unknown[] | Record<string, unknown>;
};

export const createMethodNotFoundResponse = (body: GenericJSONRPCRequest) =>
    HttpResponse.json({
        jsonrpc: "2.0",
        id: body.id,
        error: { code: -32601, message: "Method not found" },
    });

/**
 * Mock a JSON-RPC endpoint that answers the given methods with fixed results
 * and any other method with "method not found".
 */
export const createRpcHandler = (
    url: string,
    results: Record<string, unknown>,
) =>
    http.post(url, async ({ request }) => {
        const body = (await request.json()) as GenericJSONRPCRequest;
        return body.method in results
            ? HttpResponse.json({
                  jsonrpc: "2.0",
                  id: body.id,
                  result: results[body.method],
              })
            : createMethodNotFoundResponse(body);
    });

export const getMockResponse = (body: GenericJSONRPCRequest) => {
    // Mock response for the stories.
    // other values from body can be used to evaluate the response.
    switch (body.method) {
        case "eth_call":
            return HttpResponse.json({
                jsonrpc: "2.0",
                id: body.id,
                result: "0x00000000000000000000000088a2120b7068e78692c8fd12e751d610b6377e4d",
            });
        case "eth_getCode":
            return HttpResponse.json({
                jsonrpc: "2.0",
                id: body.id,
                result: "0x60806040526004361015610011575f80fd5b5f3560e01c806354fd4d50146100e25763d1660f991461002f575f80fd5b346100de5760603660031901126100de576004356001600160a01b038116908181036100de576024356001600160a01b038116908190036100de576020915f91826040518581019263a9059cbb60e01b8452602482015260443560448201526044815261009d606482610188565b51925af1156100d3575f513d6100ca5750803b155b6100b857005b635274afe760e01b5f5260045260245ffd5b600114156100b2565b6040513d5f823e3d90fd5b5f80fd5b346100de575f3660031901126100de57610152604051610103604082610188565b600781526630b6383430971b60c91b6020820152610160604051610128602082610188565b5f8152604051938493600385525f60208601525f604086015260a0606086015260a0850190610164565b908382036080850152610164565b0390f35b805180835260209291819084018484015e5f828201840152601f01601f1916010190565b90601f8019910116810190811067ffffffffffffffff8211176101aa57604052565b634e487b7160e01b5f52604160045260245ffdfea2646970667358221220ae403ff208dba97ef13fbcc7fc44d25ecf65924bd60d5f6193ca7543d170e1ee64736f6c634300081e0033",
            });
        default:
            return createMethodNotFoundResponse(body);
    }
};
