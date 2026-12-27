import { Head } from '@inertiajs/react';
import QRCode from 'qrcode';
import { useEffect, useState } from 'react';

import { BrandCrestIcon, Button, PageHeader } from '@/components/admin/ui';
import AdminLayout from '@/layouts/AdminLayout';

interface RestaurantSettings {
    restaurant_name: string;
    tagline: string;
    logo_url: string | null;
}

interface QrCodeProps {
    settings?: RestaurantSettings;
}

export default function QrCode({ settings }: QrCodeProps) {
    const restaurantName = settings?.restaurant_name || 'The Grand Table';
    const logoUrl = settings?.logo_url ?? null;
    const [menuUrl, setMenuUrl] = useState<string>('');
    const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
    const [generationError, setGenerationError] = useState<string | null>(null);
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        const originUrl = new URL('/', window.location.origin).toString();
        setMenuUrl(originUrl);

        let cancelled = false;
        setGenerationError(null);

        QRCode.toDataURL(originUrl, {
            width: 1024,
            margin: 3,
            errorCorrectionLevel: 'H',
            color: {
                dark: '#1B3B2B',
                light: '#FFFFFF',
            },
        })
            .then((dataUrl) => {
                if (!cancelled) {
                    setQrDataUrl(dataUrl);
                }
            })
            .catch(() => {
                if (!cancelled) {
                    setGenerationError('Unable to generate the QR code. Please refresh and try again.');
                }
            });

        return () => {
            cancelled = true;
        };
    }, []);

    function handleDownload() {
        if (!qrDataUrl) {
            return;
        }
        const link = document.createElement('a');
        link.href = qrDataUrl;
        link.download = `${
            restaurantName
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/^-|-$/g, '') || 'menu'
        }-qr.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    function handlePrint() {
        window.print();
    }

    async function handleCopyUrl() {
        if (!menuUrl || !navigator.clipboard) {
            return;
        }
        try {
            await navigator.clipboard.writeText(menuUrl);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 2000);
        } catch {
            setCopied(false);
        }
    }

    return (
        <AdminLayout activeNav="qr-code">
            <Head title="QR Code — The Grand Table Admin" />

            <div className="print:hidden">
                <PageHeader
                    eyebrow="Dining Room Signage"
                    title="Customer Menu QR Code"
                    description="Present a refined table-side QR card so guests can browse today’s seasonal menu from their phones."
                />
            </div>

            <div className="mt-10 grid gap-10 lg:grid-cols-12 lg:items-start print:mt-6 print:block">
                {/* Branded Table Card */}
                <section
                    aria-label="Printable QR code table card"
                    className="mx-auto w-full max-w-md rounded-sm border border-[#D4CBB9] bg-[#FFFDF9] p-3 shadow-[0_24px_60px_-30px_rgba(27,59,43,0.18)] lg:col-span-6 print:mx-auto print:max-w-sm print:border print:border-[#1B3B2B]/40 print:bg-white print:p-3 print:shadow-none"
                >
                    <div className="border border-[#9A7B4F]/40 px-7 py-9 text-center sm:px-9 sm:py-10">
                        <div className="mx-auto flex h-12 w-12 items-center justify-center overflow-hidden rounded-sm bg-[#1B3B2B] text-[#FAF7F2]">
                            {logoUrl ? (
                                <img
                                    src={logoUrl}
                                    alt={restaurantName}
                                    className="h-full w-full bg-[#FFFDF9] object-contain p-1"
                                />
                            ) : (
                                <BrandCrestIcon className="h-6 w-6" />
                            )}
                        </div>

                        <p className="mt-5 font-serif text-3xl tracking-tight text-[#18201A]">{restaurantName}</p>
                        <p className="mt-1 text-[10px] font-semibold tracking-[0.26em] text-[#9A7B4F] uppercase">
                            Hotel Restaurant &amp; Dining
                        </p>

                        <div className="mx-auto mt-6 flex items-center justify-center gap-3">
                            <span className="h-px w-10 bg-[#D4CBB9]" aria-hidden="true" />
                            <span className="h-1.5 w-1.5 rotate-45 border border-[#9A7B4F]" aria-hidden="true" />
                            <span className="h-px w-10 bg-[#D4CBB9]" aria-hidden="true" />
                        </div>

                        <div className="mx-auto mt-6 flex aspect-square max-w-[240px] items-center justify-center border border-[#E2D9CB] bg-white p-3.5">
                            {generationError ? (
                                <p role="alert" className="text-xs font-medium text-[#8C2424]">
                                    {generationError}
                                </p>
                            ) : qrDataUrl ? (
                                <img
                                    src={qrDataUrl}
                                    alt={`QR code linking to ${restaurantName} menu at ${menuUrl}`}
                                    className="h-full w-full object-contain"
                                />
                            ) : (
                                <p className="text-xs text-[#687169]">Generating QR code...</p>
                            )}
                        </div>

                        <h2 className="mt-7 font-serif text-2xl tracking-tight text-[#1B3B2B]">
                            Scan to View Our Menu
                        </h2>
                        <p className="mx-auto mt-2 max-w-[240px] text-xs leading-relaxed text-[#586159]">
                            Open your smartphone camera and focus on the code to explore our courses and live
                            availability.
                        </p>

                        {menuUrl && (
                            <p className="mt-6 border-t border-[#EAE2D6] pt-4 font-mono text-[10px] tracking-wide break-all text-[#687169]">
                                {menuUrl}
                            </p>
                        )}
                    </div>
                </section>

                {/* Controls & Instructions */}
                <aside className="space-y-6 lg:col-span-6 print:hidden">
                    <div className="rounded-sm border border-[#E2D9CB] bg-[#FFFDF9] p-6 sm:p-8">
                        <p className="text-[10px] font-semibold tracking-[0.18em] text-[#9A7B4F] uppercase">
                            Export &amp; Print
                        </p>
                        <h2 className="mt-1 font-serif text-2xl text-[#18201A]">Table Card Actions</h2>
                        <p className="mt-2 text-sm leading-relaxed text-[#586159]">
                            The downloadable PNG is rendered at <strong>1024 × 1024 px</strong> with high error
                            correction so it remains effortless to scan even in warm, low dining room light.
                        </p>

                        <div className="mt-6 flex flex-wrap gap-3">
                            <Button onClick={handleDownload} disabled={!qrDataUrl}>
                                <DownloadIcon />
                                <span>Download QR Code</span>
                            </Button>

                            <Button variant="secondary" onClick={handlePrint} disabled={!qrDataUrl}>
                                <PrintIcon />
                                <span>Print QR Code</span>
                            </Button>
                        </div>

                        <div className="mt-7 border-t border-[#EAE2D6] pt-5">
                            <p className="text-[10px] font-semibold tracking-[0.18em] text-[#687169] uppercase">
                                Live Menu Destination
                            </p>
                            <div className="mt-2 flex flex-col gap-2.5 sm:flex-row sm:items-center">
                                <code className="flex-1 rounded-sm border border-[#E2D9CB] bg-[#FAF7F2] px-3.5 py-2 text-xs break-all text-[#18201A]">
                                    {menuUrl || 'Loading...'}
                                </code>
                                <Button variant="secondary" onClick={handleCopyUrl} disabled={!menuUrl}>
                                    {copied ? 'Copied' : 'Copy Link'}
                                </Button>
                            </div>
                        </div>
                    </div>

                    <div className="rounded-sm border border-[#E2D9CB] bg-[#F4EFE6]/70 p-6">
                        <p className="text-[10px] font-semibold tracking-[0.18em] text-[#9A7B4F] uppercase">
                            Hospitality Standards
                        </p>
                        <h3 className="mt-1 font-serif text-xl text-[#18201A]">Printing Guidance</h3>
                        <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-[#586159]">
                            <li>• Print on heavyweight matte cotton or linen cardstock to eliminate overhead glare.</li>
                            <li>
                                • Size the QR graphic at least 4–6 cm wide for comfortable scanning from a seated
                                position.
                            </li>
                            <li>• On production domains, reopen this page once to export your final live URL card.</li>
                        </ul>
                    </div>
                </aside>
            </div>
        </AdminLayout>
    );
}

function DownloadIcon() {
    return (
        <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4" aria-hidden="true">
            <path
                d="M10 3.5V12.5M10 12.5L6.5 9M10 12.5L13.5 9M4 15.5H16"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

function PrintIcon() {
    return (
        <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4" aria-hidden="true">
            <path
                d="M6 7V3.5H14V7M6 14H4.5C3.94772 14 3.5 13.5523 3.5 13V8.5C3.5 7.94772 3.94772 7.5 4.5 7.5H15.5C16.0523 7.5 16.5 7.94772 16.5 8.5V13C16.5 13.5523 16.0523 14 15.5 14H14M6 11.5H14V16.5H6V11.5Z"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}
