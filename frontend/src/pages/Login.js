import React, { useState } from "react";
import { motion } from "framer-motion";

import ProjectIntro from "../components/ProjectIntro";
import { login } from "../services/authService";

function EyeIcon({ open }) {
    if (open) {
        return (
            <svg aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" strokeLinecap="round" strokeLinejoin="round" />
                <circle cx="12" cy="12" r="3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
        );
    }

    return (
        <svg aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
            <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-6.5 0-10-8-10-8a18.45 18.45 0 0 1 5.06-5.94" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M9.9 4.24A10.12 10.12 0 0 1 12 4c6.5 0 10 8 10 8a18.5 18.5 0 0 1-2.16 3.19" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M1 1l22 22" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    );
}

function LoginPage({ onLogin, showToast, navigate }) {
    const [formData, setFormData] = useState({
        username: "",
        password: "",
    });
    const [showPassword, setShowPassword] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleChange = (event) => {
        setFormData((current) => ({
            ...current,
            [event.target.name]: event.target.value,
        }));
    };

    const submitLogin = async (credentials) => {
        setErrorMessage("");
        setIsSubmitting(true);

        try {
            const response = await login(credentials);
            if (!response?.success) {
                throw new Error(response?.message || "Login failed.");
            }
            onLogin({
                username: response.username,
                fullName: response.fullName,
                token: response.token,
                expiresAt: response.expiresAt,
            });
        } catch (error) {
            const message = error.message || "Unable to login.";
            setErrorMessage(message);
            showToast(message, "error");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        await submitLogin({
            username: formData.username.trim(),
            password: formData.password,
        });
    };

    return (
        <main className="mx-auto flex min-h-screen max-w-7xl items-center px-5 py-10 md:px-8">
            <div className="grid w-full gap-10 lg:grid-cols-[1fr,0.85fr]">
                <motion.section
                    className="flex flex-col justify-center"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.45 }}
                >
                    <ProjectIntro logoSize="hero" />
                    <p className="mt-6 text-lg text-slate-400">Sign in to continue</p>
                </motion.section>

                <motion.section
                    className="glass-card"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.45 }}
                >
                    <h2 className="text-2xl font-semibold text-white">Login</h2>

                    <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
                        <label className="field-label">
                            Username or Email
                            <input
                                autoComplete="username"
                                className="field-input"
                                name="username"
                                placeholder="Enter username or email"
                                onChange={handleChange}
                                value={formData.username}
                            />
                        </label>

                        <label className="field-label">
                            Password
                            <div className="relative">
                                <input
                                    autoComplete="current-password"
                                    className="field-input w-full pr-24"
                                    name="password"
                                    onChange={handleChange}
                                    type={showPassword ? "text" : "password"}
                                    value={formData.password}
                                />
                                <button
                                    aria-label={showPassword ? "Hide password" : "Show password"}
                                    className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/10 bg-white/5 text-cyan-200 transition hover:bg-white/10 hover:text-cyan-100"
                                    onClick={() => setShowPassword((current) => !current)}
                                    type="button"
                                >
                                    <EyeIcon open={showPassword} />
                                </button>
                            </div>
                        </label>

                        <div className="flex flex-wrap items-center justify-end gap-3">
                            <button
                                className="text-sm font-medium text-cyan-300 hover:text-cyan-200"
                                onClick={() => navigate("forgot-password")}
                                type="button"
                            >
                                Forgot password?
                            </button>
                        </div>

                        {errorMessage ? (
                            <div className="rounded-2xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
                                {errorMessage}
                            </div>
                        ) : null}

                        <button className="primary-button w-full" disabled={isSubmitting} type="submit">
                            {isSubmitting ? "Signing in..." : "Login"}
                        </button>

                        <p className="text-center text-sm text-slate-400">
                            No account?{" "}
                            <button
                                className="font-medium text-cyan-300 hover:text-cyan-200"
                                onClick={() => navigate("register")}
                                type="button"
                            >
                                Register
                            </button>
                        </p>
                    </form>
                </motion.section>
            </div>
        </main>
    );
}

export default LoginPage;
