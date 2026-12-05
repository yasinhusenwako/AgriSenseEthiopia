import { useState } from "react";
import { Check } from "lucide-react";
import { useApp } from "../app/context";
import { Badge, Card, Field, InfoGrid, PageHeader, SectionTitle } from "../components/ui";
import { roleMeta } from "../data/mockData";

const notificationOptions = [
  "Post-harvest risk alerts",
  "Storage information reminders",
  "Market price updates",
  "Weekly report summary",
];

export function ProfilePage({ settings = false }: { settings?: boolean }) {
  const { role, notify } = useApp();
  const meta = roleMeta[role];
  const [saved, setSaved] = useState(false);

  return (
    <div>
      <PageHeader
        eyebrow="Account preferences"
        title={settings ? "Application settings" : "My profile"}
        description={
          settings
            ? "Configure demonstration language, display, notifications, and application preferences."
            : "Manage your frontend-only profile and notification preferences."
        }
      />
      <div className="profile-layout">
        <Card className="profile-card">
          <div className="profile-avatar">
            {meta.name
              .split(" ")
              .map((x) => x[0])
              .join("")}
          </div>
          <h2>{meta.name}</h2>
          <p>{meta.label}</p>
          <Badge tone="green">Demo account</Badge>
          <div>
            <span>Location</span>
            <b>{meta.location}</b>
          </div>
          <div>
            <span>Account type</span>
            <b>Frontend demonstration</b>
          </div>
        </Card>
        <div className="profile-main">
          <Card>
            <SectionTitle
              title={settings ? "General settings" : "Profile information"}
              subtitle="Changes remain in this browser session"
            />
            <div className="form-grid">
              <Field label="Full name">
                <input defaultValue={meta.name} />
              </Field>
              <Field label="Email">
                <input defaultValue={`${meta.name.toLowerCase().replace(" ", ".")}@example.demo`} />
              </Field>
              <Field label="Role">
                <input value={meta.label} disabled />
              </Field>
              <Field label="Location">
                <input defaultValue={meta.location} />
              </Field>
              {settings && (
                <>
                  <Field label="Language">
                    <select>
                      <option>English</option>
                      <option>Amharic (demonstration)</option>
                      <option>Afaan Oromo (demonstration)</option>
                    </select>
                  </Field>
                  <Field label="Display density">
                    <select>
                      <option>Comfortable</option>
                      <option>Compact</option>
                    </select>
                  </Field>
                </>
              )}
            </div>
          </Card>
          <Card>
            <SectionTitle
              title="Notification preferences"
              subtitle="Choose which demonstration alerts to display"
            />
            <div className="toggle-list">
              {notificationOptions.map((option, i) => (
                <label key={option}>
                  <div>
                    <b>{option}</b>
                    <span>
                      {i === 0
                        ? "Important condition-based notices"
                        : "Optional prototype notification"}
                    </span>
                  </div>
                  <input type="checkbox" defaultChecked={i < 3} />
                  <i />
                </label>
              ))}
            </div>
          </Card>
          {settings && (
            <Card>
              <SectionTitle title="Application information" />
              <InfoGrid
                items={[
                  ["Application", "AgriSense Ethiopia"],
                  ["Version", "Frontend prototype 1.0"],
                  ["Data mode", "Local illustrative records"],
                  ["External integrations", "None"],
                  ["Machine learning", "Not connected"],
                  ["Last interface update", "22 May 2025"],
                ]}
              />
            </Card>
          )}
          <div className="form-actions">
            <button
              className="primary-button"
              onClick={() => {
                setSaved(true);
                notify("Preferences saved for this session");
              }}
            >
              <Check size={16} />
              {saved ? "Saved" : "Save changes"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
