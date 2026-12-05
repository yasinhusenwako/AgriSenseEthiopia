import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  Eye,
  EyeOff,
  Leaf,
  LockKeyhole,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Sprout,
  User,
  UserRoundCog,
  UsersRound,
} from "lucide-react";
import type { Role } from "../types";
import { useApp } from "../app/context";
import { Logo } from "../components/ui";

type FormErrors = Record<string, string>;

const officialRoles = [
  {
    id: "farmer" as Role,
    label: "Farmer",
    text: "Manage harvests and selling decisions.",
    icon: Sprout,
  },
  {
    id: "cooperative" as Role,
    label: "Cooperative Member / Manager",
    text: "Coordinate member harvest information.",
    icon: Building2,
  },
  {
    id: "extension" as Role,
    label: "Agricultural Extension Worker",
    text: "Monitor and support assigned farmers.",
    icon: UsersRound,
  },
  {
    id: "admin" as Role,
    label: "System Administrator",
    text: "Manage platform information and quality.",
    icon: UserRoundCog,
  },
];

const demoAccounts = [
  {
    role: "farmer" as Role,
    label: "Farmer",
    email: "farmer@agrisense.demo",
    password: "Demo1234",
    icon: Sprout,
  },
  {
    role: "cooperative" as Role,
    label: "Cooperative Manager",
    email: "cooperative@agrisense.demo",
    password: "Demo1234",
    icon: Building2,
  },
  {
    role: "extension" as Role,
    label: "Extension Worker",
    email: "extension@agrisense.demo",
    password: "Demo1234",
    icon: UsersRound,
  },
  {
    role: "admin" as Role,
    label: "System Administrator",
    email: "admin@agrisense.demo",
    password: "Demo1234",
    icon: UserRoundCog,
  },
];

function AuthVisual({ mode }: { mode: "login" | "register" }) {
  return (
    <aside className="auth-visual">
      <Link to="/" className="auth-visual-logo">
        <Logo light />
      </Link>
      <div className="auth-visual-content">
        <div className="auth-visual-kicker">
          <Leaf size={14} /> Agricultural decision support
        </div>
        <h2>
          {mode === "login"
            ? "Return to smarter post-harvest decisions."
            : "Connect every step from harvest to market."}
        </h2>
        <p>
          {mode === "login"
            ? "Access the AgriSense Ethiopia frontend demonstration and continue your role-specific workflow."
            : "Create a demonstration account to explore transparent harvest, storage, risk, market, and selling tools."}
        </p>
        <div className="auth-benefits">
          <div>
            <Check size={15} />
            <span>Harvest and storage information in one place</span>
          </div>
          <div>
            <Check size={15} />
            <span>Clear market context and scenario assumptions</span>
          </div>
          <div>
            <Check size={15} />
            <span>Designed for Ethiopian horticultural users</span>
          </div>
        </div>
      </div>
      <div className="auth-visual-card">
        <ShieldCheck size={18} />
        <div>
          <b>Frontend demonstration</b>
          <span>No real account or authentication service is connected.</span>
        </div>
      </div>
    </aside>
  );
}

function AuthField({
  label,
  icon: Icon,
  error,
  children,
}: {
  label: string;
  icon: typeof Mail;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className={`auth-field ${error ? "error" : ""}`}>
      <span>{label}</span>
      <div>
        <Icon size={16} />
        {children}
      </div>
      {error && <em>{error}</em>}
    </label>
  );
}

