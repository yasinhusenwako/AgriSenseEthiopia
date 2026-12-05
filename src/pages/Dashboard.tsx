import { Link } from "react-router";
import {
  AlertTriangle,
  ArrowRight,
  Boxes,
  Building2,
  CircleDollarSign,
  ClipboardCheck,
  Leaf,
  MapPin,
  Sprout,
  Store,
  UserCheck,
  Users,
  Warehouse,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useApp } from "../app/context";
import { advisories, priceTrend, roleMeta, users } from "../data/mockData";
import { formatRisk } from "../lib/risk";
import { Badge, Card, PageHeader, Progress, SectionTitle, StatCard } from "../components/ui";
import type { Role } from "../types";

const dashboardConfig: Record<
  Role,
  {
    eyebrow: string;
    title: string;
    description: string;
    stats: {
      label: string;
      value: string;
      detail: string;
      icon: typeof Boxes;
      tone?: "green" | "amber" | "red" | "blue";
    }[];
  }
> = {
  farmer: {
    eyebrow: "My farm overview",
    title: "Welcome back, Abebe!",
    description: "Here’s your harvest overview and the information that needs your attention.",
    stats: [
      { label: "Total harvest batches", value: "8", detail: "+2 this month", icon: Boxes },
      { label: "Total harvest quantity", value: "6,420 kg", detail: "+12.4%", icon: Sprout },
      {
        label: "Batches requiring attention",
        value: "2",
        detail: "Review now",
        icon: AlertTriangle,
        tone: "amber",
      },
      {
        label: "Average estimated risk",
        value: "38%",
        detail: "Illustrative",
        icon: ClipboardCheck,
        tone: "blue",
      },
    ],
  },
  cooperative: {
    eyebrow: "Babile Growers Cooperative",
    title: "Cooperative command center",
    description:
      "Monitor member contributions, collective storage conditions, and market readiness.",
    stats: [
      { label: "Registered members", value: "126", detail: "+8 this quarter", icon: Users },
      { label: "Total harvest quantity", value: "48.6 t", detail: "+9.8%", icon: Sprout },
      { label: "Active harvest batches", value: "34", detail: "Across 5 crops", icon: Boxes },
      {
        label: "Batches requiring attention",
        value: "7",
        detail: "2 high priority",
        icon: AlertTriangle,
        tone: "amber",
      },
    ],
  },
  extension: {
    eyebrow: "East Hararghe service area",
    title: "Farmer support overview",
    description: "Prioritize field support using current harvest, storage, and risk information.",
    stats: [
      { label: "Assigned farmers", value: "42", detail: "+3 this month", icon: UserCheck },
      { label: "Monitored harvest batches", value: "68", detail: "54 active", icon: Boxes },
      {
        label: "High-risk batches",
        value: "6",
        detail: "Needs review",
        icon: AlertTriangle,
        tone: "red",
      },
      {
        label: "Farmers requiring attention",
        value: "9",
        detail: "3 urgent",
        icon: Users,
        tone: "amber",
      },
    ],
  },
  admin: {
    eyebrow: "Platform administration",
    title: "System overview",
    description:
      "Monitor platform records, coverage, user activity, and demonstration data quality.",
    stats: [
      { label: "Registered users", value: "268", detail: "+18 this month", icon: Users },
      { label: "Total farmers", value: "196", detail: "69% of users", icon: Sprout },
      { label: "Harvest batches", value: "418", detail: "+42 this month", icon: Boxes },
      { label: "Registered markets", value: "6", detail: "5 regions", icon: Store },
      { label: "Supported crops", value: "5", detail: "2 pilot crops", icon: Leaf, tone: "blue" },
      {
        label: "Data quality alerts",
        value: "12",
        detail: "4 critical",
        icon: AlertTriangle,
        tone: "amber",
      },
    ],
  },
};

