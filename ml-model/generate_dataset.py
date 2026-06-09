from __future__ import annotations

import csv
import random
from pathlib import Path


BASE_DIR = Path(__file__).resolve().parent
DATASET_PATH = BASE_DIR.parent / "dataset" / "career_dataset.csv"

FIELDNAMES = [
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
    "Preferred_Subject",
    "Career",
]

CAREER_PROFILES = {
    "AI Engineer": {
        "ranges": {
            "Academic_Percentage": (82, 98),
            "Math_Score": (84, 100),
            "Programming_Skill": (4, 5),
            "Communication_Skill": (3, 5),
            "Logical_Thinking": (4, 5),
            "Problem_Solving": (4, 5),
            "Creativity": (3, 5),
            "Leadership": (2, 4),
            "AI_Interest": (5, 5),
            "Data_Interest": (4, 5),
            "Web_Interest": (2, 4),
        },
        "subjects": ["Computer Science", "Mathematics"],
    },
    "ML Engineer": {
        "ranges": {
            "Academic_Percentage": (80, 97),
            "Math_Score": (82, 100),
            "Programming_Skill": (4, 5),
            "Communication_Skill": (3, 5),
            "Logical_Thinking": (4, 5),
            "Problem_Solving": (4, 5),
            "Creativity": (3, 4),
            "Leadership": (2, 4),
            "AI_Interest": (4, 5),
            "Data_Interest": (4, 5),
            "Web_Interest": (2, 3),
        },
        "subjects": ["Computer Science", "Statistics"],
    },
    "Data Scientist": {
        "ranges": {
            "Academic_Percentage": (80, 97),
            "Math_Score": (82, 100),
            "Programming_Skill": (4, 5),
            "Communication_Skill": (3, 5),
            "Logical_Thinking": (4, 5),
            "Problem_Solving": (4, 5),
            "Creativity": (3, 4),
            "Leadership": (2, 4),
            "AI_Interest": (3, 5),
            "Data_Interest": (5, 5),
            "Web_Interest": (1, 3),
        },
        "subjects": ["Statistics", "Mathematics"],
    },
    "Data Analyst": {
        "ranges": {
            "Academic_Percentage": (72, 92),
            "Math_Score": (74, 94),
            "Programming_Skill": (3, 4),
            "Communication_Skill": (3, 5),
            "Logical_Thinking": (4, 5),
            "Problem_Solving": (3, 5),
            "Creativity": (2, 4),
            "Leadership": (2, 4),
            "AI_Interest": (2, 4),
            "Data_Interest": (4, 5),
            "Web_Interest": (1, 3),
        },
        "subjects": ["Statistics", "Business Studies"],
    },
    "Backend Developer": {
        "ranges": {
            "Academic_Percentage": (72, 95),
            "Math_Score": (68, 92),
            "Programming_Skill": (4, 5),
            "Communication_Skill": (3, 4),
            "Logical_Thinking": (4, 5),
            "Problem_Solving": (4, 5),
            "Creativity": (2, 4),
            "Leadership": (2, 4),
            "AI_Interest": (2, 4),
            "Data_Interest": (2, 4),
            "Web_Interest": (2, 4),
        },
        "subjects": ["Computer Science", "Mathematics"],
    },
    "Web Developer": {
        "ranges": {
            "Academic_Percentage": (65, 90),
            "Math_Score": (60, 85),
            "Programming_Skill": (3, 5),
            "Communication_Skill": (3, 5),
            "Logical_Thinking": (3, 5),
            "Problem_Solving": (3, 5),
            "Creativity": (3, 5),
            "Leadership": (2, 4),
            "AI_Interest": (1, 3),
            "Data_Interest": (2, 4),
            "Web_Interest": (4, 5),
        },
        "subjects": ["Computer Science", "English"],
    },
    "UI/UX Designer": {
        "ranges": {
            "Academic_Percentage": (60, 88),
            "Math_Score": (50, 78),
            "Programming_Skill": (1, 3),
            "Communication_Skill": (3, 5),
            "Logical_Thinking": (3, 4),
            "Problem_Solving": (3, 5),
            "Creativity": (4, 5),
            "Leadership": (2, 4),
            "AI_Interest": (1, 3),
            "Data_Interest": (1, 3),
            "Web_Interest": (3, 5),
        },
        "subjects": ["Design", "English"],
    },
}


def random_value(bounds: tuple[int, int]) -> int:
    low, high = bounds
    return random.randint(low, high)


def create_row(career: str, profile: dict[str, object]) -> dict[str, int | str]:
    ranges = profile["ranges"]
    row = {field: random_value(bounds) for field, bounds in ranges.items()}
    row["Preferred_Subject"] = random.choice(profile["subjects"])
    row["Career"] = career
    return row


def main() -> None:
    random.seed(42)
    rows = []

    for career, profile in CAREER_PROFILES.items():
        for _ in range(120):
            rows.append(create_row(career, profile))

    random.shuffle(rows)
    DATASET_PATH.parent.mkdir(parents=True, exist_ok=True)

    with DATASET_PATH.open("w", newline="", encoding="utf-8") as csv_file:
        writer = csv.DictWriter(csv_file, fieldnames=FIELDNAMES)
        writer.writeheader()
        writer.writerows(rows)

    print(f"Generated {len(rows)} rows at {DATASET_PATH}")


if __name__ == "__main__":
    main()
