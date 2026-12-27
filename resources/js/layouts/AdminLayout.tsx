import { Link, router } from '@inertiajs/react';
import { useState, type ReactNode } from 'react';

import {
    BrandCrestIcon,
    CategoriesIcon,
    DashboardIcon,
    ExternalIcon,
    LogoutIcon,
    MenuItemsIcon,
    MenuToggleIcon,
    QrIcon,
    SettingsIcon,
} from '@/components/admin/ui';

type NavKey = 'dashboard' | 'categories' | 'menu-items' | 'qr-code' | 'settings';

interface AdminLayoutProps {
    activeNav: NavKey;
    children: ReactNode;
}

const NAV_GROUPS: Array<{
    heading: string;
    items: Array<{ key: NavKey; label: string; href: string; icon: ReactNode }>;
}> = [
    {
        heading: 'Overview',
        items: [{ key: 'dashboard', label: 'Dashboard', href: '/admin', icon: <DashboardIcon /> }],
    },
    {
        heading: 'Culinary Catalog',
        items: [
            { key: 'categories', label: 'Categories', href: '/admin/categories', icon: <CategoriesIcon /> },
            { key: 'menu-items', label: 'Menu Items', href: '/admin/menu-items', icon: <MenuItemsIcon /> },
        ],
    },
    {
        heading: 'Dining Room',
        items: [
            { key: 'qr-code', label: 'QR Code', href: '/admin/qr-code', icon: <QrIcon /> },
            { key: 'settings', label: 'Settings', href: '/admin/settings', icon: <SettingsIcon /> },
        ],
    },
];

