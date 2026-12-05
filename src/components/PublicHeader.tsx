import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router";
import { ArrowRight, Menu, X } from "lucide-react";
import { Logo } from "./ui";

const links = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Features", href: "#features" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "Contact", href: "#contact" },
];

export function PublicHeader() {
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => setOpen(false), [location]);

  return (
    <header className="public-header">
      <div className="public-container public-nav">
        <Link to="/" aria-label="AgriSense Ethiopia homepage">
          <Logo />
        </Link>
        <nav className={open ? "open" : ""} aria-label="Public navigation">
          {links.map((item) => (
            <a key={item.href} href={item.href} onClick={() => setOpen(false)}>
              {item.label}
            </a>
          ))}
          <div className="public-mobile-actions">
            <Link className="public-login" to="/login">
              Login
            </Link>
            <Link className="primary-button" to="/register">
              Get Started <ArrowRight size={15} />
            </Link>
          </div>
        </nav>
        <div className="public-nav-actions">
          <Link className="public-login" to="/login">
            Login
          </Link>
          <Link className="primary-button" to="/register">
            Get Started <ArrowRight size={15} />
          </Link>
        </div>
        <button
          className="public-menu-button"
          onClick={() => setOpen(!open)}
          aria-label={open ? "Close navigation" : "Open navigation"}
          aria-expanded={open}
        >
          {open ? <X size={21} /> : <Menu size={21} />}
        </button>
      </div>
    </header>
  );
}
