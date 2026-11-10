import { createBrowserRouter } from 'react-router'
import { RequireAuth, RequireGuest } from '@/auth/guards'
import { HomePlaceholder } from '@/routes/HomePlaceholder'
import { SignInPage } from '@/routes/SignInPage'

export const router = createBrowserRouter([
    { element: <RequireGuest />, children: [{ path: '/sign-in', element: <SignInPage /> }] },
    { element: <RequireAuth />, children: [{ path: '/', element: <HomePlaceholder /> }] },
    { path: '*', element: <div className="p-8">Not found</div> },
])