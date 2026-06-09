from __future__ import annotations

import re
from io import BytesIO
from pathlib import Path

import joblib
import pandas as pd
from flask import Flask, jsonify, request
from flask_cors import CORS
from pypdf import PdfReader


BASE_DIR = Path(__file__).resolve().parent
MODEL_PATH = BASE_DIR / "career_model.pkl"

app = Flask(__name__)
CORS(app)

model_bundle = joblib.load(MODEL_PATH)
model = model_bundle["model"]
feature_columns = model_bundle["feature_columns"]
numeric_features = model_bundle["numeric_features"]
categorical_features = model_bundle["categorical_features"]
model_metrics = model_bundle["metrics"]

NUMERIC_RANGES = {
    "Academic_Percentage": (0, 100),
    "Math_Score": (0, 100),
    "Programming_Skill": (1, 5),
    "Communication_Skill": (1, 5),
    "Logical_Thinking": (1, 5),
    "Problem_Solving": (1, 5),
    "Creativity": (1, 5),
    "Leadership": (1, 5),
    "AI_Interest": (1, 5),
    "Data_Interest": (1, 5),
    "Web_Interest": (1, 5),
}
SUBJECT_OPTIONS = [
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
]

DOCUMENTS_BY_QUALIFICATION = {
    "class12": [
        ("marksheet10", "Class 10 Marksheet"),
        ("marksheet12", "Class 12 Marksheet"),
    ],
    "diploma": [
        ("marksheet10", "Class 10 Marksheet"),
        ("marksheet12", "Class 12 Marksheet"),
        ("marksheetDiploma", "Diploma Marksheet"),
    ],
    "bachelor": [
        ("marksheet10", "Class 10 Marksheet"),
        ("marksheet12", "Class 12 Marksheet"),
        ("marksheetBachelor", "Graduation Marksheet"),
    ],
    "master": [
        ("marksheet10", "Class 10 Marksheet"),
        ("marksheet12", "Class 12 Marksheet"),
        ("marksheetBachelor", "Graduation Marksheet"),
        ("marksheetMaster", "Master Marksheet"),
    ],
    "phd": [
        ("marksheet10", "Class 10 Marksheet"),
        ("marksheet12", "Class 12 Marksheet"),
        ("marksheetBachelor", "Graduation Marksheet"),
        ("marksheetMaster", "Master Marksheet"),
        ("marksheetPhd", "PhD Marksheet"),
    ],
}

CAREER_GUIDANCE = {
    "AI Engineer": {
        "skills": ["Python", "Deep Learning", "MLOps"],
        "roadmap": [
            "Master Python, NumPy, Pandas, and machine learning basics.",
            "Build AI mini-projects and deploy at least one model to the cloud.",
            "Learn neural networks, computer vision, or NLP specialization.",
        ],
    },
    "ML Engineer": {
        "skills": ["Scikit-learn", "Model Deployment", "Feature Engineering"],
        "roadmap": [
            "Strengthen math, statistics, and supervised learning techniques.",
            "Work on end-to-end ML pipelines and API deployment.",
            "Practice model monitoring, optimization, and MLOps workflows.",
        ],
    },
    "Data Scientist": {
        "skills": ["Statistics", "SQL", "Visualization"],
        "roadmap": [
            "Learn statistical analysis, SQL, and exploratory data analysis.",
            "Create dashboards and predictive analytics projects.",
            "Build portfolio case studies using real datasets and storytelling.",
        ],
    },
    "Data Analyst": {
        "skills": ["Excel", "SQL", "Power BI"],
        "roadmap": [
            "Practice data cleaning, spreadsheet modeling, and SQL queries.",
            "Create interactive dashboards for business scenarios.",
            "Improve communication by presenting insights clearly.",
        ],
    },
    "Backend Developer": {
        "skills": ["Java/Spring", "APIs", "Databases"],
        "roadmap": [
            "Improve backend programming, REST API design, and debugging.",
            "Work with databases, authentication, and scalable architecture.",
            "Build portfolio projects with clean code and deployment.",
        ],
    },
    "Web Developer": {
        "skills": ["HTML/CSS", "JavaScript", "React"],
        "roadmap": [
            "Master responsive UI development and component-based design.",
            "Build full-stack web apps with frontend and backend integration.",
            "Learn performance optimization and deployment workflows.",
        ],
    },
    "UI/UX Designer": {
        "skills": ["Figma", "User Research", "Design Systems"],
        "roadmap": [
            "Build wireframes and user flows for realistic product problems.",
            "Create polished case studies and high-fidelity prototypes.",
            "Practice usability testing and iterative design improvement.",
        ],
    },
}