export function LoginPage() {
  const navigate = useNavigate();
  const { role, setRole } = useApp();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(true);
  const [errors, setErrors] = useState<FormErrors>({});
  const [helpOpen, setHelpOpen] = useState(false);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const next: FormErrors = {};
    if (!email.trim()) next.email = "Email address is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = "Enter a valid email address.";
    if (!password) next.password = "Password is required.";
    else if (password.length < 6) next.password = "Password must contain at least 6 characters.";
    setErrors(next);
    if (!Object.keys(next).length) {
      const demoAccount = demoAccounts.find(
        (account) => account.email === email.trim().toLowerCase(),
      );
      setRole(demoAccount?.role ?? role);
      navigate("/app/dashboard");
    }
  };

  return (
    <div className="auth-page">
      <AuthVisual mode="login" />
      <main className="auth-main">
        <div className="auth-mobile-logo">
          <Link to="/">
            <Logo />
          </Link>
        </div>
        <div className="auth-form-wrap">
          <Link className="auth-back" to="/">
            <ArrowLeft size={15} /> Back to homepage
          </Link>
          <div className="auth-heading">
            <span>Welcome back</span>
            <h1>Sign in to AgriSense</h1>
            <p>Use a demonstration account below or enter any valid frontend-only login details.</p>
          </div>
          <section className="demo-logins" aria-labelledby="demo-logins-title">
            <div className="demo-logins-head">
              <div>
                <ShieldCheck size={17} />
                <span>
                  <b id="demo-logins-title">Demonstration logins</b>
                  <small>Choose a role to enter its existing dashboard instantly.</small>
                </span>
              </div>
              <em>No real authentication</em>
            </div>
            <div className="demo-login-grid">
              {demoAccounts.map((account) => {
                const Icon = account.icon;
                return (
                  <button
                    type="button"
                    key={account.role}
                    onClick={() => {
                      setRole(account.role);
                      navigate("/app/dashboard");
                    }}
                  >
                    <span>
                      <Icon size={16} />
                    </span>
                    <div>
                      <b>{account.label}</b>
                      <small>{account.email}</small>
                      <small>Password: {account.password}</small>
                    </div>
                    <ArrowRight size={14} />
                  </button>
                );
              })}
            </div>
          </section>
          <div className="auth-divider">
            <span>or sign in manually</span>
          </div>
          <form onSubmit={submit} noValidate>
            <AuthField label="Email address" icon={Mail} error={errors.email}>
              <input
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                aria-invalid={!!errors.email}
              />
            </AuthField>
            <AuthField label="Password" icon={LockKeyhole} error={errors.password}>
              <input
                type={show ? "text" : "password"}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                aria-invalid={!!errors.password}
              />
              <button
                type="button"
                onClick={() => setShow(!show)}
                aria-label={show ? "Hide password" : "Show password"}
              >
                {show ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </AuthField>
            <div className="auth-options">
              <label>
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                />
                <i>
                  <Check size={11} />
                </i>
                <span>Remember me</span>
              </label>
              <button type="button" onClick={() => setHelpOpen(true)}>
                Forgot password?
              </button>
            </div>
            <button className="auth-submit">
              Login to your account <ArrowRight size={16} />
            </button>
          </form>
          <p className="auth-switch">
            Don’t have an account? <Link to="/register">Sign up</Link>
          </p>
          {helpOpen && (
            <AuthDialog title="Password reset demonstration" onClose={() => setHelpOpen(false)}>
              <p>
                No email service is connected in this frontend prototype. Use one of the
                demonstration logins above, or enter any valid email and a password with at least
                six characters.
              </p>
            </AuthDialog>
          )}
        </div>
      </main>
    </div>
  );
}

