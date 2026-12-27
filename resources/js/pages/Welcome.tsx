import { Head } from '@inertiajs/react';
import { useMemo, useState } from 'react';

import {
    ArrowRightIcon,
    BrandCrestIcon,
    MenuToggleIcon,
    SearchIcon,
    StatusBadge,
    formatInr,
} from '@/components/admin/ui';

interface PublicCategory {
    id: number;
    name: string;
    slug: string;
    description: string | null;
    sort_order: number;
    menu_items_count: number;
}

interface PublicMenuItem {
    id: number;
    category_id: number;
    category_name: string;
    category_slug: string;
    name: string;
    description: string;
    price_inr: number;
    image_path: string | null;
    image_url: string | null;
    is_available: boolean;
    sort_order: number;
}

type AvailabilityFilter = 'all' | 'available' | 'unavailable';

interface RestaurantSettings {
    restaurant_name: string;
    tagline: string;
    address: string;
    phone: string;
    email: string;
    opening_hours: string;
    logo_path: string | null;
    logo_url: string | null;
}

interface Props {
    laravelVersion?: string;
    categories?: PublicCategory[];
    menuItems?: PublicMenuItem[];
    settings?: RestaurantSettings;
}

const DEFAULT_SETTINGS: RestaurantSettings = {
    restaurant_name: 'The Grand Table',
    tagline:
        'Thoughtfully sourced seasonal ingredients, unhurried hospitality, and classic culinary craft served from quiet morning service through candlelit evening supper.',
    address: '14 Heritage Boulevard, Residency Road, Bengaluru 560025',
    phone: '+91 80 4000 0192',
    email: 'dining@thegrandtable.example',
    opening_hours: 'Breakfast: 7:00 AM – 10:30 AM\nLunch: 12:30 PM – 3:30 PM\nDinner: 7:00 PM – 11:00 PM',
    logo_path: null,
    logo_url: null,
};

const HERO_IMAGE_URL = 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1400&q=80';

const ABOUT_IMAGE_URL = 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80';

