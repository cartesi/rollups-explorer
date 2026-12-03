/**
 * Generic messages that can be used across the application.
 */
export const globalMessages = {
    alert: {
        error: "Error!",
        success: "Success!",
        warning: "Warning!",
        info: "Info!",
        reminder: "Remember!",
    },
    error: {
        generic: "Something went wrong.",
        responseTooLarge:
            "The node could not return this page because it is too large. Try a smaller page size.",
        fetchApplications: "Could not fetch the applications.",
        fetchInputs: "Could not fetch the inputs.",
        fetchOutputs: "Could not fetch the outputs.",
        fetchReports: "Could not fetch the reports.",
    },
    format: {
        short: "Short format",
        long: "Long format",
    },
    decoded: {
        show: "Show Decoded",
        hide: "Hide Decoded",
    },
    btn: {
        send: "Send",
        cancel: "Cancel",
        confirm: "Confirm",
        close: "Close",
        connectWallet: "Connect Wallet",
    },
    application: {
        address: "Application Address",
    },
    colorScheme: {
        label: "Theme",
        light: "Light",
        dark: "Dark",
        auto: "System",
    },
    pageSize: {
        ariaLabel: "Quantity of items per page",
        optionTxt: (limit: number) => `Show ${limit} items per page`,
    },
    toTxt: "to",
    summary: {
        showMoreTxt: (count: number) => `Show ${count} more counters`,
        hideTxt: "Hide extra counters",
    },
} as const;
