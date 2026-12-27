import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';

import {
    BrandCrestIcon,
    Button,
    ConfirmModal,
    EmptyState,
    FieldError,
    FieldLabel,
    FlashBanner,
    Input,
    MenuItemsIcon,
    PageHeader,
    SearchIcon,
    Select,
    Textarea,
    formatInr,
} from '@/components/admin/ui';
import AdminLayout from '@/layouts/AdminLayout';

interface MenuItemRow {
    id: number;
    category_id: number;
    category_name: string;
    name: string;
    description: string;
    price_inr: number;
    image_path: string | null;
    image_url: string | null;
    is_available: boolean;
    sort_order: number;
}

interface CategoryOption {
    id: number;
    name: string;
    is_active: boolean;
}

interface ActiveFilters {
    search: string;
    category: number | null;
    availability: 'all' | 'available' | 'unavailable';
    sort: 'name' | 'price_asc' | 'price_desc' | 'recent';
}

interface PaginationMeta {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number;
    to: number;
    has_more_pages: boolean;
    previous_page_url: string | null;
    next_page_url: string | null;
}

interface MenuItemsPageProps {
    menuItems: MenuItemRow[];
    categories: CategoryOption[];
    filters: ActiveFilters;
    pagination: PaginationMeta;
    status?: string | null;
    error?: string | null;
    [key: string]: unknown;
}

interface MenuItemFormData {
    category_id: string;
    name: string;
    description: string;
    price_inr: string;
    image: File | null;
    image_url: string;
    is_available: boolean;
    sort_order: number;
    _method?: 'put';
}

const ACCEPTED_IMAGE_TYPES = 'image/jpeg,image/png,image/webp';
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

function useImagePreview(file: File | null): string | null {
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);

    useEffect(() => {
        if (!file) {
            setPreviewUrl(null);
            return;
        }
        const objectUrl = URL.createObjectURL(file);
        setPreviewUrl(objectUrl);
        return () => URL.revokeObjectURL(objectUrl);
    }, [file]);

    return previewUrl;
}

function buildQueryParams(next: Partial<ActiveFilters> & { page?: number }, current: ActiveFilters) {
    const merged = {
        search: next.search ?? current.search,
        category: next.category === undefined ? current.category : next.category,
        availability: next.availability ?? current.availability,
        sort: next.sort ?? current.sort,
    };

    const params: Record<string, string | number> = {};
    if (merged.search.trim() !== '') {
        params.search = merged.search.trim();
    }
    if (merged.category !== null) {
        params.category = merged.category;
    }
    if (merged.availability !== 'all') {
        params.availability = merged.availability;
    }
    if (merged.sort !== 'name') {
        params.sort = merged.sort;
    }
    if (next.page && next.page > 1) {
        params.page = next.page;
    }
    return params;
}

