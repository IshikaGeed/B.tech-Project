# Cloud-Based Federated Learning Framework for Secure and Explainable Healthcare Analytics Using Generative AI

**Academic Programme:** B.Tech – Computer Science and Engineering  
**Institution:** Symbiosis Institute of Technology, Nagpur  
**Project Domain:** Artificial Intelligence · Healthcare Analytics · Federated Learning

---

## 1. Project Overview

This project presents a research prototype for heart disease prediction using a combination of **Federated Learning (FL)**, an **Artificial Neural Network (ANN)**, **Explainable Artificial Intelligence (XAI)** using SHAP, and **Generative AI** using Google Gemini.

The framework simulates three healthcare clients. Each client trains the same ANN architecture using its own local portion of the training dataset. Instead of sending raw training records to a central server, clients share their learned model parameters. These parameters are combined using **weighted Federated Averaging (FedAvg)** to update a global model.

SHAP is used to estimate the contribution of input features to model predictions. Gemini is used to convert selected model-related information and SHAP explanations into natural-language summaries. A role-based web application provides an interface for the supported prediction and administration workflows.

> **Research scope:** The three clients are simulated within the project; they are not independently deployed hospitals. The system is a research prototype and has not been clinically validated.

## 2. Problem Statement

Healthcare institutions hold sensitive patient information that may be difficult to combine in a single central dataset because of privacy, security, and data-sharing constraints. At the same time, machine-learning predictions can be difficult for users to interpret.

This project explores a distributed training approach in which simulated healthcare clients train locally and share model parameters for global aggregation. It also adds feature-level explanations and natural-language summaries to make model behaviour easier to inspect.

## 3. Project Objectives

- Develop an ANN-based binary classification model for heart disease prediction.
- Simulate federated training across three healthcare clients.
- Combine local model parameters using weighted FedAvg.
- Keep raw training records at their respective simulated clients during the federated training workflow.
- Evaluate the global model using a held-out test dataset.
- Use SHAP to explain feature contributions.
- Use Gemini to generate natural-language interpretations from model-related information.
- Provide a role-based web application for the implemented user workflows.

## 4. System Architecture and Workflow

The project follows this overall workflow:

**Dataset → Preprocessing → Client Distribution → Local ANN Training → Weighted FedAvg → Updated Global Model → Test Evaluation → SHAP Explanation → Gemini Summary → Web Application**

### 4.1 Dataset Preparation

The heart disease dataset is loaded and prepared for model training. The preprocessing workflow converts the original input data into the model-ready feature representation. The target variable is `HeartDisease`.

### 4.2 Simulated Healthcare Clients

The training subset is distributed across three simulated clients:

| Client | Training samples |
|---|---:|
| Client 1 | 208 |
| Client 2 | 208 |
| Client 3 | 207 |
| **Total** | **623** |

Each client uses the same ANN architecture but trains using its own local training subset.

### 4.3 Local ANN Training

Each client performs local training using its own data. The local model parameters are then made available to the aggregation process. Raw patient training records are not transferred as part of the model-parameter exchange.

### 4.4 Weighted Federated Averaging

The central aggregation process combines local model parameters using a weighted average based on the number of training samples at each client.

\[
W_{global} = \sum_{k=1}^{3}\frac{n_k}{N}W_k
\]

Where:

- \(W_{global}\): updated global model parameters.
- \(W_k\): local model parameters from client \(k\).
- \(n_k\): number of training samples at client \(k\).
- \(N\): total training samples across the clients (623).

The updated global parameters are distributed back to the clients. Local training and aggregation are repeated for 20 communication rounds.

## 5. Dataset Description

The experiments use a heart disease dataset containing **918 records**, with **11 original input features** and the binary target variable `HeartDisease`.

