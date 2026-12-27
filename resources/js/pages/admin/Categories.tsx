import { Head, router, useForm, usePage } from '@inertiajs/react';
import { useEffect, useState, type FormEvent } from 'react';

import {
    Button,
    CategoriesIcon,
    ConfirmModal,
    EmptyState,
    FieldError,
    FieldLabel,
    FlashBanner,
    Input,
    PageHeader,
    StatusBadge,
    Textarea,
} from '@/components/admin/ui';
import AdminLayout from '@/layouts/AdminLayout';

interface CategoryRow {
    id: number;
    name: string;
    slug: string;
    description: string | null;
    is_active: boolean;
    sort_order: number;
    menu_items_count: number;
}

interface CategoriesPageProps {
    categories: CategoryRow[];
    status?: string | null;
    error?: string | null;
    [key: string]: unknown;
}

interface CreateFormData {
    name: string;
    slug: string;
    description: string;
}

interface EditFormData {
    name: string;
    slug: string;
    description: string;
    is_active: boolean;
    sort_order: number;
}

function toSlug(value: string): string {
    return value
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-');
}

export default function Categories({ categories }: CategoriesPageProps) {
    const page = usePage<CategoriesPageProps>();
    const statusMessage = page.props.status;
    const errorMessage = page.props.error;

    const [editingCategory, setEditingCategory] = useState<CategoryRow | null>(null);
    const [pendingDelete, setPendingDelete] = useState<CategoryRow | null>(null);

    useEffect(() => {
        if (!editingCategory) {
            return;
        }
        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === 'Escape') {
                setEditingCategory(null);
                editForm.clearErrors();
            }
        }
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [editingCategory]);

    const createForm = useForm<CreateFormData>({
        name: '',
        slug: '',
        description: '',
    });

    const editForm = useForm<EditFormData>({
        name: '',
        slug: '',
        description: '',
        is_active: true,
        sort_order: 0,
    });

    function handleCreateSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        createForm.post('/admin/categories', {
            preserveScroll: true,
            onSuccess: () => createForm.reset(),
        });
    }

    function startEditing(category: CategoryRow) {
        setEditingCategory(category);
        editForm.clearErrors();
        editForm.setData({
            name: category.name,
            slug: category.slug,
            description: category.description ?? '',
            is_active: category.is_active,
            sort_order: category.sort_order,
        });
    }

    function cancelEditing() {
        setEditingCategory(null);
        editForm.clearErrors();
    }

    function handleEditSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!editingCategory) {
            return;
        }
        editForm.put(`/admin/categories/${editingCategory.id}`, {
            preserveScroll: true,
            onSuccess: () => setEditingCategory(null),
        });
    }

    function confirmDelete() {
        if (!pendingDelete) {
            return;
        }
        const targetId = pendingDelete.id;
        setPendingDelete(null);
        router.delete(`/admin/categories/${targetId}`, {
            preserveScroll: true,
        });
    }

    return (
        <AdminLayout activeNav="categories">
            <Head title="Categories — The Grand Table Admin" />

            <PageHeader
                eyebrow="Culinary Catalog"
                title="Categories"
                description="Organize your dining courses, control display ordering, and manage active visibility on the guest menu."
            />

            <div className="mt-6">
                <FlashBanner status={statusMessage} error={errorMessage} />
            </div>

            {/* Create Form */}
            <section className="mt-8 rounded-sm border border-[#E2D9CB] bg-[#FFFDF9] p-6 sm:p-8">
                <div className="border-b border-[#EAE2D6] pb-4">
                    <p className="text-[10px] font-semibold tracking-[0.18em] text-[#9A7B4F] uppercase">New Course</p>
                    <h2 className="mt-0.5 font-serif text-2xl text-[#18201A]">Create Category</h2>
                </div>

                <form onSubmit={handleCreateSubmit} className="mt-6 grid gap-5 md:grid-cols-2" noValidate>
                    <div>
                        <FieldLabel htmlFor="create-name">Name</FieldLabel>
                        <Input
                            id="create-name"
                            type="text"
                            required
                            value={createForm.data.name}
                            onChange={(event) => {
                                const name = event.target.value;
                                createForm.setData((current) => ({
                                    ...current,
                                    name,
                                    slug: current.slug === toSlug(current.name) ? toSlug(name) : current.slug,
                                }));
                            }}
                            placeholder="e.g. Starters"
                        />
                        <FieldError message={createForm.errors.name} />
                    </div>

                    <div>
                        <FieldLabel htmlFor="create-slug">URL Slug</FieldLabel>
                        <Input
                            id="create-slug"
                            type="text"
                            required
                            value={createForm.data.slug}
                            onChange={(event) => createForm.setData('slug', event.target.value)}
                            placeholder="e.g. starters"
                        />
                        <FieldError message={createForm.errors.slug} />
                    </div>

                    <div className="md:col-span-2">
                        <FieldLabel htmlFor="create-description">Description (Optional)</FieldLabel>
                        <Textarea
                            id="create-description"
                            rows={2}
                            value={createForm.data.description}
                            onChange={(event) => createForm.setData('description', event.target.value)}
                            placeholder="Short editorial note displayed on the guest menu"
                        />
                        <FieldError message={createForm.errors.description} />
                    </div>

                    <div className="md:col-span-2">
                        <Button type="submit" disabled={createForm.processing}>
                            {createForm.processing ? 'Creating...' : 'Create Category'}
                        </Button>
                    </div>
                </form>
            </section>

            {/* Edit Modal */}
            {editingCategory && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="edit-category-title"
                    className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#142018]/45 p-4"
                    onClick={(event) => {
                        if (event.target === event.currentTarget) {
                            cancelEditing();
                        }
                    }}
                >
                    <section className="my-auto max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-sm border border-[#D4CBB9] bg-[#FFFDF9] p-6 shadow-xl sm:p-8">
                        <div className="flex items-center justify-between gap-4 border-b border-[#EAE2D6] pb-4">
                            <div>
                                <p className="text-[10px] font-semibold tracking-[0.18em] text-[#1B3B2B] uppercase">
                                    Editing Course
                                </p>
                                <h2 id="edit-category-title" className="mt-0.5 font-serif text-2xl text-[#18201A]">
                                    {editingCategory.name}
                                </h2>
                            </div>
                            <Button variant="ghost" onClick={cancelEditing}>
                                Close
                            </Button>
                        </div>

                        <form onSubmit={handleEditSubmit} className="mt-6 grid gap-5 md:grid-cols-2" noValidate>
                            <div>
                                <FieldLabel htmlFor="edit-name">Name</FieldLabel>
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
                                <FieldLabel htmlFor="edit-slug">URL Slug</FieldLabel>
                                <Input
                                    id="edit-slug"
                                    type="text"
                                    required
                                    value={editForm.data.slug}
                                    onChange={(event) => editForm.setData('slug', event.target.value)}
                                />
                                <FieldError message={editForm.errors.slug} />
                            </div>

                            <div className="md:col-span-2">
                                <FieldLabel htmlFor="edit-description">Description (Optional)</FieldLabel>
                                <Textarea
                                    id="edit-description"
                                    rows={2}
                                    value={editForm.data.description}
                                    onChange={(event) => editForm.setData('description', event.target.value)}
                                />
                                <FieldError message={editForm.errors.description} />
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

                            <div className="flex items-end pb-2">
                                <label className="flex cursor-pointer items-center gap-2.5 text-sm text-[#3D473F]">
                                    <input
                                        type="checkbox"
                                        checked={editForm.data.is_active}
                                        onChange={(event) => editForm.setData('is_active', event.target.checked)}
                                        className="h-4 w-4 rounded-sm border-[#CFC4B2] accent-[#1B3B2B]"
                                    />
                                    <span>Active (visible on the guest menu)</span>
                                </label>
                            </div>

                            <div className="flex items-center gap-3 border-t border-[#EAE2D6] pt-5 md:col-span-2">
                                <Button type="submit" disabled={editForm.processing}>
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

            {/* Category Table */}
            <section className="mt-8 overflow-hidden rounded-sm border border-[#E2D9CB] bg-[#FFFDF9]">
                <div className="flex items-center justify-between border-b border-[#EAE2D6] px-6 py-4">
                    <h2 className="font-serif text-2xl text-[#18201A]">All Categories ({categories.length})</h2>
                    <span className="text-[11px] font-medium tracking-[0.14em] text-[#687169] uppercase">
                        Ordered by Display Sequence
                    </span>
                </div>

                {categories.length === 0 ? (
                    <EmptyState
                        icon={<CategoriesIcon className="h-5 w-5" />}
                        title="No categories yet"
                        description="Create your first dining category above (such as Starters or Main Course) to begin building your menu."
                    />
                ) : (
                    <>
                        {/* Mobile Card List */}
                        <ul className="divide-y divide-[#EAE2D6] md:hidden">
                            {categories.map((category) => (
                                <li key={category.id} className="space-y-3 p-5">
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="min-w-0">
                                            <p className="font-serif text-xl leading-tight text-[#18201A]">
                                                {category.name}
                                            </p>
                                            <p className="mt-0.5 font-mono text-[11px] text-[#687169]">
                                                {category.slug}
                                            </p>
                                        </div>
                                        <StatusBadge tone={category.is_active ? 'forest' : 'muted'}>
                                            {category.is_active ? 'Active' : 'Inactive'}
                                        </StatusBadge>
                                    </div>

                                    {category.description && (
                                        <p className="text-xs leading-relaxed text-[#586159]">{category.description}</p>
                                    )}

                                    <div className="flex items-center justify-between gap-3 border-t border-[#F0E9DC] pt-3">
                                        <div className="flex items-center gap-3 text-xs text-[#586159]">
                                            <span className="rounded-sm border border-[#E2D9CB] bg-[#FAF7F2] px-2 py-0.5 font-medium text-[#3D473F] tabular-nums">
                                                {category.menu_items_count}{' '}
                                                {category.menu_items_count === 1 ? 'dish' : 'dishes'}
                                            </span>
                                            <span className="tabular-nums">Order {category.sort_order}</span>
                                        </div>
                                        <div className="flex items-center gap-4">
                                            <button
                                                type="button"
                                                onClick={() => startEditing(category)}
                                                className="min-h-[36px] text-xs font-semibold tracking-[0.08em] text-[#1B3B2B] uppercase hover:underline"
                                            >
                                                Edit
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setPendingDelete(category)}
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
                                        <th className="px-6 py-3.5">Course</th>
                                        <th className="px-6 py-3.5">Slug</th>
                                        <th className="px-6 py-3.5">Dishes</th>
                                        <th className="px-6 py-3.5">Order</th>
                                        <th className="px-6 py-3.5">Status</th>
                                        <th className="px-6 py-3.5 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#EAE2D6]">
                                    {categories.map((category) => (
                                        <tr key={category.id} className="transition-colors hover:bg-[#FAF7F2]/70">
                                            <td className="px-6 py-4">
                                                <p className="font-serif text-lg leading-tight text-[#18201A]">
                                                    {category.name}
                                                </p>
                                                {category.description && (
                                                    <p className="mt-0.5 max-w-sm truncate text-xs text-[#687169]">
                                                        {category.description}
                                                    </p>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 font-mono text-xs text-[#586159]">
                                                {category.slug}
                                            </td>
                                            <td className="px-6 py-4 tabular-nums">
                                                <span className="inline-flex rounded-sm border border-[#E2D9CB] bg-[#FAF7F2] px-2.5 py-0.5 text-xs font-medium text-[#3D473F]">
                                                    {category.menu_items_count}{' '}
                                                    {category.menu_items_count === 1 ? 'dish' : 'dishes'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-xs text-[#586159] tabular-nums">
                                                {category.sort_order}
                                            </td>
                                            <td className="px-6 py-4">
                                                <StatusBadge tone={category.is_active ? 'forest' : 'muted'}>
                                                    {category.is_active ? 'Active' : 'Inactive'}
                                                </StatusBadge>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <div className="inline-flex items-center gap-3">
                                                    <button
                                                        type="button"
                                                        onClick={() => startEditing(category)}
                                                        className="text-xs font-semibold tracking-[0.08em] text-[#1B3B2B] uppercase hover:underline"
                                                    >
                                                        Edit
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => setPendingDelete(category)}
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
                    </>
                )}
            </section>

            <ConfirmModal
                open={pendingDelete !== null}
                title={pendingDelete ? `Delete "${pendingDelete.name}"?` : 'Delete category?'}
                description={
                    pendingDelete && pendingDelete.menu_items_count > 0
                        ? `This category currently contains ${pendingDelete.menu_items_count} menu item(s). The server will refuse deletion until those dishes are moved or deleted.`
                        : 'This category will be permanently removed from your dining catalog.'
                }
                confirmLabel="Delete Category"
                onConfirm={confirmDelete}
                onCancel={() => setPendingDelete(null)}
            />
        </AdminLayout>
    );
}
