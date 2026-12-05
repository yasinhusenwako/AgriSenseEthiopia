import { useState } from "react";
import {
  CircleAlert,
  Edit3,
  Eye,
  Filter,
  Leaf,
  Plus,
  Search,
  Store,
  Thermometer,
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
  Progress,
  SectionTitle,
  statusTone,
} from "../components/ui";
import { advisories, crops, markets, roleMeta, sources } from "../data/mockData";
import type { AdvisoryRecord, Crop, DataSource, Market, Role, User } from "../types";

export function CropsRoute() {
  const { role } = useApp();
  if (role === "admin") return <AdminTablePage type="crops" />;
  return (
    <div>
      <PageHeader
        eyebrow="Crop availability"
        title="Available crops"
        description="Illustrative quantities and locations for the currently monitored harvest network."
      />
      <div className="crop-grid">
        {crops.map((crop, index) => (
          <Card key={crop.id} className="crop-card">
            <div>
              <Leaf size={20} />
            </div>
            <span>{crop.pilot ? "Proposed pilot crop" : "Configured crop"}</span>
            <h2>{crop.name}</h2>
            <p>
              {crop.category} · {crop.varieties.join(", ")}
            </p>
            <dl>
              <div>
                <dt>Available quantity</dt>
                <dd>{[15.4, 10.7, 5.9, 3.2, 1.6][index]} tonnes</dd>
              </div>
              <div>
                <dt>Locations</dt>
                <dd>{[5, 4, 3, 2, 2][index]}</dd>
              </div>
            </dl>
          </Card>
        ))}
      </div>
    </div>
  );
}

