import { auth } from '@/auth/firebase'
import { env } from '@/lib/env'
import { ApiError, toApiError } from './errors'

type QueryValue = string | number | boolean | null | undefined

type RequestOptions = {
    method?: 'GET' | 'POST' | 'PUT'
    query?: Record<string, QueryValue>
    body?: unknown // sent as JSON
    formData?: FormData // sent as multipart (upload); the browser sets the boundary
}

async function send(path: string, options: RequestOptions = {}): Promise<Response> {
    const user = auth.currentUser
    if (!user) {
        throw new ApiError('UNAUTHORIZED', 401, 'Not signed in')
    }
    const token = await user.getIdToken() // the SDK refreshes it when needed

    const url = new URL(path, env.apiBaseUrl)
    for (const [key, value] of Object.entries(options.query ?? {})) {
        if (value !== undefined && value !== null && value !== '') {
            url.searchParams.set(key, String(value))
        }
    }

    const headers: Record<string, string> = { Authorization: `Bearer ${token}` }
    let body: BodyInit | undefined
    if (options.formData) {
        body = options.formData
    } else if (options.body !== undefined) {
        headers['Content-Type'] = 'application/json'
        body = JSON.stringify(options.body)
    }

    let response: Response
    try {
        response = await fetch(url, { method: options.method ?? 'GET', headers, body })
    } catch {
        throw new ApiError('NETWORK_ERROR', 0, 'Network error')
    }

    if (!response.ok) throw await toApiError(response)
    return response
}

// JSON in, JSON out. 204 (no body) resolves to undefined.
export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
    const response = await send(path, options)
    if (response.status === 204) return undefined as T
    const text = await response.text()
    return (text ? JSON.parse(text) : undefined) as T
}

// The scan: an <img>/<iframe> cannot send a bearer header, so fetch it as a blob.
// The caller turns it into URL.createObjectURL(blob) and must revoke it on unmount.
export async function apiBlob(path: string): Promise<Blob> {
    const response = await send(path)
    return response.blob()
}