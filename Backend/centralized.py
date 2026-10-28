# ============================================================
# CENTRALIZED HEART DISEASE PREDICTION
# Final Training Pipeline
# ============================================================

import os
import json
import warnings
import joblib
import numpy as np
import pandas as pd

warnings.filterwarnings("ignore")

# ------------------------------------------------------------
# Scikit-learn
# ------------------------------------------------------------
from sklearn.model_selection import (
    train_test_split,
    StratifiedKFold,
    cross_val_score,
    cross_val_predict
)

from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import (
    StandardScaler,
    OneHotEncoder
)

from sklearn.pipeline import Pipeline
from sklearn.impute import SimpleImputer

from sklearn.linear_model import LogisticRegression
from sklearn.svm import SVC

from sklearn.ensemble import (
    RandomForestClassifier,
    ExtraTreesClassifier,
    HistGradientBoostingClassifier
)

from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    roc_auc_score,
    confusion_matrix,
    classification_report
)

from xgboost import XGBClassifier


# ============================================================
# 1. CONFIGURATION
# ============================================================

RANDOM_STATE = 42
TARGET = "HeartDisease"

# centralized.py is inside Backend/
BASE_DIR = os.path.dirname(
    os.path.abspath(__file__)
)

# Correct dataset location:
# Backend/Data/heart.csv
DATA_PATH = os.path.join(
    BASE_DIR,
    "Data",
    "heart.csv"
)

OUTPUT_DIR = os.path.join(
    BASE_DIR,
    "outputs"
)

MODEL_DIR = os.path.join(
    OUTPUT_DIR,
    "models"
)

RESULT_DIR = os.path.join(
    OUTPUT_DIR,
    "results"
)

os.makedirs(MODEL_DIR, exist_ok=True)
os.makedirs(RESULT_DIR, exist_ok=True)


# ============================================================
# 2. START
# ============================================================

print("=" * 70)
print("CENTRALIZED HEART DISEASE PREDICTION")
print("=" * 70)

print("\nDataset path:")
print(DATA_PATH)


# ============================================================
# 3. LOAD DATA
# ============================================================

if not os.path.exists(DATA_PATH):

    raise FileNotFoundError(
        "\nERROR: heart.csv was not found.\n"
        f"Expected location:\n{DATA_PATH}\n"
        "\nPlease make sure heart.csv is inside:\n"
        "Backend/Data/"
    )

df = pd.read_csv(DATA_PATH)

print("\nDataset loaded successfully!")
print("Dataset shape:", df.shape)

print("\nColumns:")
print(df.columns.tolist())


# ============================================================
# 4. BASIC CLEANING
# ============================================================

print("\n" + "=" * 70)
print("DATA CLEANING")
print("=" * 70)

if TARGET not in df.columns:

    raise ValueError(
        f"Target column '{TARGET}' does not exist."
    )

# Remove duplicate records
duplicates = df.duplicated().sum()

if duplicates > 0:
    df = df.drop_duplicates()

print(
    "Duplicate rows removed:",
    duplicates
)

# Remove rows with missing target
df = df.dropna(
    subset=[TARGET]
).reset_index(drop=True)

# Make target integer
df[TARGET] = df[TARGET].astype(int)

print(
    "Final dataset shape:",
    df.shape
)


# ============================================================
# 5. FEATURES / TARGET
# ============================================================

X = df.drop(
    columns=[TARGET]
)

y = df[TARGET]

print("\nTarget distribution:")
print(y.value_counts())

print("\nTarget percentage:")
print(
    y.value_counts(
        normalize=True
    ).mul(100).round(2)
)


# ============================================================
# 6. TRAIN / TEST SPLIT
# ============================================================

X_train, X_test, y_train, y_test = train_test_split(

    X,
    y,

    test_size=0.20,

    stratify=y,

    random_state=RANDOM_STATE
)

print("\n" + "=" * 70)
print("TRAIN / TEST SPLIT")
print("=" * 70)

print(
    "Training samples:",
    len(X_train)
)

print(
    "Testing samples:",
    len(X_test)
)


# ============================================================
# 7. FEATURE ENGINEERING
# ============================================================

