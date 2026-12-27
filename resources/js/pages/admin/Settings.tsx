import { Head, useForm, usePage } from '@inertiajs/react';
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';

import {
    BrandCrestIcon,
    Button,
    FieldError,
    FieldLabel,
    FlashBanner,
    Input,
    PageHeader,
    Textarea,
} from '@/components/admin/ui';
import AdminLayout from '@/layouts/AdminLayout';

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

interface SettingsPageProps {
    settings: RestaurantSettings;
    status?: string | null;
    error?: string | null;
    [key: string]: unknown;
}

interface SettingsFormData {
    restaurant_name: string;
    tagline: string;
    address: string;
    phone: string;
    email: string;
    opening_hours: string;
    logo: File | null;
}

const ACCEPTED_LOGO_TYPES = 'image/jpeg,image/png,image/webp';
const MAX_LOGO_BYTES = 5 * 1024 * 1024;

function useLogoPreview(file: File | null): string | null {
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

export default function Settings({ settings }: SettingsPageProps) {
    const page = usePage<SettingsPageProps>();
    const statusMessage = page.props.status;
    const errorMessage = page.props.error;

    const [logoClientError, setLogoClientError] = useState<string | null>(null);
    const logoInputRef = useRef<HTMLInputElement | null>(null);

    const form = useForm<SettingsFormData>({
        restaurant_name: settings.restaurant_name,
        tagline: settings.tagline,
        address: settings.address,
        phone: settings.phone,
        email: settings.email,
        opening_hours: settings.opening_hours,
        logo: null,
    });

    const previewUrl = useLogoPreview(form.data.logo);

    function handleLogoChange(event: ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0] ?? null;
        if (!file) {
            setLogoClientError(null);
            form.setData('logo', null);
            return;
        }
        if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
            setLogoClientError('Please select a JPEG, PNG, or WebP logo image.');
            form.setData('logo', null);
            event.target.value = '';
            return;
        }
        if (file.size > MAX_LOGO_BYTES) {
            setLogoClientError('Logo file must be 5 MB or smaller.');
            form.setData('logo', null);
            event.target.value = '';
            return;
        }
        setLogoClientError(null);
        form.setData('logo', file);
    }

    function clearSelectedLogo() {
        form.setData('logo', null);
        setLogoClientError(null);
        if (logoInputRef.current) {
            logoInputRef.current.value = '';
        }
    }

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (logoClientError) {
            return;
        }
        const hasLogo = Boolean(form.data.logo);
        form.transform((data) => {
            if (hasLogo) {
                return data;
            }
            return {
                restaurant_name: data.restaurant_name,
                tagline: data.tagline,
                address: data.address,
                phone: data.phone,
                email: data.email,
                opening_hours: data.opening_hours,
            };
        });
        form.put('/admin/settings', {
            forceFormData: hasLogo,
            preserveScroll: true,
            onSuccess: () => {
                form.setData('logo', null);
                setLogoClientError(null);
                if (logoInputRef.current) {
                    logoInputRef.current.value = '';
                }
            },
        });
    }

    return (
        <AdminLayout activeNav="settings">
            <Head title="Restaurant Settings — Admin" />

            <PageHeader
                eyebrow="Dining Room Profile"
                title="Restaurant Settings"
                description="Manage your restaurant name, branding, contact details, and opening hours displayed on the guest menu and printable QR card."
            />

            <div className="mt-6">
                <FlashBanner status={statusMessage} error={errorMessage} />
            </div>

            <form onSubmit={handleSubmit} className="mt-8 space-y-6" noValidate>
                {/* Brand Identity */}
                <section className="rounded-sm border border-[#E2D9CB] bg-[#FFFDF9] p-6 sm:p-8">
                    <div className="border-b border-[#EAE2D6] pb-4">
                        <p className="text-[10px] font-semibold tracking-[0.18em] text-[#9A7B4F] uppercase">Identity</p>
                        <h2 className="mt-0.5 font-serif text-2xl text-[#18201A]">Brand &amp; Presentation</h2>
                    </div>

                    <div className="mt-6 grid gap-6 md:grid-cols-2">
                        <div className="md:col-span-2">
                            <FieldLabel htmlFor="restaurant_name">Restaurant Name</FieldLabel>
                            <Input
                                id="restaurant_name"
                                type="text"
                                required
                                value={form.data.restaurant_name}
                                onChange={(event) => form.setData('restaurant_name', event.target.value)}
                                placeholder="e.g. The Grand Table"
                            />
                            <FieldError message={form.errors.restaurant_name} />
                        </div>

                        <div className="md:col-span-2">
                            <FieldLabel htmlFor="tagline">Short Description / Tagline</FieldLabel>
                            <Textarea
                                id="tagline"
                                rows={2}
                                value={form.data.tagline}
                                onChange={(event) => form.setData('tagline', event.target.value)}
                                placeholder="A short editorial introduction shown on your homepage"
                            />
                            <FieldError message={form.errors.tagline} />
                        </div>

                        <div className="md:col-span-2">
                            <FieldLabel htmlFor="logo">
                                Restaurant Logo (Optional · JPEG, PNG, or WebP · Max 5 MB)
                            </FieldLabel>
                            <div className="mt-2 flex flex-col gap-5 sm:flex-row sm:items-start">
                                <div className="flex-1">
                                    <input
                                        ref={logoInputRef}
                                        id="logo"
                                        type="file"
                                        accept={ACCEPTED_LOGO_TYPES}
                                        onChange={handleLogoChange}
                                        className="block w-full rounded-sm border border-[#D4CBB9] bg-[#FAF7F2]/60 px-3 py-2 text-sm text-[#3D473F] file:mr-4 file:rounded-sm file:border file:border-[#1B3B2B]/25 file:bg-[#E8EFE9] file:px-3.5 file:py-1.5 file:text-xs file:font-semibold file:tracking-wider file:text-[#1B3B2B] file:uppercase hover:file:bg-[#D7E4DB]"
                                    />
                                    <p className="mt-1.5 text-xs text-[#687169]">
                                        Displayed in the homepage header, footer, and printable QR table card. Leave
                                        empty to keep the current logo.
                                    </p>
                                    <FieldError message={logoClientError ?? form.errors.logo} />
                                    {form.data.logo && (
                                        <button
                                            type="button"
                                            onClick={clearSelectedLogo}
                                            className="mt-2 text-xs font-medium text-[#586159] underline underline-offset-2 hover:text-[#18201A]"
                                        >
                                            Remove selected file
                                        </button>
                                    )}
                                </div>

                                <div className="shrink-0">
                                    <p className="mb-1 text-[10px] font-semibold tracking-[0.16em] text-[#687169] uppercase">
                                        {previewUrl
                                            ? 'New Preview'
                                            : settings.logo_url
                                              ? 'Current Logo'
                                              : 'Default Crest'}
                                    </p>
                                    <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-sm border border-[#D4CBB9] bg-[#1B3B2B] text-[#FAF7F2]">
                                        {previewUrl || settings.logo_url ? (
                                            <img
                                                src={previewUrl ?? settings.logo_url ?? undefined}
                                                alt="Restaurant logo preview"
                                                className="h-full w-full bg-[#FFFDF9] object-contain p-1.5"
                                            />
                                        ) : (
                                            <BrandCrestIcon className="h-7 w-7" />
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Contact Information */}
                <section className="rounded-sm border border-[#E2D9CB] bg-[#FFFDF9] p-6 sm:p-8">
                    <div className="border-b border-[#EAE2D6] pb-4">
                        <p className="text-[10px] font-semibold tracking-[0.18em] text-[#9A7B4F] uppercase">
                            Guest Inquiries
                        </p>
                        <h2 className="mt-0.5 font-serif text-2xl text-[#18201A]">Contact Details</h2>
                    </div>

                    <div className="mt-6 grid gap-5 md:grid-cols-2">
                        <div className="md:col-span-2">
                            <FieldLabel htmlFor="address">Address</FieldLabel>
                            <Textarea
                                id="address"
                                rows={2}
                                value={form.data.address}
                                onChange={(event) => form.setData('address', event.target.value)}
                                placeholder="Street address, area, city, postal code"
                            />
                            <FieldError message={form.errors.address} />
                        </div>

                        <div>
                            <FieldLabel htmlFor="phone">Phone Number</FieldLabel>
                            <Input
                                id="phone"
                                type="tel"
                                value={form.data.phone}
                                onChange={(event) => form.setData('phone', event.target.value)}
                                placeholder="e.g. +91 80 4000 0192"
                            />
                            <FieldError message={form.errors.phone} />
                        </div>

                        <div>
                            <FieldLabel htmlFor="email">Contact Email</FieldLabel>
                            <Input
                                id="email"
                                type="email"
                                value={form.data.email}
                                onChange={(event) => form.setData('email', event.target.value)}
                                placeholder="e.g. dining@thegrandtable.example"
                            />
                            <FieldError message={form.errors.email} />
                        </div>
                    </div>
                </section>

                {/* Opening Hours */}
                <section className="rounded-sm border border-[#E2D9CB] bg-[#FFFDF9] p-6 sm:p-8">
                    <div className="border-b border-[#EAE2D6] pb-4">
                        <p className="text-[10px] font-semibold tracking-[0.18em] text-[#9A7B4F] uppercase">
                            Service Schedule
                        </p>
                        <h2 className="mt-0.5 font-serif text-2xl text-[#18201A]">Opening Hours</h2>
                    </div>

                    <div className="mt-6">
                        <FieldLabel htmlFor="opening_hours">Hours (One entry per line)</FieldLabel>
                        <Textarea
                            id="opening_hours"
                            rows={4}
                            value={form.data.opening_hours}
                            onChange={(event) => form.setData('opening_hours', event.target.value)}
                            placeholder={
                                'Breakfast: 7:00 AM – 10:30 AM\nLunch: 12:30 PM – 3:30 PM\nDinner: 7:00 PM – 11:00 PM'
                            }
                        />
                        <p className="mt-1.5 text-xs text-[#687169]">
                            Each line appears separately in the homepage footer.
                        </p>
                        <FieldError message={form.errors.opening_hours} />
                    </div>
                </section>

                <div className="flex items-center justify-end gap-3">
                    <Button type="submit" disabled={form.processing || Boolean(logoClientError)} className="px-7 py-3">
                        {form.processing ? 'Saving Settings...' : 'Save Settings'}
                    </Button>
                </div>
            </form>
        </AdminLayout>
    );
}