export function RegisterPage() {
  const navigate = useNavigate();
  const { setRole } = useApp();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [terms, setTerms] = useState(false);
  const [role, setSelectedRole] = useState<Role>("farmer");
  const [errors, setErrors] = useState<FormErrors>({});
  const [termsOpen, setTermsOpen] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    location: "",
    password: "",
    confirm: "",
  });
  const set = (key: keyof typeof form, value: string) =>
    setForm((current) => ({ ...current, [key]: value }));

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const next: FormErrors = {};
    if (!form.name.trim()) next.name = "Full name is required.";
    if (!form.email.trim()) next.email = "Email address is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      next.email = "Enter a valid email address.";
    if (!form.location.trim()) next.location = "Location is required.";
    if (!form.password) next.password = "Password is required.";
    else if (form.password.length < 8) next.password = "Use at least 8 characters.";
    if (!form.confirm) next.confirm = "Confirm your password.";
    else if (form.confirm !== form.password) next.confirm = "Passwords do not match.";
    if (!terms) next.terms = "You must accept the demonstration terms.";
    setErrors(next);
    if (!Object.keys(next).length) {
      setRole(role);
      navigate("/app/dashboard");
    }
  };

  return (
    <div className="auth-page register-page">
      <AuthVisual mode="register" />
      <main className="auth-main">
        <div className="auth-mobile-logo">
          <Link to="/">
            <Logo />
          </Link>
        </div>
        <div className="auth-form-wrap register-wrap">
          <Link className="auth-back" to="/">
            <ArrowLeft size={15} /> Back to homepage
          </Link>
          <div className="auth-heading">
            <span>Join AgriSense Ethiopia</span>
            <h1>Create your account</h1>
            <p>Set up a frontend demonstration profile and select your official system role.</p>
          </div>
          <form onSubmit={submit} noValidate>
            <div className="auth-form-grid">
              <AuthField label="Full name" icon={User} error={errors.name}>
                <input
                  value={form.name}
                  onChange={(e) => set("name", e.target.value)}
                  placeholder="Enter your full name"
                />
              </AuthField>
              <AuthField label="Email address" icon={Mail} error={errors.email}>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => set("email", e.target.value)}
                  placeholder="name@example.com"
                />
              </AuthField>
              <AuthField label="Phone number (optional)" icon={Phone}>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => set("phone", e.target.value)}
                  placeholder="+251 ..."
                />
              </AuthField>
              <AuthField label="Location" icon={MapPin} error={errors.location}>
                <input
                  value={form.location}
                  onChange={(e) => set("location", e.target.value)}
                  placeholder="e.g. Haramaya, Oromia"
                />
              </AuthField>
              <AuthField label="Password" icon={LockKeyhole} error={errors.password}>
                <input
                  type={showPassword ? "text" : "password"}
                  value={form.password}
                  onChange={(e) => set("password", e.target.value)}
                  placeholder="At least 8 characters"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </AuthField>
              <AuthField label="Confirm password" icon={LockKeyhole} error={errors.confirm}>
                <input
                  type={showConfirm ? "text" : "password"}
                  value={form.confirm}
                  onChange={(e) => set("confirm", e.target.value)}
                  placeholder="Repeat your password"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  aria-label={showConfirm ? "Hide password" : "Show password"}
                >
                  {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </AuthField>
            </div>
            <fieldset className="auth-role-select">
              <legend>Choose your system role</legend>
              <p>Role selection configures the existing demonstration dashboard.</p>
              <div>
                {officialRoles.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      type="button"
                      key={item.id}
                      className={role === item.id ? "selected" : ""}
                      onClick={() => setSelectedRole(item.id)}
                    >
                      <span>
                        <Icon size={18} />
                      </span>
                      <div>
                        <b>{item.label}</b>
                        <small>{item.text}</small>
                      </div>
                      <i>{role === item.id && <Check size={12} />}</i>
                    </button>
                  );
                })}
              </div>
            </fieldset>
            <label className={`auth-terms ${errors.terms ? "error" : ""}`}>
              <input type="checkbox" checked={terms} onChange={(e) => setTerms(e.target.checked)} />
              <i>
                <Check size={11} />
              </i>
              <span>
                I agree to the{" "}
                <button type="button" onClick={() => setTermsOpen(true)}>
                  Terms and Conditions
                </button>{" "}
                and understand this creates only a frontend demonstration profile.
              </span>
              {errors.terms && <em>{errors.terms}</em>}
            </label>
            <button className="auth-submit">
              Create demonstration account <ArrowRight size={16} />
            </button>
          </form>
          <p className="auth-switch">
            Already have an account? <Link to="/login">Login</Link>
          </p>
          {termsOpen && (
            <AuthDialog title="Demonstration terms" onClose={() => setTermsOpen(false)}>
              <p>
                This prototype stores no real account and connects to no authentication service. All
                records, prices, risk values, forecasts, and recommendations are illustrative. Do
                not use them as verified agricultural or financial advice.
              </p>
            </AuthDialog>
          )}
        </div>
      </main>
    </div>
  );
}

function AuthDialog({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal auth-dialog">
        <div className="modal-head">
          <h2>{title}</h2>
          <button onClick={onClose}>×</button>
        </div>
        {children}
        <button className="primary-button full" onClick={onClose}>
          I understand
        </button>
      </div>
    </div>
  );
}