def validate_payload(payload: dict) -> dict[str, object]:
    normalized: dict[str, object] = {}

    for field in numeric_features:
        if field not in payload:
            raise ValueError(f"Missing field: {field}")

        try:
            value = float(payload[field])
        except (TypeError, ValueError) as exc:
            raise ValueError(f"Invalid numeric value for {field}") from exc

        low, high = NUMERIC_RANGES[field]
        if not low <= value <= high:
            raise ValueError(f"{field} must be between {low} and {high}")

        normalized[field] = value

    for field in categorical_features:
        value = str(payload.get(field, "")).strip()
        if not value:
            raise ValueError(f"Missing field: {field}")
        if field == "Preferred_Subject" and value not in SUBJECT_OPTIONS:
            raise ValueError(f"Preferred_Subject must be one of: {', '.join(SUBJECT_OPTIONS)}")
        normalized[field] = value

    return normalized


def build_growth_summary(profile: dict[str, object], predicted_career: str) -> str:
    strengths = []
    if float(profile["Programming_Skill"]) >= 4:
        strengths.append("strong programming ability")
    if float(profile["Logical_Thinking"]) >= 4:
        strengths.append("good logical thinking")
    if float(profile["Communication_Skill"]) >= 4:
        strengths.append("effective communication")
    if float(profile["AI_Interest"]) >= 4:
        strengths.append("high AI interest")
    if float(profile["Data_Interest"]) >= 4:
        strengths.append("solid data interest")
    if float(profile["Web_Interest"]) >= 4:
        strengths.append("strong web interest")

    strength_text = ", ".join(strengths[:3]) if strengths else "balanced foundational skills"
    return f"Based on the entered profile, {predicted_career} is recommended because the student shows {strength_text}."


def extract_pdf_text(file_storage) -> str:
    pdf_bytes = file_storage.read()
    file_storage.stream.seek(0)
    reader = PdfReader(BytesIO(pdf_bytes))
    return "\n".join(page.extract_text() or "" for page in reader.pages)


def extract_document_text(file_storage) -> tuple[str, str | None]:
    filename = (file_storage.filename or "").lower()

    if filename.endswith(".pdf"):
        return extract_pdf_text(file_storage), None

    if filename.endswith((".jpg", ".jpeg", ".png")):
        return "", f"{file_storage.filename}: image upload accepted, but OCR is not configured on this system, so marks could not be auto-read."

    raise ValueError(f"Unsupported file format: {file_storage.filename}. Use PDF, JPG, JPEG, or PNG.")


def extract_percentages(text: str) -> list[float]:
    percentages = []
    for match in re.findall(r"(\d{1,3}(?:\.\d{1,2})?)\s*%", text):
        value = float(match)
        if 0 <= value <= 100:
            percentages.append(value)
    for match in re.findall(r"cgpa[^0-9]{0,15}(\d(?:\.\d{1,2})?)", text, flags=re.IGNORECASE):
        value = round(float(match) * 9.5, 2)
        if 0 <= value <= 100:
            percentages.append(value)
    return percentages


def extract_subject_scores(text: str) -> list[tuple[str, float]]:
    subject_scores: list[tuple[str, float]] = []
    lines = [line.strip() for line in text.splitlines() if line.strip()]
    ignored_keywords = (
        "total",
        "grand total",
        "result",
        "percentage",
        "percent",
        "cgpa",
        "grade",
        "session",
        "year",
        "roll",
        "registration",
        "candidate",
        "name",
        "father",
        "mother",
    )

    for line in lines:
        lowered = line.lower()
        if any(keyword in lowered for keyword in ignored_keywords):
            continue
        if not re.search(r"[a-zA-Z]", line):
            continue

        number_matches = re.findall(r"\b(\d{1,3}(?:\.\d{1,2})?)\b", line)
        if not number_matches:
            continue

        candidate_scores = [float(value) for value in number_matches if 0 <= float(value) <= 100]
        if not candidate_scores:
            continue

        score = max(candidate_scores)
        subject_name = re.sub(r"[^A-Za-z/& ]", " ", line)
        subject_name = re.sub(r"\s+", " ", subject_name).strip()
        if len(subject_name) < 3:
            continue

        subject_scores.append((subject_name, score))

    deduped: dict[str, tuple[str, float]] = {}
    for subject_name, score in subject_scores:
        key = subject_name.lower()
        current = deduped.get(key)
        if current is None or score > current[1]:
            deduped[key] = (subject_name, score)

    return list(deduped.values())


def calculate_best_five_average(subject_scores: list[tuple[str, float]]) -> float | None:
    if len(subject_scores) < 5:
        return None

    top_scores = sorted((score for _, score in subject_scores), reverse=True)[:5]
    return round(sum(top_scores) / 5, 2)


