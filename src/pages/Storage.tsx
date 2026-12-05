import { useState } from "react";
import { CalendarDays, Check, CircleAlert, Edit3, Plus, Warehouse } from "lucide-react";
import { useApp } from "../app/context";
import {
  Badge,
  Card,
  EmptyState,
  Field,
  Modal,
  Notice,
  PageHeader,
  Progress,
  SectionTitle,
} from "../components/ui";
import { storageCompleteness } from "../lib/risk";
import type { StorageRecord } from "../types";

const storageTypes = [
  "Ventilated room",
  "Raised ventilated store",
  "Shaded temporary store",
  "Cool room",
  "Dark ventilated store",
  "Mesh bag store",
];

const handlingOptions = [
  "Plastic crates, sorted",
  "Mesh sacks, cured",
  "Stacked crates",
  "Raised pallets",
  "Loose floor storage",
];

export function StoragePage({
  embedded = false,
  batchId,
}: {
  embedded?: boolean;
  batchId?: string;
}) {
  const { batches, storageRecords, saveStorageRecord, notify } = useApp();
  const [selected, setSelected] = useState<string | null>(null);
  const emptyForm = {
    batchId: batchId || batches[0]?.id || "",
    type: "Ventilated room",
    location: "",
    temperature: "",
    humidity: "",
    duration: "0",
    handling: "Plastic crates, sorted",
  };
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState("");

  const records = batchId ? storageRecords.filter((r) => r.batchId === batchId) : storageRecords;
  const today = new Date().toISOString().slice(0, 10);
  const isOutdated = (date: string) =>
    (new Date(today).getTime() - new Date(date).getTime()) / 86400000 > 30;

  const openEditor = (record?: StorageRecord) => {
    setFormError("");
    setSelected(record?.id || "new");
    setForm(
      record
        ? {
            batchId: record.batchId,
            type: record.type,
            location: record.location,
            temperature: record.temperature === undefined ? "" : String(record.temperature),
            humidity: record.humidity === undefined ? "" : String(record.humidity),
            duration: String(record.duration),
            handling: record.handling,
          }
        : emptyForm,
    );
  };

  const saveStorage = () => {
    if (!form.batchId || !form.location.trim()) {
      setFormError("Associated batch and storage location are required.");
      return;
    }
    const existing = storageRecords.find((r) => r.id === selected);
    const record: StorageRecord = {
      id: existing?.id || `ST-${118 + storageRecords.length}`,
      batchId: form.batchId,
      type: form.type,
      location: form.location.trim(),
      temperature: form.temperature === "" ? undefined : Number(form.temperature),
      humidity: form.humidity === "" ? undefined : Number(form.humidity),
      duration: Number(form.duration) || 0,
      handling: form.handling,
      recorded: today,
      completeness: 0,
    };
    record.completeness = storageCompleteness(record);
    saveStorageRecord(record);
    notify(existing ? "Storage record updated" : "Storage record added");
    setSelected(null);
  };

  const missingCount = storageRecords.filter(
    (r) => r.temperature === undefined || r.humidity === undefined,
  ).length;
  const completeShare = storageRecords.length
    ? Math.round(
        (storageRecords.filter((r) => r.completeness === 100).length / storageRecords.length) * 100,
      )
    : 0;

  return (
    <div>
      {!embedded && (
        <PageHeader
          eyebrow="Manual records · No IoT sensors"
          title="Storage information"
          description="Record and review manually observed storage conditions, completeness, and history."
          action={
            <button className="primary-button" onClick={() => openEditor()}>
              <Plus size={16} /> Add storage record
            </button>
          }
        />
      )}
      {!embedded && (
        <div className="storage-summary">
          <Card>
            <Warehouse />
            <div>
              <span>Storage records</span>
              <b>{storageRecords.length}</b>
            </div>
          </Card>
          <Card>
            <Check />
            <div>
              <span>Complete information</span>
              <b>{completeShare}%</b>
            </div>
          </Card>
          <Card>
            <CircleAlert />
            <div>
              <span>Missing measurements</span>
              <b className="amber-text">{missingCount}</b>
            </div>
          </Card>
          <Card>
            <CalendarDays />
            <div>
              <span>Outdated records</span>
              <b className="red-text">
                {storageRecords.filter((r) => isOutdated(r.recorded)).length}
              </b>
            </div>
          </Card>
        </div>
      )}
      <Card className="table-card">
        <SectionTitle
          title={embedded ? "Recorded storage history" : "Storage records"}
          subtitle="Measurements are manually entered when available"
          action={
            embedded ? (
              <button className="secondary-button" onClick={() => openEditor()}>
                <Plus size={15} /> Add record
              </button>
            ) : undefined
          }
        />
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Record / batch</th>
                <th>Storage</th>
                <th>Temperature</th>
                <th>Humidity</th>
                <th>Duration</th>
                <th>Handling</th>
                <th>Recorded</th>
                <th>Completeness</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {records.map((r) => (
                <tr key={r.id}>
                  <td>
                    <b>{r.id}</b>
                    <small>{r.batchId}</small>
                  </td>
                  <td>
                    <b>{r.type}</b>
                    <small>{r.location}</small>
                  </td>
                  <td>
                    {r.temperature !== undefined ? (
                      `${r.temperature} °C`
                    ) : (
                      <Badge tone="amber">Missing</Badge>
                    )}
                  </td>
                  <td>
                    {r.humidity !== undefined ? (
                      `${r.humidity}%`
                    ) : (
                      <Badge tone="amber">Missing</Badge>
                    )}
                  </td>
                  <td>{r.duration} days</td>
                  <td>{r.handling}</td>
                  <td>
                    {r.recorded}
                    {isOutdated(r.recorded) && (
                      <small>
                        <Badge tone="red">Outdated</Badge>
                      </small>
                    )}
                  </td>
                  <td>
                    <div className="completion">
                      <Progress
                        value={r.completeness}
                        tone={r.completeness < 80 ? "amber" : "green"}
                      />
                      <span>{r.completeness}%</span>
                    </div>
                  </td>
                  <td>
                    <button
                      className="table-action"
                      aria-label={`Edit ${r.id}`}
                      onClick={() => openEditor(r)}
                    >
                      <Edit3 size={15} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {records.length === 0 && (
          <EmptyState
            title="No storage records yet"
            text="Add the storage type, location, and any available measurements for this batch."
          />
        )}
      </Card>
      {!embedded && (
        <Notice tone="amber">
          <b>Information limitations:</b> Missing values remain visibly marked. AgriSense does not
          infer or fabricate unavailable temperature or humidity measurements.
        </Notice>
      )}
      {selected && (
        <Modal
          title={selected === "new" ? "Add storage record" : "Edit storage record"}
          onClose={() => setSelected(null)}
        >
          <div className="form-grid">
            <Field label="Associated batch" required>
              <select
                value={form.batchId}
                disabled={!!batchId}
                onChange={(e) => setForm((v) => ({ ...v, batchId: e.target.value }))}
              >
                {batches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.id} · {b.crop}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Storage type" required>
              <select
                value={form.type}
                onChange={(e) => setForm((v) => ({ ...v, type: e.target.value }))}
              >
                {storageTypes.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </Field>
            <Field label="Storage location" required>
              <input
                value={form.location}
                onChange={(e) => setForm((v) => ({ ...v, location: e.target.value }))}
                placeholder="e.g. Haramaya farm store"
              />
            </Field>
            <Field label="Storage duration (days)">
              <input
                type="number"
                min="0"
                value={form.duration}
                onChange={(e) => setForm((v) => ({ ...v, duration: e.target.value }))}
              />
            </Field>
            <Field label="Temperature (°C)">
              <input
                type="number"
                value={form.temperature}
                onChange={(e) => setForm((v) => ({ ...v, temperature: e.target.value }))}
                placeholder="If available"
              />
            </Field>
            <Field label="Relative humidity (%)">
              <input
                type="number"
                min="0"
                max="100"
                value={form.humidity}
                onChange={(e) => setForm((v) => ({ ...v, humidity: e.target.value }))}
                placeholder="If available"
              />
            </Field>
            <Field label="Handling condition">
              <select
                value={form.handling}
                onChange={(e) => setForm((v) => ({ ...v, handling: e.target.value }))}
              >
                {handlingOptions.map((h) => (
                  <option key={h}>{h}</option>
                ))}
              </select>
            </Field>
          </div>
          {formError && <Notice tone="amber">{formError}</Notice>}
          <div className="modal-actions">
            <button className="secondary-button" onClick={() => setSelected(null)}>
              Cancel
            </button>
            <button className="primary-button" onClick={saveStorage}>
              Save record
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
