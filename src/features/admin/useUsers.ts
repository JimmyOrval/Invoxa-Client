import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ApiError } from '@/api/errors'
import { activateUser, createUser, deactivateUser, listUsers } from '@/api/users'

export const usersKey = ['users'] as const

// staleTime 0: the list is refetched whenever the Admin page opens.
export function useUsers() {
    return useQuery({ queryKey: usersKey, queryFn: listUsers, staleTime: 0 })
}

export function useSetUserActive() {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: ({ id, active }: { id: string; active: boolean }) =>
            active ? activateUser(id) : deactivateUser(id),
        // The returned promise keeps the mutation pending until the new state is on screen.
        onSuccess: () => queryClient.invalidateQueries({ queryKey: usersKey }),
        onError: (error) => {
            // A stale list (user unknown, or the rule refused): show the real state.
            if (error instanceof ApiError && (error.code === 'NOT_FOUND' || error.code === 'BUSINESS_RULE')) {
                void queryClient.invalidateQueries({ queryKey: usersKey })
            }
        },
    })
}

export function useCreateUser() {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: createUser,
        onSuccess: () => queryClient.invalidateQueries({ queryKey: usersKey }),
    })
}