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