const cropData = [
  { name: "Tomato", value: 42, color: "#15803d" },
  { name: "Onion", value: 29, color: "#eab308" },
  { name: "Potato", value: 16, color: "#86a88f" },
  { name: "Other", value: 13, color: "#d7e4da" },
];
export function Dashboard() {
  const { role } = useApp();
  const config = dashboardConfig[role];
  const action =
    role === "farmer" || role === "cooperative" ? (
      <Link to="/app/register-batch" className="primary-button">
        Register batch <ArrowRight size={16} />
      </Link>
    ) : role === "extension" ? (
      <Link to="/app/farmers" className="primary-button">
        Review assigned farmers <ArrowRight size={16} />
      </Link>
    ) : (
      <Link to="/app/data-quality" className="primary-button">
        Review data quality <ArrowRight size={16} />
      </Link>
    );
  return (
    <div>
      <PageHeader
        eyebrow={config.eyebrow}
        title={config.title}
        description={config.description}
        action={action}
      />
      <div className={`stats-grid ${role === "admin" ? "stats-six" : ""}`}>
        {config.stats.map((stat) => (
          <StatCard key={stat.label} {...stat} icon={<stat.icon size={20} />} />
        ))}
      </div>
      {role === "farmer" && <FarmerDashboard />}
      {role === "cooperative" && <CooperativeDashboard />}
      {role === "extension" && <ExtensionDashboard />}
      {role === "admin" && <AdminDashboard />}
    </div>
  );
}

