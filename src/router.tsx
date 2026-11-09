import { createBrowserRouter } from 'react-router'
import App from '@/App'

// R1 replaces this with the app shell, the sign-in route and the route guards.
export const router = createBrowserRouter([
    { path: '/', element: <App /> },
    { path: '*', element: <div className="p-8">Not found</div> },
])