| Dataset detail | Value |
|---|---:|
| Total records | 918 |
| Original input features | 11 |
| Preprocessed model input dimensions | 20 |
| Training samples | 623 |
| Validation samples | 111 |
| Test samples | 184 |
| Number of simulated clients | 3 |
| Client training distribution | 208 / 208 / 207 |

The model is trained using the training subset, monitored using the validation subset, and evaluated using the independent test subset.

**Dataset handling:** Include the same dataset version used for the reported experiment, subject to its licence and redistribution conditions. If redistribution is not permitted, provide the dataset source and instructions for obtaining it rather than placing an unauthorised copy in the submission ZIP.

## 6. ANN Model Architecture

The same ANN architecture is used by all three simulated clients.

| Layer | Configuration |
|---|---|
| Input layer | 20 features |
| Dense layer 1 | 64 neurons, ReLU |
| Batch Normalization | Applied after the first dense layer |
| Dropout 1 | 0.25 |
| Dense layer 2 | 32 neurons, ReLU |
| Dropout 2 | 0.15 |
| Output layer | 1 neuron, Sigmoid |

### Training Configuration

| Parameter | Value |
|---|---|
| Optimizer | Adam |
| Learning rate | 0.001 |
| Loss function | Binary Cross-Entropy |
| Local epochs per round | 3 |
| Batch size | 32 |
| Communication rounds | 20 |
| Aggregation method | Weighted FedAvg |
| Classification threshold for test metrics | 0.5 |

## 7. Explainable AI Using SHAP

The project uses **SHAP KernelExplainer** to estimate how input features contribute to the model's predictions.

Recorded explanation configuration:

- Background samples: 30.
- Explained test samples: 30.
- Analysis: global feature importance and selected individual prediction explanations.

The leading features in the recorded global SHAP analysis were:

| Feature | Mean absolute SHAP value |
|---|---:|
| `cat__ST_Slope_Up` | 0.0821 |
| `cat__ST_Slope_Flat` | 0.0644 |
| `num__FastingBS` | 0.0609 |
| `cat__ChestPainType_ASY` | 0.0555 |
| `num__Oldpeak` | 0.0299 |

SHAP values describe feature contributions to the model output for the explained samples. They do not establish medical causality.

## 8. Generative AI Using Google Gemini

Google Gemini is used to generate natural-language interpretations based on model-related information and SHAP explanation details.

The recorded demonstration used the model identifier `gemini-3.5-flash-lite`. In one saved example, the model produced a prediction probability of **0.9681** and predicted class **1**, using a threshold of 0.5.

The generated text is intended to make model-related information easier to understand. It is not a medical diagnosis, treatment recommendation, or substitute for professional clinical judgement.

A valid Gemini API key is required if the application invokes the Gemini API. API model availability and naming can change, so verify the configured model identifier and current API access before running the feature.

## 9. Experimental Results

The selected global model was evaluated on **184 held-out test samples** using a classification threshold of 0.5.

| Evaluation metric | Test result |
|---|---:|
| Accuracy | **89.13%** |
| Precision | 88.68% |
| Recall | 92.16% |
| F1-score | 90.38% |
| ROC-AUC | **93.52%** |

### Confusion Matrix

| | Predicted 0 | Predicted 1 |
|---|---:|---:|
| Actual 0 | 70 | 12 |
| Actual 1 | 8 | 94 |

### Validation Checkpoint

The best validation checkpoint was Round 14, selected based on the lowest validation loss (0.3350) and highest validation AUC (0.9321). Validation accuracy reached its highest recorded value of approximately 86.49% in Rounds 10 and 11; it should not be described as peaking in Round 14.

These results apply to the dataset and experimental split used in this project. They do not by themselves demonstrate that the federated model outperforms centralized or local-only models. Such claims require those baselines to be trained and evaluated under a documented, comparable protocol.

## 10. Web Application and User Roles

The project includes a role-based web application designed around three user roles.

### Doctor

- Access the doctor-facing application area.
- Enter the supported patient input features.
- View the heart disease prediction.
- Access available SHAP explanations and Gemini-generated interpretations.

