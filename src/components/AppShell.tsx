import { Link, NavLink, Outlet } from 'react-router'
import { useTranslation } from 'react-i18next'
import { ChevronDown } from 'lucide-react'
import { useAuth, useReadyUser } from '@/auth/auth-context'
import { LanguageSwitch } from '@/components/LanguageSwitch'
import { Button } from '@/components/ui/button'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'
import { IdleSignOut } from '@/auth/IdleSignOut'

const navItems = [
    { to: '/documents', labelKey: 'nav.documents', adminOnly: false },
    { to: '/upload', labelKey: 'nav.upload', adminOnly: false },
    { to: '/cases', labelKey: 'nav.cases', adminOnly: false },
    { to: '/reports', labelKey: 'nav.reports', adminOnly: false },
    { to: '/admin', labelKey: 'nav.admin', adminOnly: true },
]

export function AppShell() {
    const { t } = useTranslation()
    const user = useReadyUser()
    const { signOut } = useAuth()
    const items = navItems.filter((item) => !item.adminOnly || user.role === 'Admin')

    return (
        <div className="min-h-svh">
            <header className="sticky top-0 z-10 border-b bg-background">
                <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 px-4">
                    <Link to="/" className="py-3 text-lg font-semibold">
                        Invoxa
                    </Link>

                    {/* One nav: inline on desktop, its own scrollable row on a phone (order-last + w-full). */}
                    <nav
                        aria-label={t('nav.label')}
                        className="order-last -mx-4 flex w-full gap-1 overflow-x-auto px-4 pb-2 md:order-none md:mx-0 md:w-auto md:px-0 md:pb-0"
                    >
                        {items.map((item) => (
                            <NavLink
                                key={item.to}
                                to={item.to}
                                className={({ isActive }) =>
                                    cn(
                                        'shrink-0 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                                        isActive
                                            ? 'bg-muted text-foreground'
                                            : 'text-muted-foreground hover:text-foreground',
                                    )
                                }
                            >
                                {t(item.labelKey)}
                            </NavLink>
                        ))}
                    </nav>

                    <div className="ms-auto flex items-center gap-1 py-2">
                        <LanguageSwitch />
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="sm">
                                    <span dir="auto" className="max-w-32 truncate">
                                        {user.displayName}
                                    </span>
                                    <ChevronDown />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                <DropdownMenuLabel>
                                    <div dir="auto">{user.displayName}</div>
                                    <div className="text-xs font-normal text-muted-foreground">
                                        {t(`roles.${user.role}`)}
                                    </div>
                                </DropdownMenuLabel>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem onSelect={() => void signOut()}>
                                    {t('auth.signOut')}
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </div>
            </header>

            <main className="mx-auto max-w-6xl p-4 md:p-6">
                <Outlet />
            </main>
            <main className="mx-auto max-w-6xl p-4 md:p-6">
                <Outlet />
            </main>

            <IdleSignOut />
        </div>
    )
}