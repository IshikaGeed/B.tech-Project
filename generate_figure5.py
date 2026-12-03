
import os
import json
import matplotlib.pyplot as plt
import numpy as np

# ==========================================
# 1. File paths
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

os.makedirs(OUTPUT_DIR, exist_ok=True)

# ==========================================
# 2. Load actual test results
# ==========================================

with open(INPUT_FILE, "r", encoding="utf-8") as file:
    results = json.load(file)

print("Test results loaded successfully!")

# ==========================================
# 3. Extract confusion matrix
# ==========================================

def find_confusion_matrix(data):
    """Find confusion matrix in saved JSON."""

    if isinstance(data, dict):
        for key, value in data.items():

            if "confusion_matrix" in key.lower():
                return value

            if isinstance(value, (dict, list)):
                found = find_confusion_matrix(value)
                if found is not None:
                    return found

    elif isinstance(data, list):
        for item in data:
            found = find_confusion_matrix(item)
            if found is not None:
                return found

    return None


cm = find_confusion_matrix(results)

if cm is None:
    raise ValueError(
        "Confusion matrix not found in fl_test_metrics.json"
    )

cm = np.array(cm)

if cm.shape != (2, 2):
    raise ValueError(
        f"Expected a 2x2 confusion matrix, got {cm.shape}"
    )

print("\nConfusion Matrix:")
print(cm)

print("Total test samples:", cm.sum())

# ==========================================
# 4. Times New Roman formatting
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
# 5. Generate confusion matrix heatmap
# ==========================================

fig, ax = plt.subplots(figsize=(5.5, 5))

image = ax.imshow(
    cm,
    cmap="Blues",
    interpolation="nearest"
)

# Add cell values
threshold = cm.max() / 2

for i in range(2):
    for j in range(2):

        ax.text(
            j, i,
            str(cm[i, j]),
            ha="center",
            va="center",
            fontsize=13,
            fontweight="bold",
            color="white" if cm[i, j] > threshold else "black"
        )

# Axis labels
ax.set_xticks([0, 1])
ax.set_yticks([0, 1])

ax.set_xticklabels([
    "Negative",
    "Positive"
])

ax.set_yticklabels([
    "Negative",
    "Positive"
])

ax.set_xlabel("Predicted Label", labelpad=10)
ax.set_ylabel("Actual Label", labelpad=10)

ax.set_title(
    "Confusion Matrix",
    fontweight="bold",
    pad=15
)

# Color scale
colorbar = fig.colorbar(image, ax=ax)
colorbar.set_label("Number of Samples")

# Clean layout
plt.tight_layout()

# ==========================================
# 6. Save publication-quality files
# ==========================================

png_file = os.path.join(
    OUTPUT_DIR,
    "Figure_5_Confusion_Matrix.png"
)

pdf_file = os.path.join(
    OUTPUT_DIR,
    "Figure_5_Confusion_Matrix.pdf"
)

svg_file = os.path.join(
    OUTPUT_DIR,
    "Figure_5_Confusion_Matrix.svg"
)

plt.savefig(
    png_file,
    dpi=600,
    bbox_inches="tight",
    facecolor="white"
)

plt.savefig(
    pdf_file,
    bbox_inches="tight",
    facecolor="white"
)

plt.savefig(
    svg_file,
    bbox_inches="tight",
    facecolor="white"
)

plt.show()

# ==========================================
# 7. Print results
# ==========================================

print("\nFigure 5 generated successfully!")

print("True Negatives:", cm[0, 0])
print("False Positives:", cm[0, 1])
print("False Negatives:", cm[1, 0])
print("True Positives:", cm[1, 1])

print("\nGenerated files:")
print(png_file)
print(pdf_file)
print(svg_file)