### Hospital Administrator

- Access hospital-level functionality implemented in the application.
- View supported hospital data and federated-learning-related information.

### System Administrator

- Access system-level functionality implemented in the application.
- Manage supported users, hospitals, and system settings.

The actual available screens and operations depend on the final application code. Only features present and tested in the submitted version should be described as operational.

## 11. Technology Stack

The following technologies are associated with the project implementation:

| Area | Technology |
|---|---|
| Programming language | Python |
| API/backend | FastAPI |
| Neural network | Artificial Neural Network |
| Deep-learning framework | TensorFlow / Keras |
| Federated learning | Weighted Federated Averaging |
| Explainable AI | SHAP (KernelExplainer) |
| Generative AI | Google Gemini API |
| Data processing | Pandas, NumPy, scikit-learn |
| Visualisation | Matplotlib |
| Frontend | Web-based role-oriented interface |

**Before submission:** Check the final source code, dependency file, and frontend package manifest. Keep only technologies actually used in the submitted version, and add the exact frontend framework and database only after confirming them from the project files.

## 12. Project Structure

The following is a guide to the main project components based on the known implementation. The final folder names and paths in the ZIP must match the actual project.

```text
B.tech Project/
│
├── Backend/
│   ├── Data/
│   │   └── raw/
│   │       └── heart.csv
│   │
│   ├── src/
│   │   ├── data_preprocessing.py
│   │   ├── model.py
│   │   ├── federated_training.py
│   │   ├── evaluation.py
│   │   ├── explainability.py
│   │   └── genai_explainer.py
│   │
│   ├── api/
│   │   └── main.py
│   │
│   └── outputs/
│       ├── models/
│       └── graphs/
│
├── Frontend/
│   └── (frontend source and configuration)
│
├── requirements.txt
├── .env.example
└── README.md
```

This tree is descriptive, not an instruction to rename or move files. Preserve the existing project structure and edit this section to reflect the exact contents of the final ZIP.

## 13. Requirements

- Python version compatible with the packages used by the project.
- pip.
- Git, if cloning from a repository.
- A modern web browser.
- A Gemini API key for the Generative AI feature.
- Node.js and npm only if the submitted frontend has a `package.json` and uses a separate frontend development server.

Use the dependency files included with the project as the source of truth for package versions.

## 14. Installation and Setup

The exact commands depend on the final project structure and application entry points. The following steps provide a setup template. Confirm the paths and commands against the submitted code before distributing the ZIP.

### Step 1: Extract or Clone the Project

Extract the ZIP file and open the project directory.

If using Git:

```bash
git clone <repository-url>
cd <project-folder>
```

### Step 2: Create a Virtual Environment

```bash
python -m venv .venv
```

Activate it on Windows PowerShell:

```powershell
.\.venv\Scripts\Activate.ps1
```

Activate it on Windows Command Prompt:

```bat
.venv\Scripts\activate
```

Activate it on Linux/macOS:

```bash
source .venv/bin/activate
```

### Step 3: Install Backend Dependencies

If the project contains `requirements.txt`, run:

```bash
python -m pip install --upgrade pip
pip install -r requirements.txt
```

If the project does not yet contain a dependency file, create one from the verified working environment before submission. Do not guess package versions.

### Step 4: Configure the Gemini API Key

Create a `.env` file in the location expected by the backend configuration. Add the environment variable name expected by the code. For example:

```env
GEMINI_API_KEY=your_gemini_api_key
```

Do not include a real API key in the submitted ZIP, README, screenshots, or source control. The `.env.example` file should contain only placeholder values.

### Step 5: Start the Backend

The backend uses FastAPI. If the FastAPI application object is named `app` in `api/main.py`, and the `api` package is importable from the current directory, a typical command is:

```bash
uvicorn api.main:app --reload
```

If the actual module path or application object differs, use the entry point defined in the submitted project.