export function AdminTablePage({ type }: { type: "users" | "crops" | "markets" }) {
  const { users, setUsers, notify } = useApp();
  const [modal, setModal] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All statuses");
  const [advanced, setAdvanced] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [localCrops, setLocalCrops] = useState<Crop[]>(crops);
  const [localMarkets, setLocalMarkets] = useState<Market[]>(markets);
  const [form, setForm] = useState({
    name: "",
    email: "",
    detail: "",
    status: "Active",
    role: "farmer",
  });

  const title = {
    users: "User management",
    crops: "Crop management",
    markets: "Market management",
  }[type];
  const desc = {
    users: "Manage demonstration users and account status without real authentication.",
    crops: "Configure supported crop categories, varieties, and proposed pilot crops.",
    markets: "Manage selected Ethiopian market records and sample coverage.",
  }[type];

  const query = search.toLowerCase();
  const filteredUsers = users.filter(
    (u) =>
      (statusFilter === "All statuses" || u.status === statusFilter) &&
      `${u.name} ${u.email}`.toLowerCase().includes(query),
  );
  const filteredCrops = localCrops.filter(
    (c) =>
      (statusFilter === "All statuses" || c.status === statusFilter) &&
      `${c.name} ${c.category}`.toLowerCase().includes(query),
  );
  const filteredMarkets = localMarkets.filter(
    (m) =>
      (statusFilter === "All statuses" || m.status === statusFilter) &&
      `${m.name} ${m.region}`.toLowerCase().includes(query),
  );
  const rowCount =
    type === "users"
      ? filteredUsers.length
      : type === "crops"
        ? filteredCrops.length
        : filteredMarkets.length;

  const openEditor = (row?: User | Crop | Market) => {
    setEditingId(row?.id || null);
    const detail = row
      ? "location" in row
        ? row.location
        : "category" in row
          ? row.category
          : row.region
      : "";
    setForm({
      name: row?.name || "",
      email: row && "email" in row ? row.email : "",
      detail,
      status: row?.status || "Active",
      role: row && "role" in row ? row.role : "farmer",
    });
    setModal(true);
  };

  const save = () => {
    if (!form.name.trim()) {
      notify("Name is required");
      return;
    }
    if (type === "users") {
      if (editingId) {
        setUsers((current) =>
          current.map((user) =>
            user.id === editingId
              ? {
                  ...user,
                  name: form.name,
                  email: form.email || user.email,
                  location: form.detail || user.location,
                  status: form.status as User["status"],
                  role: form.role as Role,
                }
              : user,
          ),
        );
      } else {
        setUsers((current) => [
          ...current,
          {
            id: `US-${100 + current.length + 1}`,
            name: form.name,
            email: form.email || "demo@example.demo",
            role: form.role as Role,
            location: form.detail || "Not specified",
            status: form.status as User["status"],
            registered: new Date().toISOString().slice(0, 10),
          },
        ]);
      }
    } else if (type === "crops") {
      if (editingId) {
        setLocalCrops((current) =>
          current.map((row) =>
            row.id === editingId
              ? {
                  ...row,
                  name: form.name,
                  category: form.detail,
                  status: form.status as Crop["status"],
                }
              : row,
          ),
        );
      } else {
        setLocalCrops((current) => [
          ...current,
          {
            id: `CR-${current.length + 1}`,
            name: form.name,
            category: form.detail || "Vegetable",
            varieties: ["Local variety"],
            status: form.status as Crop["status"],
          },
        ]);
      }
    } else if (editingId) {
      setLocalMarkets((current) =>
        current.map((row) =>
          row.id === editingId
            ? {
                ...row,
                name: form.name,
                region: form.detail,
                status: form.status as Market["status"],
              }
            : row,
        ),
      );
    } else {
      setLocalMarkets((current) => [
        ...current,
        {
          id: `MK-${current.length + 1}`,
          name: form.name,
          region: form.detail || "Ethiopia",
          status: form.status as Market["status"],
          records: 0,
        },
      ]);
    }
    notify(editingId ? "Demonstration record updated" : "Demonstration record added");
    setModal(false);
  };

  return (
    <div>
      <PageHeader
        eyebrow="Platform administration"
        title={title}
        description={desc}
        action={
          <button className="primary-button" onClick={() => openEditor()}>
            <Plus size={16} /> Add {type.slice(0, -1)}
          </button>
        }
      />
      <Card className="filter-card">
        <div className="filter-row">
          <label className="search-input">
            <Search size={16} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={`Search ${type}...`}
            />
          </label>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option>All statuses</option>
            <option>Active</option>
            <option>Inactive</option>
          </select>
          <button className="filter-button" onClick={() => setAdvanced(!advanced)}>
            <Filter size={16} /> {advanced ? "Hide options" : "More filters"}
          </button>
        </div>
        {advanced && (
          <div className="advanced-filters">
            <span>{rowCount} matching records</span>
            <button
              className="secondary-button"
              onClick={() => {
                setSearch("");
                setStatusFilter("All statuses");
              }}
            >
              Reset filters
            </button>
          </div>
        )}
      </Card>
      <Card className="table-card">
        <div className="table-scroll">
          {type === "users" ? (
            <table>
              <thead>
                <tr>
                  <th>User</th>
                  <th>Role</th>
                  <th>Location</th>
                  <th>Status</th>
                  <th>Registration</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((u) => (
                  <tr key={u.id}>
                    <td>
                      <b>{u.name}</b>
                      <small>{u.email}</small>
                    </td>
                    <td>
                      <Badge tone="blue">{roleMeta[u.role].label}</Badge>
                    </td>
                    <td>{u.location}</td>
                    <td>
                      <button
                        onClick={() => {
                          setUsers((list) =>
                            list.map((x) =>
                              x.id === u.id
                                ? { ...x, status: x.status === "Active" ? "Inactive" : "Active" }
                                : x,
                            ),
                          );
                          notify(`${u.name}'s demo status updated`);
                        }}
                      >
                        <Badge tone={statusTone(u.status)}>{u.status}</Badge>
                      </button>
                    </td>
                    <td>{u.registered}</td>
                    <td>
                      <button
                        className="table-action"
                        aria-label={`Edit ${u.name}`}
                        onClick={() => openEditor(u)}
                      >
                        <Edit3 size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : type === "crops" ? (
            <table>
              <thead>
                <tr>
                  <th>Crop</th>
                  <th>Category</th>
                  <th>Varieties</th>
                  <th>Pilot status</th>
                  <th>Status</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {filteredCrops.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <b>{c.name}</b>
                      <small>{c.id}</small>
                    </td>
                    <td>{c.category}</td>
                    <td>{c.varieties.join(", ")}</td>
                    <td>
                      {c.pilot ? (
                        <Badge tone="green">Initial pilot crop</Badge>
                      ) : (
                        <span>Configurable</span>
                      )}
                    </td>
                    <td>
                      <Badge tone={statusTone(c.status)}>{c.status}</Badge>
                    </td>
                    <td>
                      <button
                        className="table-action"
                        aria-label={`Edit ${c.name}`}
                        onClick={() => openEditor(c)}
                      >
                        <Edit3 size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Market</th>
                  <th>Region</th>
                  <th>Status</th>
                  <th>Price records</th>
                  <th>Coverage</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {filteredMarkets.map((m) => (
                  <tr key={m.id}>
                    <td>
                      <b>{m.name}</b>
                      <small>{m.id}</small>
                    </td>
                    <td>{m.region}</td>
                    <td>
                      <Badge tone={statusTone(m.status)}>{m.status}</Badge>
                    </td>
                    <td>{m.records}</td>
                    <td>
                      <Progress value={Math.min(m.records / 2, 100)} />
                    </td>
                    <td>
                      <button
                        className="table-action"
                        aria-label={`Edit ${m.name}`}
                        onClick={() => openEditor(m)}
                      >
                        <Edit3 size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        {rowCount === 0 && (
          <EmptyState title={`No matching ${type}`} text="Change the search or status filter." />
        )}
      </Card>
      {modal && (
        <Modal
          title={`${editingId ? "Edit" : "Add"} demonstration ${type.slice(0, -1)}`}
          onClose={() => setModal(false)}
        >
          <div className="form-grid">
            <Field label="Name" required>
              <input
                value={form.name}
                onChange={(e) => setForm((current) => ({ ...current, name: e.target.value }))}
                placeholder="Enter a name"
              />
            </Field>
            {type === "users" && (
              <>
                <Field label="Email" required>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm((current) => ({ ...current, email: e.target.value }))}
                    placeholder="name@example.demo"
                  />
                </Field>
                <Field label="Role">
                  <select
                    value={form.role}
                    onChange={(e) => setForm((current) => ({ ...current, role: e.target.value }))}
                  >
                    {Object.keys(roleMeta).map((r) => (
                      <option key={r} value={r}>
                        {roleMeta[r as Role].label}
                      </option>
                    ))}
                  </select>
                </Field>
              </>
            )}
            <Field label={type === "crops" ? "Category" : "Location / region"}>
              <input
                value={form.detail}
                onChange={(e) => setForm((current) => ({ ...current, detail: e.target.value }))}
              />
            </Field>
            <Field label="Status">
              <select
                value={form.status}
                onChange={(e) => setForm((current) => ({ ...current, status: e.target.value }))}
              >
                <option>Active</option>
                <option>Inactive</option>
              </select>
            </Field>
          </div>
          <div className="modal-actions">
            <button className="secondary-button" onClick={() => setModal(false)}>
              Cancel
            </button>
            <button className="primary-button" onClick={save}>
              Save record
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}

export function DataSourcesPage({ quality = false }: { quality?: boolean }) {
  const { notify } = useApp();
  const [localSources, setLocalSources] = useState(sources);
  const [selected, setSelected] = useState<DataSource | null>(null);
  const [adding, setAdding] = useState(false);

  return (
    <>
      <div>
        <PageHeader
          eyebrow="Data transparency"
          title={quality ? "Data quality dashboard" : "Data source management"}
          description={
            quality
              ? "Identify missing, outdated, synthetic, and insufficient information before interpretation."
              : "Review the origin, coverage, freshness, and completeness of demonstration information."
          }
          action={
            !quality ? (
              <button className="primary-button" onClick={() => setAdding(true)}>
                <Plus size={16} /> Add data source
              </button>
            ) : undefined
          }
        />
        {quality && (
          <div className="quality-summary">
            <Card>
              <span>Overall completeness</span>
              <b>74%</b>
              <Progress value={74} />
            </Card>
            <Card>
              <span>Missing values</span>
              <b className="red-text">28</b>
              <small>Across 18 records</small>
            </Card>
            <Card>
              <span>Outdated records</span>
              <b className="amber-text">14</b>
              <small>Over 30 days old</small>
            </Card>
            <Card>
              <span>Insufficient history</span>
              <b>2 markets</b>
              <small>Forecast unavailable</small>
            </Card>
          </div>
        )}
        <div className="badge-key">
          <span>Information labels:</span>
          <Badge tone="green">Observed Data</Badge>
          <Badge tone="blue">Synthetic Data</Badge>
          <Badge tone="purple">Estimated Value</Badge>
          <Badge tone="red">Outdated Data</Badge>
          <Badge tone="amber">Insufficient Data</Badge>
        </div>
        <Card className="table-card">
          <SectionTitle
            title={quality ? "Source-level quality review" : "Registered data sources"}
            subtitle="Coverage and status are illustrative"
          />
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Data source</th>
                  <th>Category</th>
                  <th>Crop coverage</th>
                  <th>Market coverage</th>
                  <th>Last updated</th>
                  <th>Completeness</th>
                  <th>Status</th>
                  {!quality && <th />}
                </tr>
              </thead>
              <tbody>
                {localSources.map((s) => (
                  <tr key={s.id}>
                    <td>
                      <b>{s.name}</b>
                      <small>{s.id}</small>
                    </td>
                    <td>{s.category}</td>
                    <td>{s.cropCoverage}</td>
                    <td>{s.marketCoverage}</td>
                    <td>{s.updated}</td>
                    <td>
                      <div className="completion">
                        <Progress
                          value={s.completeness}
                          tone={
                            s.completeness < 50 ? "red" : s.completeness < 80 ? "amber" : "green"
                          }
                        />
                        <span>{s.completeness}%</span>
                      </div>
                    </td>
                    <td>
                      <Badge
                        tone={
                          s.status === "Observed Data"
                            ? "green"
                            : s.status === "Synthetic Data"
                              ? "blue"
                              : s.status === "Outdated Data"
                                ? "red"
                                : "amber"
                        }
                      >
                        {s.status}
                      </Badge>
                    </td>
                    {!quality && (
                      <td>
                        <button
                          className="table-action"
                          aria-label={`Edit ${s.name}`}
                          onClick={() => setSelected(s)}
                        >
                          <Edit3 size={15} />
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
        {quality && (
          <div className="dashboard-grid half">
            <Card>
              <SectionTitle title="Sample quality alerts" />
              <div className="quality-alerts">
                <div>
                  <span className="red">
                    <CircleAlert size={16} />
                  </span>
                  <div>
                    <b>Outdated market prices</b>
                    <p>Kombolcha cabbage records have not been updated for 68 days.</p>
                  </div>
                </div>
                <div>
                  <span className="amber">
                    <Thermometer size={16} />
                  </span>
                  <div>
                    <b>Incomplete storage information</b>
                    <p>Five active records are missing temperature or humidity.</p>
                  </div>
                </div>
                <div>
                  <span className="blue">
                    <Store size={16} />
                  </span>
                  <div>
                    <b>Missing source information</b>
                    <p>Three estimated values require a named source.</p>
                  </div>
                </div>
              </div>
            </Card>
            <Card>
              <SectionTitle title="Synthetic vs observed records" />
              <div className="data-bars">
                <div>
                  <span>
                    Observed data <b>42%</b>
                  </span>
                  <Progress value={42} />
                </div>
                <div>
                  <span>
                    Synthetic demonstration <b>48%</b>
                  </span>
                  <Progress value={48} tone="amber" />
                </div>
                <div>
                  <span>
                    Estimated values <b>10%</b>
                  </span>
                  <Progress value={10} tone="red" />
                </div>
              </div>
              <Notice tone="blue">
                Synthetic records are useful for interface demonstration but must not be presented
                as verified evidence.
              </Notice>
            </Card>
          </div>
        )}
      </div>
      {(adding || selected) && (
        <Modal
          title={selected ? "Edit data source" : "Add data source"}
          onClose={() => {
            setAdding(false);
            setSelected(null);
          }}
        >
          <div className="form-grid">
            <Field label="Source name">
              <input defaultValue={selected?.name} placeholder="Source name" />
            </Field>
            <Field label="Data category">
              <select defaultValue={selected?.category || "Market prices"}>
                <option>Market prices</option>
                <option>Storage conditions</option>
                <option>Historical prices</option>
              </select>
            </Field>
            <Field label="Crop coverage">
              <input defaultValue={selected?.cropCoverage} placeholder="Tomato, Onion" />
            </Field>
            <Field label="Market coverage">
              <input defaultValue={selected?.marketCoverage} placeholder="Haramaya" />
            </Field>
            <Field label="Status">
              <select defaultValue={selected?.status || "Synthetic Data"}>
                <option>Observed Data</option>
                <option>Synthetic Data</option>
                <option>Outdated Data</option>
                <option>Insufficient Data</option>
              </select>
            </Field>
          </div>
          <div className="modal-actions">
            <button
              className="secondary-button"
              onClick={() => {
                setAdding(false);
                setSelected(null);
              }}
            >
              Cancel
            </button>
            <button
              className="primary-button"
              onClick={() => {
                if (adding) {
                  setLocalSources((current) => [
                    ...current,
                    {
                      id: `DS-0${current.length + 1}`,
                      name: "New demonstration source",
                      category: "Market prices",
                      cropCoverage: "Tomato, Onion",
                      marketCoverage: "Haramaya",
                      updated: new Date().toISOString().slice(0, 10),
                      completeness: 60,
                      status: "Synthetic Data",
                    },
                  ]);
                } else if (selected) {
                  setLocalSources((current) =>
                    current.map((source) =>
                      source.id === selected.id
                        ? {
                            ...source,
                            updated: new Date().toISOString().slice(0, 10),
                            completeness: Math.min(100, source.completeness + 5),
                          }
                        : source,
                    ),
                  );
                }
                notify(selected ? "Data source updated" : "Data source added");
                setAdding(false);
                setSelected(null);
              }}
            >
              Save source
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}

type PersonSummaryRow = {
  id: string;
  name: string;
  location: string;
  batches: number;
  quantity: string;
  attention: "Follow-up" | "Urgent" | "Stable" | "Active";
};

const peopleRows: PersonSummaryRow[] = [
  {
    id: "MB-01",
    name: "Abebe Bekele",
    location: "Haramaya",
    batches: 8,
    quantity: "6,420 kg",
    attention: "Follow-up",
  },
  {
    id: "MB-02",
    name: "Fatuma Ali",
    location: "Dire Dawa",
    batches: 5,
    quantity: "4,180 kg",
    attention: "Urgent",
  },
  {
    id: "MB-03",
    name: "Ahmed Nur",
    location: "Harar",
    batches: 4,
    quantity: "3,920 kg",
    attention: "Stable",
  },
];

export function PeoplePage({ type }: { type: "members" | "farmers" | "advisories" | "roles" }) {
  const { notify } = useApp();
  const [localAdvisories, setLocalAdvisories] = useState<AdvisoryRecord[]>(advisories);
  const [selectedAdvisory, setSelectedAdvisory] = useState<AdvisoryRecord | null>(null);
  const [selectedPerson, setSelectedPerson] = useState<PersonSummaryRow | null>(null);
  const [adding, setAdding] = useState(false);

  const title = {
    members: "Cooperative members",
    farmers: "Assigned farmers",
    advisories: "Advisory records",
    roles: "Role management",
  }[type];

  const description =
    type === "advisories"
      ? "Record and track practical post-harvest guidance provided to farmers."
      : type === "roles"
        ? "Review the four official system roles and their demonstration account coverage."
        : "Review people, contributions, active batches, and current attention needs.";

  const roleRows: PersonSummaryRow[] = (Object.keys(roleMeta) as Role[]).map((key, index) => ({
    id: `RL-0${index + 1}`,
    name: roleMeta[key].label,
    location: "System role",
    batches: [196, 38, 24, 10][index],
    quantity: "Configured",
    attention: "Active",
  }));

  const personList = type === "roles" ? roleRows : peopleRows;

  return (
    <>
      <div>
        <PageHeader
          eyebrow="People & support"
          title={title}
          description={description}
          action={
            type === "advisories" ? (
              <button className="primary-button" onClick={() => setAdding(true)}>
                <Plus size={16} /> Record advisory
              </button>
            ) : undefined
          }
        />
        <Card className="table-card">
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  {type === "advisories" ? (
                    <>
                      <th>Record</th>
                      <th>Farmer</th>
                      <th>Batch</th>
                      <th>Date</th>
                      <th>Recommendation</th>
                      <th>Status</th>
                      <th />
                    </>
                  ) : (
                    <>
                      <th>Name</th>
                      <th>Location / type</th>
                      <th>{type === "roles" ? "Demo accounts" : "Active batches"}</th>
                      <th>{type === "roles" ? "Configuration" : "Total quantity"}</th>
                      <th>Status</th>
                      <th />
                    </>
                  )}
                </tr>
              </thead>
              <tbody>
                {type === "advisories"
                  ? localAdvisories.map((r) => (
                      <tr key={r.id}>
                        <td>
                          <b>{r.id}</b>
                        </td>
                        <td>{r.farmer}</td>
                        <td>{r.batch}</td>
                        <td>{r.date}</td>
                        <td>{r.topic}</td>
                        <td>
                          <Badge tone={r.status === "Follow-up" ? "amber" : "green"}>
                            {r.status}
                          </Badge>
                        </td>
                        <td>
                          <button
                            className="table-action"
                            aria-label={`View ${r.id}`}
                            onClick={() => setSelectedAdvisory(r)}
                          >
                            <Eye size={15} />
                          </button>
                        </td>
                      </tr>
                    ))
                  : personList.map((r) => (
                      <tr key={r.id}>
                        <td>
                          <b>{r.name}</b>
                          <small>{r.id}</small>
                        </td>
                        <td>{r.location}</td>
                        <td>{r.batches}</td>
                        <td>{r.quantity}</td>
                        <td>
                          <Badge
                            tone={
                              r.attention === "Urgent"
                                ? "red"
                                : r.attention === "Follow-up"
                                  ? "amber"
                                  : "green"
                            }
                          >
                            {r.attention}
                          </Badge>
                        </td>
                        <td>
                          <button
                            className="table-action"
                            aria-label={`View ${r.name}`}
                            onClick={() => setSelectedPerson(r)}
                          >
                            <Eye size={15} />
                          </button>
                        </td>
                      </tr>
                    ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
      {selectedAdvisory && (
        <Modal title={selectedAdvisory.id} onClose={() => setSelectedAdvisory(null)}>
          <InfoGrid
            items={[
              ["Farmer", selectedAdvisory.farmer],
              ["Batch", selectedAdvisory.batch],
              ["Date", selectedAdvisory.date],
              ["Recommendation", selectedAdvisory.topic],
              ["Status", selectedAdvisory.status],
            ]}
          />
          <div className="modal-actions">
            <button className="primary-button" onClick={() => setSelectedAdvisory(null)}>
              Close
            </button>
          </div>
        </Modal>
      )}
      {selectedPerson && (
        <Modal title={selectedPerson.name} onClose={() => setSelectedPerson(null)}>
          <InfoGrid
            items={[
              ["Name", selectedPerson.name],
              ["Location / type", selectedPerson.location],
              ["Active batches / accounts", String(selectedPerson.batches)],
              ["Quantity / configuration", selectedPerson.quantity],
              ["Status", selectedPerson.attention],
            ]}
          />
          <div className="modal-actions">
            <button className="primary-button" onClick={() => setSelectedPerson(null)}>
              Close
            </button>
          </div>
        </Modal>
      )}
      {adding && (
        <Modal title="Record advisory recommendation" onClose={() => setAdding(false)}>
          <div className="form-grid">
            <Field label="Farmer">
              <select>
                <option>Abebe Bekele</option>
                <option>Fatuma Ali</option>
              </select>
            </Field>
            <Field label="Harvest batch">
              <select>
                <option>HB-2025-041</option>
                <option>HB-2025-039</option>
              </select>
            </Field>
            <Field label="Recommendation">
              <textarea defaultValue="Review storage conditions and prioritize suitable market options." />
            </Field>
            <Field label="Status">
              <select>
                <option>Follow-up</option>
                <option>Completed</option>
              </select>
            </Field>
          </div>
          <div className="modal-actions">
            <button className="secondary-button" onClick={() => setAdding(false)}>
              Cancel
            </button>
            <button
              className="primary-button"
              onClick={() => {
                setLocalAdvisories((current) => [
                  {
                    id: `AD-${89 + current.length}`,
                    farmer: "Abebe Bekele",
                    batch: "HB-2025-041",
                    date: new Date().toISOString().slice(0, 10),
                    topic: "Review storage conditions and prioritize suitable market options.",
                    status: "Follow-up",
                  },
                  ...current,
                ]);
                notify("Advisory record added");
                setAdding(false);
              }}
            >
              Save advisory
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
