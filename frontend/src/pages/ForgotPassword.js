import React, { useState } from "react";
import { motion } from "framer-motion";

import ProjectIntro from "../components/ProjectIntro";
import { forgotPassword } from "../services/authService";

function ForgotPasswordPage({ navigate, showToast }) {
    const [formData, setFormData] = useState({
        username: "",
        email: "",
        newPassword: "",
        confirmPassword: "",
    });
    const [errorMessage, setErrorMessage] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleChange = (event) => {
        setFormData((current) => ({
            ...current,
            [event.target.name]: event.target.value,
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setErrorMessage("");

        if (formData.newPassword !== formData.confirmPassword) {
            const message = "Passwords do not match.";
            setErrorMessage(message);
            showToast(message, "error");
            return;
        }

        if (formData.newPassword.trim().length < 4) {
            const message = "Password must be at least 4 characters.";
            setErrorMessage(message);
            showToast(message, "error");
            return;
        }

        setIsSubmitting(true);
        try {
            const response = await forgotPassword({
                username: formData.username.trim(),
                email: formData.email.trim(),
                newPassword: formData.newPassword,
            });

            if (!response?.success) {
                throw new Error(response?.message || "Password reset failed.");
            }

            showToast("Password updated. Please login.");
            navigate("login");
        } catch (error) {
            const message = error.response?.data?.message || error.message || "Unable to reset password.";
            setErrorMessage(message);
            showToast(message, "error");
        } finally {
            setIsSubmitting(false);
        }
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
                    <p className="mt-6 text-lg text-slate-400">Reset your password</p>
                </motion.section>

                <motion.section
                    className="glass-card"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.45 }}
                >
                    <h2 className="text-2xl font-semibold text-white">Forgot Password</h2>
                    <p className="mt-2 text-sm text-slate-400">
                        Enter your username, email, and a new password.
                    </p>

                    <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
                        <label className="field-label">
                            Username
                            <input
                                className="field-input"
                                name="username"
                                onChange={handleChange}
                                required
                                value={formData.username}
                            />
                        </label>

                        <label className="field-label">
                            Email
                            <input
                                className="field-input"
                                name="email"
                                onChange={handleChange}
                                required
                                type="email"
                                value={formData.email}
                            />
                        </label>

                        <label className="field-label">
                            New Password
                            <input
                                className="field-input"
                                name="newPassword"
                                onChange={handleChange}
                                required
                                type="password"
                                value={formData.newPassword}
                            />
                        </label>

                        <label className="field-label">
                            Confirm Password
                            <input
                                className="field-input"
                                name="confirmPassword"
                                onChange={handleChange}
                                required
                                type="password"
                                value={formData.confirmPassword}
                            />
                        </label>

                        {errorMessage ? (
                            <div className="rounded-2xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
                                {errorMessage}
                            </div>
                        ) : null}

                        <div className="flex flex-col gap-3 sm:flex-row">
                            <button className="primary-button w-full sm:w-auto" disabled={isSubmitting} type="submit">
                                {isSubmitting ? "Updating..." : "Change Password"}
                            </button>
                            <button
                                className="secondary-button w-full sm:w-auto"
                                onClick={() => navigate("login")}
                                type="button"
                            >
                                Back to Login
                            </button>
                        </div>
                    </form>
                </motion.section>
            </div>
        </main>
    );
}

export default ForgotPasswordPage;
