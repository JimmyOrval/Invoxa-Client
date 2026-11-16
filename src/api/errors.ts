export const ErrorCodes = {
    VALIDATION_ERROR: 'VALIDATION_ERROR',
    NOT_FOUND: 'NOT_FOUND',
    BUSINESS_RULE: 'BUSINESS_RULE',
    CONFIRMATION_REQUIRED: 'CONFIRMATION_REQUIRED',
    CONCURRENT_MODIFICATION: 'CONCURRENT_MODIFICATION',
    STORAGE_ERROR: 'STORAGE_ERROR',
    EXPLANATION_UNAVAILABLE: 'EXPLANATION_UNAVAILABLE',
    INTERNAL_SERVER_ERROR: 'INTERNAL_SERVER_ERROR',
    UNAUTHORIZED: 'UNAUTHORIZED',
    FORBIDDEN: 'FORBIDDEN',
} as const

export type ErrorCode = (typeof ErrorCodes)[keyof typeof ErrorCodes]

// Two codes the client invents: no response at all, or a body that is not our shape
// (for example ASP.NET's own model-binding error for an unparseable date).
export type ApiErrorCode = ErrorCode | 'NETWORK_ERROR' | 'UNKNOWN_ERROR'

export class ApiError extends Error {
    code: ApiErrorCode
    status: number
    traceId?: string
    details?: unknown

    constructor(
        code: ApiErrorCode,
        status: number,
        message: string,
        traceId?: string,
        details?: unknown,
    ) {
        super(message)
        this.name = 'ApiError'
        this.code = code
        this.status = status
        this.traceId = traceId
        this.details = details
    }
}

const knownCodes = new Set<string>(Object.values(ErrorCodes))

// Turns a failed response into an ApiError. Reads the body defensively: ASP.NET's JSON
// casing is assumed camelCase (errorCode) but PascalCase is accepted too (unverified guess,
// the smoke test in Snippet 10 shows the real casing for a success body, Verify step 7
// checks an error body).
export async function toApiError(response: Response): Promise<ApiError> {
    let body: Record<string, unknown> | null = null
    try {
        const text = await response.text()
        if (text) body = JSON.parse(text) as Record<string, unknown>
    } catch {
        body = null
    }

    const rawCode = body?.errorCode ?? body?.ErrorCode
    if (typeof rawCode === 'string' && knownCodes.has(rawCode)) {
        const message = body?.errorMessage ?? body?.ErrorMessage
        const traceId = body?.traceId ?? body?.TraceId
        return new ApiError(
            rawCode as ErrorCode,
            response.status,
            typeof message === 'string' ? message : rawCode,
            typeof traceId === 'string' ? traceId : undefined,
            body?.errors ?? body?.Errors,
        )
    }

    // ASP.NET's own model-binding failure (e.g. an unparseable date) is a ProblemDetails:
    // status 400, no errorCode, an `errors` object. Treat it as our VALIDATION_ERROR.
    if (response.status === 400 && body !== null && typeof body.errors === 'object' && body.errors !== null) {
        const traceId = body.traceId
        return new ApiError(
            'VALIDATION_ERROR',
            400,
            'HTTP 400',
            typeof traceId === 'string' ? traceId : undefined,
            body.errors,
        )
    }

    return new ApiError('UNKNOWN_ERROR', response.status, `HTTP ${response.status}`, undefined, body)
}

// The i18n key for an error; every code above has en and ar text (Snippet 8).
export function errorMessageKey(error: unknown): string {
    return error instanceof ApiError ? `errors.${error.code}` : 'errors.UNKNOWN_ERROR'
}