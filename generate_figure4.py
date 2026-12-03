
import json
import os
import re
import matplotlib.pyplot as plt
import numpy as np

# ==================================================
# 1. PROJECT PATHS
# ==================================================

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

INPUT_FILE = os.path.join(
    BASE_DIR,
    "Backend",
    "outputs",
    "results",
    "client_history.json"
)

OUTPUT_DIR = os.path.join(
    BASE_DIR,
    "Backend",
    "outputs",
    "graphs",
    "research_paper"
)

os.makedirs(OUTPUT_DIR, exist_ok=True)

# ==================================================
# 2. LOAD JSON DATA
# ==================================================

if not os.path.exists(INPUT_FILE):
    raise FileNotFoundError(
        f"Cannot find JSON file: {INPUT_FILE}"
    )

with open(INPUT_FILE, "r", encoding="utf-8") as file:
    history = json.load(file)

print("JSON loaded successfully!")
print("Data type:", type(history).__name__)

# ==================================================
# 3. FLEXIBLE METRIC EXTRACTION
# ==================================================

def normalize_key(key):
    """Normalize JSON keys for matching."""
    return re.sub(r"[^a-z0-9]", "", str(key).lower())


def flatten_record(record, prefix=""):
    """Flatten nested dictionaries into key-value pairs."""
    result = {}

    if isinstance(record, dict):
        for key, value in record.items():
            full_key = f"{prefix}_{key}" if prefix else str(key)

            if isinstance(value, dict):
                result.update(flatten_record(value, full_key))
            else:
                result[normalize_key(full_key)] = value

    return result


def find_metric(record, possible_names):
    """Find a metric using possible JSON key names."""
    flat = flatten_record(record)

    # First try exact normalized key matches
    for name in possible_names:
        key = normalize_key(name)

        if key in flat and flat[key] is not None:
            return float(flat[key])

    # Then try matching keys ending with a known name
    for name in possible_names:
        key = normalize_key(name)

        for existing_key, value in flat.items():
            if existing_key.endswith(key) and value is not None:
                return float(value)

    return None


def extract_round(record, index):
    """Extract round number."""
    value = find_metric(
        record,
        ["round", "round_number", "communication_round", "epoch"]
    )

    return int(value) if value is not None else index + 1


def get_records(data):
    """Support list-based and dictionary-based JSON structures."""

    if isinstance(data, list):
        return data

    if isinstance(data, dict):
        for key in ["rounds", "history", "results", "metrics"]:
            if isinstance(data.get(key), list):
                return data[key]

    raise ValueError(
        "Could not find a list of round-wise records in JSON."
    )


records = get_records(history)

if not records:
    raise ValueError("The JSON file contains no records.")

print("Number of records:", len(records))
print("First record:", json.dumps(records[0], indent=2))

# Metric key variations
accuracy_keys = [
    "val_accuracy",
    "validation_accuracy",
    "validation_acc",
    "val_acc",
    "valaccuracy"
]

loss_keys = [
    "val_loss",
    "validation_loss",
    "validationloss"
]

auc_keys = [
    "val_auc",
    "validation_auc",
    "validation_roc_auc",
    "val_roc_auc",
    "auc"
]

rounds = []
accuracy = []
loss = []
auc = []

for index, record in enumerate(records):

    if not isinstance(record, dict):
        continue

    round_number = extract_round(record, index)

    acc = find_metric(record, accuracy_keys)
    val_loss = find_metric(record, loss_keys)
    val_auc = find_metric(record, auc_keys)

    if acc is None or val_loss is None or val_auc is None:
        print(
            f"\nCould not identify all validation metrics "
            f"for round {round_number}."
        )
        print("Available keys:", list(flatten_record(record).keys()))
        continue

    rounds.append(round_number)
    accuracy.append(acc)
    loss.append(val_loss)
    auc.append(val_auc)

# Sort records by communication round
sorted_data = sorted(
    zip(rounds, accuracy, loss, auc),
    key=lambda item: item[0]
)

if not sorted_data:
    raise ValueError(
        "No complete validation records were found. "
        "Check the printed JSON keys and update the metric names."
    )

rounds, accuracy, loss, auc = map(list, zip(*sorted_data))

# ==================================================
# 4. VALIDATE DATA
# ==================================================

