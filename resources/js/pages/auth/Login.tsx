import { Head, Link, useForm } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';

import { BrandCrestIcon, Button, FieldError, FieldLabel, Input } from '@/components/admin/ui';

interface LoginFormData {
    email: string;
    password: string;
    remember: boolean;
}

export default function Login() {
    const [showPassword, setShowPassword] = useState(false);
    const { data, setData, post, processing, errors, reset } = useForm<LoginFormData>({
        email: '',
        password: '',
        remember: false,
    });

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        post('/login', {
            onFinish: () => reset('password'),
        });
    }

    return (
        <>
            <Head title="Admin Sign In — The Grand Table" />

            <div className="flex min-h-screen flex-col items-center justify-center bg-[#FAF7F2] px-6 py-12 text-[#1C241E] selection:bg-[#1B3B2B] selection:text-[#FAF7F2]">
                <div className="w-full max-w-md">
                    <div className="mb-8 text-center">
                        <Link
                            href="/"
                            className="inline-flex flex-col items-center gap-3 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1B3B2B]"
                        >
                            <span className="flex h-12 w-12 items-center justify-center rounded-sm bg-[#1B3B2B] text-[#FAF7F2]">
                                <BrandCrestIcon className="h-6 w-6" />
                            </span>
                            <div>
                                <span className="block font-serif text-3xl tracking-tight text-[#18201A]">
                                    The Grand Table
                                </span>
                                <span className="mt-0.5 block text-[10px] font-semibold tracking-[0.24em] text-[#9A7B4F] uppercase">
                                    Hotel Menu Management
                                </span>
                            </div>
                        </Link>
                    </div>

                    <main className="rounded-sm border border-[#D4CBB9] bg-[#FFFDF9] p-8 shadow-[0_20px_50px_-30px_rgba(27,59,43,0.16)] sm:p-10">
                        <div className="mb-7 border-b border-[#EAE2D6] pb-5">
                            <p className="text-[10px] font-semibold tracking-[0.2em] text-[#9A7B4F] uppercase">
                                Staff Access
                            </p>
                            <h1 className="mt-1.5 font-serif text-3xl tracking-tight text-[#18201A]">Admin Sign In</h1>
                            <p className="mt-2 text-sm leading-relaxed text-[#586159]">
                                Enter your administrator credentials to manage dining courses and dishes.
                            </p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                            <div>
                                <FieldLabel htmlFor="email">Email Address</FieldLabel>
                                <Input
                                    id="email"
                                    name="email"
                                    type="email"
                                    autoComplete="email"
                                    required
                                    value={data.email}
                                    onChange={(event) => setData('email', event.target.value)}
                                    aria-invalid={Boolean(errors.email)}
                                    aria-describedby={errors.email ? 'email-error' : undefined}
                                    placeholder="admin@thegrandtable.example"
                                />
                                <FieldError id="email-error" message={errors.email} />
                            </div>

                            <div>
                                <FieldLabel htmlFor="password">Password</FieldLabel>
                                <div className="relative">
                                    <Input
                                        id="password"
                                        name="password"
                                        type={showPassword ? 'text' : 'password'}
                                        autoComplete="current-password"
                                        required
                                        value={data.password}
                                        onChange={(event) => setData('password', event.target.value)}
                                        aria-invalid={Boolean(errors.password)}
                                        aria-describedby={errors.password ? 'password-error' : undefined}
                                        placeholder="Enter your password"
                                        className="pr-11"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword((visible) => !visible)}
                                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                                        aria-pressed={showPassword}
                                        aria-controls="password"
                                        className="absolute inset-y-0 right-0 flex items-center justify-center px-3 text-[#687169] transition-colors hover:text-[#1B3B2B] focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#1B3B2B]"
                                    >
                                        {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                                    </button>
                                </div>
                                <FieldError id="password-error" message={errors.password} />
                            </div>

                            <div className="flex items-center gap-2.5 pt-1">
                                <input
                                    id="remember"
                                    name="remember"
                                    type="checkbox"
                                    checked={data.remember}
                                    onChange={(event) => setData('remember', event.target.checked)}
                                    className="h-4 w-4 rounded-sm border-[#CFC4B2] accent-[#1B3B2B]"
                                />
                                <label htmlFor="remember" className="text-sm text-[#465047]">
                                    Remember me on this device
                                </label>
                            </div>

                            <Button type="submit" disabled={processing} className="mt-2 w-full py-3">
                                {processing ? 'Signing in...' : 'Sign In'}
                            </Button>
                        </form>
                    </main>

                    <div className="mt-6 text-center">
                        <Link
                            href="/"
                            className="text-xs font-medium tracking-wider text-[#586159] uppercase transition-colors hover:text-[#1B3B2B]"
                        >
                            &larr; Return to The Grand Table Menu
                        </Link>
                    </div>
                </div>
            </div>
        </>
    );
}

function EyeIcon() {
    return (
        <svg viewBox="0 0 20 20" fill="none" className="h-4.5 w-4.5" aria-hidden="true">
            <path
                d="M2.25 10C3.85 6.85 6.65 5 10 5C13.35 5 16.15 6.85 17.75 10C16.15 13.15 13.35 15 10 15C6.65 15 3.85 13.15 2.25 10Z"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            <circle cx="10" cy="10" r="2.25" stroke="currentColor" strokeWidth="1.4" />
        </svg>
    );
}

function EyeOffIcon() {
    return (
        <svg viewBox="0 0 20 20" fill="none" className="h-4.5 w-4.5" aria-hidden="true">
            <path
                d="M3.5 3.5L16.5 16.5M8.4 8.5A2.25 2.25 0 0 0 11.5 11.6M6.1 6.2C4.55 7.15 3.25 8.45 2.25 10C3.85 13.15 6.65 15 10 15C11.4 15 12.7 14.68 13.85 14.1M10.1 5C13.4 5.05 16.18 6.88 17.75 10C17.2 11.08 16.5 12.02 15.65 12.8"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}
