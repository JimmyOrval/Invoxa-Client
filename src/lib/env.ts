function required(name: string, value: string | undefined): string {
    if (!value) {
        throw new Error(
            `Missing environment variable ${name}. Copy .env.example to .env.local and fill it in.`,
        )
    }
    return value
}

// Optional: minutes of inactivity before the automatic sign-out. Defaults to 15.
function idleTimeoutMinutes(value: string | undefined): number {
    if (value === undefined || value.trim() === '') return 15
    const minutes = Number(value)
    if (!Number.isFinite(minutes) || minutes <= 0) {
        throw new Error(
            `Invalid environment variable VITE_IDLE_TIMEOUT_MINUTES: "${value}". Use a positive number of minutes, for example 15.`,
        )
    }
    return minutes
}

export const env = {
    apiBaseUrl: required('VITE_API_BASE_URL', import.meta.env.VITE_API_BASE_URL),
    idleTimeoutMinutes: idleTimeoutMinutes(import.meta.env.VITE_IDLE_TIMEOUT_MINUTES),
    firebase: {
        apiKey: required('VITE_FIREBASE_API_KEY', import.meta.env.VITE_FIREBASE_API_KEY),
        authDomain: required('VITE_FIREBASE_AUTH_DOMAIN', import.meta.env.VITE_FIREBASE_AUTH_DOMAIN),
        projectId: required('VITE_FIREBASE_PROJECT_ID', import.meta.env.VITE_FIREBASE_PROJECT_ID),
        appId: required('VITE_FIREBASE_APP_ID', import.meta.env.VITE_FIREBASE_APP_ID),
    },
}