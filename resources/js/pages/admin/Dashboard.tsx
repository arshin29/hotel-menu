import { Head, Link } from '@inertiajs/react';

import {
    ArrowRightIcon,
    BrandCrestIcon,
    CategoriesIcon,
    CheckCircleIcon,
    EmptyState,
    MenuItemsIcon,
    PageHeader,
    QrIcon,
    StatusBadge,
    formatInr,
} from '@/components/admin/ui';
import AdminLayout from '@/layouts/AdminLayout';

interface RecentMenuItem {
    id: number;
    name: string;
    category_name: string;
    price_inr: number;
    is_available: boolean;
    image_url: string | null;
}

interface DashboardProps {
    userName: string;
    userEmail: string;
    categoriesCount: number;
    activeCategoriesCount: number;
    menuItemsCount: number;
    availableItemsCount?: number;
    recentItems?: RecentMenuItem[];
}

export default function Dashboard({
    userName,
    userEmail,
    categoriesCount,
    activeCategoriesCount,
    menuItemsCount,
    availableItemsCount = 0,
    recentItems = [],
}: DashboardProps) {
    const stats = [
        {
            label: 'Total Categories',
            value: categoriesCount,
            note: `${activeCategoriesCount} active on menu`,
            icon: <CategoriesIcon className="h-4.5 w-4.5" />,
        },
        {
            label: 'Active Courses',
            value: activeCategoriesCount,
            note: 'Visible to dining guests',
            icon: <CheckCircleIcon className="h-4.5 w-4.5" />,
        },
        {
            label: 'Total Dishes',
            value: menuItemsCount,
            note: 'Across all categories',
            icon: <MenuItemsIcon className="h-4.5 w-4.5" />,
        },
        {
            label: 'Available Today',
            value: availableItemsCount,
            note:
                menuItemsCount > availableItemsCount
                    ? `${menuItemsCount - availableItemsCount} paused`
                    : 'All dishes active',
            icon: <BrandCrestIcon className="h-4.5 w-4.5" />,
        },
    ];

    return (
        <AdminLayout activeNav="dashboard">
            <Head title="Dashboard — The Grand Table Admin" />

            <PageHeader
                eyebrow="Dining Console"
                title={`Welcome, ${userName}`}
                description={`Managing today’s seasonal menu and guest experience · Signed in as ${userEmail}`}
                action={
                    <Link
                        href="/admin/menu-items"
                        className="inline-flex items-center gap-2 rounded-sm border border-[#1B3B2B] bg-[#1B3B2B] px-5 py-2.5 text-xs font-semibold tracking-[0.12em] text-[#FAF7F2] uppercase transition-colors hover:bg-[#132A1F]"
                    >
                        <span>Manage Menu</span>
                        <ArrowRightIcon className="h-3.5 w-3.5" />
                    </Link>
                }
            />

            {/* Statistics */}
            <section aria-label="Menu overview statistics" className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {stats.map((stat) => (
                    <div
                        key={stat.label}
                        className="rounded-sm border border-[#E2D9CB] bg-[#FFFDF9] p-6 transition-colors hover:border-[#C9BFA9]"
                    >
                        <div className="flex items-center justify-between gap-3">
                            <p className="text-[11px] font-semibold tracking-[0.16em] text-[#687169] uppercase">
                                {stat.label}
                            </p>
                            <span className="flex h-8 w-8 items-center justify-center rounded-sm border border-[#E8EFE9] bg-[#F3F6F3] text-[#1B3B2B]">
                                {stat.icon}
                            </span>
                        </div>
                        <p className="mt-4 font-serif text-4xl tracking-tight text-[#18201A] tabular-nums">
                            {stat.value}
                        </p>
                        <p className="mt-1.5 text-xs text-[#6B7F72]">{stat.note}</p>
                    </div>
                ))}
            </section>

            <div className="mt-10 grid gap-8 lg:grid-cols-12">
                {/* Recent Menu Activity */}
                <section className="overflow-hidden rounded-sm border border-[#E2D9CB] bg-[#FFFDF9] lg:col-span-7">
                    <div className="flex items-center justify-between border-b border-[#EAE2D6] px-6 py-4">
                        <div>
                            <p className="text-[10px] font-semibold tracking-[0.18em] text-[#9A7B4F] uppercase">
                                Kitchen Log
                            </p>
                            <h2 className="mt-0.5 font-serif text-2xl text-[#18201A]">Recent Menu Entries</h2>
                        </div>
                        <Link
                            href="/admin/menu-items"
                            className="text-xs font-semibold tracking-[0.1em] text-[#1B3B2B] uppercase underline underline-offset-4 hover:text-[#132A1F]"
                        >
                            View All
                        </Link>
                    </div>

                    {recentItems.length === 0 ? (
                        <EmptyState
                            icon={<MenuItemsIcon className="h-5 w-5" />}
                            title="No dishes recorded yet"
                            description="Add your first dish to see recent kitchen activity here."
                            action={
                                <Link
                                    href="/admin/menu-items"
                                    className="inline-flex items-center gap-2 rounded-sm border border-[#1B3B2B] bg-[#1B3B2B] px-4 py-2 text-xs font-semibold tracking-[0.1em] text-[#FAF7F2] uppercase"
                                >
                                    Add Menu Item
                                </Link>
                            }
                        />
                    ) : (
                        <ul className="divide-y divide-[#EAE2D6]">
                            {recentItems.map((item) => (
                                <li
                                    key={item.id}
                                    className="flex items-center justify-between gap-4 px-6 py-4 transition-colors hover:bg-[#FAF7F2]/70"
                                >
                                    <div className="flex min-w-0 items-center gap-3.5">
                                        <div className="h-11 w-14 shrink-0 overflow-hidden rounded-sm border border-[#E2D9CB] bg-[#F3EDE2]">
                                            {item.image_url ? (
                                                <img
                                                    src={item.image_url}
                                                    alt={item.name}
                                                    loading="lazy"
                                                    className="h-full w-full object-cover"
                                                />
                                            ) : (
                                                <div className="flex h-full w-full items-center justify-center text-[#1B3B2B]/35">
                                                    <BrandCrestIcon className="h-4 w-4" />
                                                </div>
                                            )}
                                        </div>
                                        <div className="min-w-0">
                                            <p className="truncate font-serif text-lg leading-tight text-[#18201A]">
                                                {item.name}
                                            </p>
                                            <p className="mt-0.5 text-xs text-[#687169]">{item.category_name}</p>
                                        </div>
                                    </div>

                                    <div className="flex shrink-0 items-center gap-4">
                                        <span className="hidden sm:inline-flex">
                                            <StatusBadge tone={item.is_available ? 'forest' : 'muted'}>
                                                {item.is_available ? 'Available' : 'Unavailable'}
                                            </StatusBadge>
                                        </span>
                                        <span className="text-sm font-semibold text-[#1B3B2B] tabular-nums">
                                            {formatInr(item.price_inr)}
                                        </span>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </section>

                {/* Quick Actions */}
                <section className="space-y-4 lg:col-span-5">
                    <div className="border-b border-[#E2D9CB] pb-3">
                        <p className="text-[10px] font-semibold tracking-[0.18em] text-[#9A7B4F] uppercase">
                            Concierge Shortcuts
                        </p>
                        <h2 className="mt-0.5 font-serif text-2xl text-[#18201A]">Quick Actions</h2>
                    </div>

                    <QuickActionCard
                        href="/admin/categories"
                        icon={<CategoriesIcon className="h-5 w-5" />}
                        title="Curate Categories"
                        description="Organize courses, adjust display order, or hide seasonal sections."
                    />
                    <QuickActionCard
                        href="/admin/menu-items"
                        icon={<MenuItemsIcon className="h-5 w-5" />}
                        title="Update Menu Items"
                        description="Add dishes, upload food photography, adjust INR pricing, and toggle availability."
                    />
                    <QuickActionCard
                        href="/admin/qr-code"
                        icon={<QrIcon className="h-5 w-5" />}
                        title="Table QR Signage"
                        description="Download a high-resolution PNG or print branded cards for your dining room."
                    />
                </section>
            </div>
        </AdminLayout>
    );
}

function QuickActionCard({
    href,
    icon,
    title,
    description,
}: {
    href: string;
    icon: React.ReactNode;
    title: string;
    description: string;
}) {
    return (
        <Link
            href={href}
            className="group flex items-start justify-between gap-4 rounded-sm border border-[#E2D9CB] bg-[#FFFDF9] p-5 transition-colors hover:border-[#1B3B2B]/50 hover:bg-[#FAF7F2]"
        >
            <div className="flex items-start gap-4">
                <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-sm border border-[#E2D9CB] bg-[#F3EDE2] text-[#1B3B2B] transition-colors group-hover:border-[#1B3B2B] group-hover:bg-[#1B3B2B] group-hover:text-[#FAF7F2]">
                    {icon}
                </span>
                <div>
                    <h3 className="font-serif text-xl text-[#18201A]">{title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#586159]">{description}</p>
                </div>
            </div>
            <ArrowRightIcon className="mt-2 h-4 w-4 shrink-0 text-[#6B7F72] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-[#1B3B2B]" />
        </Link>
    );
}