def add_engineered_features(data):

    data = data.copy()

    # --------------------------------------------------------
    # Heart-rate / age ratio
    # --------------------------------------------------------

    data["MaxHR_Ratio"] = (
        data["MaxHR"]
        /
        data["Age"].replace(0, np.nan)
    )

    # --------------------------------------------------------
    # Interaction features
    # --------------------------------------------------------

    data["Age_MaxHR"] = (
        data["Age"] *
        data["MaxHR"]
    )

    data["Oldpeak_MaxHR"] = (
        data["Oldpeak"] *
        data["MaxHR"]
    )

    data["Age_Oldpeak"] = (
        data["Age"] *
        data["Oldpeak"]
    )

    # --------------------------------------------------------
    # Non-linear features
    # --------------------------------------------------------

    data["Age_Squared"] = (
        data["Age"] ** 2
    )

    data["Oldpeak_Squared"] = (
        data["Oldpeak"] ** 2
    )

    # --------------------------------------------------------
    # Age-normalized clinical values
    # --------------------------------------------------------

    data["RestingBP_Age"] = (
        data["RestingBP"]
        /
        data["Age"].replace(0, np.nan)
    )

    data["Cholesterol_Age"] = (
        data["Cholesterol"]
        /
        data["Age"].replace(0, np.nan)
    )

    # --------------------------------------------------------
    # Difference feature
    # --------------------------------------------------------

    data["MaxHR_Age_Difference"] = (
        data["MaxHR"] -
        data["Age"]
    )

    # --------------------------------------------------------
    # Age group
    # --------------------------------------------------------

    data["AgeGroup"] = pd.cut(

        data["Age"],

        bins=[
            0,
            40,
            55,
            100
        ],

        labels=[
            "Young",
            "Middle",
            "Senior"
        ],

        include_lowest=True
    )

    # Replace infinity values
    data = data.replace(
        [np.inf, -np.inf],
        np.nan
    )

    return data


X_train_eng = add_engineered_features(
    X_train
)

X_test_eng = add_engineered_features(
    X_test
)

# Make absolutely sure train/test have identical columns
X_test_eng = X_test_eng[
    X_train_eng.columns
]

original_features = list(
    X_train.columns
)

engineered_features = [
    c for c in X_train_eng.columns
    if c not in original_features
]

print("\n" + "=" * 70)
print("FEATURE ENGINEERING")
print("=" * 70)

print(
    "Original feature count:",
    len(original_features)
)

print(
    "Final feature count:",
    len(X_train_eng.columns)
)

print("\nAdded features:")

for feature in engineered_features:
    print(" +", feature)


# ============================================================
# 8. FEATURE TYPES
# ============================================================

categorical_cols = [
    "Sex",
    "ChestPainType",
    "RestingECG",
    "ExerciseAngina",
    "ST_Slope",
    "AgeGroup"
]

# Keep only columns that actually exist
categorical_cols = [
    c for c in categorical_cols
    if c in X_train_eng.columns
]

numerical_cols = [
    c
    for c in X_train_eng.columns
    if c not in categorical_cols
]

print("\nNumerical features:", len(numerical_cols))
print("Categorical features:", len(categorical_cols))


# ============================================================
# 9. PREPROCESSING
# ============================================================

numeric_pipeline = Pipeline(
    steps=[
        (
            "imputer",
            SimpleImputer(
                strategy="median"
            )
        ),

        (
            "scaler",
            StandardScaler()
        )
    ]
)


categorical_pipeline = Pipeline(
    steps=[
        (
            "imputer",
            SimpleImputer(
                strategy="most_frequent"
            )
        ),

        (
            "encoder",
            OneHotEncoder(
                handle_unknown="ignore",
                sparse_output=False
            )
        )
    ]
)


preprocessor = ColumnTransformer(

    transformers=[

        (
            "numeric",
            numeric_pipeline,
            numerical_cols
        ),

        (
            "categorical",
            categorical_pipeline,
            categorical_cols
        )
    ]
)


# ============================================================
# 10. MODELS
# ============================================================

models = {

    "Logistic Regression":

        LogisticRegression(
            C=1.0,
            max_iter=3000,
            class_weight="balanced",
            solver="liblinear",
            random_state=RANDOM_STATE
        ),


    "SVM":

        SVC(
            C=1.5,
            kernel="rbf",
            gamma="scale",
            probability=True,
            class_weight="balanced",
            random_state=RANDOM_STATE
        ),


    "Random Forest":

        RandomForestClassifier(
            n_estimators=700,
            max_depth=None,
            min_samples_split=8,
            min_samples_leaf=4,
            max_features="sqrt",
            criterion="entropy",
            class_weight="balanced_subsample",
            random_state=RANDOM_STATE,
            n_jobs=-1
        ),


    "Extra Trees":

        ExtraTreesClassifier(
            n_estimators=700,
            max_depth=None,
            min_samples_split=4,
            min_samples_leaf=2,
            max_features="sqrt",
            class_weight="balanced",
            random_state=RANDOM_STATE,
            n_jobs=-1
        ),


    "XGBoost":

        XGBClassifier(
            n_estimators=500,
            max_depth=3,
            learning_rate=0.03,
            subsample=0.85,
            colsample_bytree=0.85,
            min_child_weight=2,
            reg_alpha=0.1,
            reg_lambda=2.0,
            eval_metric="logloss",
            random_state=RANDOM_STATE,
            n_jobs=-1
        ),


    "HistGradientBoosting":

        HistGradientBoostingClassifier(
            max_iter=300,
            learning_rate=0.04,
            max_leaf_nodes=15,
            l2_regularization=1.0,
            random_state=RANDOM_STATE
        )
}


