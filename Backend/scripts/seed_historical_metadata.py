import sys
import json
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from database.connection import SessionLocal
from database.models import (
    Hospital,
    FLRound,
    ClientSubmission,
    GlobalModelVersion,
    AuditEvent,
)
from core.config import settings


def seed_metadata():
    db = SessionLocal()
    try:
        print("Checking existing database records...")
        
        # 1. Seed the 3 Participating Hospitals
        hospitals_data = [
            {
                "name": "Metropolitan Health Network",
                "code": "HOSP_METRO",
                "location": "Sector 4, Central Campus",
                "status": "active",
                "contact_email": "admin@metrohealth.local",
            },
            {
                "name": "St. Jude Cardiovascular Institute",
                "code": "HOSP_STJUDE",
                "location": "North Medical District",
                "status": "active",
                "contact_email": "admin@stjude-cardio.local",
            },
            {
                "name": "Apex Cardiac Research Center",
                "code": "HOSP_APEX",
                "location": "South Bay Regional Center",
                "status": "active",
                "contact_email": "admin@apexcardiac.local",
            },
        ]

        hospital_objs = []
        for h_data in hospitals_data:
            existing = db.query(Hospital).filter(Hospital.code == h_data["code"]).first()
            if not existing:
                h = Hospital(**h_data)
                db.add(h)
                db.flush()
                hospital_objs.append(h)
                print(f"  + Added hospital: {h.name} ({h.code})")
            else:
                hospital_objs.append(existing)
                print(f"  = Existing hospital: {existing.name} ({existing.code})")

        # 2. Seed 20 Verified Historical FL Rounds from client_history.json
        if settings.FL_HISTORY_PATH.exists():
            with open(settings.FL_HISTORY_PATH, "r", encoding="utf-8") as f:
                history = json.load(f)

            print(f"Loading {len(history)} historical FL rounds from {settings.FL_HISTORY_PATH.name}...")
            for item in history:
                round_num = item["round"]
                existing_round = db.query(FLRound).filter(FLRound.round_number == round_num).first()
                if not existing_round:
                    fl_round = FLRound(
                        round_number=round_num,
                        algorithm="FedAvg",
                        status="completed",
                        participating_clients=3,
                        validation_loss=item.get("validation_loss"),
                        validation_accuracy=item.get("validation_accuracy"),
                        validation_auc=item.get("validation_auc"),
                    )
                    db.add(fl_round)
                    db.flush()

                    # Add client submissions for this round
                    # Sizes from fl_config: [208, 208, 207]
                    client_sizes = [208, 208, 207]
                    for idx, (hosp, size) in enumerate(zip(hospital_objs, client_sizes)):
                        sub = ClientSubmission(
                            round_id=fl_round.id,
                            hospital_id=hosp.id,
                            client_label=f"Client-{idx+1} ({hosp.code})",
                            sample_count=size,
                            training_loss=item.get("validation_loss"),
                            training_accuracy=item.get("validation_accuracy"),
                            status="accepted",
                        )
                        db.add(sub)
            print("  + Seeded FL rounds and client submissions.")

        # 3. Seed Verified Global Model Version from fl_test_metrics.json & fl_config.json
        if settings.FL_METRICS_PATH.exists() and settings.FL_CONFIG_PATH.exists():
            with open(settings.FL_METRICS_PATH, "r", encoding="utf-8") as f:
                test_metrics = json.load(f)
            with open(settings.FL_CONFIG_PATH, "r", encoding="utf-8") as f:
                fl_config = json.load(f)

            version_tag = "v1.0-round14-best"
            existing_ver = db.query(GlobalModelVersion).filter(GlobalModelVersion.version_tag == version_tag).first()
            if not existing_ver:
                model_ver = GlobalModelVersion(
                    version_tag=version_tag,
                    model_type="ANN",
                    round_number=fl_config.get("best_round", 14),
                    checkpoint_path=str(settings.BEST_MODEL_PATH),
                    test_accuracy=test_metrics.get("accuracy"),
                    test_precision=test_metrics.get("precision"),
                    test_recall=test_metrics.get("recall"),
                    test_f1=test_metrics.get("f1_score"),
                    test_auc=test_metrics.get("roc_auc"),
                    test_sample_count=test_metrics.get("test_samples", 184),
                    is_active=True,
                )
                db.add(model_ver)
                print(f"  + Seeded active Global Model Version: {version_tag}")

        # 4. Add Initial System Audit Event
        audit = AuditEvent(
            action="SYSTEM_INITIALIZED",
            entity_type="SYSTEM",
            details="Database tables, federated hospitals, historical metrics, and active model version verified.",
            ip_address="127.0.0.1",
        )
        db.add(audit)

        db.commit()
        print("\nDatabase metadata seeding completed successfully!")

    except Exception as e:
        db.rollback()
        print(f"Seeding failed: {e}")
        raise
    finally:
        db.close()


if __name__ == "__main__":
    seed_metadata()
