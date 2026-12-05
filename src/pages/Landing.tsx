import { Link } from "react-router";
import {
  ArrowRight,
  BarChart3,
  Building2,
  Check,
  ChevronRight,
  ClipboardList,
  Database,
  FileBarChart,
  Leaf,
  LineChart,
  Scale,
  ShieldCheck,
  Sprout,
  Store,
  ThermometerSun,
  UserRoundCog,
  UsersRound,
  Warehouse,
} from "lucide-react";
import { Logo } from "../components/ui";
import { PublicHeader } from "../components/PublicHeader";
import { HeroCarousel } from "../components/HeroCarousel";

const features = [
  {
    icon: ClipboardList,
    title: "Harvest Batch Management",
    text: "Organize crop, quantity, harvest date, maturity, location, and ownership information.",
  },
  {
    icon: Warehouse,
    title: "Storage Information",
    text: "Record storage type, duration, handling conditions, and available environmental observations.",
  },
  {
    icon: ShieldCheck,
    title: "Post-Harvest Risk",
    text: "Review transparent, condition-based risk demonstrations and practical preventive actions.",
  },
  {
    icon: Store,
    title: "Market Intelligence",
    text: "Explore dated agricultural market records with clear source and status information.",
  },
  {
    icon: LineChart,
    title: "Price Analysis & Forecasting",
    text: "Understand historical trends and preview proposed forecasting with uncertainty labels.",
  },
  {
    icon: BarChart3,
    title: "Market Comparison",
    text: "Compare selected crops and market locations using consistent ETB-per-kilogram records.",
  },
  {
    icon: Scale,
    title: "Selling Decision Support",
    text: "Compare sell-now and store-for-later scenarios using transparent costs and assumptions.",
  },
  {
    icon: FileBarChart,
    title: "Reports & Analytics",
    text: "Turn harvest, storage, market, and decision records into role-appropriate summaries.",
  },
];

const workflow = [
  {
    icon: ClipboardList,
    title: "Register harvest information",
    text: "Capture the crop, quantity, maturity, date, and location.",
  },
  {
    icon: ThermometerSun,
    title: "Record storage conditions",
    text: "Add known storage, handling, temperature, and humidity details.",
  },
  {
    icon: ShieldCheck,
    title: "Assess post-harvest risk",
    text: "Review illustrative condition-risk factors and data completeness.",
  },
  {
    icon: BarChart3,
    title: "Analyze market prices",
    text: "Explore sourced sample price records and historical movement.",
  },
  {
    icon: Scale,
    title: "Compare selling scenarios",
    text: "Calculate net revenue for selling now or storing for later.",
  },
  {
    icon: Check,
    title: "Make informed decisions",
    text: "Use transparent information, assumptions, and uncertainty together.",
  },
];

const roles = [
  {
    icon: Sprout,
    title: "Farmer",
    text: "Manage harvested produce, storage records, risk information, and selling decisions.",
  },
  {
    icon: Building2,
    title: "Cooperative Member / Manager",
    text: "Coordinate member contributions, collective quantities, and market opportunities.",
  },
  {
    icon: UsersRound,
    title: "Agricultural Extension Worker",
    text: "Monitor farmers, identify attention needs, and record practical advisory support.",
  },
  {
    icon: UserRoundCog,
    title: "System Administrator",
    text: "Manage platform records, crops, markets, sources, users, and data quality.",
  },
];

