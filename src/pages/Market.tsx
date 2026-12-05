import { useState } from "react";
import { ArrowRight, CalendarDays, Check, Download, Leaf, MapPin, Search } from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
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
  Progress,
  SectionTitle,
  statusTone,
} from "../components/ui";
import { crops, markets, offers, prices, priceTrend } from "../data/mockData";
import { downloadCsv } from "../lib/download";
import type { MarketOffer, MarketPrice } from "../types";

const comparisonData = [
  { market: "Addis Ababa", avg: 48, high: 54, low: 42 },
  { market: "Dire Dawa", avg: 43, high: 47, low: 38 },
  { market: "Harar", avg: 41, high: 45, low: 36 },
  { market: "Haramaya", avg: 38, high: 42, low: 33 },
  { market: "Babile", avg: 35, high: 39, low: 31 },
];

const comparisonMarkets = ["Haramaya", "Dire Dawa", "Babile", "Harar", "Addis Ababa"];

const forecastSeries = [
  { d: "May 01", actual: 31 },
  { d: "May 05", actual: 33 },
  { d: "May 09", actual: 32 },
  { d: "May 13", actual: 36 },
  { d: "May 17", actual: 38 },
  { d: "May 21", actual: 40, estimate: 40, low: 40, high: 40 },
  { d: "May 25", estimate: 41, low: 37, high: 45 },
  { d: "May 29", estimate: 43, low: 37, high: 49 },
  { d: "Jun 02", estimate: 42, low: 34, high: 50 },
];

const priceDistribution = [
  { range: "25–30", records: 3 },
  { range: "31–35", records: 7 },
  { range: "36–40", records: 12 },
  { range: "41–45", records: 8 },
  { range: "46+", records: 4 },
];

export function MarketPage() {
  const [crop, setCrop] = useState("Tomato");
  const [market, setMarket] = useState("All markets");
  const [endDate, setEndDate] = useState("2025-05-21");
  const [period, setPeriod] = useState("Daily prices");

  const filtered = prices.filter(
    (p) =>
      (crop === "All crops" || p.crop === crop) &&
      (market === "All markets" || p.market === market) &&
      p.date <= endDate,
  );
  const values = filtered.map((p) => p.price);
  const avg = values.length ? Math.round(values.reduce((a, b) => a + b, 0) / values.length) : 0;

  return (
    <div>
      <PageHeader
        eyebrow="Illustrative market intelligence"
        title="Agricultural market prices"
        description="Explore dated sample price records with clear source and status labels."
        action={
          <button
            className="secondary-button"
            onClick={() =>
              downloadCsv(
                "agrisense-market-prices.csv",
                ["Crop", "Market", "Date", "ETB per kg", "Source", "Status"],
                filtered.map((p) => [p.crop, p.market, p.date, p.price, p.source, p.status]),
              )
            }
          >
            <Download size={15} /> Export table
          </button>
        }
      />
      <Card className="filter-card">
        <div className="filter-row">
          <select value={crop} onChange={(e) => setCrop(e.target.value)}>
            <option>All crops</option>
            {crops.map((c) => (
              <option key={c.id}>{c.name}</option>
            ))}
          </select>
          <select value={market} onChange={(e) => setMarket(e.target.value)}>
            <option>All markets</option>
            {markets.map((m) => (
              <option key={m.id}>{m.name}</option>
            ))}
          </select>
          <label className="compact-date">
            <CalendarDays size={16} />
            <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
          </label>
          <select value={period} onChange={(e) => setPeriod(e.target.value)}>
            <option>Daily prices</option>
            <option>Weekly average</option>
          </select>
        </div>
      </Card>
      <div className="market-stats">
        <Card>
          <span>Latest recorded price</span>
          <b>
            {values[0] || 0} <small>ETB/kg</small>
          </b>
          <em>21 May 2025</em>
        </Card>
        <Card>
          <span>Average price</span>
          <b>
            {avg} <small>ETB/kg</small>
          </b>
          <em>Selected period</em>
        </Card>
        <Card>
          <span>Highest price</span>
          <b>
            {values.length ? Math.max(...values) : 0} <small>ETB/kg</small>
          </b>
          <em>Illustrative record</em>
        </Card>
        <Card>
          <span>Lowest price</span>
          <b>
            {values.length ? Math.min(...values) : 0} <small>ETB/kg</small>
          </b>
          <em>Illustrative record</em>
        </Card>
      </div>
      <div className="dashboard-grid two-one">
        <Card>
          <SectionTitle
            title="Historical market-price trend"
            subtitle="Tomato · ETB/kg · Synthetic sample information"
          />
          <div className="chart-wrap large">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={priceTrend} margin={{ left: -16 }}>
                <defs>
                  <linearGradient id="priceArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#15803d" stopOpacity=".3" />
                    <stop offset="1" stopColor="#15803d" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#e8eee9" vertical={false} />
                <XAxis dataKey="date" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip />
                <Area dataKey="Haramaya" stroke="#15803d" strokeWidth={3} fill="url(#priceArea)" />
                <Area dataKey="Dire Dawa" stroke="#d99f08" strokeWidth={2} fill="transparent" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card>
          <SectionTitle title="Price distribution" subtitle="Selected sample records" />
          <div className="chart-wrap large">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={priceDistribution}>
                <CartesianGrid stroke="#e8eee9" vertical={false} />
                <XAxis dataKey="range" axisLine={false} tickLine={false} tick={{ fontSize: 10 }} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip />
                <Bar dataKey="records" fill="#15803d" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
      <MarketPriceTable rows={filtered} />
      <Notice tone="blue">
        <b>Sample information:</b> Prices shown are illustrative frontend records, not verified
        current market prices. Always check the date, source, and status before interpretation.
      </Notice>
    </div>
  );
}

