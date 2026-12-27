import type {
    ButtonHTMLAttributes,
    InputHTMLAttributes,
    ReactNode,
    SelectHTMLAttributes,
    TextareaHTMLAttributes,
} from 'react';

export function formatInr(amount: number): string {
    return `₹${new Intl.NumberFormat('en-IN').format(amount)}`;
}

/* ---------- Icons ---------- */

export function BrandCrestIcon({ className = 'h-5 w-5' }: { className?: string }) {
    return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
            <path
                d="M12 3.25C9.5 5.9 8.5 8.9 8.5 11.4C8.5 13.65 10.1 15.4 12 15.4C13.9 15.4 15.5 13.65 15.5 11.4C15.5 8.9 14.5 5.9 12 3.25Z"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinejoin="round"
            />
            <path d="M12 15.4V20.5M8.5 20.5H15.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
    );
}

export function DashboardIcon({ className = 'h-4 w-4' }: { className?: string }) {
    return (
        <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
            <rect x="3" y="3" width="6" height="6" stroke="currentColor" strokeWidth="1.4" rx="1" />
            <rect x="11" y="3" width="6" height="6" stroke="currentColor" strokeWidth="1.4" rx="1" />
            <rect x="3" y="11" width="6" height="6" stroke="currentColor" strokeWidth="1.4" rx="1" />
            <rect x="11" y="11" width="6" height="6" stroke="currentColor" strokeWidth="1.4" rx="1" />
        </svg>
    );
}

export function CategoriesIcon({ className = 'h-4 w-4' }: { className?: string }) {
    return (
        <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
            <path
                d="M3.5 5.5H16.5M3.5 10H16.5M3.5 14.5H11"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
            />
        </svg>
    );
}

export function MenuItemsIcon({ className = 'h-4 w-4' }: { className?: string }) {
    return (
        <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
            <path
                d="M4 11.5C4 14.5376 6.68629 17 10 17C13.3137 17 16 14.5376 16 11.5H4Z"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinejoin="round"
            />
            <path d="M7 8C7.8 6 12.2 6 13 8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
            <path d="M10 4V5.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
    );
}

export function QrIcon({ className = 'h-4 w-4' }: { className?: string }) {
    return (
        <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
            <rect x="3" y="3" width="5" height="5" stroke="currentColor" strokeWidth="1.4" />
            <rect x="12" y="3" width="5" height="5" stroke="currentColor" strokeWidth="1.4" />
            <rect x="3" y="12" width="5" height="5" stroke="currentColor" strokeWidth="1.4" />
            <path
                d="M12 12H14M17 12V14M12 15.5V17H14.5M17 17H16"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
            />
        </svg>
    );
}

export function SettingsIcon({ className = 'h-4 w-4' }: { className?: string }) {
    return (
        <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
            <circle cx="10" cy="10" r="2.75" stroke="currentColor" strokeWidth="1.4" />
            <path
                d="M10 3V4.5M10 15.5V17M3 10H4.5M15.5 10H17M5.05 5.05L6.11 6.11M13.89 13.89L14.95 14.95M14.95 5.05L13.89 6.11M6.11 13.89L5.05 14.95"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
            />
        </svg>
    );
}