### Step 6: Start the Frontend

If the frontend contains a `package.json`, open a separate terminal in that frontend directory and install its dependencies:

```bash
npm install
```

Then run the development script specified in `package.json`, commonly:

```bash
npm run dev
```

If the frontend is served by the backend or uses another command, follow the project's actual configuration instead.

### Step 7: Open the Application

Open the local URL printed by the backend or frontend terminal. Sign in using valid test accounts configured for the application.

## 15. Application Usage

1. Start the backend and frontend using the verified commands.
2. Open the application in a web browser.
3. Register or sign in using an authorised test account.
4. Access the dashboard associated with the account role.
5. In the doctor workflow, enter the required clinical input features.
6. Submit the input to obtain the model prediction.
7. Review the prediction and available SHAP explanation.
8. If Gemini is configured and available, review the generated natural-language interpretation.
9. Sign out after completing the demonstration.

Use synthetic or permitted sample records for demonstrations. Do not enter identifiable patient information into an unapproved test environment.

## 16. Model Files and Outputs

The known model and experiment outputs include:

- Best global model checkpoint: `Backend/outputs/models/best_global_fl_model.keras`
- Final global model checkpoint: `Backend/outputs/models/global_fl_model.keras`
- Test evaluation metrics: `fl_test_metrics.json`
- Dataset used in the experiment: `Backend/Data/raw/heart.csv`

The reported test metrics were obtained using the best validation checkpoint. Keep the model checkpoint, preprocessing configuration, feature order, and label mapping consistent during inference. A model checkpoint without the corresponding preprocessing steps may not produce valid predictions.

Include the model files required by the submitted application. If a model file is too large for the submission limit, document how it can be obtained through an approved source.

## 17. Limitations and Responsible Use

- The experiments use three simulated clients, not independently deployed hospitals.
- Federated Learning does not automatically guarantee complete privacy. Differential privacy and secure aggregation should not be claimed as implemented unless they are present and evaluated in the code.
- The model was evaluated on a particular dataset and held-out split. Performance may differ on other populations and datasets.
- SHAP explains model behaviour but does not establish medical causality.
- Gemini-generated explanations may be incomplete or inaccurate and must not be treated as clinical advice.
- The framework is a research prototype and is not validated for standalone diagnosis or treatment decisions.
- Real multi-hospital deployment and clinical validation remain future work unless separately implemented and tested.

## 18. Future Scope

- Evaluate the framework with real, independently participating healthcare institutions.
- Investigate secure aggregation and differential privacy.
- Validate the model on larger and more diverse clinical datasets.
- Study model generalisation, calibration, and robustness.
- Improve the reliability and clinical relevance of generated explanations.
- Explore integration with healthcare information systems after appropriate security, privacy, and clinical validation.
- Deploy the framework on a cloud platform after completing deployment and security testing.

## 19. Final Submission Checklist

Before creating the final ZIP file, confirm that it contains:

- [ ] Complete backend source code.
- [ ] Complete frontend source code.
- [ ] Required model checkpoints and preprocessing assets.
- [ ] Permitted sample dataset or clear dataset access instructions.
- [ ] Backend dependency file (`requirements.txt`).
- [ ] Frontend dependency manifest, if applicable.
- [ ] `.env.example` with variable names and placeholder values only.
- [ ] This README with commands and folder paths updated to match the final project.
- [ ] Project poster.
- [ ] Any other configuration files required to run the application.

Do not include `.venv`, `venv`, `node_modules`, cache folders, temporary files, unnecessary duplicate datasets, personal credentials, or API keys. Include only the files needed to install, run, understand, and evaluate the project.

---

**Project Title:** Cloud-Based Federated Learning Framework for Secure and Explainable Healthcare Analytics Using Generative AI  
**Programme:** B.Tech – Computer Science and Engineering  
**Institution:** Symbiosis Institute of Technology, Nagpur
