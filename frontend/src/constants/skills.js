export const SKILL_LEVELS = [
    { value: "1", label: "1 — Beginner" },
    { value: "2", label: "2 — Basic" },
    { value: "3", label: "3 — Intermediate" },
    { value: "4", label: "4 — Advanced" },
    { value: "5", label: "5 — Expert" },
];

export const SUBJECT_OPTIONS = [
    "Computer Science",
    "Mathematics",
    "Statistics",
    "Design",
    "Business Studies",
    "English",
    "Physics",
    "Chemistry",
    "Economics",
    "Accountancy",
];

export const PROGRAMMING_LANGUAGE_OPTIONS = [
    "Python",
    "Java",
    "JavaScript",
    "TypeScript",
    "C",
    "C++",
    "C#",
    "Go",
    "Rust",
    "Kotlin",
    "Swift",
    "PHP",
    "Ruby",
    "R",
    "SQL",
];

export const TECHNICAL_INTEREST_OPTIONS = [
    "Artificial Intelligence",
    "Machine Learning",
    "Data Science",
    "Data Analytics",
    "Backend Development",
    "Web Development",
    "UI/UX Design",
    "Cloud Computing",
    "Cybersecurity",
    "Mobile App Development",
];

export const COMMUNICATION_PREFERENCE_OPTIONS = [
    "Public Speaking",
    "Presentation",
    "Team Collaboration",
    "Technical Writing",
    "Client Interaction",
];

export const LEARNING_STYLE_OPTIONS = [
    "Hands-on Projects",
    "Research and Reading",
    "Design Practice",
    "Coding Challenges",
    "Business Case Studies",
];

export const SKILL_FIELDS = [
    { name: "Programming_Skill", label: "Programming" },
    { name: "Communication_Skill", label: "Communication" },
    { name: "Logical_Thinking", label: "Logical Thinking" },
    { name: "Problem_Solving", label: "Problem Solving" },
    { name: "Creativity", label: "Creativity" },
    { name: "Leadership", label: "Leadership" },
    { name: "AI_Interest", label: "AI Interest" },
    { name: "Data_Interest", label: "Data Science Interest" },
    { name: "Web_Interest", label: "Web Development Interest" },
];

export const initialSkillFormState = () =>
    Object.fromEntries(SKILL_FIELDS.map((field) => [field.name, ""]));
