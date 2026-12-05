import { useState, type CSSProperties, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Edit3,
  Eye,
  Leaf,
  MapPin,
  Plus,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { useApp } from "../app/context";
import {
  Badge,
  Card,
  EmptyState,
  Field,
  InfoGrid,
  Modal,
  Notice,
  PageHeader,
  SectionTitle,
  statusTone,
} from "../components/ui";
import { crops } from "../data/mockData";
import {
  assessBatch,
  computeIllustrativeRisk,
  formatRisk,
  riskStatus,
  storageCompleteness,
} from "../lib/risk";
import type { HarvestBatch, StorageRecord } from "../types";
import { DecisionHistoryPage } from "./Decisions";
import { MarketPriceTable } from "./Market";
import { StoragePage } from "./Storage";

export function BatchesPage() {
  const { role, batches } = useApp();
  const [search, setSearch] = useState("");
  const [crop, setCrop] = useState("All");
  const [status, setStatus] = useState("All");
  const [page, setPage] = useState(1);
  const [date, setDate] = useState("");
  const [showAdvanced, setShowAdvanced] = useState(false);
  const perPage = 4;

  const filtered = batches.filter(
    (b) =>
      (crop === "All" || b.crop === crop) &&
      (status === "All" || b.status === status) &&
      (!date || b.harvestDate === date) &&
      `${b.id} ${b.crop} ${b.owner} ${b.location}`.toLowerCase().includes(search.toLowerCase()),
  );
  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const currentPage = Math.min(page, totalPages);
  const visible = filtered.slice((currentPage - 1) * perPage, currentPage * perPage);

  const title =
    role === "cooperative"
      ? "Cooperative harvest batches"
      : role === "extension"
        ? "Harvest batch monitoring"
        : "Harvest batch management";

  return (
    <div>
      <PageHeader
        eyebrow="Harvest records"
        title={title}
        description="Search, filter, and review illustrative harvest and storage records from selected Ethiopian locations."
        action={
          role !== "extension" ? (
            <Link className="primary-button" to="/app/register-batch">
              <Plus size={16} /> Register new batch
            </Link>
          ) : undefined
        }
      />
      <Card className="filter-card">
        <div className="filter-row">
          <label className="search-input">
            <Search size={16} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search batch, owner, or location..."
            />
          </label>
          <select value={crop} onChange={(e) => setCrop(e.target.value)}>
            <option>All</option>
            {crops.map((c) => (
              <option key={c.id}>{c.name}</option>
            ))}
          </select>
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option>All</option>
            <option>Good</option>
            <option>Attention</option>
            <option>High risk</option>
          </select>
          <button className="filter-button" onClick={() => setShowAdvanced(!showAdvanced)}>
            <SlidersHorizontal size={16} /> {showAdvanced ? "Hide filters" : "More filters"}
          </button>
        </div>
        {showAdvanced && (
          <div className="advanced-filters">
            <label className="field">
              <span>Exact harvest date</span>
              <input
                type="date"
                value={date}
                onChange={(e) => {
                  setDate(e.target.value);
                  setPage(1);
                }}
              />
            </label>
            <button
              className="secondary-button"
              onClick={() => {
                setSearch("");
                setCrop("All");
                setStatus("All");
                setDate("");
                setPage(1);
              }}
            >
              Clear all filters
            </button>
          </div>
        )}
        <div className="results-meta">
          <span>{filtered.length} batches</span>
          <span>All quantities in kilograms (kg)</span>
        </div>
      </Card>
      <Card className="table-card batches-table">
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Batch ID</th>
                <th>Crop & variety</th>
                <th>Harvest date</th>
                <th>Quantity</th>
                <th>Location</th>
                <th>Storage</th>
                <th>Risk</th>
                <th>Status</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {visible.map((b) => (
                <tr key={b.id}>
                  <td>
                    <Link className="table-link" to={`/app/batches/${b.id}`}>
                      {b.id}
                    </Link>
                    <small>{b.owner}</small>
                  </td>
                  <td>
                    <b>{b.crop}</b>
                    <small>{b.variety}</small>
                  </td>
                  <td>{b.harvestDate}</td>
                  <td>
                    <b>{b.quantity.toLocaleString()}</b> kg
                  </td>
                  <td>
                    <span className="with-icon">
                      <MapPin size={13} />
                      {b.location}
                    </span>
                  </td>
                  <td>{b.storage}</td>
                  <td>
                    <div className="risk-number">
                      <i
                        className={
                          b.risk === 0
                            ? "none"
                            : b.risk > 70
                              ? "high"
                              : b.risk > 45
                                ? "medium"
                                : "low"
                        }
                      />
                      {formatRisk(b.risk)}
                    </div>
                  </td>
                  <td>
                    <Badge tone={statusTone(b.status)}>{b.status}</Badge>
                  </td>
                  <td>
                    <Link
                      className="table-action"
                      aria-label={`View ${b.id}`}
                      to={`/app/batches/${b.id}`}
                    >
                      <Eye size={16} />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && (
          <EmptyState
            title="No matching batches"
            text="Try changing your search or filter criteria."
          />
        )}
        <div className="pagination">
          <span>
            Showing {visible.length} of {filtered.length} matching records
          </span>
          <div>
            <button
              disabled={currentPage === 1}
              aria-label="Previous page"
              onClick={() => setPage(Math.max(1, currentPage - 1))}
            >
              <ChevronLeft size={16} />
            </button>
            {Array.from({ length: totalPages }, (_, index) => (
              <button
                key={index}
                className={currentPage === index + 1 ? "active" : ""}
                onClick={() => setPage(index + 1)}
              >
                {index + 1}
              </button>
            ))}
            <button
              disabled={currentPage === totalPages}
              aria-label="Next page"
              onClick={() => setPage(Math.min(totalPages, currentPage + 1))}
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </Card>
    </div>
  );
}

export function RegisterBatchPage() {
  const { batches, addBatch, saveStorageRecord, storageRecords, notify } = useApp();
  const navigate = useNavigate();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [form, setForm] = useState({
    crop: "Tomato",
    variety: "Roma VF",
    date: "2025-05-23",
    quantity: "",
    maturity: "Breaker stage",
    location: "Haramaya",
    storage: "Ventilated room",
    storageLocation: "",
    duration: "0",
    temperature: "",
    humidity: "",
    handling: "Plastic crates, sorted",
    notes: "",
  });

  const set = (key: keyof typeof form, value: string) => setForm((v) => ({ ...v, [key]: value }));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!form.quantity || Number(form.quantity) <= 0)
      next.quantity = "Enter a quantity greater than zero.";
    if (!form.storageLocation) next.storageLocation = "Storage location is required.";
    setErrors(next);
    if (Object.keys(next).length) return;

    const id = `HB-2025-${String(36 + batches.length).padStart(3, "0")}`;
    const temperature = form.temperature === "" ? undefined : Number(form.temperature);
    const humidity = form.humidity === "" ? undefined : Number(form.humidity);
    const record: StorageRecord = {
      id: `ST-${118 + storageRecords.length}`,
      batchId: id,
      type: form.storage,
      location: form.storageLocation,
      temperature,
      humidity,
      duration: Number(form.duration) || 0,
      handling: form.handling,
      recorded: new Date().toISOString().slice(0, 10),
      completeness: 0,
    };
    record.completeness = storageCompleteness(record);
    const risk = temperature === undefined ? 0 : computeIllustrativeRisk(form.crop, record);
    const batch: HarvestBatch = {
      id,
      crop: form.crop,
      variety: form.variety,
      harvestDate: form.date,
      quantity: Number(form.quantity),
      location: form.location,
      maturity: form.maturity,
      storage: form.storage,
      status: risk === 0 ? "Attention" : riskStatus(risk),
      owner: "Abebe Bekele",
      risk,
    };
    addBatch(batch);
    saveStorageRecord(record);
    notify(`${batch.id} registered with its storage record`);
    navigate(`/app/batches/${batch.id}`);
  };

  return (
    <div>
      <PageHeader
        eyebrow="Harvest workflow · Step 1 of 6"
        title="Register a harvest batch"
        description="Create a clear starting record for storage, risk, market, and decision analysis."
      />
      <form onSubmit={submit} className="form-layout">
        <div className="form-main">
          <Card>
            <SectionTitle
              title="Harvest information"
              subtitle="Record the crop, quantity, maturity, and harvest location."
            />
            <div className="form-grid">
              <Field label="Crop type" required>
                <select
                  value={form.crop}
                  onChange={(e) => {
                    const crop = e.target.value;
                    setForm((v) => ({
                      ...v,
                      crop,
                      variety: crops.find((c) => c.name === crop)?.varieties[0] || "Local variety",
                    }));
                  }}
                >
                  {crops.map((c) => (
                    <option key={c.id}>{c.name}</option>
                  ))}
                </select>
                <small>Tomato and onion are proposed pilot crops.</small>
              </Field>
              <Field label="Crop variety" required>
                <select value={form.variety} onChange={(e) => set("variety", e.target.value)}>
                  {(crops.find((c) => c.name === form.crop)?.varieties || ["Local variety"]).map(
                    (v) => (
                      <option key={v}>{v}</option>
                    ),
                  )}
                </select>
              </Field>
              <Field label="Harvest date" required>
                <input
                  type="date"
                  value={form.date}
                  onChange={(e) => set("date", e.target.value)}
                />
              </Field>
              <Field label="Harvest quantity (kg)" required error={errors.quantity}>
                <input
                  type="number"
                  value={form.quantity}
                  onChange={(e) => set("quantity", e.target.value)}
                  placeholder="e.g. 1250"
                />
              </Field>
              <Field label="Harvest maturity" required>
                <select value={form.maturity} onChange={(e) => set("maturity", e.target.value)}>
                  <option>Breaker stage</option>
                  <option>Pink stage</option>
                  <option>Fully mature</option>
                  <option>Market mature</option>
                </select>
              </Field>
              <Field label="Harvest location" required>
                <select value={form.location} onChange={(e) => set("location", e.target.value)}>
                  {["Haramaya", "Babile", "Dire Dawa", "Harar", "Kombolcha"].map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
              </Field>
            </div>
          </Card>
          <Card>
            <SectionTitle
              title="Storage information"
              subtitle="Manually enter known conditions. Leave optional measurements blank when unavailable."
            />
            <div className="form-grid">
              <Field label="Storage type" required>
                <select value={form.storage} onChange={(e) => set("storage", e.target.value)}>
                  <option>Ventilated room</option>
                  <option>Raised ventilated store</option>
                  <option>Shaded temporary store</option>
                  <option>Cool room</option>
                </select>
              </Field>
              <Field label="Storage location" required error={errors.storageLocation}>
                <input
                  value={form.storageLocation}
                  onChange={(e) => set("storageLocation", e.target.value)}
                  placeholder="e.g. Farm store 1"
                />
              </Field>
              <Field label="Storage duration (days)">
                <input
                  type="number"
                  value={form.duration}
                  onChange={(e) => set("duration", e.target.value)}
                />
              </Field>
              <Field label="Temperature (°C)">
                <input
                  type="number"
                  value={form.temperature}
                  onChange={(e) => set("temperature", e.target.value)}
                  placeholder="If available"
                />
              </Field>
              <Field label="Relative humidity (%)">
                <input
                  type="number"
                  value={form.humidity}
                  onChange={(e) => set("humidity", e.target.value)}
                  placeholder="If available"
                />
              </Field>
              <Field label="Handling condition">
                <select value={form.handling} onChange={(e) => set("handling", e.target.value)}>
                  <option>Plastic crates, sorted</option>
                  <option>Mesh sacks, cured</option>
                  <option>Stacked crates</option>
                  <option>Loose floor storage</option>
                </select>
              </Field>
            </div>
            <Notice tone="blue">
              This is a manual information record. It does not represent a live sensor connection.
            </Notice>
          </Card>
          <Card>
            <SectionTitle title="Additional information" />
            <Field label="Notes and relevant observations">
              <textarea
                value={form.notes}
                onChange={(e) => set("notes", e.target.value)}
                placeholder="Visible damage, weather at harvest, handling notes, or other observations..."
              />
            </Field>
          </Card>
          <div className="form-actions">
            <button type="button" className="secondary-button" onClick={() => navigate(-1)}>
              Cancel
            </button>
            <button className="primary-button">
              <Check size={16} /> Save harvest batch
            </button>
          </div>
        </div>
        <aside className="form-aside">
          <Card>
            <div className="helper-icon">
              <Leaf size={22} />
            </div>
            <h3>A strong batch record improves every next step</h3>
            <ol>
              <li className="active">Register harvest</li>
              <li>Record storage</li>
              <li>Assess condition risk</li>
              <li>Analyze market prices</li>
              <li>Compare markets</li>
              <li>Evaluate selling scenarios</li>
            </ol>
          </Card>
          <Card className="tip-card">
            <b>Good data practice</b>
            <p>
              Enter only information you have observed. Missing values are more transparent than
              invented measurements.
            </p>
          </Card>
        </aside>
      </form>
    </div>
  );
}

export function BatchDetailsPage() {
  const { id } = useParams();
  const { batches, storageRecords, updateBatch, notify } = useApp();
  const batch = batches.find((b) => b.id === id) || batches[0];
  const [tab, setTab] = useState("Overview");
  const record = storageRecords.find((r) => r.batchId === batch.id);
  const assessment = assessBatch(batch, record);
  const [editOpen, setEditOpen] = useState(false);
  const [editQuantity, setEditQuantity] = useState(String(batch.quantity));
  const [editStatus, setEditStatus] = useState(batch.status);
  const riskText =
    assessment.status === "assessed"
      ? `${assessment.category} condition risk`
      : "Insufficient information";
  const tabs = [
    "Overview",
    "Harvest Information",
    "Storage Records",
    "Risk Assessment",
    "Market Information",
    "Decision History",
  ];

  return (
    <div>
      <Link className="back-link" to="/app/batches">
        <ArrowLeft size={15} /> Back to harvest batches
      </Link>
      <div className="detail-hero">
        <div className="crop-symbol">
          <Leaf size={25} />
        </div>
        <div>
          <div className="eyebrow">Harvest batch</div>
          <h1>{batch.id}</h1>
          <p>
            {batch.crop} · {batch.variety} · {batch.location}
          </p>
        </div>
        <Badge tone={statusTone(batch.status)}>{batch.status}</Badge>
        <div className="detail-actions">
          <button className="secondary-button" onClick={() => setEditOpen(true)}>
            <Edit3 size={15} /> Edit information
          </button>
          <Link className="primary-button" to="/app/decisions">
            Analyze selling options <ArrowRight size={15} />
          </Link>
        </div>
      </div>
      <div className="tabs">
        {tabs.map((t) => (
          <button key={t} className={tab === t ? "active" : ""} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </div>
      {tab === "Overview" && (
        <>
          <div className="detail-stats">
            <Card>
              <span>Harvest quantity</span>
              <b>{batch.quantity.toLocaleString()} kg</b>
              <small>Recorded {batch.harvestDate}</small>
            </Card>
            <Card>
              <span>Storage duration</span>
              <b>{record ? `${record.duration} days` : "Not recorded"}</b>
              <small>{batch.storage}</small>
            </Card>
            <Card>
              <span>Illustrative risk</span>
              <b
                className={
                  assessment.status !== "assessed"
                    ? ""
                    : assessment.score > 70
                      ? "red-text"
                      : assessment.score > 45
                        ? "amber-text"
                        : "green-text"
                }
              >
                {assessment.status === "assessed" ? `${assessment.score}%` : "—"}
              </b>
              <small>
                {assessment.status === "assessed"
                  ? "Condition-based sample"
                  : "Add missing storage measurements"}
              </small>
            </Card>
            <Card>
              <span>Latest sample price</span>
              <b>{batch.crop === "Onion" ? "47" : "40"} ETB/kg</b>
              <small>{batch.crop === "Onion" ? "Harar · 20 May" : "Haramaya · 21 May"}</small>
            </Card>
          </div>
          <div className="dashboard-grid two-one">
            <Card>
              <SectionTitle
                title="Batch journey"
                subtitle="Information recorded across the decision workflow"
              />
              <div className="timeline">
                {(
                  [
                    ["Harvest registered", `${batch.harvestDate} · ${batch.owner}`, true],
                    [
                      "Storage condition recorded",
                      record ? `${record.recorded} · ${record.location}` : "No storage record yet",
                      !!record,
                    ],
                    [
                      "Risk demonstration completed",
                      assessment.status === "assessed"
                        ? "Illustrative result available"
                        : "Waiting for temperature data",
                      assessment.status === "assessed",
                    ],
                    ["Market prices reviewed", "Next recommended step", false],
                  ] as Array<[string, string, boolean]>
                ).map(([label, detail, done]) => (
                  <div key={label} className={done ? "" : "current"}>
                    <i>
                      <Check size={13} />
                    </i>
                    <div>
                      <b>{label}</b>
                      <small>{detail}</small>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
            <Card>
              <SectionTitle title="Current attention" />
              <div className="risk-gauge">
                <div
                  style={
                    {
                      "--score": `${(assessment.status === "assessed" ? assessment.score : 0) * 1.8}deg`,
                    } as CSSProperties
                  }
                >
                  <span>
                    <b>{assessment.status === "assessed" ? assessment.score : "—"}</b>
                    <small>/ 100</small>
                  </span>
                </div>
                <p>{riskText}</p>
              </div>
              <Link className="secondary-button full" to={`/app/risk?batch=${batch.id}`}>
                Open risk assessment
              </Link>
            </Card>
          </div>
        </>
      )}
      {tab === "Harvest Information" && (
        <InfoGrid
          items={[
            ["Crop type", batch.crop],
            ["Variety", batch.variety],
            ["Harvest date", batch.harvestDate],
            ["Quantity", `${batch.quantity.toLocaleString()} kg`],
            ["Maturity", batch.maturity],
            ["Location", batch.location],
            ["Associated owner", batch.owner],
            ["Batch status", batch.status],
          ]}
        />
      )}
      {tab === "Storage Records" && <StoragePage embedded batchId={batch.id} />}
      {tab === "Risk Assessment" && (
        <Card>
          <Notice tone="amber">
            Prototype demonstration: Risk values are illustrative sample information. No
            machine-learning model is connected.
          </Notice>
          {assessment.status === "assessed" ? (
            <InfoGrid
              items={[
                ["Illustrative score", `${assessment.score}/100`],
                ["Category", assessment.category],
                ["Data completeness", `${assessment.completeness}%`],
                ["Assessment date", record?.recorded || "—"],
                [
                  "Primary factor",
                  assessment.factors.find((f) => !f.protective && !f.uncertain)?.label ||
                    "No elevated factor",
                ],
                ["Uncertainty", assessment.uncertainty],
              ]}
            />
          ) : (
            <EmptyState
              title="Assessment unavailable — insufficient information"
              text={`Missing: ${assessment.missing.join(", ")}. Record available storage observations before interpreting condition risk.`}
            />
          )}
        </Card>
      )}
      {tab === "Market Information" && <MarketPriceTable compact />}
      {tab === "Decision History" && <DecisionHistoryPage embedded batchId={batch.id} />}
      {editOpen && (
        <Modal title={`Edit ${batch.id}`} onClose={() => setEditOpen(false)}>
          <div className="form-grid">
            <Field label="Harvest quantity (kg)">
              <input
                type="number"
                value={editQuantity}
                onChange={(e) => setEditQuantity(e.target.value)}
              />
            </Field>
            <Field label="Batch status">
              <select
                value={editStatus}
                onChange={(e) => setEditStatus(e.target.value as HarvestBatch["status"])}
              >
                <option>Good</option>
                <option>Attention</option>
                <option>High risk</option>
              </select>
            </Field>
            <Field label="Storage type">
              <input value={batch.storage} readOnly />
            </Field>
            <Field label="Location">
              <input value={batch.location} readOnly />
            </Field>
          </div>
          <div className="modal-actions">
            <button className="secondary-button" onClick={() => setEditOpen(false)}>
              Cancel
            </button>
            <button
              className="primary-button"
              onClick={() => {
                updateBatch({
                  ...batch,
                  quantity: Math.max(1, Number(editQuantity) || batch.quantity),
                  status: editStatus,
                });
                notify(`${batch.id} updated`);
                setEditOpen(false);
              }}
            >
              Save changes
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
