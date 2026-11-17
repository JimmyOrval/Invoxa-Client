import { apiRequest } from './client'

export type UserRole = 'Admin' | 'Accountant'

export type CurrentUser = {
    userId: string
    displayName: string
    role: UserRole
}

export function getCurrentUser(): Promise<CurrentUser> {
    return apiRequest<CurrentUser>('/api/users/me')
}

export type UserListItem = {
    id: string
    displayName: string
    role: UserRole
    isActive: boolean
    createdAt: string
}

// GET /api/users (Admin only) -> list, ordered by name then id.
export function listUsers(): Promise<UserListItem[]> {
    return apiRequest<UserListItem[]>('/api/users')
}

// POST /api/users/{id}/activate (Admin only) -> 204. Already active = no-op.
export function activateUser(id: string): Promise<void> {
    return apiRequest<void>(`/api/users/${id}/activate`, { method: 'POST' })
}

// POST /api/users/{id}/deactivate (Admin only) -> 204. 409 if it is yourself.
export function deactivateUser(id: string): Promise<void> {
    return apiRequest<void>(`/api/users/${id}/deactivate`, { method: 'POST' })
}

export type CreateUserRequest = {
    firebaseUid: string
    displayName: string
    role: UserRole
}

// POST /api/users (Admin only) -> 201 { userId }.
export function createUser(request: CreateUserRequest): Promise<{ userId: string }> {
    return apiRequest<{ userId: string }>('/api/users', { method: 'POST', body: request })
}