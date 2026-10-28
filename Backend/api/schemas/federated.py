from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel


class ClientSubmissionResponse(BaseModel):
    id: int
    client_label: str
    hospital_name: Optional[str] = None
    sample_count: int
    training_loss: Optional[float] = None
    training_accuracy: Optional[float] = None
    status: str
    submitted_at: datetime

    class Config:
        from_attributes = True


class FLRoundResponse(BaseModel):
    id: int
    round_number: int
    algorithm: str
    status: str
    participating_clients: int
    validation_loss: Optional[float] = None
    validation_accuracy: Optional[float] = None
    validation_auc: Optional[float] = None
    created_at: datetime
    submissions: List[ClientSubmissionResponse] = []

    class Config:
        from_attributes = True


class GlobalModelVersionResponse(BaseModel):
    id: int
    version_tag: str
    model_type: str
    round_number: int
    test_accuracy: Optional[float] = None
    test_precision: Optional[float] = None
    test_recall: Optional[float] = None
    test_f1: Optional[float] = None
    test_auc: Optional[float] = None
    test_sample_count: int
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True
