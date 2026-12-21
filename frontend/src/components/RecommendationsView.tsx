import { useMemo, useState } from "react";
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  Pause,
  RotateCcw,
  ShieldAlert,
  ShoppingCart,
  Truck,
  XCircle,
} from "lucide-react";
import type {
  Medicine,
  OptimizerPlan,
  PlanExplanation,
  ProcurementExplanation,
  ProcurementRecommendation,
  TransferExplanation,
  TransferRecommendation,
} from "../types";
import {
  badgeClassForStatus,
  formatCurrency,
  formatDays,
  humanizeCode,
} from "../utils";

interface Props {
  medicines: Medicine[];
  plan: OptimizerPlan;
  planExplanation: PlanExplanation;
  medicineFilter: string;
  onMedicineFilterChange: (medicineId: string) => void;
  onInspectPair: (facilityId: string, medicineId: string) => void;
}

type RecSubTab = "proposed" | "rejected" | "procurement";
type ReviewDecision = "pending" | "approved" | "held";

export function RecommendationsView({
  medicines,
  plan,
  planExplanation,
  medicineFilter,
  onMedicineFilterChange,
  onInspectPair,
}: Props) {
  const [subTab, setSubTab] = useState<RecSubTab>("proposed");
  const [expandedIdx, setExpandedIdx] = useState<Record<number, boolean>>({});
  const [reviewState, setReviewState] = useState<Record<number, ReviewDecision>>({});

  const transferExplMap = useMemo(() => {
    const map = new Map<number, TransferExplanation>();
    for (const item of planExplanation.transfer_explanations) {
      map.set(item.decision_index, item);
    }
    for (const item of planExplanation.rejected_explanations) {
      map.set(item.decision_index, item);
    }
    return map;
  }, [planExplanation]);

  const procurementExplMap = useMemo(() => {
    const map = new Map<string, ProcurementExplanation>();
    for (const item of planExplanation.procurement_explanations) {
      map.set(`${item.facility_id}::${item.medicine_id}`, item);
    }
    return map;
  }, [planExplanation]);

  const proposals = useMemo(
    () =>
      medicineFilter === "all"
        ? plan.proposals
        : plan.proposals.filter((p) => p.medicine_id === medicineFilter),
    [plan.proposals, medicineFilter],
  );

  const rejected = useMemo(
    () =>
      medicineFilter === "all"
        ? plan.rejected
        : plan.rejected.filter((p) => p.medicine_id === medicineFilter),
    [plan.rejected, medicineFilter],
  );

  const procurement = useMemo(
    () =>
      medicineFilter === "all"
        ? plan.procurement
        : plan.procurement.filter((p) => p.medicine_id === medicineFilter),
    [plan.procurement, medicineFilter],
  );

  const totalUnitsMoved = proposals.reduce((acc, p) => acc + p.quantity, 0);
  const totalProcurementCost = procurement.reduce((acc, p) => acc + p.estimated_cost, 0);
  const approvedCount = proposals.filter((p) => reviewState[p.decision_index] === "approved").length;

  const toggleExpand = (idx: number) => {
    setExpandedIdx((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const renderTransferCard = (rec: TransferRecommendation, isRejected: boolean) => {
    const expl = transferExplMap.get(rec.decision_index);
    const isExpanded = !!expandedIdx[rec.decision_index];
    const decision = reviewState[rec.decision_index] ?? "pending";

    return (
      <div
        key={rec.decision_index}
        className={`proposal-card ${decision === "approved" ? "approved" : decision === "held" ? "dismissed" : ""}`}
      >
        <div className="proposal-top">
          <div>
            <div className="route-title">
              <span className="badge badge-muted">#{rec.decision_index}</span>
              <span>{rec.from_facility_code}</span>
              <ArrowRight size={15} color="#64748b" />
              <span>{rec.to_facility_code}</span>
              <span>· {rec.quantity} {rec.medicine_unit}</span>
              <span style={{ color: "var(--primary)" }}>{rec.medicine_name}</span>
              <span className={badgeClassForStatus(rec.criticality)}>{rec.criticality}</span>
              <span className={badgeClassForStatus(rec.confidence === "High" ? "positive" : rec.confidence === "Medium" ? "warning" : "critical")}>
                {rec.confidence} confidence
              </span>
              {decision !== "pending" && (
                <span className={badgeClassForStatus(decision === "approved" ? "positive" : "warning")}>
                  {decision === "approved" ? "Approved in queue" : "On hold"}
                </span>
              )}
            </div>
            <div className="meta-strip" style={{ marginTop: 6 }}>
              <span>
                Donor: <strong>{rec.from_facility_name}</strong>
              </span>
              <span>
                Recipient: <strong>{rec.to_facility_name}</strong>
              </span>
              {rec.batch_number && (
                <span>
                  FEFO Batch: <strong>{rec.batch_number}</strong> (exp {rec.batch_expiry_date}, {rec.days_until_expiry}d)
                </span>
              )}
              {rec.transit_days !== null && (
                <span>
                  Transit: <strong>{rec.transit_days.toFixed(2)}d</strong> ({rec.distance_km?.toFixed(1)} km)
                </span>
              )}
              <span>
                Reason: <strong>{humanizeCode(rec.reason_code)}</strong>
              </span>
            </div>
          </div>

          <div className="filter-row">
            {!isRejected && (
              <>
                <button
                  type="button"
                  className={`btn btn-sm ${decision === "approved" ? "btn-primary" : ""}`}
                  onClick={() =>
                    setReviewState((prev) => ({
                      ...prev,
                      [rec.decision_index]: decision === "approved" ? "pending" : "approved",
                    }))
                  }
                >
                  <Check size={14} /> {decision === "approved" ? "Approved" : "Approve"}
                </button>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() =>
                    setReviewState((prev) => ({
                      ...prev,
                      [rec.decision_index]: decision === "held" ? "pending" : "held",
                    }))
                  }
                >
                  {decision === "held" ? <RotateCcw size={14} /> : <Pause size={14} />}
                  {decision === "held" ? "Restore" : "Hold"}
                </button>
              </>
            )}
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => onInspectPair(rec.to_facility_id, rec.medicine_id)}
            >
              Inspect Recipient
            </button>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => toggleExpand(rec.decision_index)}
            >
              <HelpCircle size={14} />
              Why?
              {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>
          </div>
        </div>

        <div style={{ fontSize: "0.87rem", color: "var(--text-secondary)" }}>
          {expl?.headline ? <strong>{expl.headline}: </strong> : null}
          {rec.reason}
        </div>

        {/* Before -> After Stock Impact */}
        <div className="stock-delta-grid">
          <div className="stock-box">
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span>Donor ({rec.from_facility_code}) stock</span>
              <strong>
                {rec.donor_stock_before} → {rec.donor_stock_after} {rec.medicine_unit}
              </strong>
            </div>
            <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: 2 }}>
              14d safety floor: {rec.donor_safety_stock} {rec.medicine_unit}
            </div>
            <div className="progress-track">
              <div
                className="progress-fill"
                style={{
                  width: `${Math.min(100, (rec.donor_stock_after / Math.max(1, rec.donor_stock_before)) * 100)}%`,
                  background: rec.respects_safety_stock ? "#0f766e" : "#dc2626",
                }}
              />
            </div>
          </div>

          <div className="stock-box">
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span>Recipient ({rec.to_facility_code}) stock</span>
              <strong>
                {rec.recipient_stock_before} → {rec.recipient_stock_after} {rec.medicine_unit}
              </strong>
            </div>
            <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: 2 }}>
              Stockout before transfer: {formatDays(rec.recipient_days_to_stockout)} · 14d floor: {rec.recipient_safety_stock}
            </div>
            <div className="progress-track">
              <div
                className="progress-fill"
                style={{
                  width: `${Math.min(100, (rec.recipient_stock_after / Math.max(1, rec.recipient_safety_stock)) * 100)}%`,
                  background: "#0369a1",
                }}
              />
            </div>
          </div>
        </div>

        {/* Expandable Explainability Drawer */}
        {isExpanded && expl && (
          <div className="explain-drawer">
            <div style={{ fontSize: "0.86rem" }}>
              <strong>Summary:</strong> {expl.summary}
            </div>

            <div className="constraint-grid">
              {expl.constraints_checked.map((chk) => (
                <div key={chk.constraint} className={`constraint-item ${chk.passed ? "pass" : "fail"}`}>
                  {chk.passed ? (
                    <Check size={15} color="#15803d" style={{ flexShrink: 0, marginTop: 2 }} />
                  ) : (
                    <XCircle size={15} color="#dc2626" style={{ flexShrink: 0, marginTop: 2 }} />
                  )}
                  <div>
                    <div style={{ fontWeight: 700, textTransform: "capitalize" }}>
                      {humanizeCode(chk.constraint)}
                    </div>
                    <div style={{ color: "var(--text-secondary)" }}>{chk.detail}</div>
                  </div>
                </div>
              ))}
            </div>

            <div className="factor-grid">
              {expl.key_factors.map((f) => (
                <div key={f.label} className="factor-box">
                  <div className="factor-label">{f.label}</div>
                  <div className="factor-value">{f.value}</div>
                  <div className="factor-detail">{f.detail}</div>
                </div>
              ))}
            </div>

            <div className="meta-strip">
              <span><strong>Confidence rationale:</strong> {expl.confidence_rationale}</span>
            </div>
            <div style={{ fontSize: "0.83rem", color: "#475569", background: "#f8fafc", padding: "8px 10px", borderRadius: 8, border: "1px solid var(--border)" }}>
              <strong>Counterfactual:</strong> {expl.counterfactual}
            </div>

            {expl.alternatives_considered.length > 0 && (
              <div>
                <div className="control-label" style={{ marginBottom: 4 }}>Other Donor Alternatives Evaluated</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: "0.81rem" }}>
                  {expl.alternatives_considered.map((alt, i) => (
                    <div key={`${alt.from_facility_id}-${i}`}>
                      <strong>{alt.from_facility_name}</strong> ({humanizeCode(alt.reason_code)}): {alt.reason}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  const renderProcurementCard = (item: ProcurementRecommendation) => {
    const expl = procurementExplMap.get(`${item.facility_id}::${item.medicine_id}`);
    return (
      <div key={`${item.facility_id}-${item.medicine_id}`} className="proposal-card">
        <div className="proposal-top">
          <div>
            <div className="route-title">
              <span className={badgeClassForStatus(item.urgency)}>{item.urgency}</span>
              <span>Order {item.recommended_order_qty} {item.medicine_unit}</span>
              <span style={{ color: "var(--primary)" }}>{item.medicine_name}</span>
              <span>for {item.facility_name}</span>
            </div>
            <div className="meta-strip" style={{ marginTop: 6 }}>
              <span>Order by: <strong>{item.order_by_date}</strong></span>
              <span>Est. cost: <strong>{formatCurrency(item.estimated_cost)}</strong></span>
              <span>Lead time: <strong>{item.supplier_lead_time_days}d</strong></span>
              <span>Stock after transfers: <strong>{item.stock_after_transfers} {item.medicine_unit}</strong></span>
              <span>Cover after transfers: <strong>{formatDays(item.days_of_cover_after_transfers)}</strong></span>
            </div>
          </div>

          <button
            type="button"
            className="btn btn-sm"
            onClick={() => onInspectPair(item.facility_id, item.medicine_id)}
          >
            Inspect Pair
          </button>
        </div>

        <div style={{ fontSize: "0.86rem", color: "var(--text-secondary)" }}>
          {expl ? (
            <>
              <div><strong>{expl.headline}:</strong> {expl.summary}</div>
              <div style={{ marginTop: 6, fontSize: "0.82rem", color: "var(--text-muted)" }}>
                <strong>Counterfactual:</strong> {expl.counterfactual}
              </div>
            </>
          ) : (
            item.reason
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="stack-lg">
      {/* Plan KPI Summary */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-header">
            <span>Proposed Transfers</span>
            <Truck size={16} color="#0f766e" />
          </div>
          <div className="kpi-value">{proposals.length}</div>
          <div className="kpi-foot">
            {totalUnitsMoved.toLocaleString()} units redistributed · {approvedCount} approved in session
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-header">
            <span>Rejected Candidates</span>
            <ShieldAlert size={16} color="#d97706" />
          </div>
          <div className="kpi-value">{rejected.length}</div>
          <div className="kpi-foot">Filtered by safety floor, transit time, expiry, or capacity</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-header">
            <span>External Procurement</span>
            <ShoppingCart size={16} color="#0369a1" />
          </div>
          <div className="kpi-value">{procurement.length} orders</div>
          <div className="kpi-foot">Est. spend {formatCurrency(totalProcurementCost)}</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-header">
            <span>Plan Anchor & Policy</span>
            <HelpCircle size={16} color="#475569" />
          </div>
          <div className="kpi-value">{plan.anchor_date}</div>
          <div className="kpi-foot">{plan.safety_stock_days}-day donor/recipient safety policy</div>
        </div>
      </div>

      {/* Filter & Subtabs */}
      <div className="card">
        <div className="card-header">
          <div className="subtabs">
            <button
              type="button"
              className={`subtab ${subTab === "proposed" ? "active" : ""}`}
              onClick={() => setSubTab("proposed")}
            >
              Proposed Transfers ({proposals.length})
            </button>
            <button
              type="button"
              className={`subtab ${subTab === "rejected" ? "active" : ""}`}
              onClick={() => setSubTab("rejected")}
            >
              Rejected Alternatives ({rejected.length})
            </button>
            <button
              type="button"
              className={`subtab ${subTab === "procurement" ? "active" : ""}`}
              onClick={() => setSubTab("procurement")}
            >
              External Procurement ({procurement.length})
            </button>
          </div>

          <div className="filter-row">
            <select
              className="select"
              aria-label="Filter recommendations by medicine"
              value={medicineFilter}
              onChange={(e) => onMedicineFilterChange(e.target.value)}
            >
              <option value="all">All medicines</option>
              {medicines.map((med) => (
                <option key={med.id} value={med.id}>
                  {med.code} — {med.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="card-body">
          <div style={{ fontSize: "0.88rem", color: "var(--text-secondary)" }}>
            {planExplanation.executive_summary}
          </div>
        </div>
      </div>

      {/* List Content */}
      <div className="stack-lg" style={{ gap: 12 }}>
        {subTab === "proposed" &&
          (proposals.length === 0 ? (
            <div className="empty-box">No transfer proposals match this filter.</div>
          ) : (
            proposals.map((rec) => renderTransferCard(rec, false))
          ))}

        {subTab === "rejected" &&
          (rejected.length === 0 ? (
            <div className="empty-box">No rejected candidates match this filter.</div>
          ) : (
            rejected.map((rec) => renderTransferCard(rec, true))
          ))}

        {subTab === "procurement" &&
          (procurement.length === 0 ? (
            <div className="empty-box">No external procurement needed for this filter.</div>
          ) : (
            procurement.map((item) => renderProcurementCard(item))
          ))}
      </div>
    </div>
  );
}
