import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider } from 'react-router'
import { AuthProvider } from '@/auth/AuthProvider'
import { DirectionRoot } from '@/i18n/DirectionRoot'
import './index.css'
import './i18n'
import { queryClient } from '@/api/queryClient'
import { router } from '@/router'

createRoot(document.getElementById('root')!).render(
    <StrictMode>
        <DirectionRoot>
            <QueryClientProvider client={queryClient}>
                <AuthProvider>
                    <RouterProvider router={router} />
                </AuthProvider>
            </QueryClientProvider>
        </DirectionRoot>
    </StrictMode>,
)