export function ExternalIcon({ className = 'h-4 w-4' }: { className?: string }) {
    return (
        <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
            <path
                d="M11 4H16V9M16 4L9.5 10.5M14.5 12V15.5C14.5 16.0523 14.0523 16.5 13.5 16.5H4.5C3.94772 16.5 3.5 16.0523 3.5 15.5V6.5C3.5 5.94772 3.94772 5.5 4.5 5.5H8"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

export function LogoutIcon({ className = 'h-4 w-4' }: { className?: string }) {
    return (
        <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
            <path
                d="M7.5 16.5H4.5C3.94772 16.5 3.5 16.0523 3.5 15.5V4.5C3.5 3.94772 3.94772 3.5 4.5 3.5H7.5M13 13.5L16.5 10L13 6.5M16.5 10H8"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

export function SearchIcon({ className = 'h-4 w-4' }: { className?: string }) {
    return (
        <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
            <circle cx="9" cy="9" r="5.5" stroke="currentColor" strokeWidth="1.4" />
            <path d="M13 13L16.5 16.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
    );
}

export function CheckCircleIcon({ className = 'h-4 w-4' }: { className?: string }) {
    return (
        <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
            <circle cx="10" cy="10" r="7" stroke="currentColor" strokeWidth="1.4" />
            <path
                d="M7 10.2L9.2 12.4L13.2 8"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

export function ArrowRightIcon({ className = 'h-4 w-4' }: { className?: string }) {
    return (
        <svg viewBox="0 0 16 16" fill="none" className={className} aria-hidden="true">
            <path
                d="M3.5 8H12.5M9 4.5L12.5 8L9 11.5"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

export function MenuToggleIcon({ open }: { open: boolean }) {
    return open ? (
        <svg viewBox="0 0 20 20" fill="none" className="h-5 w-5" aria-hidden="true">
            <path d="M5 5L15 15M15 5L5 15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
    ) : (
        <svg viewBox="0 0 20 20" fill="none" className="h-5 w-5" aria-hidden="true">
            <path
                d="M3.5 6H16.5M3.5 10H16.5M3.5 14H16.5"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
            />
        </svg>
    );
}

/* ---------- Buttons ---------- */

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: ButtonVariant;
}

const BUTTON_STYLES: Record<ButtonVariant, string> = {
    primary:
        'border border-[#1B3B2B] bg-[#1B3B2B] text-[#FAF7F2] hover:bg-[#132A1F] hover:border-[#132A1F] focus-visible:outline-[#1B3B2B]',
    secondary:
        'border border-[#CFC5B4] bg-[#FFFDF9] text-[#1C241E] hover:border-[#1B3B2B] hover:text-[#1B3B2B] focus-visible:outline-[#1B3B2B]',
    ghost: 'border border-transparent bg-transparent text-[#465047] hover:bg-[#EFE8DC] hover:text-[#1C241E] focus-visible:outline-[#1B3B2B]',
    danger: 'border border-[#9B2C2C]/35 bg-[#FFFDF9] text-[#8C2424] hover:border-[#9B2C2C] hover:bg-[#FDECEC] focus-visible:outline-[#9B2C2C]',
};

export function Button({ variant = 'primary', className = '', type = 'button', ...props }: ButtonProps) {
    return (
        <button
            type={type}
            className={`inline-flex items-center justify-center gap-2 rounded-sm px-5 py-2.5 text-xs font-semibold tracking-[0.12em] uppercase transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-55 ${BUTTON_STYLES[variant]} ${className}`}
            {...props}
        />
    );
}

/* ---------- Form Controls ---------- */

export function FieldLabel({ htmlFor, children }: { htmlFor: string; children: ReactNode }) {
    return (
        <label htmlFor={htmlFor} className="block text-[11px] font-semibold tracking-[0.16em] text-[#465047] uppercase">
            {children}
        </label>
    );
}

export function FieldError({ message, id }: { message?: string; id?: string }) {
    if (!message) {
        return null;
    }
    return (
        <p id={id} role="alert" className="mt-1.5 text-xs font-medium text-[#8C2424]">
            {message}
        </p>
    );
}

const CONTROL_CLASS =
    'mt-2 block w-full rounded-sm border border-[#D4CBB9] bg-[#FAF7F2]/60 px-3.5 py-2.5 text-sm text-[#1C241E] placeholder-[#8A918B] transition-colors focus:border-[#1B3B2B] focus:bg-[#FFFDF9] focus:outline-none focus:ring-1 focus:ring-[#1B3B2B]/25';

export function Input({ className = '', ...props }: InputHTMLAttributes<HTMLInputElement>) {
    return <input className={`${CONTROL_CLASS} ${className}`} {...props} />;
}

export function Textarea({ className = '', ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
    return <textarea className={`${CONTROL_CLASS} ${className}`} {...props} />;
}

export function Select({ className = '', ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
    return <select className={`${CONTROL_CLASS} ${className}`} {...props} />;
}

/* ---------- Badges ---------- */

type BadgeTone = 'forest' | 'muted' | 'amber' | 'danger';

const BADGE_STYLES: Record<BadgeTone, { wrapper: string; dot: string }> = {
    forest: { wrapper: 'border-[#1B3B2B]/20 bg-[#E8EFE9] text-[#1B3B2B]', dot: 'bg-[#1B3B2B]' },
    muted: { wrapper: 'border-[#D8CEBE] bg-[#F3EDE2] text-[#586159]', dot: 'bg-[#8A8377]' },
    amber: { wrapper: 'border-[#9A7B4F]/30 bg-[#F6EFE2] text-[#78592A]', dot: 'bg-[#9A7B4F]' },
    danger: { wrapper: 'border-[#9B2C2C]/25 bg-[#FDECEC] text-[#8C2424]', dot: 'bg-[#9B2C2C]' },
};

export function StatusBadge({ tone, children }: { tone: BadgeTone; children: ReactNode }) {
    const styles = BADGE_STYLES[tone];
    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-sm border px-2.5 py-0.5 text-[11px] font-medium tracking-[0.04em] ${styles.wrapper}`}
        >
            <span className={`h-1.5 w-1.5 rounded-full ${styles.dot}`} aria-hidden="true" />
            {children}
        </span>
    );
}

/* ---------- Layout Helpers ---------- */

export function PageHeader({
    eyebrow,
    title,
    description,
    action,
}: {
    eyebrow: string;
    title: string;
    description?: string;
    action?: ReactNode;
}) {
    return (
        <div className="flex flex-col justify-between gap-5 border-b border-[#E2D9CB] pb-6 sm:flex-row sm:items-end">
            <div>
                <p className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.2em] text-[#9A7B4F] uppercase">
                    <span className="h-px w-5 bg-[#9A7B4F]" aria-hidden="true" />
                    <span>{eyebrow}</span>
                </p>
                <h1 className="mt-2 font-serif text-3xl tracking-tight text-[#18201A] sm:text-4xl">{title}</h1>
                {description && (
                    <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[#586159]">{description}</p>
                )}
            </div>
            {action && <div className="shrink-0">{action}</div>}
        </div>
    );
}

export function FlashBanner({ status, error }: { status?: string | null; error?: string | null }) {
    if (!status && !error) {
        return null;
    }
    return (
        <div className="space-y-3">
            {status && (
                <div
                    role="status"
                    className="flex items-center gap-2.5 rounded-sm border border-[#1B3B2B]/25 bg-[#E8EFE9] px-4 py-3 text-sm text-[#1B3B2B]"
                >
                    <CheckCircleIcon className="h-4 w-4 shrink-0" />
                    <span>{status}</span>
                </div>
            )}
            {error && (
                <div
                    role="alert"
                    className="rounded-sm border border-[#9B2C2C]/30 bg-[#FDECEC] px-4 py-3 text-sm font-medium text-[#8C2424]"
                >
                    {error}
                </div>
            )}
        </div>
    );
}

export function EmptyState({
    icon,
    title,
    description,
    action,
}: {
    icon?: ReactNode;
    title: string;
    description: string;
    action?: ReactNode;
}) {
    return (
        <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
            {icon && (
                <span className="flex h-12 w-12 items-center justify-center rounded-sm border border-[#E2D9CB] bg-[#FAF7F2] text-[#1B3B2B]">
                    {icon}
                </span>
            )}
            <h3 className="mt-4 font-serif text-2xl text-[#1C241E]">{title}</h3>
            <p className="mt-1.5 max-w-md text-sm leading-relaxed text-[#586159]">{description}</p>
            {action && <div className="mt-5">{action}</div>}
        </div>
    );
}

export function ConfirmModal({
    open,
    title,
    description,
    confirmLabel = 'Delete',
    cancelLabel = 'Cancel',
    onConfirm,
    onCancel,
}: {
    open: boolean;
    title: string;
    description: string;
    confirmLabel?: string;
    cancelLabel?: string;
    onConfirm: () => void;
    onCancel: () => void;
}) {
    if (!open) {
        return null;
    }

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-modal-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#142018]/45 px-4"
        >
            <div className="w-full max-w-md rounded-sm border border-[#D4CBB9] bg-[#FFFDF9] p-7 shadow-xl">
                <p className="text-[11px] font-semibold tracking-[0.18em] text-[#9A7B4F] uppercase">Confirmation</p>
                <h2 id="confirm-modal-title" className="mt-1.5 font-serif text-2xl text-[#18201A]">
                    {title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#586159]">{description}</p>
                <div className="mt-7 flex items-center justify-end gap-3 border-t border-[#EAE2D6] pt-5">
                    <Button variant="secondary" onClick={onCancel}>
                        {cancelLabel}
                    </Button>
                    <Button variant="danger" onClick={onConfirm}>
                        {confirmLabel}
                    </Button>
                </div>
            </div>
        </div>
    );
}
