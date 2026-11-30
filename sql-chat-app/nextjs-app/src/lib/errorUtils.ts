type ErrorRecord = {
    message?: unknown;
    name?: unknown;
    code?: unknown;
    severity?: unknown;
    detail?: unknown;
    hint?: unknown;
};

function getErrorRecord(error: unknown): ErrorRecord {
    if (error instanceof Error) {
        return error as Error & ErrorRecord;
    }
    if (typeof error === "object" && error !== null) {
        return error as ErrorRecord;
    }
    return {};
}

export function getErrorMessage(error: unknown): string {
    const message = getErrorRecord(error).message;
    if (typeof message === "string") return message;
    if (typeof error === "string") return error;
    return "An unexpected error occurred.";
}

export function getErrorCode(error: unknown): string | undefined {
    const code = getErrorRecord(error).code;
    return typeof code === "string" ? code : undefined;
}

export function getErrorSeverity(error: unknown): string | undefined {
    const severity = getErrorRecord(error).severity;
    return typeof severity === "string" ? severity : undefined;
}

export function getErrorDetail(error: unknown): string | undefined {
    const detail = getErrorRecord(error).detail;
    return typeof detail === "string" ? detail : undefined;
}

export function getErrorHint(error: unknown): string | undefined {
    const hint = getErrorRecord(error).hint;
    return typeof hint === "string" ? hint : undefined;
}

export function getErrorName(error: unknown): string | undefined {
    if (error instanceof Error) return error.name;
    const name = getErrorRecord(error).name;
    return typeof name === "string" ? name : undefined;
}