if len(rounds) != 20:
    print(
        f"WARNING: Found {len(rounds)} complete rounds, "
        "rather than the expected 20."
    )

if not all(np.isfinite(values).all()
           for values in [accuracy, loss, auc]):
    raise ValueError("Non-finite metric values found.")

print("\nValidation data extracted successfully!")
print("Rounds:", rounds)
print("Accuracy:", accuracy)
print("Loss:", loss)
print("AUC:", auc)

# ==================================================
# 5. TIMES NEW ROMAN FORMATTING
# ==================================================

plt.rcParams["font.family"] = "serif"
plt.rcParams["font.serif"] = [
    "Times New Roman",
    "DejaVu Serif"
]

plt.rcParams["font.size"] = 10
plt.rcParams["axes.titlesize"] = 10
plt.rcParams["axes.labelsize"] = 10
plt.rcParams["xtick.labelsize"] = 8
plt.rcParams["ytick.labelsize"] = 9
plt.rcParams["pdf.fonttype"] = 42
plt.rcParams["ps.fonttype"] = 42

# ==================================================
# 6. CREATE THREE-PANEL FIGURE
# ==================================================

fig, axes = plt.subplots(
    1, 3,
    figsize=(12, 4),
    constrained_layout=True
)

# Validation Accuracy
axes[0].plot(
    rounds,
    accuracy,
    marker="o",
    markersize=3.5,
    linewidth=1.6
)

axes[0].set_title("(a) Validation Accuracy")
axes[0].set_xlabel("Communication Rounds")
axes[0].set_ylabel("Accuracy")
axes[0].set_xticks(rounds)
axes[0].set_ylim(0, 1.05)
axes[0].grid(
    True,
    linestyle="--",
    linewidth=0.5,
    alpha=0.5
)

# Validation Loss
axes[1].plot(
    rounds,
    loss,
    marker="o",
    markersize=3.5,
    linewidth=1.6
)

axes[1].set_title("(b) Validation Loss")
axes[1].set_xlabel("Communication Rounds")
axes[1].set_ylabel("Loss")
axes[1].set_xticks(rounds)
axes[1].grid(
    True,
    linestyle="--",
    linewidth=0.5,
    alpha=0.5
)

# Validation AUC
axes[2].plot(
    rounds,
    auc,
    marker="o",
    markersize=3.5,
    linewidth=1.6
)

axes[2].set_title("(c) Validation AUC")
axes[2].set_xlabel("Communication Rounds")
axes[2].set_ylabel("AUC")
axes[2].set_xticks(rounds)
axes[2].set_ylim(0, 1.05)
axes[2].grid(
    True,
    linestyle="--",
    linewidth=0.5,
    alpha=0.5
)

fig.suptitle(
    "Federated Learning Performance",
    fontsize=11,
    fontweight="bold"
)

# ==================================================
# 7. SAVE PUBLICATION-QUALITY FILES
# ==================================================

png_file = os.path.join(
    OUTPUT_DIR,
    "Figure_4_Federated_Performance.png"
)

pdf_file = os.path.join(
    OUTPUT_DIR,
    "Figure_4_Federated_Performance.pdf"
)

svg_file = os.path.join(
    OUTPUT_DIR,
    "Figure_4_Federated_Performance.svg"
)

fig.savefig(
    png_file,
    dpi=600,
    bbox_inches="tight",
    facecolor="white"
)

fig.savefig(
    pdf_file,
    bbox_inches="tight",
    facecolor="white"
)

fig.savefig(
    svg_file,
    bbox_inches="tight",
    facecolor="white"
)

plt.show()

# ==================================================
# 8. REPORT BEST VALIDATION CHECKPOINTS
# ==================================================

best_loss_index = int(np.argmin(loss))
best_auc_index = int(np.argmax(auc))

print("\n========== FIGURE 4 RESULTS ==========")

print("Total rounds plotted:", len(rounds))

print(
    "Lowest validation loss:",
    round(min(loss), 6),
    "at round",
    rounds[best_loss_index]
)

print(
    "Highest validation AUC:",
    round(max(auc), 6),
    "at round",
    rounds[best_auc_index]
)

print("\n========== FILES GENERATED ==========")
print("PNG:", png_file)
print("PDF:", pdf_file)
print("SVG:", svg_file)

print("\nFigure 4 generated successfully!")