export default function AdminLayout({ activeNav, children }: AdminLayoutProps) {
    const [drawerOpen, setDrawerOpen] = useState(false);

    function handleLogout() {
        router.post('/logout');
    }

    return (
        <div className="min-h-screen overflow-x-clip bg-[#FAF7F2] text-[#1C241E] selection:bg-[#1B3B2B] selection:text-[#FAF7F2] print:min-h-0 print:bg-white">
            {/* Desktop Sidebar */}
            <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-[#E2D9CB] bg-[#F4EFE6] lg:flex print:hidden">
                <div className="border-b border-[#E2D9CB] px-6 py-6">
                    <Link href="/admin" className="group flex items-center gap-3">
                        <span className="flex h-10 w-10 items-center justify-center rounded-sm bg-[#1B3B2B] text-[#FAF7F2] transition-colors group-hover:bg-[#132A1F]">
                            <BrandCrestIcon className="h-5 w-5" />
                        </span>
                        <div className="min-w-0">
                            <span className="block truncate font-serif text-xl tracking-tight text-[#18201A]">
                                The Grand Table
                            </span>
                            <span className="block text-[10px] font-semibold tracking-[0.2em] text-[#9A7B4F] uppercase">
                                Dining Console
                            </span>
                        </div>
                    </Link>
                </div>

                <nav aria-label="Admin sidebar navigation" className="flex-1 overflow-y-auto px-4 py-6">
                    <div className="space-y-7">
                        {NAV_GROUPS.map((group) => (
                            <div key={group.heading}>
                                <p className="px-3 text-[10px] font-semibold tracking-[0.2em] text-[#787F78] uppercase">
                                    {group.heading}
                                </p>
                                <ul className="mt-2.5 space-y-1">
                                    {group.items.map((item) => {
                                        const isActive = activeNav === item.key;
                                        return (
                                            <li key={item.key}>
                                                <Link
                                                    href={item.href}
                                                    className={`relative flex items-center gap-3 rounded-sm px-3 py-2.5 text-sm transition-colors ${
                                                        isActive
                                                            ? 'bg-[#FFFDF9] font-medium text-[#1B3B2B] shadow-[0_1px_2px_rgba(27,59,43,0.06)] before:absolute before:inset-y-1.5 before:left-0 before:w-0.5 before:bg-[#1B3B2B]'
                                                            : 'text-[#49524A] hover:bg-[#EAE3D6]/70 hover:text-[#18201A]'
                                                    }`}
                                                >
                                                    <span className={isActive ? 'text-[#1B3B2B]' : 'text-[#6B7F72]'}>
                                                        {item.icon}
                                                    </span>
                                                    <span>{item.label}</span>
                                                </Link>
                                            </li>
                                        );
                                    })}
                                </ul>
                            </div>
                        ))}
                    </div>
                </nav>

                <div className="border-t border-[#E2D9CB] p-4">
                    <div className="space-y-1">
                        <Link
                            href="/"
                            className="flex items-center gap-3 rounded-sm px-3 py-2 text-xs font-medium tracking-wider text-[#49524A] uppercase transition-colors hover:bg-[#EAE3D6]/70 hover:text-[#1B3B2B]"
                        >
                            <ExternalIcon className="h-4 w-4 text-[#6B7F72]" />
                            <span>Customer Menu</span>
                        </Link>
                        <button
                            type="button"
                            onClick={handleLogout}
                            className="flex w-full items-center gap-3 rounded-sm px-3 py-2 text-left text-xs font-medium tracking-wider text-[#49524A] uppercase transition-colors hover:bg-[#FDECEC] hover:text-[#8C2424]"
                        >
                            <LogoutIcon className="h-4 w-4" />
                            <span>Sign Out</span>
                        </button>
                    </div>
                </div>
            </aside>

            {/* Mobile Header */}
            <header className="sticky top-0 z-30 border-b border-[#E2D9CB] bg-[#F4EFE6] lg:hidden print:hidden">
                <div className="flex items-center justify-between px-5 py-3.5">
                    <Link href="/admin" className="flex items-center gap-2.5">
                        <span className="flex h-9 w-9 items-center justify-center rounded-sm bg-[#1B3B2B] text-[#FAF7F2]">
                            <BrandCrestIcon className="h-4.5 w-4.5" />
                        </span>
                        <div>
                            <span className="block font-serif text-lg leading-tight text-[#18201A]">
                                The Grand Table
                            </span>
                            <span className="block text-[9px] font-semibold tracking-[0.18em] text-[#9A7B4F] uppercase">
                                Dining Console
                            </span>
                        </div>
                    </Link>

                    <button
                        type="button"
                        aria-expanded={drawerOpen}
                        aria-controls="admin-mobile-nav"
                        aria-label={drawerOpen ? 'Close menu' : 'Open menu'}
                        onClick={() => setDrawerOpen((open) => !open)}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-sm border border-[#D4CBB9] bg-[#FFFDF9] text-[#1C241E]"
                    >
                        <MenuToggleIcon open={drawerOpen} />
                    </button>
                </div>

                {drawerOpen && (
                    <nav id="admin-mobile-nav" className="border-t border-[#E2D9CB] bg-[#FAF7F2] px-5 py-4">
                        <div className="space-y-4">
                            {NAV_GROUPS.map((group) => (
                                <div key={group.heading}>
                                    <p className="text-[10px] font-semibold tracking-[0.18em] text-[#787F78] uppercase">
                                        {group.heading}
                                    </p>
                                    <ul className="mt-1.5 space-y-1">
                                        {group.items.map((item) => {
                                            const isActive = activeNav === item.key;
                                            return (
                                                <li key={item.key}>
                                                    <Link
                                                        href={item.href}
                                                        onClick={() => setDrawerOpen(false)}
                                                        className={`flex items-center gap-3 rounded-sm px-3 py-2 text-sm ${
                                                            isActive
                                                                ? 'bg-[#E8EFE9] font-medium text-[#1B3B2B]'
                                                                : 'text-[#49524A] hover:bg-[#EFE8DC]'
                                                        }`}
                                                    >
                                                        {item.icon}
                                                        <span>{item.label}</span>
                                                    </Link>
                                                </li>
                                            );
                                        })}
                                    </ul>
                                </div>
                            ))}

                            <div className="flex items-center gap-3 border-t border-[#E2D9CB] pt-3">
                                <Link
                                    href="/"
                                    className="flex-1 rounded-sm border border-[#D4CBB9] bg-[#FFFDF9] px-3 py-2 text-center text-xs font-medium text-[#1C241E]"
                                >
                                    Customer Menu
                                </Link>
                                <button
                                    type="button"
                                    onClick={handleLogout}
                                    className="flex-1 rounded-sm border border-[#9B2C2C]/30 bg-[#FFFDF9] px-3 py-2 text-xs font-medium text-[#8C2424]"
                                >
                                    Sign Out
                                </button>
                            </div>
                        </div>
                    </nav>
                )}
            </header>

            {/* Main Content */}
            <div className="lg:pl-64 print:pl-0">
                <main className="mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-10 lg:px-10 lg:py-12 print:max-w-none print:p-0">
                    {children}
                </main>
            </div>
        </div>
    );
}
