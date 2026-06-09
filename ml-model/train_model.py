from __future__ import annotations

import json
from pathlib import Path

import joblib
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, classification_report
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import MinMaxScaler, OneHotEncoder


BASE_DIR = Path(__file__).resolve().parent
DATASET_PATH = BASE_DIR.parent / "dataset" / "career_dataset.csv"
MODEL_PATH = BASE_DIR / "career_model.pkl"
METRICS_PATH = BASE_DIR / "model_metrics.json"

NUMERIC_FEATURES = [
    "Academic_Percentage",
    "Math_Score",
    "Programming_Skill",
    "Communication_Skill",
    "Logical_Thinking",
    "Problem_Solving",
    "Creativity",
    "Leadership",
    "AI_Interest",
    "Data_Interest",
    "Web_Interest",
]
CATEGORICAL_FEATURES = ["Preferred_Subject"]
FEATURE_COLUMNS = NUMERIC_FEATURES + CATEGORICAL_FEATURES
TARGET_COLUMN = "Career"


def build_pipeline() -> Pipeline:
    preprocessor = ColumnTransformer(
        transformers=[
            ("numeric", MinMaxScaler(), NUMERIC_FEATURES),
            (
                "categorical",
                OneHotEncoder(handle_unknown="ignore"),
                CATEGORICAL_FEATURES,
            ),
        ]
    )

    return Pipeline(
        [
            ("preprocessor", preprocessor),
            (
                "model",
                RandomForestClassifier(
                    n_estimators=350,
                    max_depth=14,
                    min_samples_leaf=2,
                    random_state=42,
                ),
            ),
        ]
    )


def main() -> None:
    if not DATASET_PATH.exists():
        raise FileNotFoundError(f"Dataset not found at {DATASET_PATH}")

    data = pd.read_csv(DATASET_PATH)
    missing = [column for column in FEATURE_COLUMNS + [TARGET_COLUMN] if column not in data.columns]
    if missing:
        raise ValueError(f"Dataset is missing required columns: {missing}")

    X = data[FEATURE_COLUMNS]
    y = data[TARGET_COLUMN]

    X_train, X_test, y_train, y_test = train_test_split(
        X,
        y,
        test_size=0.2,
        random_state=42,
        stratify=y,
    )

    pipeline = build_pipeline()
    pipeline.fit(X_train, y_train)
    predictions = pipeline.predict(X_test)
    accuracy = accuracy_score(y_test, predictions)
    report = classification_report(y_test, predictions, output_dict=True)

    cleaned_report = {
        label: {
            metric: round(float(value), 4)
            for metric, value in scores.items()
        }
        for label, scores in report.items()
        if isinstance(scores, dict)
    }

    bundle = {
        "model": pipeline,
        "feature_columns": FEATURE_COLUMNS,
        "numeric_features": NUMERIC_FEATURES,
        "categorical_features": CATEGORICAL_FEATURES,
        "target_column": TARGET_COLUMN,
        "metrics": {
            "selected_model": "RandomForestClassifier",
            "test_accuracy": round(float(accuracy), 4),
            "dataset_rows": int(len(data)),
            "train_rows": int(len(X_train)),
            "test_rows": int(len(X_test)),
        },
        "class_labels": list(pipeline.classes_),
    }

    joblib.dump(bundle, MODEL_PATH)
    METRICS_PATH.write_text(
        json.dumps(
            {
                **bundle["metrics"],
                "classification_report": cleaned_report,
            },
            indent=2,
        ),
        encoding="utf-8",
    )

    print("Selected model: RandomForestClassifier")
    print(f"Test accuracy: {accuracy:.4f}")
    print(f"Model saved to: {MODEL_PATH}")
    print(f"Metrics saved to: {METRICS_PATH}")


if __name__ == "__main__":
    main()
