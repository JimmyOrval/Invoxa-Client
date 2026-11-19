import { createBrowserRouter, Navigate } from 'react-router'
import { RequireAuth, RequireGuest, RequireRole } from '@/auth/guards'
import { AppShell } from '@/components/AppShell'
import { PageLoading } from '@/components/PageLoading'
import { RouteError } from '@/components/RouteError'
import { NotFoundPage } from '@/routes/NotFoundPage'
import { SignInPage } from '@/routes/SignInPage'

// Page code is loaded when its route is first visited. The shell, guards, sign-in and the
// not-found page stay in the main bundle: they are small and needed on every load.
export const router = createBrowserRouter([
    { element: <RequireGuest />, children: [{ path: '/sign-in', element: <SignInPage /> }] },
    {
        element: <RequireAuth />,
        HydrateFallback: PageLoading,
        // Last line of defence: a crash in the shell itself.
        ErrorBoundary: RouteError,
        children: [
            {
                element: <AppShell />,
                children: [
                    {
                        // Pathless: catches a crashing page while the header and nav stay on screen.
                        ErrorBoundary: RouteError,
                        children: [
                            { index: true, element: <Navigate to="/documents" replace /> },
                            {
                                path: 'documents',
                                lazy: async () => ({
                                    Component: (await import('@/routes/DocumentsPage')).DocumentsPage,
                                }),
                            },
                            {
                                path: 'documents/:id',
                                lazy: async () => ({
                                    Component: (await import('@/routes/DocumentDetailPage')).DocumentDetailPage,
                                }),
                            },
                            {
                                path: 'upload',
                                lazy: async () => ({
                                    Component: (await import('@/routes/UploadPage')).UploadPage,
                                }),
                            },
                            {
                                path: 'cases',
                                lazy: async () => ({
                                    Component: (await import('@/routes/CasesPage')).CasesPage,
                                }),
                            },
                            {
                                path: 'cases/:id',
                                lazy: async () => ({
                                    Component: (await import('@/routes/CaseDetailPage')).CaseDetailPage,
                                }),
                            },
                            {
                                path: 'reports',
                                lazy: async () => ({
                                    Component: (await import('@/routes/ReportsPage')).ReportsPage,
                                }),
                            },
                            {
                                element: <RequireRole role="Admin" />,
                                children: [
                                    {
                                        path: 'admin',
                                        lazy: async () => ({
                                            Component: (await import('@/routes/AdminPage')).AdminPage,
                                        }),
                                    },
                                ],
                            },
                            { path: '*', element: <NotFoundPage /> },
                        ],
                    },
                ],
            },
        ],
    },
])