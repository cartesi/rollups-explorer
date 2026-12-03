import { bondMessages } from "./bondMessages";
import { connectionMessages } from "./connectionMessages";
import { forecloseMessages } from "./forecloseMessages";
import { globalMessages } from "./globalMessages";
import { matchMessages } from "./matchMessages";
import { outputMessages } from "./outputMessages";
import { refundMessages } from "./refundMessages";
import { tournamentMessages } from "./tournamentMessages";
import { withdrawalMessages } from "./withdrawalMessages";

export const content = {
    bond: bondMessages,
    connection: connectionMessages,
    foreclose: forecloseMessages,
    global: globalMessages,
    match: matchMessages,
    output: outputMessages,
    refund: refundMessages,
    tournament: tournamentMessages,
    withdrawal: withdrawalMessages,
} as const;
