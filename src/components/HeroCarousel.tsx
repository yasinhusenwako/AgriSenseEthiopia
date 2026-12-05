import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { ArrowLeft, ArrowRight, ChevronRight, Leaf } from "lucide-react";

const baseUrl = import.meta.env.BASE_URL;

const slides = [
  {
    src: `${baseUrl}hero-slide-1.webp`,
    alt: "Ethiopian farmers harvesting tomatoes in a green highland field",
    position: "center center",
  },
  {
    src: `${baseUrl}hero-slide-2.webp`,
    alt: "Ethiopian farmers sorting freshly harvested tomatoes beside wooden crates",
    position: "center center",
  },
  {
    src: `${baseUrl}hero-slide-3.webp`,
    alt: "Ethiopian horticultural farmers harvesting tomatoes in the countryside",
    position: "center center",
  },
  {
    src: `${baseUrl}hero-slide-4.webp`,
    alt: "Ethiopian farmers collecting tomatoes in field crates",
    position: "center center",
  },
];

export function HeroCarousel() {
  const [active, setActive] = useState(0);
  const [loaded, setLoaded] = useState(() => new Set([0]));
  const [hovered, setHovered] = useState(false);
  const [interactionPaused, setInteractionPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const resumeTimer = useRef<number | null>(null);

  const loadAndShow = useCallback(
    (index: number) => {
      if (loaded.has(index)) {
        setActive(index);
        return;
      }
      const image = new Image();
      image.src = slides[index].src;
      image.onload = () => {
        setLoaded((current) => new Set(current).add(index));
        setActive(index);
      };
    },
    [loaded],
  );

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const next = (active + 1) % slides.length;
    if (loaded.has(next)) return;
    const image = new Image();
    image.src = slides[next].src;
    image.onload = () => setLoaded((current) => new Set(current).add(next));
  }, [active, loaded]);

  useEffect(() => {
    if (reducedMotion || hovered || interactionPaused) return;
    const interval = window.setInterval(() => loadAndShow((active + 1) % slides.length), 7000);
    return () => window.clearInterval(interval);
  }, [active, hovered, interactionPaused, loadAndShow, reducedMotion]);

  useEffect(
    () => () => {
      if (resumeTimer.current) window.clearTimeout(resumeTimer.current);
    },
    [],
  );

  const interact = (index: number) => {
    setInteractionPaused(true);
    if (resumeTimer.current) window.clearTimeout(resumeTimer.current);
    loadAndShow(index);
    resumeTimer.current = window.setTimeout(() => setInteractionPaused(false), 12000);
  };

  return (
    <section
      className={`carousel-hero ${reducedMotion ? "reduce-motion" : ""}`}
      id="home"
      aria-roledescription="carousel"
      aria-label="AgriSense Ethiopia agricultural photography"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="carousel-slides" aria-live="off">
        {slides.map(
          (slide, index) =>
            loaded.has(index) && (
              <img
                key={slide.src}
                className={`carousel-slide ${index === active ? "active" : ""}`}
                src={slide.src}
                alt={index === active ? slide.alt : ""}
                aria-hidden={index !== active}
                loading={index === 0 ? "eager" : "lazy"}
                fetchPriority={index === 0 ? "high" : "auto"}
                decoding="async"
                style={{ objectPosition: slide.position }}
              />
            ),
        )}
      </div>
      <div className="carousel-overlay" />
      <div className="public-container carousel-content">
        <div className="carousel-copy">
          <div className="carousel-kicker">
            <Leaf size={14} /> Agricultural intelligence for Ethiopia
          </div>
          <h1>
            <span>Make smarter decisions.</span>
            <span>Reduce post-harvest losses.</span>
          </h1>
          <p>
            AgriSense Ethiopia helps agricultural stakeholders understand harvest conditions, assess
            post-harvest risk, analyze market prices, and compare selling opportunities in one
            transparent decision-support platform.
          </p>
          <div className="carousel-actions">
            <Link className="carousel-primary" to="/register">
              Get Started <ArrowRight size={17} />
            </Link>
            <a className="carousel-secondary" href="#features">
              Explore Features <ChevronRight size={17} />
            </a>
          </div>
          <div className="carousel-support">
            Connecting Harvest Insights with Smarter Market Decisions.
          </div>
        </div>
      </div>
      <div className="public-container carousel-footer">
        <div className="carousel-indicators" aria-label="Select hero image">
          {slides.map((slide, index) => (
            <button
              key={slide.src}
              className={index === active ? "active" : ""}
              onClick={() => interact(index)}
              aria-label={`Show slide ${index + 1}`}
              aria-current={index === active ? "true" : undefined}
            >
              <span />
            </button>
          ))}
        </div>
        <div className="carousel-controls">
          <button
            onClick={() => interact((active - 1 + slides.length) % slides.length)}
            aria-label="Previous image"
          >
            <ArrowLeft size={18} />
          </button>
          <span>
            {String(active + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}
          </span>
          <button onClick={() => interact((active + 1) % slides.length)} aria-label="Next image">
            <ArrowRight size={18} />
          </button>
        </div>
      </div>
    </section>
  );
}