def extract_math_scores(text: str) -> list[float]:
    scores = []
    patterns = [
        r"(?:mathematics|maths|math|applied mathematics)[^\n\r0-9]{0,20}(\d{1,3}(?:\.\d{1,2})?)",
        r"(?:mathematics|maths|math|applied mathematics).{0,40}?(\d{1,3}(?:\.\d{1,2})?)",
    ]
    for pattern in patterns:
        for match in re.findall(pattern, text, flags=re.IGNORECASE):
            value = float(match)
            if 0 <= value <= 100:
                scores.append(value)
    return scores


def summarize_marksheets(highest_qualification: str, files: dict[str, object]) -> dict[str, object]:
    if highest_qualification not in DOCUMENTS_BY_QUALIFICATION:
        raise ValueError("Invalid highest qualification.")

    document_summaries = {}
    percentages: list[float] = []
    math_scores: list[float] = []
    notes: list[str] = []

    for key, label in DOCUMENTS_BY_QUALIFICATION[highest_qualification]:
        file_storage = files.get(key)
        if file_storage is None or file_storage.filename == "":
            raise ValueError(f"Missing file: {label}")

        text, warning = extract_document_text(file_storage)
        doc_percentages = extract_percentages(text)
        doc_subject_scores = extract_subject_scores(text)
        doc_math_scores = extract_math_scores(text)
        best_five_average = calculate_best_five_average(doc_subject_scores)

        document_summaries[label] = {
            "bestFiveAverage": best_five_average,
            "mathScore": round(sum(doc_math_scores) / len(doc_math_scores), 2) if doc_math_scores else None,
        }

        if best_five_average is not None:
            percentages.append(best_five_average)
        elif doc_percentages:
            percentages.extend(doc_percentages)
        math_scores.extend(doc_math_scores)

        if warning:
            notes.append(warning)

        if best_five_average is None:
            notes.append(f"Best 5 subjects could not be fully calculated from {label}.")
        if not doc_math_scores:
            notes.append(f"No mathematics score found in {label}.")

    return {
        "academicPercentage": round(sum(percentages) / len(percentages), 2) if percentages else None,
        "mathScore": round(sum(math_scores) / len(math_scores), 2) if math_scores else None,
        "documents": document_summaries,
        "notes": notes,
    }


@app.get("/")
def home():
    return jsonify(
        {
            "message": "CareerPulse recommendation API is running.",
            "selected_model": model_metrics["selected_model"],
            "test_accuracy": model_metrics["test_accuracy"],
        }
    )


@app.get("/model-info")
def model_info():
    return jsonify(
        {
            "features": feature_columns,
            "metrics": model_metrics,
            "available_careers": model_bundle["class_labels"],
            "subjects": SUBJECT_OPTIONS,
        }
    )


@app.post("/extract-marksheets")
def extract_marksheets():
    try:
        highest_qualification = request.form.get("highestQualification", "").strip()
        summary = summarize_marksheets(
            highest_qualification,
            {
                "marksheet10": request.files.get("marksheet10"),
                "marksheet12": request.files.get("marksheet12"),
                "marksheetDiploma": request.files.get("marksheetDiploma"),
                "marksheetBachelor": request.files.get("marksheetBachelor"),
                "marksheetMaster": request.files.get("marksheetMaster"),
                "marksheetPhd": request.files.get("marksheetPhd"),
            },
        )
        return jsonify(summary)
    except Exception as exc:
        return jsonify({"error": str(exc)}), 400


@app.post("/predict")
def predict():
    try:
        payload = request.get_json(force=True) or {}
        profile = validate_payload(payload)
        input_frame = pd.DataFrame([profile], columns=feature_columns)

        predicted_career = model.predict(input_frame)[0]
        probabilities = model.predict_proba(input_frame)[0]
        ranked = sorted(
            [{"career": label, "score": round(float(score), 4)} for label, score in zip(model.classes_, probabilities)],
            key=lambda item: item["score"],
            reverse=True,
        )

        guidance = CAREER_GUIDANCE.get(
            predicted_career,
            {"skills": ["Problem Solving"], "roadmap": ["Continue building relevant domain projects."]},
        )

        return jsonify(
            {
                "career": predicted_career,
                "confidence": ranked[0]["score"],
                "topRecommendations": ranked[:3],
                "suggestedSkills": guidance["skills"],
                "roadmap": guidance["roadmap"],
                "careerGrowth": build_growth_summary(profile, predicted_career),
                "careerGuidance": f"Focus on project-based learning to grow toward a {predicted_career} role.",
                "modelMetrics": model_metrics,
                "profile": profile,
            }
        )
    except Exception as exc:
        return jsonify({"error": str(exc)}), 400


if __name__ == "__main__":
    app.run(debug=True)
