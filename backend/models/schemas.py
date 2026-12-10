from datetime import date, datetime
from pydantic import BaseModel, ConfigDict


class FacilityOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    dataset: str
    code: str
    name: str
    type: str
    lat: float
    lng: float
    storage_capacity: int
    region: str


class MedicineOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    dataset: str
    code: str
    name: str
    category: str
    criticality: str
    unit: str
    supplier_lead_time_days: int
    unit_price: float


class BatchOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    dataset: str
    facility_id: str
    medicine_id: str
    batch_number: str
    quantity: int
    expiry_date: date
    received_date: date


class DistanceOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    from_facility_id: str
    to_facility_id: str
    distance_km: float
    transport_hours: float
    transport_days: float


class AuditLogOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    dataset: str
    proposal_id: str | None
    action: str
    actor_role: str
    actor_name: str
    details: str
    previous_qty: int | None
    new_qty: int | None
    created_at: datetime


class TransferProposalOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    dataset: str
    from_facility_id: str
    to_facility_id: str
    medicine_id: str
    batch_id: str | None
    quantity: int
    reason: str
    status: str
    confidence: str
    transit_days: float
    estimated_arrival_date: date | None
    recipient_stockout_date: date | None
    batch_expiry_date: date | None
    approved_by: str | None
    created_at: datetime
    updated_at: datetime
    audit_logs: list[AuditLogOut] = []


class DatasetSummaryOut(BaseModel):
    dataset: str
    facilities: int
    medicines: int
    batches: int
    total_units: int
    consumption_logs: int
    distances: int