export function MarketPriceTable({
  rows = prices,
  compact = false,
}: {
  rows?: MarketPrice[];
  compact?: boolean;
}) {
  return (
    <Card className="table-card">
      <SectionTitle
        title="Historical price records"
        subtitle="Every record includes a date, source, and information status"
      />
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Crop</th>
              <th>Market</th>
              <th>Date</th>
              <th>Price</th>
              <th>Unit</th>
              <th>Data source</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.slice(0, compact ? 4 : 20).map((p) => (
              <tr key={p.id}>
                <td>
                  <b>{p.crop}</b>
                </td>
                <td>{p.market}</td>
                <td>{p.date}</td>
                <td>
                  <b>{p.price} ETB</b>
                </td>
                <td>kg</td>
                <td>{p.source}</td>
                <td>
                  <Badge tone={p.status === "Estimated" ? "purple" : "blue"}>{p.status}</Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

export function MarketComparisonPage() {
  const [crop, setCrop] = useState("Tomato");
  const [selectedMarkets, setSelectedMarkets] = useState(comparisonMarkets);
  const [dateRange, setDateRange] = useState("2025-05-01");

  const visibleData = comparisonData.filter((item) => selectedMarkets.includes(item.market));

  return (
    <div>
      <PageHeader
        eyebrow="Recorded sample comparison"
        title="Compare markets"
        description="Compare selected crops across Ethiopian markets using clearly dated illustrative records."
      />
      <Card className="comparison-controls">
        <div>
          <label className="field">
            <span>Crop</span>
            <select value={crop} onChange={(e) => setCrop(e.target.value)}>
              <option>Tomato</option>
              <option>Onion</option>
              <option>Potato</option>
            </select>
          </label>
          <label className="field markets-field">
            <span>Markets</span>
            <div>
              {comparisonMarkets.map((m) => (
                <button
                  type="button"
                  key={m}
                  className={selectedMarkets.includes(m) ? "selected" : ""}
                  onClick={() =>
                    setSelectedMarkets((current) =>
                      current.includes(m) ? current.filter((item) => item !== m) : [...current, m],
                    )
                  }
                >
                  {m}
                  {selectedMarkets.includes(m) && <Check size={12} />}
                </button>
              ))}
            </div>
          </label>
          <label className="field">
            <span>Start date</span>
            <input type="date" value={dateRange} onChange={(e) => setDateRange(e.target.value)} />
          </label>
        </div>
      </Card>
      <div className="comparison-summary">
        <Card>
          <span>Highest average</span>
          <b>Addis Ababa</b>
          <em>48 ETB/kg</em>
        </Card>
        <Card>
          <span>Lowest average</span>
          <b>Babile</b>
          <em>35 ETB/kg</em>
        </Card>
        <Card>
          <span>Average difference</span>
          <b>13 ETB/kg</b>
          <em>Illustrative spread</em>
        </Card>
      </div>
      <Card>
        <SectionTitle
          title={`${crop} average price by market`}
          subtitle={`ETB/kg · Synthetic sample records · from ${dateRange}`}
        />
        <div className="chart-wrap xl">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={visibleData} layout="vertical" margin={{ left: 28, right: 24 }}>
              <CartesianGrid stroke="#e8eee9" horizontal={false} />
              <XAxis type="number" axisLine={false} tickLine={false} />
              <YAxis
                type="category"
                dataKey="market"
                axisLine={false}
                tickLine={false}
                width={90}
              />
              <Tooltip />
              <Bar dataKey="avg" fill="#15803d" radius={[0, 6, 6, 0]} barSize={24} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>
      <Card className="table-card">
        <SectionTitle
          title="Price comparison table"
          subtitle="Recorded samples are distinct from estimated values"
        />
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Market</th>
                <th>Average price</th>
                <th>Highest price</th>
                <th>Lowest price</th>
                <th>Records</th>
                <th>Latest date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {visibleData.map((d, i) => (
                <tr key={d.market}>
                  <td>
                    <b>{d.market}</b>
                  </td>
                  <td>
                    <b>{d.avg} ETB/kg</b>
                  </td>
                  <td>{d.high} ETB/kg</td>
                  <td>{d.low} ETB/kg</td>
                  <td>{8 + i * 2}</td>
                  <td>2025-05-{21 - i}</td>
                  <td>
                    <Badge tone={d.market === "Addis Ababa" ? "purple" : "blue"}>
                      {d.market === "Addis Ababa" ? "Includes estimate" : "Synthetic records"}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      <Notice tone="blue">
        Differences do not account for transport, quality grades, fees, or actual buyer demand.
        Review costs in Selling Decision Analysis before interpretation.
      </Notice>
    </div>
  );
}

export function ForecastPage() {
  const { notify } = useApp();
  const [market, setMarket] = useState("Haramaya");
  const [crop, setCrop] = useState("Tomato");
  const [period, setPeriod] = useState("Next 14 days");
  const insufficient = market === "Kombolcha";

  return (
    <div>
      <PageHeader
        eyebrow="Frontend demonstration · Not a real forecast"
        title="Market-price forecasting"
        description="Preview how proposed historical-versus-estimated price information and uncertainty could be presented."
      />
      <Notice tone="amber">
        <b>Illustrative interface only:</b> No forecasting model is connected, and no model
        performance is claimed. Estimated values below demonstrate the intended presentation.
      </Notice>
      <Card className="forecast-controls">
        <div className="form-grid">
          <label className="field">
            <span>Crop</span>
            <select value={crop} onChange={(e) => setCrop(e.target.value)}>
              <option>Tomato</option>
              <option>Onion</option>
            </select>
          </label>
          <label className="field">
            <span>Market</span>
            <select value={market} onChange={(e) => setMarket(e.target.value)}>
              {markets.map((m) => (
                <option key={m.id}>{m.name}</option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Forecast period</span>
            <select value={period} onChange={(e) => setPeriod(e.target.value)}>
              <option>Next 14 days</option>
              <option>Next 30 days</option>
            </select>
          </label>
          <button
            className="primary-button"
            onClick={() =>
              notify(`${crop} forecast demonstration updated for ${market} · ${period}`)
            }
          >
            Update demonstration
          </button>
        </div>
      </Card>
      {insufficient ? (
        <Card>
          <EmptyState
            title="Forecast unavailable — insufficient historical data"
            text="Kombolcha does not have enough continuous tomato price records for this demonstration. Select another market or add suitable historical records."
          />
        </Card>
      ) : (
        <>
          <div className="forecast-meta">
            <Card>
              <span>Data sufficiency</span>
              <b className="green-text">Suitable for demonstration</b>
              <Progress value={82} />
            </Card>
            <Card>
              <span>Historical records</span>
              <b>84 sample points</b>
              <small>Jan–May 2025</small>
            </Card>
            <Card>
              <span>Demonstration horizon</span>
              <b>14 days</b>
              <small>Last updated 21 May</small>
            </Card>
          </div>
          <Card>
            <SectionTitle
              title="Historical price and forecast demonstration"
              subtitle={`${crop} · ${market} · ETB/kg · ${period}`}
            />
            <div className="chart-legend">
              <span>
                <i className="actual" />
                Historical sample
              </span>
              <span>
                <i className="estimate" />
                Estimated demonstration
              </span>
              <span>
                <i className="range" />
                Uncertainty range
              </span>
            </div>
            <div className="chart-wrap xl">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={forecastSeries} margin={{ left: 0, right: 18 }}>
                  <CartesianGrid stroke="#e8eee9" vertical={false} />
                  <XAxis dataKey="d" axisLine={false} tickLine={false} />
                  <YAxis domain={[25, 55]} axisLine={false} tickLine={false} />
                  <Tooltip />
                  <ReferenceLine
                    x="May 21"
                    stroke="#94a3b8"
                    strokeDasharray="3 3"
                    label={{ value: "Forecast begins", position: "top", fontSize: 10 }}
                  />
                  <Line
                    dataKey="actual"
                    stroke="#15803d"
                    strokeWidth={3}
                    dot={{ r: 3 }}
                    connectNulls={false}
                  />
                  <Line
                    dataKey="estimate"
                    stroke="#eab308"
                    strokeWidth={3}
                    strokeDasharray="6 4"
                    dot={{ r: 3 }}
                  />
                  <Line dataKey="high" stroke="#eab308" strokeOpacity={0.3} dot={false} />
                  <Line dataKey="low" stroke="#eab308" strokeOpacity={0.3} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>
          <div className="dashboard-grid half">
            <Card>
              <SectionTitle title="Model information" subtitle="Proposed future implementation" />
              <div className="info-list">
                <div>
                  <span>Model status</span>
                  <Badge tone="amber">Not connected</Badge>
                </div>
                <div>
                  <span>Training data</span>
                  <b>Not available in prototype</b>
                </div>
                <div>
                  <span>Performance metrics</span>
                  <b>Not claimed</b>
                </div>
                <div>
                  <span>Values shown</span>
                  <Badge tone="purple">Estimated demonstration</Badge>
                </div>
              </div>
            </Card>
            <Card>
              <SectionTitle title="Interpretation guidance" />
              <p className="body-copy">
                The widening range communicates increasing uncertainty over time. A future
                defensible forecast would require consistent, sourced historical prices and
                documented validation.
              </p>
              <Notice tone="blue">
                Never interpret the displayed line as a guaranteed future price.
              </Notice>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}

export function OffersPage() {
  const [filter, setFilter] = useState("All");
  const [query, setQuery] = useState("");
  const [market, setMarket] = useState("All markets");
  const [selectedOffer, setSelectedOffer] = useState<MarketOffer | null>(null);

  const filteredOffers = offers.filter(
    (o) =>
      (filter === "All" || o.crop === filter) &&
      (market === "All markets" || o.market === market) &&
      `${o.crop} ${o.market} ${o.source}`.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <>
      <div>
        <PageHeader
          eyebrow="Information only · No ordering"
          title="Available market offers"
          description="Review illustrative market notices without purchasing, messaging, payment, or delivery workflows."
        />
        <Card className="filter-card">
          <div className="filter-row">
            <label className="search-input">
              <Search size={16} />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search market offers..."
              />
            </label>
            <select value={filter} onChange={(e) => setFilter(e.target.value)}>
              <option>All</option>
              {crops.map((c) => (
                <option key={c.id}>{c.name}</option>
              ))}
            </select>
            <select value={market} onChange={(e) => setMarket(e.target.value)}>
              <option>All markets</option>
              {markets.map((m) => (
                <option key={m.id}>{m.name}</option>
              ))}
            </select>
          </div>
        </Card>
        <div className="offer-grid">
          {filteredOffers.map((o) => (
            <Card key={o.id} className="offer-card">
              <div>
                <Badge tone={statusTone(o.availability)}>{o.availability}</Badge>
                <span>{o.id}</span>
              </div>
              <div className="offer-crop">
                <span>
                  <Leaf />
                </span>
                <div>
                  <h3>{o.crop}</h3>
                  <p>
                    <MapPin size={13} />
                    {o.market}
                  </p>
                </div>
              </div>
              <dl>
                <div>
                  <dt>Offered quantity</dt>
                  <dd>{o.quantity.toLocaleString()} kg</dd>
                </div>
                <div>
                  <dt>Price</dt>
                  <dd>{o.price} ETB/kg</dd>
                </div>
                <div>
                  <dt>Offer date</dt>
                  <dd>{o.date}</dd>
                </div>
              </dl>
              <p className="offer-source">Source: {o.source}</p>
              <button className="secondary-button full" onClick={() => setSelectedOffer(o)}>
                View information <ArrowRight size={15} />
              </button>
            </Card>
          ))}
        </div>
        {!filteredOffers.length && (
          <Card>
            <EmptyState
              title="No matching offers"
              text="Change the crop, market, or search filters."
            />
          </Card>
        )}
        <Notice tone="amber">
          <b>Illustrative offers only.</b> This page communicates sample market information.
          AgriSense is not a marketplace and does not support orders, checkout, payment, or seller
          messaging.
        </Notice>
      </div>
      {selectedOffer && (
        <Modal
          title={`${selectedOffer.crop} offer · ${selectedOffer.id}`}
          onClose={() => setSelectedOffer(null)}
        >
          <InfoGrid
            items={[
              ["Market", selectedOffer.market],
              ["Quantity", `${selectedOffer.quantity.toLocaleString()} kg`],
              ["Price", `${selectedOffer.price} ETB/kg`],
              ["Offer date", selectedOffer.date],
              ["Source", selectedOffer.source],
              ["Availability", selectedOffer.availability],
            ]}
          />
          <Notice tone="blue">
            Information only. Contact, ordering, payment, and delivery actions are intentionally not
            available.
          </Notice>
          <div className="modal-actions">
            <button className="primary-button" onClick={() => setSelectedOffer(null)}>
              Close
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
