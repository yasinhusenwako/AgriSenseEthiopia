import { useState } from "react";
import {
  AlertTriangle,
  Calculator,
  Check,
  Eye,
  Sparkles,
  TrendingUp,
  Warehouse,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useApp } from "../app/context";
import {
  Badge,
  Card,
  EmptyState,
  InfoGrid,
  Modal,
  Notice,
  PageHeader,
  SectionTitle,
} from "../components/ui";
import type { DecisionRecord } from "../types";

export function SellingDecisionPage() {
  const { batches, decisions, addDecision, notify } = useApp();
  const initialBatch = batches.find((batch) => batch.id === "HB-2025-041") || batches[0];
  const [selectedBatch, setSelectedBatch] = useState(initialBatch.id);
  const [v, setV] = useState({
    quantity: initialBatch.quantity,
    currentPrice: initialBatch.crop === "Onion" ? 47 : 40,
    futurePrice: initialBatch.crop === "Onion" ? 52 : 47,
    lossRate: 12,
    storageDays: 7,
    storageCost: 2200,
    transportNow: 3200,
    transportLater: 3600,
    other: 500,
  });
  const selected = batches.find((batch) => batch.id === selectedBatch) || initialBatch;
  const set = (k: keyof typeof v, n: string) => setV((x) => ({ ...x, [k]: Number(n) || 0 }));

  const remaining = v.quantity * (1 - v.lossRate / 100);
  const nowGross = v.quantity * v.currentPrice;
  const nowNet = nowGross - v.transportNow - v.other;
  const laterGross = remaining * v.futurePrice;
  const laterNet = laterGross - v.storageCost - v.transportLater - v.other;
  const difference = Math.abs(laterNet - nowNet);
  const preferLater = laterNet > nowNet;
  const tied = Math.round(laterNet) === Math.round(nowNet);

  const saveAnalysis = () => {
    addDecision({
      id: `DA-${106 + decisions.length - 3}`,
      date: new Date().toISOString().slice(0, 10),
      batch: selected.id,
      crop: selected.crop,
      now: Math.round(nowNet),
      later: Math.round(laterNet),
      preferred: preferLater ? "Store & sell later" : "Sell now",
    });
    notify(`Analysis saved to decision history for ${selected.id}`);
  };

  const chart = [
    { scenario: "Sell now", gross: Math.round(nowGross), net: Math.round(nowNet) },
    { scenario: "Store & sell later", gross: Math.round(laterGross), net: Math.round(laterNet) },
  ];

  return (
    <div>
      <PageHeader
        eyebrow="Central decision-support workflow"
        title="Sell now or store and sell later?"
        description="Compare two transparent scenarios using your own assumptions about price, loss, and costs."
      />
      <Notice tone="amber">
        <b>Decision-support demonstration:</b> Results are calculated from illustrative user inputs
        and sample assumptions. Actual outcomes depend on market conditions, storage losses, and
        relevant costs.
      </Notice>
      <div className="decision-layout">
        <Card className="decision-inputs">
          <SectionTitle
            title="Scenario inputs"
            subtitle="Adjust any value to recalculate instantly"
          />
          <label className="field">
            <span>Harvest batch</span>
            <select
              value={selectedBatch}
              onChange={(e) => {
                const next = batches.find((batch) => batch.id === e.target.value);
                setSelectedBatch(e.target.value);
                if (next) {
                  setV((current) => ({
                    ...current,
                    quantity: next.quantity,
                    currentPrice: next.crop === "Onion" ? 47 : 40,
                    futurePrice: next.crop === "Onion" ? 52 : 47,
                  }));
                }
              }}
            >
              {batches.map((batch) => (
                <option key={batch.id} value={batch.id}>
                  {batch.id} · {batch.crop} · {batch.quantity.toLocaleString()} kg
                </option>
              ))}
            </select>
          </label>
          <div className="form-grid">
            <NumberField
              label="Current quantity"
              unit="kg"
              value={v.quantity}
              set={(n) => set("quantity", n)}
            />
            <NumberField
              label="Current market price"
              unit="ETB/kg"
              value={v.currentPrice}
              set={(n) => set("currentPrice", n)}
            />
            <NumberField
              label="Expected future price"
              unit="ETB/kg"
              value={v.futurePrice}
              set={(n) => set("futurePrice", n)}
            />
            <NumberField
              label="Expected storage duration"
              unit="days"
              value={v.storageDays}
              set={(n) => set("storageDays", n)}
            />
            <NumberField
              label="Estimated loss rate"
              unit="%"
              value={v.lossRate}
              set={(n) => set("lossRate", n)}
            />
            <NumberField
              label="Storage cost"
              unit="ETB"
              value={v.storageCost}
              set={(n) => set("storageCost", n)}
            />
            <NumberField
              label="Transport cost now"
              unit="ETB"
              value={v.transportNow}
              set={(n) => set("transportNow", n)}
            />
            <NumberField
              label="Transport cost later"
              unit="ETB"
              value={v.transportLater}
              set={(n) => set("transportLater", n)}
            />
            <NumberField
              label="Other relevant costs"
              unit="ETB"
              value={v.other}
              set={(n) => set("other", n)}
            />
          </div>
          <div className="formula">
            <Calculator size={18} />
            <div>
              <b>Calculation used</b>
              <p>
                Remaining quantity = quantity × (1 − loss rate)
                <br />
                Net revenue = expected quantity sold × price − relevant costs
              </p>
            </div>
          </div>
        </Card>
        <div className="decision-results">
          <div className={`recommendation ${preferLater ? "later" : "now"}`}>
            <span>
              <Sparkles size={18} />
            </span>
            <div>
              <small>Preferred under these assumptions</small>
              <h2>
                {tied
                  ? "Both scenarios are equivalent"
                  : preferLater
                    ? "Store and sell later"
                    : "Sell now"}
              </h2>
              <p>
                {tied ? (
                  "Estimated net revenue is the same for both scenarios."
                ) : (
                  <>
                    Estimated net revenue is{" "}
                    <b>
                      {difference.toLocaleString(undefined, { maximumFractionDigits: 0 })} ETB
                      higher
                    </b>
                  </>
                )}
              </p>
            </div>
          </div>
          <div className="scenario-grid">
            <ScenarioCard
              title="Scenario A"
              subtitle="Sell now"
              quantity={v.quantity}
              price={v.currentPrice}
              gross={nowGross}
              costs={v.transportNow + v.other}
              net={nowNet}
              preferred={!tied && !preferLater}
            />
            <ScenarioCard
              title="Scenario B"
              subtitle="Store & sell later"
              quantity={remaining}
              price={v.futurePrice}
              gross={laterGross}
              costs={v.storageCost + v.transportLater + v.other}
              net={laterNet}
              preferred={!tied && preferLater}
            />
          </div>
          <Card>
            <SectionTitle
              title="Revenue comparison"
              subtitle="Gross and estimated net revenue · ETB"
            />
            <div className="chart-wrap small">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chart}>
                  <CartesianGrid stroke="#e8eee9" vertical={false} />
                  <XAxis dataKey="scenario" axisLine={false} tickLine={false} />
                  <YAxis axisLine={false} tickLine={false} tickFormatter={(x) => `${x / 1000}k`} />
                  <Tooltip formatter={(x) => `${Number(x).toLocaleString()} ETB`} />
                  <Legend />
                  <Bar dataKey="gross" name="Gross revenue" fill="#b7d2be" radius={[5, 5, 0, 0]} />
                  <Bar dataKey="net" name="Net revenue" fill="#15803d" radius={[5, 5, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
          <Card>
            <SectionTitle title="Important contributing factors" />
            <div className="contribution-list">
              <div>
                <TrendingUp size={17} />
                <span>Future price assumption</span>
                <b className={v.futurePrice < v.currentPrice ? "red-text" : ""}>
                  {v.futurePrice >= v.currentPrice ? "+" : "−"}
                  {Math.abs(v.futurePrice - v.currentPrice).toFixed(0)} ETB/kg
                </b>
              </div>
              <div>
                <AlertTriangle size={17} />
                <span>Quantity loss assumption</span>
                <b className="red-text">−{(v.quantity - remaining).toFixed(0)} kg</b>
              </div>
              <div>
                <Warehouse size={17} />
                <span>Additional later costs</span>
                <b className="red-text">
                  −{(v.storageCost + v.transportLater - v.transportNow).toLocaleString()} ETB
                </b>
              </div>
            </div>
            <button className="primary-button full" onClick={saveAnalysis}>
              <Check size={16} /> Save this analysis
            </button>
          </Card>
        </div>
      </div>
    </div>
  );
}

function NumberField({
  label,
  unit,
  value,
  set,
}: {
  label: string;
  unit: string;
  value: number;
  set: (v: string) => void;
}) {
  return (
    <label className="field number-field">
      <span>{label}</span>
      <div>
        <input type="number" value={value} onChange={(e) => set(e.target.value)} />
        <i>{unit}</i>
      </div>
    </label>
  );
}

function ScenarioCard({
  title,
  subtitle,
  quantity,
  price,
  gross,
  costs,
  net,
  preferred,
}: {
  title: string;
  subtitle: string;
  quantity: number;
  price: number;
  gross: number;
  costs: number;
  net: number;
  preferred: boolean;
}) {
  return (
    <Card className={`scenario-card ${preferred ? "preferred" : ""}`}>
      <div className="scenario-head">
        <div>
          <small>{title}</small>
          <h3>{subtitle}</h3>
        </div>
        {preferred && (
          <Badge tone="green">
            <Check size={12} /> Preferred
          </Badge>
        )}
      </div>
      <dl>
        <div>
          <dt>Available quantity</dt>
          <dd>{quantity.toLocaleString(undefined, { maximumFractionDigits: 0 })} kg</dd>
        </div>
        <div>
          <dt>Selling price</dt>
          <dd>{price} ETB/kg</dd>
        </div>
        <div>
          <dt>Estimated gross revenue</dt>
          <dd>{gross.toLocaleString(undefined, { maximumFractionDigits: 0 })} ETB</dd>
        </div>
        <div className="cost">
          <dt>Relevant costs</dt>
          <dd>− {costs.toLocaleString()} ETB</dd>
        </div>
      </dl>
      <div className="scenario-net">
        <span>Estimated net revenue</span>
        <b>{net.toLocaleString(undefined, { maximumFractionDigits: 0 })} ETB</b>
      </div>
    </Card>
  );
}

export function DecisionHistoryPage({
  embedded = false,
  batchId,
}: {
  embedded?: boolean;
  batchId?: string;
}) {
  const { decisions } = useApp();
  const rows = batchId ? decisions.filter((d) => d.batch === batchId) : decisions;
  const [selected, setSelected] = useState<DecisionRecord | null>(null);

  return (
    <>
      <div>
        {!embedded && (
          <PageHeader
            eyebrow="Selling decision support"
            title="Decision history"
            description="Review previous illustrative scenario comparisons and their assumptions."
          />
        )}
        <Card className="table-card">
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Analysis</th>
                  <th>Date</th>
                  <th>Harvest batch</th>
                  <th>Crop</th>
                  <th>Sell now</th>
                  <th>Store & sell</th>
                  <th>Preferred scenario</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {rows.map((d) => (
                  <tr key={d.id}>
                    <td>
                      <b>{d.id}</b>
                    </td>
                    <td>{d.date}</td>
                    <td>{d.batch}</td>
                    <td>{d.crop}</td>
                    <td>{d.now.toLocaleString()} ETB</td>
                    <td>{d.later.toLocaleString()} ETB</td>
                    <td>
                      <Badge tone={d.preferred === "Sell now" ? "blue" : "green"}>
                        {d.preferred}
                      </Badge>
                    </td>
                    <td>
                      <button
                        className="table-action"
                        aria-label={`View ${d.id}`}
                        onClick={() => setSelected(d)}
                      >
                        <Eye size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {rows.length === 0 && (
            <EmptyState
              title="No analyses for this batch"
              text="Create a selling scenario comparison to begin the decision history."
            />
          )}
        </Card>
      </div>
      {selected && (
        <Modal title={`Decision analysis ${selected.id}`} onClose={() => setSelected(null)}>
          <InfoGrid
            items={[
              ["Date", selected.date],
              ["Harvest batch", selected.batch],
              ["Crop", selected.crop],
              ["Sell now net", `${selected.now.toLocaleString()} ETB`],
              ["Store and sell later net", `${selected.later.toLocaleString()} ETB`],
              ["Preferred scenario", selected.preferred],
              ["Difference", `${Math.abs(selected.later - selected.now).toLocaleString()} ETB`],
              ["Information status", "Illustrative calculation"],
            ]}
          />
          <div className="modal-actions">
            <button className="primary-button" onClick={() => setSelected(null)}>
              Close
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
