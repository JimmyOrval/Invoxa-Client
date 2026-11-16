import { createBrowserRouter, Navigate } from 'react-router'
import { RequireAuth, RequireGuest, RequireRole } from '@/auth/guards'
import { AppShell } from '@/components/AppShell'
import { NotFoundPage } from '@/routes/NotFoundPage'
import { PlaceholderPage } from '@/routes/PlaceholderPage'
import { SignInPage } from '@/routes/SignInPage'
import { UploadPage } from '@/routes/UploadPage'
import { DocumentsPage } from '@/routes/DocumentsPage'
import { DocumentDetailPage } from '@/routes/DocumentDetailPage'
import { CasesPage } from '@/routes/CasesPage'
import { CaseDetailPage } from '@/routes/CaseDetailPage'
import { ReportsPage } from '@/routes/ReportsPage'

export const router = createBrowserRouter([
    { element: <RequireGuest />, children: [{ path: '/sign-in', element: <SignInPage /> }] },
    {
        element: <RequireAuth />,
        children: [
            {
                element: <AppShell />,
                children: [
                    { index: true, element: <Navigate to="/documents" replace /> },
                    { path: 'documents', element: <DocumentsPage /> },
                    { path: 'documents/:id', element: <DocumentDetailPage /> },
                    { path: 'upload', element: <UploadPage /> },
                    { path: 'cases', element: <CasesPage /> },
                    { path: 'cases/:id', element: <CaseDetailPage /> },
                    { path: 'reports', element: <ReportsPage /> },
                    {
                        element: <RequireRole role="Admin" />,
                        children: [{ path: 'admin', element: <PlaceholderPage titleKey="nav.admin" /> }],
                    },
                    { path: '*', element: <NotFoundPage /> },
                ],
            },
        ],
    },
])