# ============================================================
# 11. 5-FOLD CROSS VALIDATION
# ============================================================

print("\n" + "=" * 70)
print("5-FOLD CROSS-VALIDATION")
print("=" * 70)

cv = StratifiedKFold(
    n_splits=5,
    shuffle=True,
    random_state=RANDOM_STATE
)

cv_results = []


for name, model in models.items():

    print(
        f"\nTraining/CV: {name}"
    )

    pipeline = Pipeline(
        steps=[
            (
                "preprocessor",
                preprocessor
            ),

            (
                "model",
                model
            )
        ]
    )

    accuracy_scores = cross_val_score(

        pipeline,

        X_train_eng,

        y_train,

        cv=cv,

        scoring="accuracy",

        n_jobs=-1
    )

    auc_scores = cross_val_score(

        pipeline,

        X_train_eng,

        y_train,

        cv=cv,

        scoring="roc_auc",

        n_jobs=-1
    )

    cv_accuracy = accuracy_scores.mean()
    cv_auc = auc_scores.mean()

    print(
        f"CV Accuracy : {cv_accuracy:.4f}"
    )

    print(
        f"CV ROC-AUC  : {cv_auc:.4f}"
    )

    cv_results.append({

        "Model": name,

        "CV_Accuracy":
            cv_accuracy,

        "CV_Accuracy_STD":
            accuracy_scores.std(),

        "CV_ROC_AUC":
            cv_auc,

        "CV_ROC_AUC_STD":
            auc_scores.std()
    })


# ============================================================
# 12. MODEL COMPARISON
# ============================================================

cv_results_df = pd.DataFrame(
    cv_results
)

cv_results_df = cv_results_df.sort_values(
    by=[
        "CV_Accuracy",
        "CV_ROC_AUC"
    ],
    ascending=False
).reset_index(drop=True)


print("\n" + "=" * 70)
print("MODEL COMPARISON")
print("=" * 70)

print(
    cv_results_df.to_string(
        index=False
    )
)


# ============================================================
# 13. SELECT BEST MODEL
# ============================================================

best_model_name = (
    cv_results_df.iloc[0]["Model"]
)

best_model = models[
    best_model_name
]

print("\n" + "=" * 70)
print("BEST MODEL")
print("=" * 70)

print(
    "Selected model:",
    best_model_name
)

print(
    "CV Accuracy:",
    f"{cv_results_df.iloc[0]['CV_Accuracy']:.4f}"
)

print(
    "CV ROC-AUC:",
    f"{cv_results_df.iloc[0]['CV_ROC_AUC']:.4f}"
)


# ============================================================
# 14. FINAL PIPELINE
# ============================================================

final_pipeline = Pipeline(

    steps=[

        (
            "preprocessor",
            preprocessor
        ),

        (
            "model",
            best_model
        )
    ]
)


print("\nTraining final selected model...")

final_pipeline.fit(
    X_train_eng,
    y_train
)


# ============================================================
# 15. TEST PROBABILITIES
# ============================================================

test_prob = final_pipeline.predict_proba(
    X_test_eng
)[:, 1]


# ============================================================
# 16. CROSS-VALIDATED THRESHOLD OPTIMIZATION
# ============================================================

print("\n" + "=" * 70)
print("THRESHOLD OPTIMIZATION")
print("=" * 70)

# Generate out-of-fold probabilities
# using TRAINING data only.

oof_prob = cross_val_predict(

    final_pipeline,

    X_train_eng,

    y_train,

    cv=cv,

    method="predict_proba",

    n_jobs=None

)[:, 1]


thresholds = np.arange(
    0.30,
    0.71,
    0.01
)

threshold_results = []


