import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';

import { BrandCrestIcon, Button, FieldError, FieldLabel, Input } from '@/components/admin/ui';

interface LoginFormData {
    email: string;
    password: string;
    remember: boolean;
}

export default function Login() {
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
                                <Input
                                    id="password"
                                    name="password"
                                    type="password"
                                    autoComplete="current-password"
                                    required
                                    value={data.password}
                                    onChange={(event) => setData('password', event.target.value)}
                                    aria-invalid={Boolean(errors.password)}
                                    aria-describedby={errors.password ? 'password-error' : undefined}
                                    placeholder="Enter your password"
                                />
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
