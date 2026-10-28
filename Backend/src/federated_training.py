
from pathlib import Path
import json
import numpy as np
import tensorflow as tf

from data_preprocessing import prepare_data
from model import build_model


# Keep artifacts inside Backend/outputs.
PROJECT_ROOT = Path(__file__).resolve().parents[1]
OUTPUT_DIR = PROJECT_ROOT / "outputs"
MODEL_DIR = OUTPUT_DIR / "models"
RESULTS_DIR = OUTPUT_DIR / "results"

MODEL_DIR.mkdir(parents=True, exist_ok=True)
RESULTS_DIR.mkdir(parents=True, exist_ok=True)

N_CLIENTS = 3
N_ROUNDS = 20
LOCAL_EPOCHS = 3
BATCH_SIZE = 32
RANDOM_STATE = 42


def weighted_average(client_weights, client_sizes):
    """Federated Averaging weighted by client dataset size."""
    total_samples = sum(client_sizes)

    aggregated = []
    for layer_weights in zip(*client_weights):
        weighted_layer = sum(
            weights * (size / total_samples)
            for weights, size in zip(layer_weights, client_sizes)
        )
        aggregated.append(weighted_layer)

    return aggregated


def main():
    np.random.seed(RANDOM_STATE)
    tf.keras.utils.set_random_seed(RANDOM_STATE)

    data = prepare_data()

    X_train = np.asarray(data["X_train"], dtype=np.float32)
    y_train = np.asarray(data["y_train"], dtype=np.float32).reshape(-1)
    X_val = np.asarray(data["X_val"], dtype=np.float32)
    y_val = np.asarray(data["y_val"], dtype=np.float32).reshape(-1)

    # Create reproducible, approximately IID client partitions.
    rng = np.random.default_rng(RANDOM_STATE)
    client_indices = np.array_split(
        rng.permutation(len(X_train)),
        N_CLIENTS,
    )

    global_model = build_model(X_train.shape[1])
    history = []

    best_val_auc = -1.0
    best_round = 0
    best_val_accuracy = 0.0
    best_val_loss = float("inf")

    best_model_path = MODEL_DIR / "best_global_fl_model.keras"
    final_model_path = MODEL_DIR / "global_fl_model.keras"

    for round_number in range(1, N_ROUNDS + 1):
        global_weights = global_model.get_weights()
        client_weights = []
        client_sizes = []

        for indices in client_indices:
            client_model = build_model(X_train.shape[1])
            client_model.set_weights(global_weights)

            client_model.fit(
                X_train[indices],
                y_train[indices],
                epochs=LOCAL_EPOCHS,
                batch_size=BATCH_SIZE,
                shuffle=True,
                verbose=0,
            )

            client_weights.append(client_model.get_weights())
            client_sizes.append(len(indices))
            del client_model

        # Aggregate local models into the global model.
        global_model.set_weights(
            weighted_average(client_weights, client_sizes)
        )

        val_loss, val_accuracy, val_auc = global_model.evaluate(
            X_val, y_val, verbose=0
        )

        val_auc = float(val_auc)
        val_accuracy = float(val_accuracy)
        val_loss = float(val_loss)

        round_result = {
            "round": round_number,
            "validation_loss": val_loss,
            "validation_accuracy": val_accuracy,
            "validation_auc": val_auc,
        }
        history.append(round_result)

        print(
            f"Round {round_number:02d}/{N_ROUNDS} | "
            f"Val loss: {val_loss:.4f} | "
            f"Val accuracy: {val_accuracy:.4f} | "
            f"Val AUC: {val_auc:.4f}"
        )

        # Save checkpoint whenever validation AUC improves.
        if val_auc > best_val_auc:
            best_val_auc = val_auc
            best_round = round_number
            best_val_accuracy = val_accuracy
            best_val_loss = val_loss

            global_model.save(best_model_path)

    # Save final-round model separately for comparison.
    global_model.save(final_model_path)

    config = {
        "algorithm": "FedAvg",
        "model": "ANN",
        "clients": N_CLIENTS,
        "rounds": N_ROUNDS,
        "local_epochs": LOCAL_EPOCHS,
        "batch_size": BATCH_SIZE,
        "client_sizes": [
            int(len(indices)) for indices in client_indices
        ],
        "random_state": RANDOM_STATE,
        "best_round": best_round,
        "best_validation_auc": best_val_auc,
        "best_validation_accuracy": best_val_accuracy,
        "best_validation_loss": best_val_loss,
        "best_model_path": str(best_model_path),
        "final_model_path": str(final_model_path),
    }

    with open(
        RESULTS_DIR / "client_history.json", "w", encoding="utf-8"
    ) as file:
        json.dump(history, file, indent=4)

    with open(
        RESULTS_DIR / "fl_config.json", "w", encoding="utf-8"
    ) as file:
        json.dump(config, file, indent=4)

    print("\nFederated training completed successfully!")
    print(f"Best round: {best_round}/{N_ROUNDS}")
    print(f"Best validation AUC: {best_val_auc:.4f}")
    print(f"Best validation accuracy: {best_val_accuracy:.4f}")
    print(f"Best model: {best_model_path}")
    print(f"Final-round model: {final_model_path}")
    print(f"Training history: {RESULTS_DIR / 'client_history.json'}")


if __name__ == "__main__":
    main()