export default function MenuItems({ menuItems, categories, filters, pagination }: MenuItemsPageProps) {
    const page = usePage<MenuItemsPageProps>();
    const statusMessage = page.props.status;
    const errorMessage = page.props.error;

    const defaultCategoryId = categories[0] ? String(categories[0].id) : '';
    const [editingItem, setEditingItem] = useState<MenuItemRow | null>(null);
    const [pendingDelete, setPendingDelete] = useState<MenuItemRow | null>(null);
    const [brokenImageIds, setBrokenImageIds] = useState<Record<number, boolean>>({});
    const [searchInput, setSearchInput] = useState(filters.search);
    const [createFileError, setCreateFileError] = useState<string | null>(null);
    const [editFileError, setEditFileError] = useState<string | null>(null);

    const createFileInputRef = useRef<HTMLInputElement | null>(null);
    const editFileInputRef = useRef<HTMLInputElement | null>(null);
    const searchTimeoutRef = useRef<number | null>(null);

    useEffect(() => {
        if (!editingItem) {
            return;
        }
        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === 'Escape') {
                setEditingItem(null);
                setEditFileError(null);
                editForm.clearErrors();
            }
        }
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [editingItem]);

    useEffect(() => {
        setSearchInput(filters.search);
    }, [filters.search]);

    useEffect(() => {
        return () => {
            if (searchTimeoutRef.current !== null) {
                window.clearTimeout(searchTimeoutRef.current);
            }
        };
    }, []);

    const hasActiveFilters =
        filters.search.trim() !== '' ||
        filters.category !== null ||
        filters.availability !== 'all' ||
        filters.sort !== 'name';

    function navigateWithFilters(next: Partial<ActiveFilters> & { page?: number }) {
        router.get('/admin/menu-items', buildQueryParams(next, filters), {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    }

    function handleSearchChange(value: string) {
        setSearchInput(value);
        if (searchTimeoutRef.current !== null) {
            window.clearTimeout(searchTimeoutRef.current);
        }
        searchTimeoutRef.current = window.setTimeout(() => {
            navigateWithFilters({ search: value, page: 1 });
        }, 280);
    }

    function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (searchTimeoutRef.current !== null) {
            window.clearTimeout(searchTimeoutRef.current);
        }
        navigateWithFilters({ search: searchInput, page: 1 });
    }

    function handleClearFilters() {
        if (searchTimeoutRef.current !== null) {
            window.clearTimeout(searchTimeoutRef.current);
        }
        setSearchInput('');
        router.get('/admin/menu-items', {}, { preserveState: true, preserveScroll: true, replace: true });
    }

    const createForm = useForm<MenuItemFormData>({
        category_id: defaultCategoryId,
        name: '',
        description: '',
        price_inr: '',
        image: null,
        image_url: '',
        is_available: true,
        sort_order: 0,
    });

    const editForm = useForm<MenuItemFormData>({
        category_id: defaultCategoryId,
        name: '',
        description: '',
        price_inr: '',
        image: null,
        image_url: '',
        is_available: true,
        sort_order: 0,
        _method: 'put',
    });

    const createPreviewUrl = useImagePreview(createForm.data.image);
    const editPreviewUrl = useImagePreview(editForm.data.image);

    function validateClientImage(file: File | null): string | null {
        if (!file) {
            return null;
        }
        if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
            return 'Please select a JPEG, PNG, or WebP image.';
        }
        if (file.size > MAX_IMAGE_BYTES) {
            return 'Image must be 5 MB or smaller.';
        }
        return null;
    }

    function handleCreateFileChange(event: ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0] ?? null;
        const validationError = validateClientImage(file);
        setCreateFileError(validationError);
        if (validationError) {
            createForm.setData('image', null);
            event.target.value = '';
            return;
        }
        createForm.setData('image', file);
    }

    function handleEditFileChange(event: ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0] ?? null;
        const validationError = validateClientImage(file);
        setEditFileError(validationError);
        if (validationError) {
            editForm.setData('image', null);
            event.target.value = '';
            return;
        }
        editForm.setData('image', file);
    }

    function clearCreateFile() {
        createForm.setData('image', null);
        setCreateFileError(null);
        if (createFileInputRef.current) {
            createFileInputRef.current.value = '';
        }
    }

    function clearEditFile() {
        editForm.setData('image', null);
        setEditFileError(null);
        if (editFileInputRef.current) {
            editFileInputRef.current.value = '';
        }
    }

    function handleCreateSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (createFileError) {
            return;
        }
        const hasFile = Boolean(createForm.data.image);
        createForm.transform((data) => {
            const trimmedUrl = data.image_url.trim();
            if (hasFile) {
                return {
                    category_id: String(data.category_id),
                    name: data.name,
                    description: data.description,
                    price_inr: String(data.price_inr),
                    is_available: data.is_available ? '1' : '0',
                    sort_order: String(data.sort_order),
                    image: data.image,
                    ...(trimmedUrl !== '' ? { image_url: trimmedUrl } : {}),
                };
            }
            return {
                category_id: Number(data.category_id),
                name: data.name,
                description: data.description,
                price_inr: Number(data.price_inr),
                is_available: Boolean(data.is_available),
                sort_order: Number(data.sort_order),
                ...(trimmedUrl !== '' ? { image_url: trimmedUrl } : {}),
            };
        });
        createForm.post('/admin/menu-items', {
            forceFormData: hasFile,
            preserveScroll: true,
            onSuccess: () => {
                createForm.setData({
                    category_id: defaultCategoryId,
                    name: '',
                    description: '',
                    price_inr: '',
                    image: null,
                    image_url: '',
                    is_available: true,
                    sort_order: 0,
                });
                setCreateFileError(null);
                if (createFileInputRef.current) {
                    createFileInputRef.current.value = '';
                }
            },
        });
    }

    function startEditing(item: MenuItemRow) {
        setEditingItem(item);
        setEditFileError(null);
        editForm.clearErrors();
        if (editFileInputRef.current) {
            editFileInputRef.current.value = '';
        }
        editForm.setData({
            category_id: String(item.category_id),
            name: item.name,
            description: item.description,
            price_inr: String(item.price_inr),
            image: null,
            image_url:
                item.image_path && (item.image_path.startsWith('http://') || item.image_path.startsWith('https://'))
                    ? item.image_path
                    : '',
            is_available: item.is_available,
            sort_order: item.sort_order,
            _method: 'put',
        });
    }

    function cancelEditing() {
        setEditingItem(null);
        setEditFileError(null);
        editForm.clearErrors();
        if (editFileInputRef.current) {
            editFileInputRef.current.value = '';
        }
    }

    function handleEditSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!editingItem || editFileError) {
            return;
        }
        const hasFile = Boolean(editForm.data.image);
        editForm.transform((data) => {
            const trimmedUrl = data.image_url.trim();
            if (hasFile) {
                return {
                    category_id: String(data.category_id),
                    name: data.name,
                    description: data.description,
                    price_inr: String(data.price_inr),
                    is_available: data.is_available ? '1' : '0',
                    sort_order: String(data.sort_order),
                    image: data.image,
                    ...(trimmedUrl !== '' ? { image_url: trimmedUrl } : {}),
                };
            }
            return {
                category_id: Number(data.category_id),
                name: data.name,
                description: data.description,
                price_inr: Number(data.price_inr),
                is_available: Boolean(data.is_available),
                sort_order: Number(data.sort_order),
                ...(trimmedUrl !== '' ? { image_url: trimmedUrl } : {}),
            };
        });
        editForm.put(`/admin/menu-items/${editingItem.id}`, {
            forceFormData: hasFile,
            preserveScroll: true,
            onSuccess: () => {
                const updatedId = editingItem.id;
                setBrokenImageIds((current) => {
                    const next = { ...current };
                    delete next[updatedId];
                    return next;
                });
                setEditingItem(null);
                setEditFileError(null);
                if (editFileInputRef.current) {
                    editFileInputRef.current.value = '';
                }
            },
        });
    }

    function handleToggleAvailability(item: MenuItemRow) {
        router.patch(`/admin/menu-items/${item.id}/availability`, {}, { preserveScroll: true });
    }

    function confirmDelete() {
        if (!pendingDelete) {
            return;
        }
        const targetId = pendingDelete.id;
        setPendingDelete(null);
        router.delete(`/admin/menu-items/${targetId}`, { preserveScroll: true });
    }

    const pageNumbers = Array.from({ length: pagination.last_page }, (_, index) => index + 1);

    return (
        <AdminLayout activeNav="menu-items">
            <Head title="Menu Items — The Grand Table Admin" />

            <PageHeader
                eyebrow="Culinary Catalog"
                title="Menu Items"
                description="Search, filter, sort, upload photography, and manage availability across every dish on your menu."
            />

            <div className="mt-6">
                <FlashBanner status={statusMessage} error={errorMessage} />
            </div>

            {/* Create Form */}
            <section className="mt-8 rounded-sm border border-[#E2D9CB] bg-[#FFFDF9] p-6 sm:p-8">
                <div className="border-b border-[#EAE2D6] pb-4">
                    <p className="text-[10px] font-semibold tracking-[0.18em] text-[#9A7B4F] uppercase">New Dish</p>
                    <h2 className="mt-0.5 font-serif text-2xl text-[#18201A]">Create Menu Item</h2>
                </div>

                {categories.length === 0 ? (
                    <p className="mt-5 rounded-sm border border-[#E2D9CB] bg-[#FAF7F2] px-4 py-3 text-sm text-[#586159]">
                        Create at least one category before adding dishes.{' '}
                        <Link
                            href="/admin/categories"
                            className="font-medium text-[#1B3B2B] underline underline-offset-4"
                        >
                            Go to Categories
                        </Link>
                    </p>
                ) : (
                    <form onSubmit={handleCreateSubmit} className="mt-6 grid gap-5 md:grid-cols-2" noValidate>
                        <div>
                            <FieldLabel htmlFor="create-name">Dish Name</FieldLabel>
                            <Input
                                id="create-name"
                                type="text"
                                required
                                value={createForm.data.name}
                                onChange={(event) => createForm.setData('name', event.target.value)}
                                placeholder="e.g. Paneer Tikka"
                            />
                            <FieldError message={createForm.errors.name} />
                        </div>

                        <div>
                            <FieldLabel htmlFor="create-category">Category</FieldLabel>
                            <Select
                                id="create-category"
                                required
                                value={createForm.data.category_id}
                                onChange={(event) => createForm.setData('category_id', event.target.value)}
                            >
                                {categories.map((category) => (
                                    <option key={category.id} value={category.id}>
                                        {category.name}
                                        {category.is_active ? '' : ' (Inactive)'}
                                    </option>
                                ))}
                            </Select>
                            <FieldError message={createForm.errors.category_id} />
                        </div>

                        <div className="md:col-span-2">
                            <FieldLabel htmlFor="create-description">Description</FieldLabel>
                            <Textarea
                                id="create-description"
                                rows={2}
                                required
                                value={createForm.data.description}
                                onChange={(event) => createForm.setData('description', event.target.value)}
                                placeholder="Describe the preparation, key ingredients, and accompaniment"
                            />
                            <FieldError message={createForm.errors.description} />
                        </div>

                        <div>
                            <FieldLabel htmlFor="create-price">Price (INR)</FieldLabel>
                            <Input
                                id="create-price"
                                type="number"
                                min={1}
                                required
                                value={createForm.data.price_inr}
                                onChange={(event) => createForm.setData('price_inr', event.target.value)}
                                placeholder="e.g. 380"
                            />
                            <FieldError message={createForm.errors.price_inr} />
                        </div>

                        <div>
                            <FieldLabel htmlFor="create-sort-order">Sort Order</FieldLabel>
                            <Input
                                id="create-sort-order"
                                type="number"
                                min={0}
                                value={createForm.data.sort_order}
                                onChange={(event) =>
                                    createForm.setData('sort_order', Number.parseInt(event.target.value, 10) || 0)
                                }
                            />
                            <FieldError message={createForm.errors.sort_order} />
                        </div>

                        <div className="md:col-span-2">
                            <FieldLabel htmlFor="create-image">
                                Dish Photo (Optional · JPEG, PNG, or WebP · Max 5 MB)
                            </FieldLabel>
                            <div className="mt-2 flex flex-col gap-4 sm:flex-row sm:items-start">
                                <div className="flex-1">
                                    <input
                                        ref={createFileInputRef}
                                        id="create-image"
                                        type="file"
                                        accept={ACCEPTED_IMAGE_TYPES}
                                        onChange={handleCreateFileChange}
                                        className="block w-full rounded-sm border border-[#D4CBB9] bg-[#FAF7F2]/60 px-3 py-2 text-sm text-[#3D473F] file:mr-4 file:rounded-sm file:border file:border-[#1B3B2B]/25 file:bg-[#E8EFE9] file:px-3.5 file:py-1.5 file:text-xs file:font-semibold file:tracking-wider file:text-[#1B3B2B] file:uppercase hover:file:bg-[#D7E4DB]"
                                    />
                                    <FieldError message={createFileError ?? createForm.errors.image} />
                                    {createForm.data.image && (
                                        <button
                                            type="button"
                                            onClick={clearCreateFile}
                                            className="mt-2 text-xs font-medium text-[#586159] underline underline-offset-2 hover:text-[#18201A]"
                                        >
                                            Remove selected image
                                        </button>
                                    )}
                                </div>

                                {createPreviewUrl && (
                                    <div className="shrink-0 overflow-hidden rounded-sm border border-[#D4CBB9] bg-[#F3EDE2]">
                                        <img
                                            src={createPreviewUrl}
                                            alt="Selected dish photo preview"
                                            className="h-24 w-32 object-cover"
                                        />
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="md:col-span-2">
                            <FieldLabel htmlFor="create-image-url">
                                Or Image URL (Recommended for Cloud Hosting)
                            </FieldLabel>
                            <Input
                                id="create-image-url"
                                type="url"
                                value={createForm.data.image_url}
                                onChange={(event) => createForm.setData('image_url', event.target.value)}
                                placeholder="https://images.unsplash.com/..."
                            />
                            <p className="mt-1 text-xs text-[#687169]">
                                External HTTPS image URLs persist across container restarts and redeployments.
                            </p>
                            <FieldError message={createForm.errors.image_url} />
                        </div>

                        <div className="flex items-center md:col-span-2">
                            <label className="flex cursor-pointer items-center gap-2.5 text-sm text-[#3D473F]">
                                <input
                                    type="checkbox"
                                    checked={createForm.data.is_available}
                                    onChange={(event) => createForm.setData('is_available', event.target.checked)}
                                    className="h-4 w-4 rounded-sm border-[#CFC4B2] accent-[#1B3B2B]"
                                />
                                <span>Available today</span>
                            </label>
                        </div>

                        <div className="border-t border-[#EAE2D6] pt-5 md:col-span-2">
                            <Button type="submit" disabled={createForm.processing || Boolean(createFileError)}>
                                {createForm.processing ? 'Creating...' : 'Create Menu Item'}
                            </Button>
                        </div>
                    </form>
                )}
            </section>

            {/* Edit Modal */}
            {editingItem && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="edit-item-title"
                    className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#142018]/45 p-4"
                    onClick={(event) => {
                        if (event.target === event.currentTarget) {
                            cancelEditing();
                        }
                    }}
                >
                    <section className="my-auto max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-sm border border-[#D4CBB9] bg-[#FFFDF9] p-6 shadow-xl sm:p-8">
                        <div className="flex items-center justify-between gap-4 border-b border-[#EAE2D6] pb-4">
                            <div>
                                <p className="text-[10px] font-semibold tracking-[0.18em] text-[#1B3B2B] uppercase">
                                    Editing Dish
                                </p>
                                <h2 id="edit-item-title" className="mt-0.5 font-serif text-2xl text-[#18201A]">
                                    {editingItem.name}
                                </h2>
                            </div>
                            <Button variant="ghost" onClick={cancelEditing}>
                                Close
                            </Button>
                        </div>

                        <form onSubmit={handleEditSubmit} className="mt-6 grid gap-5 md:grid-cols-2" noValidate>
                            <div>
                                <FieldLabel htmlFor="edit-name">Dish Name</FieldLabel>
                                <Input
                                    id="edit-name"
                                    type="text"
                                    required
                                    value={editForm.data.name}
                                    onChange={(event) => editForm.setData('name', event.target.value)}
                                />
                                <FieldError message={editForm.errors.name} />
                            </div>

                            <div>
                                <FieldLabel htmlFor="edit-category">Category</FieldLabel>
                                <Select
                                    id="edit-category"
                                    required
                                    value={editForm.data.category_id}
                                    onChange={(event) => editForm.setData('category_id', event.target.value)}
                                >
                                    {categories.map((category) => (
                                        <option key={category.id} value={category.id}>
                                            {category.name}
                                            {category.is_active ? '' : ' (Inactive)'}
                                        </option>
                                    ))}
                                </Select>
                                <FieldError message={editForm.errors.category_id} />
                            </div>

                            <div className="md:col-span-2">
                                <FieldLabel htmlFor="edit-description">Description</FieldLabel>
                                <Textarea
                                    id="edit-description"
                                    rows={2}
                                    required
                                    value={editForm.data.description}
                                    onChange={(event) => editForm.setData('description', event.target.value)}
                                />
                                <FieldError message={editForm.errors.description} />
                            </div>

                            <div>
                                <FieldLabel htmlFor="edit-price">Price (INR)</FieldLabel>
                                <Input
                                    id="edit-price"
                                    type="number"
                                    min={1}
                                    required
                                    value={editForm.data.price_inr}
                                    onChange={(event) => editForm.setData('price_inr', event.target.value)}
                                />
                                <FieldError message={editForm.errors.price_inr} />
                            </div>

                            <div>
                                <FieldLabel htmlFor="edit-sort-order">Sort Order</FieldLabel>
                                <Input
                                    id="edit-sort-order"
                                    type="number"
                                    min={0}
                                    value={editForm.data.sort_order}
                                    onChange={(event) =>
                                        editForm.setData('sort_order', Number.parseInt(event.target.value, 10) || 0)
                                    }
                                />
                                <FieldError message={editForm.errors.sort_order} />
                            </div>

                            <div className="md:col-span-2">
                                <FieldLabel htmlFor="edit-image">
                                    Replace Dish Photo (Optional · JPEG, PNG, or WebP · Max 5 MB)
                                </FieldLabel>
                                <div className="mt-2 flex flex-col gap-4 sm:flex-row sm:items-start">
                                    <div className="flex-1">
                                        <input
                                            ref={editFileInputRef}
                                            id="edit-image"
                                            type="file"
                                            accept={ACCEPTED_IMAGE_TYPES}
                                            onChange={handleEditFileChange}
                                            className="block w-full rounded-sm border border-[#D4CBB9] bg-[#FAF7F2]/60 px-3 py-2 text-sm text-[#3D473F] file:mr-4 file:rounded-sm file:border file:border-[#1B3B2B]/25 file:bg-[#E8EFE9] file:px-3.5 file:py-1.5 file:text-xs file:font-semibold file:tracking-wider file:text-[#1B3B2B] file:uppercase hover:file:bg-[#D7E4DB]"
                                        />
                                        <p className="mt-1.5 text-xs text-[#687169]">
                                            Leave empty to preserve the current photograph.
                                        </p>
                                        <FieldError message={editFileError ?? editForm.errors.image} />
                                        {editForm.data.image && (
                                            <button
                                                type="button"
                                                onClick={clearEditFile}
                                                className="mt-2 text-xs font-medium text-[#586159] underline underline-offset-2 hover:text-[#18201A]"
                                            >
                                                Keep current photo instead
                                            </button>
                                        )}
                                    </div>

                                    {(editPreviewUrl || editingItem.image_url) && (
                                        <div className="shrink-0">
                                            <p className="mb-1 text-[10px] font-semibold tracking-[0.16em] text-[#687169] uppercase">
                                                {editPreviewUrl ? 'New Preview' : 'Current Photo'}
                                            </p>
                                            <div className="overflow-hidden rounded-sm border border-[#D4CBB9] bg-[#F3EDE2]">
                                                <img
                                                    src={editPreviewUrl ?? editingItem.image_url ?? undefined}
                                                    alt={
                                                        editPreviewUrl
                                                            ? `New preview for ${editingItem.name}`
                                                            : editingItem.name
                                                    }
                                                    className="h-24 w-32 object-cover"
                                                />
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="md:col-span-2">
                                <FieldLabel htmlFor="edit-image-url">
                                    Or Image URL (Recommended for Cloud Hosting)
                                </FieldLabel>
                                <Input
                                    id="edit-image-url"
                                    type="url"
                                    value={editForm.data.image_url}
                                    onChange={(event) => editForm.setData('image_url', event.target.value)}
                                    placeholder="https://images.unsplash.com/..."
                                />
                                <p className="mt-1 text-xs text-[#687169]">
                                    Paste a permanent HTTPS food photo URL to fix missing images after redeploys.
                                </p>
                                <FieldError message={editForm.errors.image_url} />
                            </div>

                            <div className="flex items-center md:col-span-2">
                                <label className="flex cursor-pointer items-center gap-2.5 text-sm text-[#3D473F]">
                                    <input
                                        type="checkbox"
                                        checked={editForm.data.is_available}
                                        onChange={(event) => editForm.setData('is_available', event.target.checked)}
                                        className="h-4 w-4 rounded-sm border-[#CFC4B2] accent-[#1B3B2B]"
                                    />
                                    <span>Available today</span>
                                </label>
                            </div>

                            <div className="flex items-center gap-3 border-t border-[#EAE2D6] pt-5 md:col-span-2">
                                <Button type="submit" disabled={editForm.processing || Boolean(editFileError)}>
                                    {editForm.processing ? 'Saving...' : 'Save Changes'}
                                </Button>
                                <Button variant="secondary" onClick={cancelEditing}>
                                    Cancel
                                </Button>
                            </div>
                        </form>
                    </section>
                </div>
            )}

            {/* Menu Items Filter Toolbar + Table */}
            <section className="mt-8 overflow-hidden rounded-sm border border-[#E2D9CB] bg-[#FFFDF9]">
                <div className="space-y-4 border-b border-[#EAE2D6] px-6 py-5">
                    <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-baseline">
                        <h2 className="font-serif text-2xl text-[#18201A]">All Dishes</h2>
                        <p className="text-xs font-medium text-[#586159] tabular-nums">
                            {pagination.total === 0
                                ? '0 matching dishes'
                                : `Showing ${pagination.from}–${pagination.to} of ${pagination.total} ${
                                      pagination.total === 1 ? 'dish' : 'dishes'
                                  }`}
                        </p>
                    </div>

                    <div className="grid gap-3 md:grid-cols-12 md:items-center">
                        <form onSubmit={handleSearchSubmit} className="relative md:col-span-4">
                            <SearchIcon className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#6B7F72]" />
                            <input
                                type="search"
                                value={searchInput}
                                onChange={(event) => handleSearchChange(event.target.value)}
                                placeholder="Search by dish name..."
                                aria-label="Search dishes by name"
                                className="w-full rounded-sm border border-[#D4CBB9] bg-[#FAF7F2]/70 py-2 pr-3 pl-9 text-sm text-[#1C241E] placeholder-[#8A918B] transition-colors focus:border-[#1B3B2B] focus:bg-[#FFFDF9] focus:outline-none"
                            />
                        </form>

                        <div className="md:col-span-3">
                            <select
                                value={filters.category === null ? 'all' : String(filters.category)}
                                onChange={(event) => {
                                    const value = event.target.value;
                                    navigateWithFilters({
                                        category: value === 'all' ? null : Number(value),
                                        page: 1,
                                    });
                                }}
                                aria-label="Filter by category"
                                className="w-full rounded-sm border border-[#D4CBB9] bg-[#FAF7F2]/70 px-3 py-2 text-sm text-[#1C241E] transition-colors focus:border-[#1B3B2B] focus:bg-[#FFFDF9] focus:outline-none"
                            >
                                <option value="all">All Categories</option>
                                {categories.map((category) => (
                                    <option key={category.id} value={String(category.id)}>
                                        {category.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="md:col-span-3">
                            <select
                                value={filters.sort}
                                onChange={(event) =>
                                    navigateWithFilters({
                                        sort: event.target.value as ActiveFilters['sort'],
                                        page: 1,
                                    })
                                }
                                aria-label="Sort dishes"
                                className="w-full rounded-sm border border-[#D4CBB9] bg-[#FAF7F2]/70 px-3 py-2 text-sm text-[#1C241E] transition-colors focus:border-[#1B3B2B] focus:bg-[#FFFDF9] focus:outline-none"
                            >
                                <option value="name">Sort: Name (A–Z)</option>
                                <option value="price_asc">Sort: Price (Low to High)</option>
                                <option value="price_desc">Sort: Price (High to Low)</option>
                                <option value="recent">Sort: Recently Added</option>
                            </select>
                        </div>

                        <div className="flex justify-end md:col-span-2">
                            {hasActiveFilters && (
                                <Button variant="ghost" onClick={handleClearFilters} className="w-full md:w-auto">
                                    Clear Filters
                                </Button>
                            )}
                        </div>
                    </div>

                    <div
                        className="flex flex-wrap items-center gap-2 pt-0.5"
                        role="group"
                        aria-label="Filter by availability"
                    >
                        {(
                            [
                                { value: 'all', label: 'All' },
                                { value: 'available', label: 'Available' },
                                { value: 'unavailable', label: 'Unavailable' },
                            ] as const
                        ).map((option) => {
                            const active = filters.availability === option.value;
                            return (
                                <button
                                    key={option.value}
                                    type="button"
                                    aria-pressed={active}
                                    onClick={() => navigateWithFilters({ availability: option.value, page: 1 })}
                                    className={`rounded-sm border px-3.5 py-1 text-[11px] font-semibold tracking-[0.12em] uppercase transition-colors duration-200 ${
                                        active
                                            ? 'border-[#1B3B2B] bg-[#1B3B2B] text-[#FAF7F2]'
                                            : 'border-[#D4CBB9] bg-[#FFFDF9] text-[#465047] hover:border-[#1B3B2B] hover:text-[#1B3B2B]'
                                    }`}
                                >
                                    {option.label}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {menuItems.length === 0 ? (
                    <EmptyState
                        icon={<MenuItemsIcon className="h-5 w-5" />}
                        title={hasActiveFilters ? 'No matching dishes found' : 'No menu items yet'}
                        description={
                            hasActiveFilters
                                ? 'No dishes match your current search, category, or availability filters.'
                                : 'Add your first dish using the form above to populate the customer menu.'
                        }
                        action={
                            hasActiveFilters ? (
                                <Button variant="secondary" onClick={handleClearFilters}>
                                    Clear Filters
                                </Button>
                            ) : undefined
                        }
                    />
                ) : (
                    <>
                        {/* Mobile Card List */}
                        <ul className="divide-y divide-[#EAE2D6] md:hidden">
                            {menuItems.map((item) => (
                                <li key={item.id} className="space-y-3 p-4">
                                    <div className="flex items-start gap-3.5">
                                        <div
                                            className={`h-16 w-20 shrink-0 overflow-hidden rounded-sm ${
                                                item.image_url && !brokenImageIds[item.id]
                                                    ? 'border border-[#E2D9CB] bg-[#F3EDE2]'
                                                    : 'border border-dashed border-[#9A7B4F]/60 bg-[#F6EFE2]'
                                            }`}
                                        >
                                            {item.image_url && !brokenImageIds[item.id] ? (
                                                <img
                                                    src={item.image_url}
                                                    alt={item.name}
                                                    loading="lazy"
                                                    onError={() =>
                                                        setBrokenImageIds((current) => ({
                                                            ...current,
                                                            [item.id]: true,
                                                        }))
                                                    }
                                                    className={`h-full w-full object-cover ${
                                                        item.is_available ? '' : 'opacity-65 grayscale-[50%]'
                                                    }`}
                                                />
                                            ) : (
                                                <div className="flex h-full w-full flex-col items-center justify-center gap-0.5 text-[#78592A]">
                                                    <BrandCrestIcon className="h-3.5 w-3.5 opacity-70" />
                                                    <span className="text-[9px] font-semibold tracking-wider uppercase">
                                                        {item.image_url ? 'Missing' : 'No photo'}
                                                    </span>
                                                </div>
                                            )}
                                        </div>

                                        <div className="min-w-0 flex-1">
                                            <div className="flex items-start justify-between gap-2">
                                                <p className="font-serif text-lg leading-tight text-[#18201A]">
                                                    {item.name}
                                                </p>
                                                <span className="shrink-0 text-sm font-semibold text-[#1B3B2B] tabular-nums">
                                                    {formatInr(item.price_inr)}
                                                </span>
                                            </div>
                                            <p className="mt-0.5 text-[11px] font-medium text-[#6B7F72]">
                                                {item.category_name} · Order {item.sort_order}
                                            </p>
                                            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#586159]">
                                                {item.description}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between gap-3 border-t border-[#F0E9DC] pt-3">
                                        <button
                                            type="button"
                                            onClick={() => handleToggleAvailability(item)}
                                            aria-pressed={item.is_available}
                                            className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-sm border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                                                item.is_available
                                                    ? 'border-[#1B3B2B]/25 bg-[#E8EFE9] text-[#1B3B2B]'
                                                    : 'border-[#9A7B4F]/30 bg-[#F6EFE2] text-[#78592A]'
                                            }`}
                                        >
                                            <span
                                                className={`h-1.5 w-1.5 rounded-full ${
                                                    item.is_available ? 'bg-[#1B3B2B]' : 'bg-[#9A7B4F]'
                                                }`}
                                                aria-hidden="true"
                                            />
                                            {item.is_available ? 'Available' : 'Unavailable'}
                                        </button>

                                        <div className="flex items-center gap-4">
                                            <button
                                                type="button"
                                                onClick={() => startEditing(item)}
                                                className="min-h-[36px] text-xs font-semibold tracking-[0.08em] text-[#1B3B2B] uppercase hover:underline"
                                            >
                                                Edit
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setPendingDelete(item)}
                                                className="min-h-[36px] text-xs font-semibold tracking-[0.08em] text-[#8C2424] uppercase hover:underline"
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </div>
                                </li>
                            ))}
                        </ul>

                        {/* Desktop Table */}
                        <div className="hidden overflow-x-auto md:block">
                            <table className="w-full text-left text-sm">
                                <thead className="border-b border-[#EAE2D6] bg-[#F4EFE6]/70 text-[10px] font-semibold tracking-[0.18em] text-[#586159] uppercase">
                                    <tr>
                                        <th className="px-6 py-3.5">Dish</th>
                                        <th className="px-6 py-3.5">Category</th>
                                        <th className="px-6 py-3.5">Price</th>
                                        <th className="px-6 py-3.5">Order</th>
                                        <th className="px-6 py-3.5">Availability</th>
                                        <th className="px-6 py-3.5 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#EAE2D6]">
                                    {menuItems.map((item) => (
                                        <tr key={item.id} className="transition-colors hover:bg-[#FAF7F2]/70">
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-4">
                                                    <div
                                                        className={`h-14 w-20 shrink-0 overflow-hidden rounded-sm ${
                                                            item.image_url && !brokenImageIds[item.id]
                                                                ? 'border border-[#E2D9CB] bg-[#F3EDE2]'
                                                                : 'border border-dashed border-[#9A7B4F]/60 bg-[#F6EFE2]'
                                                        }`}
                                                    >
                                                        {item.image_url && !brokenImageIds[item.id] ? (
                                                            <img
                                                                src={item.image_url}
                                                                alt={item.name}
                                                                loading="lazy"
                                                                onError={() =>
                                                                    setBrokenImageIds((current) => ({
                                                                        ...current,
                                                                        [item.id]: true,
                                                                    }))
                                                                }
                                                                className={`h-full w-full object-cover ${
                                                                    item.is_available
                                                                        ? ''
                                                                        : 'opacity-65 grayscale-[50%]'
                                                                }`}
                                                            />
                                                        ) : (
                                                            <div
                                                                title={
                                                                    item.image_url
                                                                        ? 'Image could not be loaded — click Edit to re-upload'
                                                                        : 'Missing dish photo — click Edit to upload'
                                                                }
                                                                className="flex h-full w-full flex-col items-center justify-center gap-0.5 text-[#78592A]"
                                                            >
                                                                <BrandCrestIcon className="h-3.5 w-3.5 opacity-70" />
                                                                <span className="text-[9px] font-semibold tracking-wider uppercase">
                                                                    {item.image_url ? 'Missing' : 'No photo'}
                                                                </span>
                                                            </div>
                                                        )}
                                                    </div>
                                                    <div className="min-w-0">
                                                        <p className="font-serif text-lg leading-tight text-[#18201A]">
                                                            {item.name}
                                                        </p>
                                                        <p className="mt-0.5 max-w-xs truncate text-xs text-[#687169]">
                                                            {item.description}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-xs font-medium text-[#465047]">
                                                {item.category_name}
                                            </td>
                                            <td className="px-6 py-4 font-semibold text-[#1B3B2B] tabular-nums">
                                                {formatInr(item.price_inr)}
                                            </td>
                                            <td className="px-6 py-4 text-xs text-[#586159] tabular-nums">
                                                {item.sort_order}
                                            </td>
                                            <td className="px-6 py-4">
                                                <button
                                                    type="button"
                                                    onClick={() => handleToggleAvailability(item)}
                                                    aria-pressed={item.is_available}
                                                    title="Toggle dish availability"
                                                    className={`inline-flex items-center gap-1.5 rounded-sm border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                                                        item.is_available
                                                            ? 'border-[#1B3B2B]/25 bg-[#E8EFE9] text-[#1B3B2B] hover:bg-[#D7E4DB]'
                                                            : 'border-[#9A7B4F]/30 bg-[#F6EFE2] text-[#78592A] hover:bg-[#ECE1CC]'
                                                    }`}
                                                >
                                                    <span
                                                        className={`h-1.5 w-1.5 rounded-full ${
                                                            item.is_available ? 'bg-[#1B3B2B]' : 'bg-[#9A7B4F]'
                                                        }`}
                                                        aria-hidden="true"
                                                    />
                                                    {item.is_available ? 'Available' : 'Unavailable'}
                                                </button>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <div className="inline-flex items-center gap-3">
                                                    <button
                                                        type="button"
                                                        onClick={() => startEditing(item)}
                                                        className="text-xs font-semibold tracking-[0.08em] text-[#1B3B2B] uppercase hover:underline"
                                                    >
                                                        Edit
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => setPendingDelete(item)}
                                                        className="text-xs font-semibold tracking-[0.08em] text-[#8C2424] uppercase hover:underline"
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {pagination.last_page > 1 && (
                            <nav
                                aria-label="Menu items pagination"
                                className="flex flex-col items-center justify-between gap-3 border-t border-[#EAE2D6] bg-[#FAF7F2]/50 px-6 py-4 sm:flex-row"
                            >
                                <p className="text-xs text-[#586159] tabular-nums">
                                    Page {pagination.current_page} of {pagination.last_page}
                                </p>

                                <div className="flex flex-wrap items-center gap-1.5">
                                    <Button
                                        variant="secondary"
                                        disabled={pagination.current_page <= 1}
                                        onClick={() => navigateWithFilters({ page: pagination.current_page - 1 })}
                                        className="px-3 py-1.5 text-[11px]"
                                    >
                                        Previous
                                    </Button>

                                    {pageNumbers.map((pageNumber) => {
                                        const isCurrent = pageNumber === pagination.current_page;
                                        return (
                                            <button
                                                key={pageNumber}
                                                type="button"
                                                aria-current={isCurrent ? 'page' : undefined}
                                                onClick={() => navigateWithFilters({ page: pageNumber })}
                                                className={`min-w-8 rounded-sm border px-2.5 py-1.5 text-xs font-semibold tabular-nums transition-colors ${
                                                    isCurrent
                                                        ? 'border-[#1B3B2B] bg-[#1B3B2B] text-[#FAF7F2]'
                                                        : 'border-[#D4CBB9] bg-[#FFFDF9] text-[#465047] hover:border-[#1B3B2B] hover:text-[#1B3B2B]'
                                                }`}
                                            >
                                                {pageNumber}
                                            </button>
                                        );
                                    })}

                                    <Button
                                        variant="secondary"
                                        disabled={!pagination.has_more_pages}
                                        onClick={() => navigateWithFilters({ page: pagination.current_page + 1 })}
                                        className="px-3 py-1.5 text-[11px]"
                                    >
                                        Next
                                    </Button>
                                </div>
                            </nav>
                        )}
                    </>
                )}
            </section>

            <ConfirmModal
                open={pendingDelete !== null}
                title={pendingDelete ? `Delete "${pendingDelete.name}"?` : 'Delete menu item?'}
                description="This dish will be permanently removed from the menu along with any uploaded photo."
                confirmLabel="Delete Dish"
                onConfirm={confirmDelete}
                onCancel={() => setPendingDelete(null)}
            />
        </AdminLayout>
    );
}