function scrollToSection(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

export default function Welcome({ laravelVersion, categories = [], menuItems = [], settings }: Props) {
    const restaurant = settings ?? DEFAULT_SETTINGS;
    const [selectedCategoryId, setSelectedCategoryId] = useState<number | 'all'>('all');
    const [availabilityFilter, setAvailabilityFilter] = useState<AvailabilityFilter>('all');
    const [searchQuery, setSearchQuery] = useState('');

    const availableCount = useMemo(() => menuItems.filter((item) => item.is_available).length, [menuItems]);

    const visibleDishes = useMemo(() => {
        const needle = searchQuery.trim().toLowerCase();
        return menuItems.filter((dish) => {
            const matchesCategory = selectedCategoryId === 'all' || dish.category_id === selectedCategoryId;
            const matchesAvailability =
                availabilityFilter === 'all' ||
                (availabilityFilter === 'available' ? dish.is_available : !dish.is_available);
            const matchesSearch =
                needle === '' ||
                dish.name.toLowerCase().includes(needle) ||
                dish.description.toLowerCase().includes(needle);
            return matchesCategory && matchesAvailability && matchesSearch;
        });
    }, [menuItems, selectedCategoryId, availabilityFilter, searchQuery]);

    const hasActiveFilters = selectedCategoryId !== 'all' || availabilityFilter !== 'all' || searchQuery.trim() !== '';

    function handleCategoryCardSelect(categoryId: number) {
        setSelectedCategoryId((current) => {
            const next = current === categoryId ? 'all' : categoryId;
            if (next !== 'all') {
                scrollToSection('menu');
            }
            return next;
        });
    }

    function handleClearFilters() {
        setSelectedCategoryId('all');
        setAvailabilityFilter('all');
        setSearchQuery('');
    }

    return (
        <>
            <Head title={`${restaurant.restaurant_name} — Hotel Dining & Menu`} />

            <div className="min-h-screen overflow-x-clip bg-[#FAF7F2] text-[#1C241E] selection:bg-[#1B3B2B] selection:text-[#FAF7F2]">
                <SiteHeader restaurantName={restaurant.restaurant_name} logoUrl={restaurant.logo_url} />

                <main>
                    <HeroSection
                        tagline={restaurant.tagline}
                        categoryCount={categories.length}
                        dishCount={menuItems.length}
                        availableCount={availableCount}
                    />

                    <CategoriesSection
                        categories={categories}
                        selectedCategoryId={selectedCategoryId}
                        onSelectCategory={handleCategoryCardSelect}
                    />

                    <MenuSection
                        categories={categories}
                        dishes={visibleDishes}
                        totalDishCount={menuItems.length}
                        selectedCategoryId={selectedCategoryId}
                        availabilityFilter={availabilityFilter}
                        searchQuery={searchQuery}
                        hasActiveFilters={hasActiveFilters}
                        onSelectCategory={setSelectedCategoryId}
                        onAvailabilityChange={setAvailabilityFilter}
                        onSearchChange={setSearchQuery}
                        onClearFilters={handleClearFilters}
                    />

                    <AboutSection restaurantName={restaurant.restaurant_name} />
                </main>

                <SiteFooter restaurant={restaurant} laravelVersion={laravelVersion} />
            </div>
        </>
    );
}

function SiteHeader({ restaurantName, logoUrl }: { restaurantName: string; logoUrl: string | null }) {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const navItems = [
        { label: 'Home', id: 'home' },
        { label: 'Courses', id: 'categories' },
        { label: 'Menu', id: 'menu' },
        { label: 'Philosophy', id: 'about' },
    ];

    function handleNavClick(id: string) {
        setMobileMenuOpen(false);
        scrollToSection(id);
    }

    return (
        <header className="sticky top-0 z-30 border-b border-[#E2D9CB] bg-[#FAF7F2]/95 backdrop-blur-xs">
            <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 sm:px-6 lg:px-8">
                <a
                    href="#home"
                    onClick={(event) => {
                        event.preventDefault();
                        handleNavClick('home');
                    }}
                    className="group flex items-center gap-3 focus:outline-none"
                >
                    <span className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-sm bg-[#1B3B2B] text-[#FAF7F2] transition-colors duration-300 group-hover:bg-[#132A1F]">
                        {logoUrl ? (
                            <img
                                src={logoUrl}
                                alt={restaurantName}
                                className="h-full w-full bg-[#FFFDF9] object-contain p-1"
                            />
                        ) : (
                            <BrandCrestIcon className="h-5 w-5" />
                        )}
                    </span>
                    <span className="flex flex-col">
                        <span className="font-serif text-2xl leading-none tracking-tight text-[#18201A]">
                            {restaurantName}
                        </span>
                        <span className="mt-1 text-[10px] font-semibold tracking-[0.22em] text-[#9A7B4F] uppercase">
                            Hotel Dining Room
                        </span>
                    </span>
                </a>

                <nav aria-label="Primary navigation" className="hidden items-center gap-8 md:flex">
                    {navItems.map((item) => (
                        <a
                            key={item.label}
                            href={`#${item.id}`}
                            onClick={(event) => {
                                event.preventDefault();
                                handleNavClick(item.id);
                            }}
                            className="text-xs font-medium tracking-[0.14em] text-[#465047] uppercase transition-colors duration-200 hover:text-[#1B3B2B] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1B3B2B]"
                        >
                            {item.label}
                        </a>
                    ))}
                </nav>

                <div className="hidden items-center md:flex">
                    <a
                        href="#menu"
                        onClick={(event) => {
                            event.preventDefault();
                            handleNavClick('menu');
                        }}
                        className="inline-flex min-h-[40px] items-center gap-2 rounded-sm border border-[#1B3B2B] bg-[#FFFDF9] px-5 py-2 text-xs font-semibold tracking-[0.14em] text-[#1B3B2B] uppercase transition-colors duration-200 hover:bg-[#1B3B2B] hover:text-[#FAF7F2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B2B]"
                    >
                        <span>Explore Menu</span>
                        <ArrowRightIcon className="h-3.5 w-3.5" />
                    </a>
                </div>

                <button
                    type="button"
                    aria-expanded={mobileMenuOpen}
                    aria-controls="mobile-navigation"
                    aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                    onClick={() => setMobileMenuOpen((open) => !open)}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-sm border border-[#D4CBB9] bg-[#FFFDF9] text-[#1C241E] transition-colors hover:border-[#1B3B2B] hover:text-[#1B3B2B] md:hidden"
                >
                    <MenuToggleIcon open={mobileMenuOpen} />
                </button>
            </div>

            {mobileMenuOpen && (
                <nav
                    id="mobile-navigation"
                    aria-label="Mobile navigation"
                    className="border-t border-[#E2D9CB] bg-[#FAF7F2] px-5 py-4 md:hidden"
                >
                    <div className="flex flex-col gap-1">
                        {navItems.map((item) => (
                            <a
                                key={item.label}
                                href={`#${item.id}`}
                                onClick={(event) => {
                                    event.preventDefault();
                                    handleNavClick(item.id);
                                }}
                                className="flex min-h-[44px] items-center rounded-sm px-3 text-xs font-semibold tracking-[0.16em] text-[#3D473F] uppercase transition-colors hover:bg-[#EFE8DC] hover:text-[#1B3B2B]"
                            >
                                {item.label}
                            </a>
                        ))}
                        <a
                            href="#menu"
                            onClick={(event) => {
                                event.preventDefault();
                                handleNavClick('menu');
                            }}
                            className="mt-2 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-sm bg-[#1B3B2B] px-5 text-xs font-semibold tracking-[0.14em] text-[#FAF7F2] uppercase"
                        >
                            <span>Explore Menu</span>
                            <ArrowRightIcon className="h-3.5 w-3.5" />
                        </a>
                    </div>
                </nav>
            )}
        </header>
    );
}

function HeroSection({
    tagline,
    categoryCount,
    dishCount,
    availableCount,
}: {
    tagline: string;
    categoryCount: number;
    dishCount: number;
    availableCount: number;
}) {
    return (
        <section id="home" className="scroll-mt-20 border-b border-[#E2D9CB]">
            <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-14 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:px-8 lg:py-24">
                <div className="lg:col-span-6">
                    <p className="inline-flex items-center gap-3 text-[11px] font-semibold tracking-[0.24em] text-[#9A7B4F] uppercase">
                        <span className="h-px w-8 bg-[#9A7B4F]" aria-hidden="true" />
                        <span>All-Day Fine Dining</span>
                    </p>

                    <h1 className="mt-5 font-serif text-5xl leading-[1.04] tracking-tight text-[#18201A] sm:text-6xl lg:text-[4.25rem]">
                        Exceptional Taste, Every Day.
                    </h1>

                    <p className="mt-6 max-w-lg text-base leading-relaxed text-[#586159]">{tagline}</p>

                    <div className="mt-9 flex flex-wrap items-center gap-3 sm:gap-4">
                        <a
                            href="#menu"
                            onClick={(event) => {
                                event.preventDefault();
                                scrollToSection('menu');
                            }}
                            className="inline-flex min-h-[46px] items-center gap-2.5 rounded-sm border border-[#1B3B2B] bg-[#1B3B2B] px-7 text-xs font-semibold tracking-[0.16em] text-[#FAF7F2] uppercase transition-colors duration-200 hover:bg-[#132A1F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B2B]"
                        >
                            <span>Explore Menu</span>
                            <ArrowRightIcon className="h-4 w-4" />
                        </a>

                        <a
                            href="#about"
                            onClick={(event) => {
                                event.preventDefault();
                                scrollToSection('about');
                            }}
                            className="inline-flex min-h-[46px] items-center rounded-sm border border-[#CFC5B4] bg-[#FFFDF9] px-6 text-xs font-semibold tracking-[0.16em] text-[#1C241E] uppercase transition-colors duration-200 hover:border-[#1B3B2B] hover:text-[#1B3B2B]"
                        >
                            Our Philosophy
                        </a>
                    </div>

                    <dl className="mt-12 grid grid-cols-3 gap-4 border-t border-[#E2D9CB] pt-7 sm:gap-6">
                        <div>
                            <dt className="text-[10px] font-semibold tracking-[0.2em] text-[#787F78] uppercase">
                                Courses
                            </dt>
                            <dd className="mt-1 font-serif text-xl text-[#18201A] tabular-nums sm:text-2xl">
                                {categoryCount} {categoryCount === 1 ? 'Course' : 'Curated'}
                            </dd>
                        </div>
                        <div>
                            <dt className="text-[10px] font-semibold tracking-[0.2em] text-[#787F78] uppercase">
                                Available
                            </dt>
                            <dd className="mt-1 font-serif text-xl text-[#18201A] tabular-nums sm:text-2xl">
                                {availableCount}/{dishCount} Dishes
                            </dd>
                        </div>
                        <div>
                            <dt className="text-[10px] font-semibold tracking-[0.2em] text-[#787F78] uppercase">
                                Service
                            </dt>
                            <dd className="mt-1 font-serif text-xl text-[#18201A] sm:text-2xl">7 AM – 11 PM</dd>
                        </div>
                    </dl>
                </div>

                <div className="lg:col-span-6">
                    <div className="rounded-sm border border-[#D4CBB9] bg-[#FFFDF9] p-2.5 shadow-[0_24px_56px_-30px_rgba(27,59,43,0.18)] sm:p-3">
                        <div className="overflow-hidden bg-[#F3EDE2]">
                            <img
                                src={HERO_IMAGE_URL}
                                alt="Fine-dining signature course plated at The Grand Table restaurant"
                                className="aspect-[4/3] w-full object-cover transition-transform duration-700 hover:scale-[1.02]"
                            />
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#EAE2D6] px-2 pt-3.5 pb-1">
                            <div>
                                <p className="text-[10px] font-semibold tracking-[0.2em] text-[#9A7B4F] uppercase">
                                    The Dining Room
                                </p>
                                <p className="mt-0.5 font-serif text-lg text-[#18201A]">
                                    Seasonal plates prepared to order
                                </p>
                            </div>
                            <StatusBadge tone="forest">Open Today</StatusBadge>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

function CategoriesSection({
    categories,
    selectedCategoryId,
    onSelectCategory,
}: {
    categories: PublicCategory[];
    selectedCategoryId: number | 'all';
    onSelectCategory: (id: number) => void;
}) {
    return (
        <section id="categories" className="scroll-mt-20 bg-[#F4EFE6]/80 py-14 lg:py-20">
            <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
                <div className="flex flex-col justify-between gap-4 border-b border-[#DED4C3] pb-6 md:flex-row md:items-end">
                    <div>
                        <p className="inline-flex items-center gap-2.5 text-[11px] font-semibold tracking-[0.22em] text-[#9A7B4F] uppercase">
                            <span className="h-px w-6 bg-[#9A7B4F]" aria-hidden="true" />
                            <span>Culinary Sections</span>
                        </p>
                        <h2 className="mt-2 font-serif text-3xl tracking-tight text-[#18201A] sm:text-4xl">
                            Food Categories
                        </h2>
                    </div>
                    <p className="max-w-md text-sm leading-relaxed text-[#586159]">
                        Choose a course to jump directly to its dishes, or browse the complete dining selection below.
                    </p>
                </div>

                {categories.length === 0 ? (
                    <div className="mt-10 rounded-sm border border-[#DED4C3] bg-[#FFFDF9] px-6 py-12 text-center">
                        <p className="font-serif text-2xl text-[#18201A]">Our seasonal courses are being curated.</p>
                        <p className="mt-2 text-sm text-[#586159]">
                            Please check back shortly for our active dining categories.
                        </p>
                    </div>
                ) : (
                    <div className="mt-8 grid grid-cols-1 gap-4 sm:mt-10 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
                        {categories.map((category) => {
                            const isSelected = selectedCategoryId === category.id;
                            const countLabel = `${category.menu_items_count} ${
                                category.menu_items_count === 1 ? 'Dish' : 'Dishes'
                            }`;

                            return (
                                <button
                                    key={category.id}
                                    type="button"
                                    aria-pressed={isSelected}
                                    onClick={() => onSelectCategory(category.id)}
                                    className={`group flex flex-col justify-between rounded-sm border p-5 text-left transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B2B] sm:p-6 ${
                                        isSelected
                                            ? 'border-[#1B3B2B] bg-[#1B3B2B] text-[#FAF7F2] shadow-sm'
                                            : 'border-[#DED4C3] bg-[#FFFDF9] text-[#1C241E] hover:border-[#1B3B2B]/50 hover:bg-[#FAF7F2]'
                                    }`}
                                >
                                    <div>
                                        <div className="flex items-center justify-between gap-3">
                                            <span
                                                className={`inline-flex h-10 w-10 items-center justify-center rounded-sm border transition-colors ${
                                                    isSelected
                                                        ? 'border-[#FAF7F2]/20 bg-[#FAF7F2]/10 text-[#FAF7F2]'
                                                        : 'border-[#E2D9CB] bg-[#F4EFE6] text-[#1B3B2B] group-hover:border-[#1B3B2B] group-hover:bg-[#1B3B2B] group-hover:text-[#FAF7F2]'
                                                }`}
                                            >
                                                <CategoryIcon slug={category.slug} />
                                            </span>
                                            <span
                                                className={`text-[11px] font-semibold tracking-wider uppercase tabular-nums ${
                                                    isSelected ? 'text-[#CFE0D5]' : 'text-[#6B7F72]'
                                                }`}
                                            >
                                                {countLabel}
                                            </span>
                                        </div>

                                        <h3 className="mt-5 font-serif text-2xl tracking-tight">{category.name}</h3>
                                        {category.description && (
                                            <p
                                                className={`mt-2 text-sm leading-relaxed ${
                                                    isSelected ? 'text-[#E1EAE4]' : 'text-[#586159]'
                                                }`}
                                            >
                                                {category.description}
                                            </p>
                                        )}
                                    </div>

                                    <div
                                        className={`mt-6 inline-flex items-center gap-1.5 border-t pt-4 text-[11px] font-semibold tracking-[0.14em] uppercase ${
                                            isSelected
                                                ? 'border-[#FAF7F2]/20 text-[#FAF7F2]'
                                                : 'border-[#EAE2D6] text-[#1B3B2B]'
                                        }`}
                                    >
                                        <span>{isSelected ? 'Selected Course' : 'Browse Course'}</span>
                                        <ArrowRightIcon className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                )}
            </div>
        </section>
    );
}

function MenuSection({
    categories,
    dishes,
    totalDishCount,
    selectedCategoryId,
    availabilityFilter,
    searchQuery,
    hasActiveFilters,
    onSelectCategory,
    onAvailabilityChange,
    onSearchChange,
    onClearFilters,
}: {
    categories: PublicCategory[];
    dishes: PublicMenuItem[];
    totalDishCount: number;
    selectedCategoryId: number | 'all';
    availabilityFilter: AvailabilityFilter;
    searchQuery: string;
    hasActiveFilters: boolean;
    onSelectCategory: (id: number | 'all') => void;
    onAvailabilityChange: (value: AvailabilityFilter) => void;
    onSearchChange: (value: string) => void;
    onClearFilters: () => void;
}) {
    return (
        <section id="menu" className="scroll-mt-20 border-t border-[#E2D9CB] py-16 lg:py-24">
            <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
                {/* Prominent Menu Introduction */}
                <div className="mx-auto max-w-2xl text-center">
                    <p className="inline-flex items-center gap-3 text-[11px] font-semibold tracking-[0.24em] text-[#9A7B4F] uppercase">
                        <span className="h-px w-7 bg-[#9A7B4F]" aria-hidden="true" />
                        <span>From Our Kitchen</span>
                        <span className="h-px w-7 bg-[#9A7B4F]" aria-hidden="true" />
                    </p>
                    <h2 className="mt-3 font-serif text-4xl tracking-tight text-[#18201A] sm:text-5xl">
                        The Dining Menu
                    </h2>
                    <p className="mt-3 text-sm leading-relaxed text-[#586159] sm:text-base">
                        Every plate is prepared fresh to order using seasonal produce and house-ground spices. Prices
                        are listed in Indian Rupees (INR), with live availability reflected below.
                    </p>
                </div>

                {/* Browse & Filter Toolbar */}
                <div className="mt-10 space-y-5 border-y border-[#E2D9CB] py-5">
                    {/* Category Tabs (scroll cleanly on mobile, wrap on desktop) */}
                    {categories.length > 0 && (
                        <div
                            role="group"
                            aria-label="Filter menu by category"
                            className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:justify-center sm:px-0 sm:pb-0"
                        >
                            <CategoryTab
                                label="All Dishes"
                                count={totalDishCount}
                                active={selectedCategoryId === 'all'}
                                onClick={() => onSelectCategory('all')}
                            />
                            {categories.map((category) => (
                                <CategoryTab
                                    key={category.id}
                                    label={category.name}
                                    count={category.menu_items_count}
                                    active={selectedCategoryId === category.id}
                                    onClick={() => onSelectCategory(category.id)}
                                />
                            ))}
                        </div>
                    )}

                    {/* Search + Availability + Clear */}
                    <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                        <div className="relative w-full md:max-w-sm">
                            <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#6B7F72]" />
                            <input
                                type="search"
                                value={searchQuery}
                                onChange={(event) => onSearchChange(event.target.value)}
                                placeholder="Search dishes by name..."
                                aria-label="Search dishes by name"
                                className="min-h-[42px] w-full rounded-sm border border-[#D4CBB9] bg-[#FFFDF9] py-2 pr-9 pl-10 text-sm text-[#1C241E] placeholder-[#8A918B] transition-colors focus:border-[#1B3B2B] focus:outline-none focus:ring-1 focus:ring-[#1B3B2B]/20"
                            />
                            {searchQuery && (
                                <button
                                    type="button"
                                    onClick={() => onSearchChange('')}
                                    aria-label="Clear search"
                                    className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-sm px-1.5 py-0.5 text-sm text-[#687169] hover:text-[#18201A]"
                                >
                                    ×
                                </button>
                            )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <div
                                role="group"
                                aria-label="Filter dishes by availability"
                                className="inline-flex rounded-sm border border-[#D4CBB9] bg-[#FFFDF9] p-0.5"
                            >
                                {(
                                    [
                                        { value: 'all', label: 'All' },
                                        { value: 'available', label: 'Available' },
                                        { value: 'unavailable', label: 'Unavailable' },
                                    ] as const
                                ).map((option) => {
                                    const active = availabilityFilter === option.value;
                                    return (
                                        <button
                                            key={option.value}
                                            type="button"
                                            aria-pressed={active}
                                            onClick={() => onAvailabilityChange(option.value)}
                                            className={`min-h-[36px] rounded-sm px-3.5 text-[11px] font-semibold tracking-[0.1em] uppercase transition-colors ${
                                                active
                                                    ? 'bg-[#1B3B2B] text-[#FAF7F2]'
                                                    : 'text-[#465047] hover:text-[#1B3B2B]'
                                            }`}
                                        >
                                            {option.label}
                                        </button>
                                    );
                                })}
                            </div>

                            {hasActiveFilters && (
                                <button
                                    type="button"
                                    onClick={onClearFilters}
                                    className="min-h-[38px] rounded-sm px-3 text-[11px] font-semibold tracking-[0.12em] text-[#1B3B2B] uppercase underline underline-offset-4 hover:text-[#132A1F]"
                                >
                                    Reset
                                </button>
                            )}
                        </div>
                    </div>

                    <p className="text-center text-xs text-[#687169] tabular-nums md:text-left">
                        Showing <span className="font-semibold text-[#18201A]">{dishes.length}</span> of{' '}
                        <span className="font-semibold text-[#18201A]">{totalDishCount}</span>{' '}
                        {totalDishCount === 1 ? 'dish' : 'dishes'}
                    </p>
                </div>

                {/* Dish Grid / Empty State */}
                {dishes.length === 0 ? (
                    <div className="mt-12 rounded-sm border border-[#E2D9CB] bg-[#FFFDF9] px-6 py-16 text-center sm:px-8">
                        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-sm border border-[#E2D9CB] bg-[#F4EFE6] text-[#1B3B2B]">
                            <BrandCrestIcon className="h-5 w-5" />
                        </span>
                        <h3 className="mt-4 font-serif text-2xl text-[#18201A]">
                            {totalDishCount === 0 ? 'Our menu is being prepared' : 'No matching dishes found'}
                        </h3>
                        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#586159]">
                            {totalDishCount === 0
                                ? 'Our chefs are updating today’s seasonal selections. Please check back shortly.'
                                : 'Try adjusting your search term, category, or availability filter.'}
                        </p>
                        {totalDishCount > 0 && hasActiveFilters && (
                            <button
                                type="button"
                                onClick={onClearFilters}
                                className="mt-6 inline-flex min-h-[42px] items-center rounded-sm border border-[#1B3B2B] bg-[#1B3B2B] px-5 text-xs font-semibold tracking-[0.12em] text-[#FAF7F2] uppercase transition-colors hover:bg-[#132A1F]"
                            >
                                View All Dishes
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-7 lg:grid-cols-3">
                        {dishes.map((dish) => (
                            <DishCard key={dish.id} dish={dish} />
                        ))}
                    </div>
                )}
            </div>
        </section>
    );
}

function CategoryTab({
    label,
    count,
    active,
    onClick,
}: {
    label: string;
    count: number;
    active: boolean;
    onClick: () => void;
}) {
    return (
        <button
            type="button"
            aria-pressed={active}
            onClick={onClick}
            className={`inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-sm border px-4 text-[11px] font-semibold tracking-[0.12em] uppercase transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B2B] ${
                active
                    ? 'border-[#1B3B2B] bg-[#1B3B2B] text-[#FAF7F2]'
                    : 'border-[#D4CBB9] bg-[#FFFDF9] text-[#465047] hover:border-[#1B3B2B] hover:text-[#1B3B2B]'
            }`}
        >
            <span>{label}</span>
            <span
                className={`rounded-sm px-1.5 py-0.5 text-[10px] tabular-nums ${
                    active ? 'bg-[#FAF7F2]/15 text-[#FAF7F2]' : 'bg-[#F3EDE2] text-[#687169]'
                }`}
            >
                {count}
            </span>
        </button>
    );
}

function DishCard({ dish }: { dish: PublicMenuItem }) {
    const isAvailable = dish.is_available;
    const imageSrc = dish.image_url ?? (dish.image_path && dish.image_path.trim().length > 0 ? dish.image_path : null);
    const hasImage = Boolean(imageSrc);

    return (
        <article
            aria-label={`${dish.name}${isAvailable ? '' : ' (Currently unavailable)'}`}
            className={`group flex flex-col overflow-hidden rounded-sm border transition-all duration-300 ${
                isAvailable
                    ? 'border-[#E2D9CB] bg-[#FFFDF9] hover:border-[#1B3B2B]/45 hover:shadow-[0_18px_38px_-26px_rgba(27,59,43,0.22)]'
                    : 'border-[#E2D9CB] bg-[#F5F0E7]/85'
            }`}
        >
            <div className="relative aspect-[4/3] overflow-hidden bg-[#F3EDE2]">
                {hasImage ? (
                    <img
                        src={imageSrc ?? undefined}
                        alt={dish.name}
                        loading="lazy"
                        className={`h-full w-full object-cover transition-transform duration-700 ${
                            isAvailable ? 'group-hover:scale-[1.03]' : 'opacity-60 grayscale-[60%]'
                        }`}
                    />
                ) : (
                    <div
                        className={`flex h-full w-full flex-col items-center justify-center gap-2 ${
                            isAvailable ? 'text-[#1B3B2B]/45' : 'text-[#687169]/45'
                        }`}
                    >
                        <BrandCrestIcon className="h-7 w-7" />
                        <span className="text-[10px] font-semibold tracking-[0.22em] uppercase">
                            {dish.category_name}
                        </span>
                    </div>
                )}

                {!isAvailable && (
                    <div className="absolute inset-0 flex items-center justify-center bg-[#18201A]/25">
                        <span className="rounded-sm border border-[#D4CBB9] bg-[#FAF7F2] px-3.5 py-1 text-[10px] font-semibold tracking-[0.18em] text-[#465047] uppercase">
                            Unavailable
                        </span>
                    </div>
                )}
            </div>

            <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                    <div className="flex items-center justify-between gap-3">
                        <span className="text-[10px] font-semibold tracking-[0.18em] text-[#9A7B4F] uppercase">
                            {dish.category_name}
                        </span>
                        <StatusBadge tone={isAvailable ? 'forest' : 'muted'}>
                            {isAvailable ? 'Available' : 'Unavailable'}
                        </StatusBadge>
                    </div>

                    <h3
                        className={`mt-3 font-serif text-2xl leading-snug ${
                            isAvailable ? 'text-[#18201A]' : 'text-[#5C615B]'
                        }`}
                    >
                        {dish.name}
                    </h3>
                    <p className={`mt-2 text-sm leading-relaxed ${isAvailable ? 'text-[#586159]' : 'text-[#737872]'}`}>
                        {dish.description}
                    </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-[#EAE2D6] pt-4">
                    <span className="text-[10px] font-semibold tracking-[0.18em] text-[#787F78] uppercase">
                        {isAvailable ? 'Menu Price' : 'Not Available Today'}
                    </span>
                    <span
                        className={`font-sans text-lg font-semibold tabular-nums ${
                            isAvailable ? 'text-[#1B3B2B]' : 'text-[#7A7E78] line-through decoration-[#8A8275]/60'
                        }`}
                    >
                        {formatInr(dish.price_inr)}
                    </span>
                </div>
            </div>
        </article>
    );
}

function AboutSection({ restaurantName }: { restaurantName: string }) {
    return (
        <section id="about" className="scroll-mt-20 border-t border-[#E2D9CB] bg-[#F4EFE6]/70 py-16 lg:py-24">
            <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
                <div className="grid gap-10 rounded-sm border border-[#D4CBB9] bg-[#FFFDF9] p-6 sm:p-10 lg:grid-cols-12 lg:items-center lg:gap-12 lg:p-12">
                    <div className="lg:col-span-6">
                        <div className="overflow-hidden rounded-sm border border-[#E2D9CB] bg-[#F3EDE2]">
                            <img
                                src={ABOUT_IMAGE_URL}
                                alt={`Interior dining room ambiance at ${restaurantName}`}
                                loading="lazy"
                                className="aspect-[4/3] w-full object-cover transition-transform duration-700 hover:scale-[1.02]"
                            />
                        </div>
                    </div>

                    <div className="lg:col-span-6">
                        <p className="inline-flex items-center gap-2.5 text-[11px] font-semibold tracking-[0.22em] text-[#9A7B4F] uppercase">
                            <span className="h-px w-6 bg-[#9A7B4F]" aria-hidden="true" />
                            <span>Our Philosophy</span>
                        </p>
                        <h2 className="mt-3 font-serif text-3xl tracking-tight text-[#18201A] sm:text-4xl">
                            Warm hospitality rooted in seasonal craft.
                        </h2>
                        <p className="mt-4 text-sm leading-relaxed text-[#586159] sm:text-base">
                            As the culinary heart of the hotel, {restaurantName} honors regional produce, patient
                            preparation, and quiet elegance—welcoming resident guests and evening visitors alike.
                        </p>

                        <div className="mt-7 grid gap-4 sm:grid-cols-2">
                            <div className="rounded-sm border border-[#E2D9CB] bg-[#FAF7F2] p-5">
                                <p className="font-serif text-xl text-[#1B3B2B]">Local Sourcing</p>
                                <p className="mt-1.5 text-xs leading-relaxed text-[#586159]">
                                    Morning harvests, single-estate coffees, and freshly ground spices delivered daily.
                                </p>
                            </div>
                            <div className="rounded-sm border border-[#E2D9CB] bg-[#FAF7F2] p-5">
                                <p className="font-serif text-xl text-[#1B3B2B]">All-Day Service</p>
                                <p className="mt-1.5 text-xs leading-relaxed text-[#586159]">
                                    From unhurried breakfasts to candlelit dinners in the main dining room.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

function SiteFooter({ restaurant, laravelVersion }: { restaurant: RestaurantSettings; laravelVersion?: string }) {
    const hourLines = restaurant.opening_hours
        .split('\n')
        .map((line) => line.trim())
        .filter((line) => line.length > 0);

    return (
        <footer className="bg-[#152D21] text-[#FAF7F2]">
            <div className="mx-auto max-w-6xl px-5 py-14 sm:px-6 lg:px-8 lg:py-16">
                <div className="grid gap-10 md:grid-cols-12">
                    <div className="md:col-span-5">
                        <div className="flex items-center gap-3">
                            <span className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-sm border border-[#FAF7F2]/20 bg-[#1B3B2B] text-[#FAF7F2]">
                                {restaurant.logo_url ? (
                                    <img
                                        src={restaurant.logo_url}
                                        alt={restaurant.restaurant_name}
                                        className="h-full w-full bg-[#FFFDF9] object-contain p-1"
                                    />
                                ) : (
                                    <BrandCrestIcon className="h-5 w-5" />
                                )}
                            </span>
                            <div>
                                <p className="font-serif text-2xl leading-none tracking-tight text-[#FAF7F2]">
                                    {restaurant.restaurant_name}
                                </p>
                                <p className="mt-1 text-[10px] font-semibold tracking-[0.22em] text-[#D7B98A] uppercase">
                                    Hotel Restaurant &amp; Dining
                                </p>
                            </div>
                        </div>
                        <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#C9D6CE]">
                            A warm, seasonal dining room offering curated starters, main courses, desserts, and estate
                            beverages throughout the day.
                        </p>
                    </div>

                    <div className="md:col-span-3">
                        <h3 className="text-[10px] font-semibold tracking-[0.2em] text-[#D7B98A] uppercase">
                            Opening Hours
                        </h3>
                        <ul className="mt-4 space-y-2.5 text-sm text-[#D8E2DC]">
                            {hourLines.map((line, index) => (
                                <li key={index}>{line}</li>
                            ))}
                        </ul>
                    </div>

                    <div className="md:col-span-4">
                        <h3 className="text-[10px] font-semibold tracking-[0.2em] text-[#D7B98A] uppercase">
                            Contact Details
                        </h3>
                        <address className="mt-4 space-y-2.5 text-sm leading-relaxed text-[#D8E2DC] not-italic">
                            <p className="whitespace-pre-line">{restaurant.address}</p>
                            {restaurant.phone && (
                                <p>
                                    <span className="font-medium text-[#FAF7F2]">Phone:</span> {restaurant.phone}
                                </p>
                            )}
                            {restaurant.email && (
                                <p>
                                    <span className="font-medium text-[#FAF7F2]">Email:</span> {restaurant.email}
                                </p>
                            )}
                        </address>
                    </div>
                </div>

                <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-[#FAF7F2]/15 pt-6 text-xs text-[#B7C7BD] sm:flex-row sm:items-center">
                    <p>{restaurant.restaurant_name} · All rights reserved.</p>
                    {laravelVersion ? <p>Laravel Rust v{laravelVersion}</p> : null}
                </div>
            </div>
        </footer>
    );
}

function CategoryIcon({ slug }: { slug: string }) {
    const normalized = slug.toLowerCase();

    if (normalized.includes('starter') || normalized.includes('appetizer')) {
        return (
            <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
                <path
                    d="M5 13C5 16.866 8.134 20 12 20C15.866 20 19 16.866 19 13H5Z"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinejoin="round"
                />
                <path
                    d="M8.5 9.5C9.5 7 14.5 7 15.5 9.5"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                />
            </svg>
        );
    }

    if (normalized.includes('dessert') || normalized.includes('sweet')) {
        return (
            <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
                <path
                    d="M4.5 18.5H19.5V12.5L12 7.5L4.5 12.5V18.5Z"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinejoin="round"
                />
                <path d="M4.5 15H19.5" stroke="currentColor" strokeWidth="1.4" />
            </svg>
        );
    }

    if (normalized.includes('beverage') || normalized.includes('drink')) {
        return (
            <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
                <path
                    d="M7 5H17L15.8 14.5C15.55 16.5 13.9 18 12 18C10.1 18 8.45 16.5 8.2 14.5L7 5Z"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinejoin="round"
                />
                <path d="M12 18V21M9 21H15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
        );
    }

    return (
        <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
            <circle cx="12" cy="12" r="7.5" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.4" />
        </svg>
    );
}
