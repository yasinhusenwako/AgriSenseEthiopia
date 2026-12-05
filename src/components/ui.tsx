import type { ReactNode } from "react";
import { ArrowUpRight, CircleAlert, Leaf, Sparkles, X } from "lucide-react";

export function Logo({ compact = false, light = false }: { compact?: boolean; light?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <div className="logo-mark" aria-hidden="true">
        <Leaf size={19} strokeWidth={2.4} />
        <span />
      </div>
      {!compact && (
        <div className="leading-none">
          <div
            className={`font-extrabold tracking-[-0.03em] ${light ? "text-white" : "text-[#173f29]"}`}
          >
            AgriSense
          </div>
          <div
            className={`mt-1 text-[9px] font-bold uppercase tracking-[0.24em] ${light ? "text-green-200" : "text-[#4f7b61]"}`}
          >
            Ethiopia
          </div>
        </div>
      )}
    </div>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`card ${className}`}>{children}</div>;
}

export function PageHeader({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <header className="page-header">
      <div>
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {action}
    </header>
  );
}

export function StatCard({
  label,
  value,
  detail,
  icon,
  tone = "green",
}: {
  label: string;
  value: string;
  detail: string;
  icon: ReactNode;
  tone?: "green" | "amber" | "red" | "blue";
}) {
  return (
    <Card className="stat-card">
      <div className={`stat-icon ${tone}`}>{icon}</div>
      <div className="mt-5 text-[13px] font-semibold text-slate-500">{label}</div>
      <div className="mt-1 flex items-end justify-between gap-3">
        <div className="text-[28px] font-extrabold tracking-[-0.04em] text-[#17251d]">{value}</div>
        <div className={`trend ${tone === "red" ? "negative" : ""}`}>
          {tone !== "red" && <ArrowUpRight size={12} />}
          {detail}
        </div>
      </div>
    </Card>
  );
}

export function Badge({
  children,
  tone = "gray",
}: {
  children: ReactNode;
  tone?: "green" | "amber" | "red" | "blue" | "gray" | "purple";
}) {
  return <span className={`badge badge-${tone}`}>{children}</span>;
}

export function SectionTitle({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="section-title">
      <div>
        <h2>{title}</h2>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function Notice({
  children,
  tone = "green",
}: {
  children: ReactNode;
  tone?: "green" | "amber" | "blue";
}) {
  const Icon = tone === "green" ? Sparkles : CircleAlert;
  return (
    <div className={`notice notice-${tone}`}>
      <Icon size={18} />
      <div>{children}</div>
    </div>
  );
}

export function Progress({
  value,
  tone = "green",
}: {
  value: number;
  tone?: "green" | "amber" | "red";
}) {
  return (
    <div className="progress" aria-label={`${value}%`}>
      <span className={tone} style={{ width: `${value}%` }} />
    </div>
  );
}

export function EmptyState({ title, text }: { title: string; text: string }) {
  return (
    <div className="empty-state">
      <div className="empty-icon">
        <CircleAlert size={22} />
      </div>
      <h3>{title}</h3>
      <p>{text}</p>
    </div>
  );
}

export function statusTone(status: string): "red" | "amber" | "green" {
  if (status.includes("High") || status.includes("Outdated") || status === "Inactive") return "red";
  if (status.includes("Attention") || status.includes("Limited") || status.includes("Insufficient"))
    return "amber";
  return "green";
}

export function Field({
  label,
  required,
  error,
  children,
}: {
  label: string;
  required?: boolean;
  error?: string;
  children: ReactNode;
}) {
  return (
    <label className={`field ${error ? "has-error" : ""}`}>
      <span>
        {label}
        {required && <b>*</b>}
      </span>
      {children}
      {error && <em>{error}</em>}
    </label>
  );
}

export function InfoGrid({ items }: { items: Array<[string, string]> }) {
  return (
    <Card>
      <div className="info-grid">
        {items.map(([key, value]) => (
          <div key={key}>
            <span>{key}</span>
            <b>{value}</b>
          </div>
        ))}
      </div>
    </Card>
  );
}

export function Modal({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal">
        <div className="modal-head">
          <h2>{title}</h2>
          <button onClick={onClose} aria-label="Close dialog">
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
