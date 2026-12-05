import { useState, type CSSProperties } from "react";
import { useNavigate, useSearchParams } from "react-router";
import {
  ArrowRight,
  CircleAlert,
  Clock3,
  ShieldCheck,
  Sparkles,
  Thermometer,
  Warehouse,
} from "lucide-react";
import { useApp } from "../app/context";
import {
  Badge,
  Card,
  EmptyState,
  Notice,
  PageHeader,
  Progress,
  SectionTitle,
} from "../components/ui";
import { assessBatch, type RiskAssessmentView } from "../lib/risk";

export function RiskPage() {
  const navigate = useNavigate();
  const { batches, storageRecords } = useApp();
  const [params] = useSearchParams();
  const [batch, setBatch] = useState(() =>
    batches.some((b) => b.id === params.get("batch"))
      ? params.get("batch")!
      : batches.find((b) => b.id === "HB-2025-041")?.id || batches[0].id,
  );
  const [assessed, setAssessed] = useState(true);
  const current = batches.find((b) => b.id === batch) || batches[0];
  const record = storageRecords.find((r) => r.batchId === current.id);
  const assessment = assessBatch(current, record);
  const insufficient = assessment.status === "insufficient";

  const measurement = (value: number | undefined, unit: string) =>
    value === undefined ? (
      <>
        <b>Not recorded</b>
        <Badge tone="amber">Missing</Badge>
      </>
    ) : (
      <>
        <b>
          {value}
          {unit}
        </b>
        <Badge tone="green">Available</Badge>
      </>
    );

  return (
    <div>
      <PageHeader
        eyebrow="Workflow · Assess post-harvest risk"
        title="Post-harvest risk assessment"
        description="Review how manually recorded conditions may contribute to storage-condition risk."
      />
      <Notice tone="amber">
        <b>Prototype demonstration:</b> Risk values are illustrative sample information. No
        machine-learning model is connected. Actual spoilage-risk estimation requires suitable
        observed spoilage data or defensible labels.
      </Notice>
      <div className="assessment-layout">
        <Card className="assessment-form">
          <SectionTitle
            title="Assessment inputs"
            subtitle="Select an active batch or review the known information."
          />
          <label className="field">
            <span>Harvest batch</span>
            <select
              value={current.id}
              onChange={(e) => {
                setBatch(e.target.value);
                setAssessed(false);
              }}
            >
              {batches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.id} · {b.crop} · {b.location}
                </option>
              ))}
            </select>
          </label>
          <div className="input-summary">
            <div>
              <span>Crop type</span>
              <b>{current.crop}</b>
            </div>
            <div>
              <span>Harvest date</span>
              <b>{current.harvestDate}</b>
            </div>
            <div>
              <span>Storage duration</span>
              <b>{record ? `${record.duration} days` : "Not recorded"}</b>
            </div>
            <div>
              <span>Storage type</span>
              <b>{record?.type || current.storage}</b>
            </div>
          </div>
          <div className="condition-inputs">
            <div>
              <span>
                <Thermometer size={15} /> Temperature
              </span>
              <div>{measurement(record?.temperature, " °C")}</div>
            </div>
            <div>
              <span>
                <Warehouse size={15} /> Relative humidity
              </span>
              <div>{measurement(record?.humidity, "%")}</div>
            </div>
            <div>
              <span>
                <ShieldCheck size={15} /> Handling
              </span>
              <div>
                <b>{record?.handling || "Not recorded"}</b>
                <Badge tone={record ? "green" : "amber"}>{record ? "Recorded" : "Missing"}</Badge>
              </div>
            </div>
          </div>
          <div className="completeness">
            <div>
              <span>Data completeness</span>
              <b>{assessment.completeness}%</b>
            </div>
            <Progress
              value={assessment.completeness}
              tone={assessment.completeness < 80 ? "amber" : "green"}
            />
          </div>
          <button
            className="primary-button full"
            disabled={insufficient}
            onClick={() => setAssessed(true)}
          >
            {assessed ? "Recalculate demonstration" : "Run demonstration assessment"}{" "}
            <ArrowRight size={16} />
          </button>
        </Card>
        {assessment.status === "insufficient" ? (
          <Card className="insufficient-card">
            <EmptyState
              title="Assessment unavailable — insufficient information"
              text={`Missing: ${assessment.missing.join(", ")}. Add available storage observations before interpreting condition risk.`}
            />
            <button className="secondary-button" onClick={() => navigate("/app/storage")}>
              Record missing information
            </button>
          </Card>
        ) : assessed ? (
          <RiskResult assessment={assessment} date={record?.recorded || "—"} />
        ) : (
          <Card className="insufficient-card">
            <EmptyState
              title="Ready to assess"
              text="Review the selected inputs, then run the demonstration assessment."
            />
          </Card>
        )}
      </div>
    </div>
  );
}

function RiskResult({
  assessment,
  date,
}: {
  assessment: Extract<RiskAssessmentView, { status: "assessed" }>;
  date: string;
}) {
  const { score, category } = assessment;
  return (
    <Card className="risk-result">
      <div className="result-head">
        <div>
          <div className="eyebrow">Illustrative result</div>
          <h2>Storage-condition risk</h2>
        </div>
        <Badge tone={category === "High" ? "red" : category === "Medium" ? "amber" : "green"}>
          {category} risk
        </Badge>
      </div>
      <div className={`large-gauge ${category.toLowerCase()}`}>
        <div style={{ "--score": `${score * 1.8}deg` } as CSSProperties}>
          <span>
            <b>{score}</b>
            <small>out of 100</small>
          </span>
        </div>
      </div>
      <p className="result-explanation">
        The sample score indicates <b>{category.toLowerCase()} storage-condition risk</b> based on
        the recorded duration, temperature, humidity, storage type, and handling. It is not a
        spoilage prediction.
      </p>
      <div className="factor-list">
        <h3>Contributing factors</h3>
        {assessment.factors.map((factor, index) => {
          const Icon = [Thermometer, CircleAlert, Clock3, Warehouse][index] || Warehouse;
          return (
            <div key={factor.label}>
              <span>
                <Icon size={15} /> {factor.label}
              </span>
              <b
                className={factor.protective ? "green-text" : factor.uncertain ? "amber-text" : ""}
              >
                {factor.influence}
              </b>
            </div>
          );
        })}
      </div>
      <div className="preventive">
        <h3>
          <Sparkles size={16} /> Suggested preventive actions
        </h3>
        <ul>
          {assessment.actions.map((action) => (
            <li key={action}>{action}</li>
          ))}
        </ul>
      </div>
      <div className="result-meta">
        <span>
          Record date <b>{date}</b>
        </span>
        <span>
          Data completeness <b>{assessment.completeness}%</b>
        </span>
        <span>
          Uncertainty <b>{assessment.uncertainty}</b>
        </span>
      </div>
    </Card>
  );
}
