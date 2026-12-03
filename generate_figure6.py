
import os
import json
import matplotlib.pyplot as plt
import numpy as np

# ==========================================
# 1. PROJECT PATHS
# ==========================================

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

INPUT_FILE = os.path.join(
    BASE_DIR,
    "Backend",
    "outputs",
    "results",
    "fl_test_metrics.json"
)

OUTPUT_DIR = os.path.join(
    BASE_DIR,
    "Backend",
    "outputs",
    "graphs",
    "research_paper"
)

# Create folder if it does not exist
os.makedirs(OUTPUT_DIR, exist_ok=True)

# ==========================================
# 2. LOAD SAVED TEST METRICS
# ==========================================

if not os.path.exists(INPUT_FILE):
    raise FileNotFoundError(
        f"Test metrics file not found: {INPUT_FILE}"
    )

with open(INPUT_FILE, "r", encoding="utf-8") as file:
    results = json.load(file)

print("Test metrics loaded successfully!")

# ==========================================
# 3. EXTRACT CLASSIFICATION METRICS
# ==========================================

def normalize_key(key):
    return str(key).lower().replace("_", "").replace("-", "").replace(" ", "")


def find_metric(data, possible_names):
    if isinstance(data, dict):
        for key, value in data.items():
            if normalize_key(key) in [
                normalize_key(name) for name in possible_names
            ]:
                if isinstance(value, (int, float)):
                    return float(value)

        for value in data.values():
            if isinstance(value, (dict, list)):
                found = find_metric(value, possible_names)
                if found is not None:
                    return found

    elif isinstance(data, list):
        for item in data:
            found = find_metric(item, possible_names)
            if found is not None:
                return found

    return None


metric_names = {
    "Accuracy": ["accuracy", "test_accuracy"],
    "Precision": ["precision", "test_precision"],
    "Recall": ["recall", "test_recall"],
    "F1-score": ["f1", "f1_score", "f1score"],
    "ROC-AUC": ["roc_auc", "rocauc", "auc"]
}

metrics = {}

for metric, possible_keys in metric_names.items():
    value = find_metric(results, possible_keys)

    if value is None:
        raise ValueError(
            f"{metric} not found in the saved JSON. "
            "Please check the JSON structure."
        )

    # Convert proportions to percentages
    if 0 <= value <= 1:
        value = value * 100

    metrics[metric] = value

# ==========================================
# 4. PRINT ACTUAL VALUES
# ==========================================

print("\nClassification Metrics:")

for name, value in metrics.items():
    print(f"{name}: {value:.2f}%")

# ==========================================
# 5. TIMES NEW ROMAN SETTINGS
# ==========================================

plt.rcParams["font.family"] = "serif"
plt.rcParams["font.serif"] = [
    "Times New Roman",
    "DejaVu Serif"
]

plt.rcParams["font.size"] = 10
plt.rcParams["axes.titlesize"] = 11
plt.rcParams["axes.labelsize"] = 10
plt.rcParams["pdf.fonttype"] = 42

# ==========================================
# 6. CREATE BAR CHART
# ==========================================

names = list(metrics.keys())
values = list(metrics.values())

fig, ax = plt.subplots(figsize=(7, 4.5))

bars = ax.bar(
    names,
    values,
    width=0.55,
    color="#A9C5DF",
    edgecolor="#333333",
    linewidth=0.8
)

# Display exact values above bars
for bar, value in zip(bars, values):
    ax.text(
        bar.get_x() + bar.get_width() / 2,
        bar.get_height() + 0.5,
        f"{value:.2f}%",
        ha="center",
        va="bottom",
        fontsize=9
    )

ax.set_title(
    "Classification Performance on Test Dataset",
    fontweight="bold",
    pad=15
)

ax.set_ylabel("Score (%)")
ax.set_ylim(0, 105)

ax.grid(
    axis="y",
    linestyle="--",
    linewidth=0.5,
    alpha=0.5
)

ax.set_axisbelow(True)

plt.xticks(rotation=0)
plt.tight_layout()

# ==========================================
# 7. SAVE PUBLICATION-QUALITY FIGURES
# ==========================================

png_path = os.path.join(
    OUTPUT_DIR,
    "Figure_6_Classification_Metrics.png"
)

pdf_path = os.path.join(
    OUTPUT_DIR,
    "Figure_6_Classification_Metrics.pdf"
)

svg_path = os.path.join(
    OUTPUT_DIR,
    "Figure_6_Classification_Metrics.svg"
)

fig.savefig(
    png_path,
    dpi=600,
    bbox_inches="tight",
    facecolor="white"
)

fig.savefig(
    pdf_path,
    bbox_inches="tight",
    facecolor="white"
)

fig.savefig(
    svg_path,
    bbox_inches="tight",
    facecolor="white"
)

plt.show()

# ==========================================
# 8. COMPLETION MESSAGE
# ==========================================

print("\nFigure 6 generated successfully!")

print("PNG:", png_path)
print("PDF:", pdf_path)
print("SVG:", svg_path)
