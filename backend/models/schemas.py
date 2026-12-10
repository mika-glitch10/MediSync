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


class ForecastPointOut(BaseModel):
    date: date
    actual: float | None = None
    predicted: float | None = None
    lower: float | None = None
    upper: float | None = None
    projected_stock: float | None = None


class StockoutForecastOut(BaseModel):
    dataset: str
    facility_id: str
    facility_code: str
    facility_name: str
    facility_type: str
    medicine_id: str
    medicine_code: str
    medicine_name: str
    medicine_unit: str
    criticality: str
    supplier_lead_time_days: int
    current_stock: int
    avg_daily_demand: float
    forecast_daily_demand: float
    days_to_stockout: float | None
    days_to_stockout_low: float | None
    days_to_stockout_high: float | None
    predicted_stockout_date: date | None
    safety_stock_units: int
    stock_status: str
    model_used: str
    confidence: str
    series: list[ForecastPointOut] = []


class BatchExpiryOut(BaseModel):
    dataset: str
    batch_id: str
    batch_number: str
    facility_id: str
    facility_code: str
    facility_name: str
    medicine_id: str
    medicine_code: str
    medicine_name: str
    medicine_unit: str
    criticality: str
    quantity: int
    received_date: date
    expiry_date: date
    days_until_expiry: int
    daily_demand_forecast: float
    projected_units_consumed: int
    estimated_units_wasted: int
    estimated_value_at_risk: float
    expiry_risk: str  # expired | critical | at_risk | safe
    recommended_action: str  # quarantine | discount_redistribute | transfer | prioritise_fefo | monitor
    recommendation_detail: str


class PairRiskScoreOut(BaseModel):
    dataset: str
    facility_id: str
    facility_code: str
    facility_name: str
    medicine_id: str
    medicine_code: str
    medicine_name: str
    criticality: str
    current_stock: int
    days_to_stockout: float | None
    stock_status: str
    estimated_units_wasted: int
    near_expiry_batches: int
    risk_score: float
    severity: str  # critical | high | medium | low


class ExpirySummaryOut(BaseModel):
    dataset: str
    total_batches: int
    at_risk_batches: int
    wasted_batches: int
    total_units_at_risk: int
    total_value_at_risk: float
    by_action: dict[str, int]
    pair_risk_scores: list[PairRiskScoreOut]