for threshold in thresholds:

    oof_pred = (
        oof_prob >= threshold
    ).astype(int)

    acc = accuracy_score(
        y_train,
        oof_pred
    )

    precision = precision_score(
        y_train,
        oof_pred,
        zero_division=0
    )

    recall = recall_score(
        y_train,
        oof_pred,
        zero_division=0
    )

    f1 = f1_score(
        y_train,
        oof_pred,
        zero_division=0
    )

    threshold_results.append({

        "Threshold": threshold,

        "Accuracy": acc,

        "Precision": precision,

        "Recall": recall,

        "F1": f1
    })


threshold_df = pd.DataFrame(
    threshold_results
)

best_threshold_row = (
    threshold_df
    .sort_values(
        by="Accuracy",
        ascending=False
    )
    .iloc[0]
)

best_threshold = float(
    best_threshold_row["Threshold"]
)


print(
    "Best threshold:",
    f"{best_threshold:.2f}"
)

print(
    "CV threshold accuracy:",
    f"{best_threshold_row['Accuracy']:.4f}"
)


# ============================================================
# 17. FINAL TEST PREDICTION
# ============================================================

test_pred = (
    test_prob >= best_threshold
).astype(int)


# ============================================================
# 18. FINAL METRICS
# ============================================================

accuracy = accuracy_score(
    y_test,
    test_pred
)

precision = precision_score(
    y_test,
    test_pred,
    zero_division=0
)

recall = recall_score(
    y_test,
    test_pred,
    zero_division=0
)

f1 = f1_score(
    y_test,
    test_pred,
    zero_division=0
)

roc_auc = roc_auc_score(
    y_test,
    test_prob
)

cm = confusion_matrix(
    y_test,
    test_pred
)


# ============================================================
# 19. DISPLAY FINAL RESULTS
# ============================================================

print("\n" + "=" * 70)
print("FINAL CENTRALIZED RESULTS")
print("=" * 70)

print(
    "Model     :",
    best_model_name
)

print(
    "Threshold :",
    f"{best_threshold:.2f}"
)

print(
    "Accuracy  :",
    f"{accuracy:.4f}"
)

print(
    "Precision :",
    f"{precision:.4f}"
)

print(
    "Recall    :",
    f"{recall:.4f}"
)

print(
    "F1-Score  :",
    f"{f1:.4f}"
)

print(
    "ROC-AUC   :",
    f"{roc_auc:.4f}"
)

print("\nConfusion Matrix:")
print(cm)

print("\nClassification Report:")

print(
    classification_report(
        y_test,
        test_pred,
        digits=4
    )
)


# ============================================================
# 20. SAVE BEST MODEL
# ============================================================

print("\n" + "=" * 70)
print("SAVING MODEL")
print("=" * 70)

MODEL_PATH = os.path.join(

    MODEL_DIR,

    "best_heart_disease_model.pkl"
)

joblib.dump(
    final_pipeline,
    MODEL_PATH
)


# ============================================================
# 21. SAVE THRESHOLD
# ============================================================

THRESHOLD_PATH = os.path.join(

    MODEL_DIR,

    "decision_threshold.json"
)

with open(
    THRESHOLD_PATH,
    "w"
) as f:

    json.dump(

        {
            "model":
                best_model_name,

            "threshold":
                best_threshold
        },

        f,

        indent=4
    )


# ============================================================
# 22. SAVE RESULTS
# ============================================================

final_results = pd.DataFrame([{

    "Model":
        best_model_name,

    "Accuracy":
        accuracy,

    "Precision":
        precision,

    "Recall":
        recall,

    "F1_Score":
        f1,

    "ROC_AUC":
        roc_auc,

    "Threshold":
        best_threshold
}])


final_results_path = os.path.join(

    RESULT_DIR,

    "final_centralized_results.csv"
)

final_results.to_csv(
    final_results_path,
    index=False
)


# Save CV comparison
cv_results_df.to_csv(

    os.path.join(
        RESULT_DIR,
        "cv_model_comparison.csv"
    ),

    index=False
)


# Save threshold experiments
threshold_df.to_csv(

    os.path.join(
        RESULT_DIR,
        "threshold_analysis.csv"
    ),

    index=False
)


# ============================================================
# 23. COMPLETION
# ============================================================

print("\n" + "=" * 70)
print("✅ CENTRALIZED PIPELINE COMPLETED")
print("=" * 70)

print(
    "\nFinal model:",
    best_model_name
)

print(
    "Test accuracy:",
    f"{accuracy * 100:.2f}%"
)

print(
    "Test ROC-AUC:",
    f"{roc_auc:.4f}"
)

print("\nSaved model:")
print(MODEL_PATH)

print("\nSaved threshold:")
print(THRESHOLD_PATH)

print("\nSaved results:")
print(RESULT_DIR)

print("\nNext step: Federated Learning implementation.")