export function Landing() {
  return (
    <div className="landing-page">
      <PublicHeader />
      <main>
        <HeroCarousel />

        <section className="landing-section landing-about" id="about">
          <div className="public-container landing-about-grid">
            <div className="landing-section-copy">
              <div className="landing-section-label">About AgriSense</div>
              <h2>Better information between harvest and market.</h2>
              <p>
                Horticultural crops can lose value quickly after harvest. Fragmented storage
                records, uncertain market timing, and limited visibility into costs make every
                selling decision more difficult.
              </p>
              <p>
                AgriSense Ethiopia is a proposed agricultural decision-support platform that brings
                these critical information points together—helping users reason from harvest records
                to clearer, more defensible actions.
              </p>
              <div className="landing-principles">
                <div>
                  <ShieldCheck />
                  <span>
                    <b>Transparent by design</b>
                    <small>Sources, dates, assumptions, and uncertainty stay visible.</small>
                  </span>
                </div>
                <div>
                  <Database />
                  <span>
                    <b>Information before prediction</b>
                    <small>Missing information is identified rather than invented.</small>
                  </span>
                </div>
              </div>
            </div>
            <div className="landing-about-panel">
              <div className="landing-panel-top">
                <span>One connected workflow</span>
                <b>From harvest record to informed decision</b>
              </div>
              <div className="landing-panel-steps">
                <div>
                  <span>01</span>
                  <b>Harvest context</b>
                  <small>Crop · Quantity · Date · Location</small>
                </div>
                <ChevronRight />
                <div>
                  <span>02</span>
                  <b>Risk & market insight</b>
                  <small>Conditions · Prices · Comparisons</small>
                </div>
                <ChevronRight />
                <div>
                  <span>03</span>
                  <b>Decision support</b>
                  <small>Scenarios · Costs · Uncertainty</small>
                </div>
              </div>
              <div className="landing-panel-note">
                <Leaf size={17} />
                <span>
                  <b>Proposed pilot crops</b> Tomato and onion, with configurable support for
                  potato, cabbage, and pepper.
                </span>
              </div>
            </div>
          </div>
        </section>

        <section className="landing-section landing-features" id="features">
          <div className="public-container">
            <div className="landing-section-heading">
              <div>
                <div className="landing-section-label">Platform capabilities</div>
                <h2>Every step of the post-harvest decision journey.</h2>
              </div>
              <p>
                Purpose-built tools connect agricultural records, market context, and transparent
                scenario calculations without unnecessary complexity.
              </p>
            </div>
            <div className="landing-feature-grid">
              {features.map((feature, index) => {
                const Icon = feature.icon;
                return (
                  <article key={feature.title} className="landing-feature-card">
                    <div className={`feature-icon f${index % 4}`}>
                      <Icon size={20} />
                    </div>
                    <h3>{feature.title}</h3>
                    <p>{feature.text}</p>
                    <span>
                      Explore capability <ArrowRight size={13} />
                    </span>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section className="landing-section landing-process" id="how-it-works">
          <div className="public-container">
            <div className="landing-section-heading centered">
              <div>
                <div className="landing-section-label">How it works</div>
                <h2>A clear path from harvest to decision.</h2>
              </div>
              <p>
                Six connected steps help keep information organized, limitations visible, and
                decisions grounded in explicit assumptions.
              </p>
            </div>
            <div className="landing-workflow">
              {workflow.map((step, index) => {
                const Icon = step.icon;
                return (
                  <article key={step.title}>
                    <div className="workflow-number">0{index + 1}</div>
                    <div className="workflow-icon">
                      <Icon size={20} />
                    </div>
                    <h3>{step.title}</h3>
                    <p>{step.text}</p>
                    {index < workflow.length - 1 && <ChevronRight className="workflow-arrow" />}
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section className="landing-section landing-users">
          <div className="public-container">
            <div className="landing-section-heading">
              <div>
                <div className="landing-section-label">Supported system users</div>
                <h2>Built around real agricultural responsibilities.</h2>
              </div>
              <p>
                Each official role receives information and actions aligned to its place in the
                post-harvest workflow.
              </p>
            </div>
            <div className="landing-role-grid">
              {roles.map((role) => {
                const Icon = role.icon;
                return (
                  <article key={role.title}>
                    <div>
                      <Icon size={22} />
                    </div>
                    <h3>{role.title}</h3>
                    <p>{role.text}</p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section className="landing-cta">
          <div className="public-container">
            <div className="landing-cta-inner">
              <div className="cta-leaf cta-leaf-one">
                <Leaf />
              </div>
              <div className="cta-leaf cta-leaf-two">
                <Leaf />
              </div>
              <span>Smarter Harvests. Better Decisions.</span>
              <h2>Start making smarter agricultural decisions.</h2>
              <p>
                Create a demonstration account and explore AgriSense Ethiopia’s connected
                post-harvest workflow.
              </p>
              <Link className="landing-cta-button" to="/register">
                Get Started <ArrowRight size={17} />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="landing-footer" id="contact">
        <div className="public-container landing-footer-grid">
          <div className="landing-footer-brand">
            <Logo light />
            <p>
              A transparent agricultural decision-support platform for Ethiopia’s horticultural
              value chain.
            </p>
            <small>Frontend demonstration · No external data integrations</small>
          </div>
          <div>
            <h3>Quick links</h3>
            <a href="#about">About</a>
            <a href="#features">Features</a>
            <a href="#how-it-works">How it works</a>
            <Link to="/login">Login</Link>
          </div>
          <div>
            <h3>Platform</h3>
            <a href="#features">Harvest management</a>
            <a href="#features">Risk assessment</a>
            <a href="#features">Market intelligence</a>
            <a href="#features">Decision support</a>
          </div>
          <div>
            <h3>Contact</h3>
            <p>AgriSense Ethiopia project team</p>
            <a href="mailto:hello@agrisense.demo">hello@agrisense.demo</a>
            <p>Haramaya, Ethiopia</p>
          </div>
        </div>
        <div className="public-container landing-footer-bottom">
          <span>© 2025 AgriSense Ethiopia. University project frontend prototype.</span>
          <div>
            <Link to="/register">Demo terms</Link>
            <a href="mailto:hello@agrisense.demo">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
