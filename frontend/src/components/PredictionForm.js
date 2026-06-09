import React, { useMemo, useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";

import { RESULT_STORAGE_KEY } from "../constants/storage";
import { getAuthHeaders } from "../services/authService";
import {
    COMMUNICATION_PREFERENCE_OPTIONS,
    LEARNING_STYLE_OPTIONS,
    PROGRAMMING_LANGUAGE_OPTIONS,
    SKILL_LEVELS,
} from "../constants/skills";

const PREDICT_URL = "http://localhost:8082/predict";

const QUALIFICATION_OPTIONS = [
    { value: "class10", label: "10" },
    { value: "class12", label: "12" },
    { value: "diploma", label: "Diploma" },
    { value: "iti", label: "ITI" },
    { value: "graduation", label: "Graduation" },
    { value: "master", label: "Master" },
    { value: "phd", label: "PhD" },
];

const ACADEMIC_FIELDS_BY_QUALIFICATION = {
    class10: [
        { name: "Class10_Percentage", label: "10 Percentage" },
    ],
    class12: [
        { name: "Class10_Percentage", label: "10 Percentage" },
        { name: "Class12_Percentage", label: "12 Percentage" },
    ],
    diploma: [
        { name: "Class10_Percentage", label: "10 Percentage" },
        { name: "Class12_Percentage", label: "12 Percentage" },
        { name: "Graduation_Percentage", label: "Diploma Percentage" },
    ],
    iti: [
        { name: "Class10_Percentage", label: "10 Percentage" },
        { name: "Class12_Percentage", label: "12 Percentage" },
        { name: "Graduation_Percentage", label: "ITI Percentage" },
    ],
    graduation: [
        { name: "Class10_Percentage", label: "10 Percentage" },
        { name: "Class12_Percentage", label: "12 Percentage" },
        { name: "Graduation_Percentage", label: "Graduation Percentage" },
    ],
    master: [
        { name: "Class10_Percentage", label: "10 Percentage" },
        { name: "Class12_Percentage", label: "12 Percentage" },
        { name: "Graduation_Percentage", label: "Graduation Percentage" },
        { name: "Master_Percentage", label: "Master Percentage" },
    ],
    phd: [
        { name: "Class10_Percentage", label: "10 Percentage" },
        { name: "Class12_Percentage", label: "12 Percentage" },
        { name: "Graduation_Percentage", label: "Graduation Percentage" },
        { name: "Master_Percentage", label: "PhD / Research Percentage" },
    ],
};

const initialFormData = {
    Highest_Qualification: "",
    Class10_Percentage: "",
    Class12_Percentage: "",
    Graduation_Percentage: "",
    Master_Percentage: "",
    Academic_Percentage: "",
    Programming_Skill: "",
    Communication_Skill: "",
    Logical_Thinking: "",
    Problem_Solving: "",
    Creativity: "",
    Leadership: "",
    AI_Interest: "",
    Data_Interest: "",
    Web_Interest: "",
    Programming_Language: "",
    Communication_Preference: "",
    Learning_Style: "",
};

const sections = [
    {
        title: "Skills",
        fields: [
            { name: "Programming_Skill", label: "Programming Skill", type: "skill" },
            { name: "Communication_Skill", label: "Communication Skill", type: "skill" },
            { name: "Logical_Thinking", label: "Logical Thinking", type: "skill" },
            { name: "Problem_Solving", label: "Problem Solving", type: "skill" },
            { name: "Creativity", label: "Creativity", type: "skill" },
            { name: "Leadership", label: "Leadership", type: "skill" },
        ],
    },
    {
        title: "Interests",
        fields: [
            { name: "AI_Interest", label: "AI Interest", type: "skill" },
            { name: "Data_Interest", label: "Data Science Interest", type: "skill" },
            { name: "Web_Interest", label: "Web Development Interest", type: "skill" },
            { name: "Programming_Language", label: "Programming Language", type: "language" },
            { name: "Communication_Preference", label: "Communication Preference", type: "communicationPreference" },
            { name: "Learning_Style", label: "Learning Style", type: "learningStyle" },
        ],
    },
];

function SelectField({ name, value, onChange, placeholder, options }) {
    return (
        <select className="field-input" name={name} onChange={onChange} value={value}>
            <option value="">{placeholder}</option>
            {options.map((option) => (
                <option key={option} value={option}>{option}</option>
            ))}
        </select>
    );
}

function FieldInput({ field, value, onChange }) {
    if (field.type === "skill") {
        return (
            <select className="field-input" name={field.name} onChange={onChange} value={value}>
                <option value="">Select level</option>
                {SKILL_LEVELS.map((level) => (
                    <option key={level.value} value={level.value}>{level.label}</option>
                ))}
            </select>
        );
    }

    if (field.type === "language") {
        return <SelectField name={field.name} onChange={onChange} options={PROGRAMMING_LANGUAGE_OPTIONS} placeholder="Select programming language" value={value} />;
    }

    if (field.type === "communicationPreference") {
        return <SelectField name={field.name} onChange={onChange} options={COMMUNICATION_PREFERENCE_OPTIONS} placeholder="Select communication preference" value={value} />;
    }

    if (field.type === "learningStyle") {
        return <SelectField name={field.name} onChange={onChange} options={LEARNING_STYLE_OPTIONS} placeholder="Select learning style" value={value} />;
    }

    return (
        <input
            className="field-input"
            max={field.max}
            min={field.min}
            name={field.name}
            onChange={onChange}
            placeholder={field.placeholder}
            type="number"
            value={value}
        />
    );
}

function PredictionForm({ onPredictionSaved, showToast }) {
    const [formData, setFormData] = useState(initialFormData);
    const [errorMessage, setErrorMessage] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    const academicFields = useMemo(
        () => ACADEMIC_FIELDS_BY_QUALIFICATION[formData.Highest_Qualification] || [],
        [formData.Highest_Qualification]
    );

    const calculatedAcademicPercentage = useMemo(() => {
        const values = academicFields
            .map((field) => Number(formData[field.name]))
            .filter((value) => !Number.isNaN(value) && value > 0);

        if (!values.length || values.length !== academicFields.length) {
            return "";
        }

        return (values.reduce((sum, value) => sum + value, 0) / values.length).toFixed(2);
    }, [academicFields, formData]);

    const handleChange = (event) => {
        const { name, value } = event.target;
        setFormData((current) => {
            const next = {
                ...current,
                [name]: value,
            };

            if (name === "Highest_Qualification") {
                next.Class10_Percentage = "";
                next.Class12_Percentage = "";
                next.Graduation_Percentage = "";
                next.Master_Percentage = "";
                next.Academic_Percentage = "";
                return next;
            }

            const nextAcademicFields = ACADEMIC_FIELDS_BY_QUALIFICATION[next.Highest_Qualification] || [];
            const values = nextAcademicFields
                .map((field) => Number(next[field.name]))
                .filter((item) => !Number.isNaN(item) && item > 0);

            next.Academic_Percentage =
                nextAcademicFields.length && values.length === nextAcademicFields.length
                    ? (values.reduce((sum, item) => sum + item, 0) / values.length).toFixed(2)
                    : "";

            return next;
        });
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setErrorMessage("");

        const requiredFields = [
            "Highest_Qualification",
            "Programming_Skill",
            "Communication_Skill",
            "Logical_Thinking",
            "Problem_Solving",
            "Creativity",
            "Leadership",
            "AI_Interest",
            "Data_Interest",
            "Web_Interest",
            "Programming_Language",
            "Communication_Preference",
            "Learning_Style",
            ...academicFields.map((field) => field.name),
        ];

        if (!academicFields.length) {
            setErrorMessage("Please select your highest education first.");
            showToast("Select highest education first.", "error");
            return;
        }

        if (!calculatedAcademicPercentage) {
            setErrorMessage("Please fill all academic percentages before prediction.");
            showToast("Complete the academic performance section.", "error");
            return;
        }

        if (requiredFields.some((field) => `${formData[field]}`.trim() === "")) {
            setErrorMessage("Please fill every field before prediction.");
            showToast("Please complete all inputs.", "error");
            return;
        }

        setIsSubmitting(true);
        try {
            const derivedMathScore =
                formData.Class12_Percentage ||
                formData.Class10_Percentage ||
                formData.Graduation_Percentage ||
                formData.Master_Percentage ||
                "0";

            const payload = Object.fromEntries(
                Object.entries(formData)
                    .filter(([key]) =>
                        ![
                            "Highest_Qualification",
                            "Class10_Percentage",
                            "Class12_Percentage",
                            "Graduation_Percentage",
                            "Master_Percentage",
                            "Academic_Percentage",
                        ].includes(key)
                    )
                    .map(([key, value]) => {
                        const numericFields = new Set([
                            "Programming_Skill",
                            "Communication_Skill",
                            "Logical_Thinking",
                            "Problem_Solving",
                            "Creativity",
                            "Leadership",
                            "AI_Interest",
                            "Data_Interest",
                            "Web_Interest",
                        ]);

                        return [key, numericFields.has(key) ? Number(value) : value];
                    })
            );

            payload.Academic_Percentage = Number(calculatedAcademicPercentage);
            payload.Math_Score = Number(derivedMathScore);
            payload.Preferred_Subject = "Computer Science";

            const response = await axios.post(PREDICT_URL, payload, {
                headers: getAuthHeaders(),
            });
            if (response.data?.error) {
                throw new Error(response.data.error);
            }

            window.localStorage.setItem(RESULT_STORAGE_KEY, JSON.stringify(response.data));
            window.open(`${window.location.pathname}#result`, "_blank", "noopener,noreferrer");
            onPredictionSaved(response.data);
        } catch (error) {
            const message =
                error.response?.status === 401
                    ? "Your login session expired. Please login again."
                    : error.response?.data?.error || error.message || "Prediction failed.";
            setErrorMessage(message);
            showToast(message, "error");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleReset = () => {
        setFormData(initialFormData);
        setErrorMessage("");
    };

    return (
        <section>
            <motion.div
                className="glass-card"
                initial={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.45 }}
                viewport={{ once: true }}
                whileInView={{ opacity: 1, x: 0 }}
            >
                <p className="eyebrow">Prediction</p>
                <h2 className="mt-3 text-3xl font-semibold text-white">Student Profile</h2>
                <p className="mt-2 text-sm text-slate-400">
                    Select the highest education first. The academic section will show only 10th, 12th, Graduation, and Master fields as needed.
                </p>

                <form className="mt-8 space-y-8" onSubmit={handleSubmit}>
                    <div>
                        <h3 className="text-lg font-semibold text-white">Highest Education</h3>
                        <div className="mt-4 grid gap-4 md:grid-cols-2">
                            <label className="field-label">
                                Highest Education
                                <select
                                    className="field-input"
                                    name="Highest_Qualification"
                                    onChange={handleChange}
                                    value={formData.Highest_Qualification}
                                >
                                    <option value="">Select qualification</option>
                                    {QUALIFICATION_OPTIONS.map((option) => (
                                        <option key={option.value} value={option.value}>
                                            {option.label}
                                        </option>
                                    ))}
                                </select>
                            </label>
                        </div>
                    </div>

                    <div>
                        <h3 className="text-lg font-semibold text-white">Academic Performance</h3>
                        <p className="mt-2 text-sm text-slate-400">
                            Enter only the academic percentages relevant to the selected highest qualification.
                        </p>
                        <div className="mt-4 grid gap-4 md:grid-cols-2">
                            {academicFields.length ? (
                                academicFields.map((field) => (
                                    <label className="field-label" key={field.name}>
                                        {field.label}
                                        <input
                                            className="field-input"
                                            max="100"
                                            min="0"
                                            name={field.name}
                                            onChange={handleChange}
                                            placeholder="0 - 100"
                                            type="number"
                                            value={formData[field.name]}
                                        />
                                    </label>
                                ))
                            ) : (
                                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-sm text-slate-400">
                                    Select highest qualification to show academic fields.
                                </div>
                            )}
                        </div>
                    </div>

                    {sections.map((section) => (
                        <div key={section.title}>
                            <h3 className="text-lg font-semibold text-white">{section.title}</h3>
                            <div className="mt-4 grid gap-4 md:grid-cols-2">
                                {section.fields.map((field) => (
                                    <label className="field-label" key={field.name}>
                                        {field.label}
                                        <FieldInput field={field} onChange={handleChange} value={formData[field.name]} />
                                    </label>
                                ))}
                            </div>
                        </div>
                    ))}

                    {errorMessage ? (
                        <div className="rounded-2xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
                            {errorMessage}
                        </div>
                    ) : null}

                    <div className="flex flex-col gap-3 md:flex-row">
                        <button className="primary-button w-full md:w-auto" disabled={isSubmitting} type="submit">
                            {isSubmitting ? "Predicting..." : "Predict Career"}
                        </button>
                        <button className="secondary-button" onClick={handleReset} type="button">
                            Clear Form
                        </button>
                    </div>
                </form>
            </motion.div>
        </section>
    );
}

export default PredictionForm;