function MarketChart({ title = "Illustrative tomato price trend" }: { title?: string }) {
  return (
    <Card className="chart-card">
      <SectionTitle
        title={title}
        subtitle="ETB/kg · Synthetic sample records, May 2025"
        action={<Link to="/app/market">View market intelligence</Link>}
      />
      <div className="chart-wrap">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={priceTrend} margin={{ top: 10, right: 8, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="greenFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#15803d" stopOpacity={0.22} />
                <stop offset="95%" stopColor="#15803d" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="#e8eee9" vertical={false} />
            <XAxis
              dataKey="date"
              tickLine={false}
              axisLine={false}
              tick={{ fill: "#718078", fontSize: 11 }}
            />
            <YAxis tickLine={false} axisLine={false} tick={{ fill: "#718078", fontSize: 11 }} />
            <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #dfe8e1" }} />
            <Area
              type="monotone"
              dataKey="Haramaya"
              stroke="#15803d"
              strokeWidth={2.5}
              fill="url(#greenFill)"
            />
            <Area
              type="monotone"
              dataKey="Babile"
              stroke="#eab308"
              strokeWidth={2}
              fill="transparent"
            />
            <Legend iconType="circle" wrapperStyle={{ fontSize: 11 }} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}

function BatchList({ cooperative = false }: { cooperative?: boolean }) {
  const { batches } = useApp();
  return (
    <Card className="table-card">
      <SectionTitle
        title={cooperative ? "Member harvest contributions" : "Recent harvest batches"}
        subtitle="Latest active records"
        action={<Link to="/app/batches">View all</Link>}
      />
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Batch</th>
              <th>Crop / owner</th>
              <th>Quantity</th>
              <th>Risk</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {batches.slice(0, 4).map((batch) => (
              <tr key={batch.id}>
                <td>
                  <Link to={`/app/batches/${batch.id}`} className="table-link">
                    {batch.id}
                  </Link>
                  <small>{batch.location}</small>
                </td>
                <td>
                  <b>{batch.crop}</b>
                  <small>{cooperative ? batch.owner : batch.variety}</small>
                </td>
                <td>{batch.quantity.toLocaleString()} kg</td>
                <td>
                  <div className="risk-cell">
                    <Progress
                      value={batch.risk}
                      tone={batch.risk > 70 ? "red" : batch.risk > 45 ? "amber" : "green"}
                    />
                    <span>{formatRisk(batch.risk)}</span>
                  </div>
                </td>
                <td>
                  <Badge
                    tone={
                      batch.status === "High risk"
                        ? "red"
                        : batch.status === "Attention"
                          ? "amber"
                          : "green"
                    }
                  >
                    {batch.status}
                  </Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

function FarmerDashboard() {
  return (
    <>
      <div className="dashboard-grid two-one">
        <MarketChart />
        <Card>
          <SectionTitle title="Storage condition summary" subtitle="Latest manual records" />
          <div className="condition-score">
            <div>
              <Warehouse size={23} />
              <span>
                <b>3 of 4</b>
                <small>records complete</small>
              </span>
            </div>
            <strong>75%</strong>
          </div>
          <div className="mini-metrics">
            <div>
              <span>Average duration</span>
              <b>5.3 days</b>
            </div>
            <div>
              <span>Records outdated</span>
              <b className="amber-text">1</b>
            </div>
            <div>
              <span>Missing temperature</span>
              <b className="red-text">1</b>
            </div>
          </div>
          <Link className="secondary-button full" to="/app/storage">
            Review storage records <ArrowRight size={15} />
          </Link>
        </Card>
      </div>
      <div className="dashboard-grid two-one">
        <BatchList />
        <Card className="attention-card">
          <SectionTitle title="Risk alerts" subtitle="Illustrative condition-based signals" />
          <div className="alert-item high">
            <AlertTriangle size={18} />
            <div>
              <b>HB-2025-039 · High</b>
              <p>High temperature and missing humidity record.</p>
            </div>
          </div>
          <div className="alert-item medium">
            <AlertTriangle size={18} />
            <div>
              <b>HB-2025-041 · Medium</b>
              <p>Storage duration approaching 5 days.</p>
            </div>
          </div>
          <Link to="/app/risk">
            Review risk assessment <ArrowRight size={14} />
          </Link>
        </Card>
      </div>
    </>
  );
}

function CooperativeDashboard() {
  return (
    <>
      <div className="dashboard-grid two-one">
        <BatchList cooperative />
        <Card>
          <SectionTitle title="Crop distribution" subtitle="Current cooperative quantity" />
          <div className="pie-wrap">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={cropData}
                  innerRadius={58}
                  outerRadius={82}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {cropData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="pie-center">
              <b>48.6</b>
              <span>tonnes</span>
            </div>
          </div>
          <div className="legend-list">
            {cropData.map((item) => (
              <div key={item.name}>
                <i style={{ background: item.color }} />
                <span>{item.name}</span>
                <b>{item.value}%</b>
              </div>
            ))}
          </div>
        </Card>
      </div>
      <div className="dashboard-grid half">
        <MarketChart title="Cooperative market comparison" />
        <Card>
          <SectionTitle title="Storage & risk overview" subtitle="Across 34 active batches" />
          <div className="risk-overview">
            <div className="low">
              <b>21</b>
              <span>Low risk</span>
            </div>
            <div className="medium">
              <b>8</b>
              <span>Medium risk</span>
            </div>
            <div className="high">
              <b>5</b>
              <span>High risk</span>
            </div>
          </div>
          <div className="callout">
            <Building2 size={20} />
            <div>
              <b>Member contribution report ready</b>
              <p>Tomato volume is 14% above the previous demonstration period.</p>
            </div>
          </div>
        </Card>
      </div>
    </>
  );
}

function ExtensionDashboard() {
  return (
    <>
      <div className="dashboard-grid two-one">
        <Card className="table-card">
          <SectionTitle
            title="Assigned farmers"
            subtitle="Prioritized by current attention level"
            action={<Link to="/app/farmers">View all</Link>}
          />
          <div className="farmer-list">
            {users
              .filter((u) => u.role === "farmer")
              .concat(users.filter((u) => u.role === "farmer"))
              .slice(0, 4)
              .map((u, i) => (
                <div key={`${u.id}${i}`}>
                  <div className="avatar green">
                    {u.name
                      .split(" ")
                      .map((x) => x[0])
                      .join("")}
                  </div>
                  <div>
                    <b>{u.name}</b>
                    <span>
                      <MapPin size={12} />
                      {u.location}
                    </span>
                  </div>
                  <Badge tone={i === 1 ? "red" : i === 0 ? "amber" : "green"}>
                    {i === 1 ? "Urgent" : i === 0 ? "Follow-up" : "Stable"}
                  </Badge>
                </div>
              ))}
          </div>
        </Card>
        <Card>
          <SectionTitle title="Crop risk distribution" subtitle="68 monitored batches" />
          <div className="chart-wrap small">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={[
                  { name: "Tomato", low: 12, medium: 8, high: 4 },
                  { name: "Onion", low: 18, medium: 5, high: 1 },
                  { name: "Potato", low: 11, medium: 6, high: 3 },
                ]}
              >
                <CartesianGrid stroke="#e8eee9" vertical={false} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 11 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="low" stackId="a" fill="#22c55e" />
                <Bar dataKey="medium" stackId="a" fill="#f59e0b" />
                <Bar dataKey="high" stackId="a" fill="#dc2626" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
      <div className="dashboard-grid half">
        <Card>
          <SectionTitle title="Recent advisory activity" subtitle="Practical support records" />
          <div className="activity-list">
            {advisories.map((a) => (
              <div key={a.id}>
                <span className="activity-icon">
                  <ClipboardCheck size={16} />
                </span>
                <div>
                  <b>{a.farmer}</b>
                  <p>{a.topic}</p>
                  <small>
                    {a.date} · {a.batch}
                  </small>
                </div>
                <Badge tone={a.status === "Follow-up" ? "amber" : "green"}>{a.status}</Badge>
              </div>
            ))}
          </div>
        </Card>
        <MarketChart title="Agricultural market information" />
      </div>
    </>
  );
}

function AdminDashboard() {
  const roles = [
    { name: "Farmers", value: 196 },
    { name: "Cooperatives", value: 38 },
    { name: "Extension", value: 24 },
    { name: "Admins", value: 10 },
  ];
  return (
    <>
      <div className="dashboard-grid half">
        <Card>
          <SectionTitle title="User distribution by role" subtitle="268 demonstration accounts" />
          <div className="chart-wrap">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={roles}>
                <CartesianGrid stroke="#e8eee9" vertical={false} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10 }} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip />
                <Bar dataKey="value" fill="#15803d" radius={[6, 6, 0, 0]} barSize={28} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card>
          <SectionTitle
            title="Data quality alerts"
            subtitle="Records requiring administrative review"
            action={<Link to="/app/data-quality">Open dashboard</Link>}
          />
          <div className="quality-alerts">
            <div>
              <span className="red">
                <AlertTriangle size={16} />
              </span>
              <div>
                <b>4 sources have outdated records</b>
                <p>Last updated more than 30 days ago</p>
              </div>
            </div>
            <div>
              <span className="amber">
                <Warehouse size={16} />
              </span>
              <div>
                <b>18 incomplete storage records</b>
                <p>Missing temperature or humidity fields</p>
              </div>
            </div>
            <div>
              <span className="blue">
                <CircleDollarSign size={16} />
              </span>
              <div>
                <b>2 markets have insufficient history</b>
                <p>Forecast demonstration unavailable</p>
              </div>
            </div>
          </div>
        </Card>
      </div>
      <div className="dashboard-grid two-one">
        <Card className="table-card">
          <SectionTitle
            title="Recent user registrations"
            subtitle="Latest demonstration accounts"
            action={<Link to="/app/users">Manage users</Link>}
          />
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>User</th>
                  <th>Role</th>
                  <th>Location</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td>
                      <b>{u.name}</b>
                      <small>{u.email}</small>
                    </td>
                    <td className="capitalize">{roleMeta[u.role].label}</td>
                    <td>{u.location}</td>
                    <td>
                      <Badge tone={u.status === "Active" ? "green" : "gray"}>{u.status}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
        <Card>
          <SectionTitle title="Platform records" subtitle="Coverage overview" />
          <div className="record-metrics">
            <div>
              <Store />
              <span>
                <b>6 markets</b>
                <small>770 price records</small>
              </span>
            </div>
            <div>
              <Leaf />
              <span>
                <b>5 crops</b>
                <small>9 configured varieties</small>
              </span>
            </div>
            <div>
              <Warehouse />
              <span>
                <b>214 storage records</b>
                <small>78% complete</small>
              </span>
            </div>
            <div>
              <Building2 />
              <span>
                <b>12 data sources</b>
                <small>4 need review</small>
              </span>
            </div>
          </div>
        </Card>
      </div>
    </>
  );
}
