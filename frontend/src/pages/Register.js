import React, { useState } from "react";
import { motion } from "framer-motion";

import ProjectIntro from "../components/ProjectIntro";
import { register } from "../services/authService";

function RegisterPage({ navigate, showToast }) {
    const [formData, setFormData] = useState({
        fullName: "",
        email: "",
        username: "",
        password: "",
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

        if (formData.password !== formData.confirmPassword) {
            const message = "Passwords do not match.";
            setErrorMessage(message);
            showToast(message, "error");
            return;
        }

        setIsSubmitting(true);
        try {
            const response = await register({
                fullName: formData.fullName,
                email: formData.email,
                username: formData.username,
                password: formData.password,
            });

            if (!response?.success) {
                throw new Error(response?.message || "Registration failed.");
            }

            showToast("Registration successful. Please login.");
            navigate("login");
        } catch (error) {
            const message = error.response?.data?.message || error.message || "Unable to register.";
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
                    <p className="mt-6 text-lg text-slate-400">Create your account</p>
                </motion.section>

                <motion.section
                    className="glass-card"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.45 }}
                >
                    <h2 className="text-2xl font-semibold text-white">Register</h2>
                    <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
                        <label className="field-label">
                            Full Name
                            <input className="field-input" name="fullName" onChange={handleChange} value={formData.fullName} />
                        </label>
                        <label className="field-label">
                            Email
                            <input className="field-input" name="email" onChange={handleChange} type="email" value={formData.email} />
                        </label>
                        <label className="field-label">
                            Username
                            <input className="field-input" name="username" onChange={handleChange} value={formData.username} />
                        </label>
                        <label className="field-label">
                            Password
                            <input className="field-input" name="password" onChange={handleChange} type="password" value={formData.password} />
                        </label>
                        <label className="field-label">
                            Confirm Password
                            <input className="field-input" name="confirmPassword" onChange={handleChange} type="password" value={formData.confirmPassword} />
                        </label>
                        {errorMessage ? (
                            <div className="rounded-2xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
                                {errorMessage}
                            </div>
                        ) : null}
                        <button className="primary-button w-full" disabled={isSubmitting} type="submit">
                            {isSubmitting ? "Creating..." : "Register"}
                        </button>
                        <p className="text-center text-sm text-slate-400">
                            Have an account?{" "}
                            <button
                                className="font-medium text-cyan-300 hover:text-cyan-200"
                                onClick={() => navigate("login")}
                                type="button"
                            >
                                Login
                            </button>
                        </p>
                    </form>
                </motion.section>
            </div>
        </main>
    );
}

export default RegisterPage;
