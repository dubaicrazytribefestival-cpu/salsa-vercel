import { useEffect, useRef, useState, useCallback, type ReactNode } from "react";
import { TestimonialsCarousel } from "./components/ui/testimonials-carousel";
import { MorphingTextReveal } from "./components/ui/morphing-text-reveal";
import TextReveal from "./components/ui/text-reveal";
import CardHover from "./components/ui/card-hover";
import { ScrollReelTestimonials } from "./components/ui/scroll-reel-testimonials";

// ===== DATA =====
const COURSES = [
  {
    level: "Level 1",
    title: "Salsa Beginners",
    subtitle: "4 Hours Crash Course",
    dates: [
      { day: "11th July", time: "3:00 PM - 5:00 PM" },
      { day: "18th July", time: "3:00 PM - 5:00 PM" },
    ],
    blurb: "Perfect for new dancers! Learn the fundamentals of Salsa On1 - from basic steps to your first turns. No experience required.",
    pricing: [
      { label: "Regular", price: "300", unit: "AED", note: undefined as string | undefined },
      { label: "Single Class", price: "165", unit: "AED", note: "Can't make every date? Join any one 2-hour class" },
    ],
    tags: ["Learn", "Connect", "Have Fun"],
    courseLevel: "level1" as const,
  },
  {
    level: "Level 2",
    title: "Salsa Improvers",
    subtitle: "6 Hours Crash Course",
    dates: [
      { day: "11th July", time: "5:00 PM - 7:00 PM" },
      { day: "18th July", time: "5:00 PM - 7:00 PM" },
      { day: "19th July", time: "5:00 PM - 7:00 PM" },
    ],
    blurb: "Take your dancing to the next level! Build on your fundamentals with advanced combinations, styling, and social dance confidence.",
    pricing: [
      { label: "Regular", price: "450", unit: "AED", note: undefined as string | undefined },
      { label: "Single Class", price: "165", unit: "AED", note: "Can't make every date? Join any one 2-hour class" },
    ],
    tags: ["Grow", "Improve", "Express"],
    courseLevel: "level2" as const,
  },
];

// Maps the display label shown in COURSES[].pricing to the pricing_tier key
// the /api/create-payment endpoint expects (must match api/_pricing.ts).
const TIER_KEY: Record<string, "regular" | "single_class"> = {
  Regular: "regular",
  "Single Class": "single_class",
};

const LEARN_ITEMS = [
  { icon: "🎵", title: "Rhythm & Timing", desc: "Feel the music, find the beat, dance on count." },
  { icon: "👟", title: "Footwork & Shines", desc: "Master basic steps and solo shine combinations." },
  { icon: "🤝", title: "Partner Connection", desc: "Lead and follow with confidence and clarity." },
  { icon: "🔄", title: "Turns & Variations", desc: "Execute essential turns and dynamic patterns." },
  { icon: "💃", title: "Styling & Movement", desc: "Add flair, body movement, and personal expression." },
  { icon: "✨", title: "Confidence & Social Dance", desc: "Step onto any dance floor and own it." },
];

const STATS = [
  { value: 500, suffix: "+", label: "Students Taught" },
  { value: 50, suffix: "+", label: "Courses Run" },
  { value: 4.9, suffix: "/5", label: "Student Rating", decimals: 1 },
  { value: 100, suffix: "%", label: "Beginner Friendly" },
];

const TESTIMONIALS = [
  {
    name: "Layla M.",
    role: "Level 1 Graduate",
    text: "I walked in not knowing a single step. By the end of the crash course, I was dancing salsa at a social! Saj & Emi make learning feel effortless.",
  },
  {
    name: "Omar R.",
    role: "Level 2 Graduate",
    text: "The B-YOU Method changed everything. I went from avoiding the dance floor to being the first one on it. Worth every dirham.",
  },
  {
    name: "Priya K.",
    role: "Both Levels",
    text: "Best dance investment I've made in Dubai. The energy, the people, the teaching style. Everything is top tier. I've never had this much fun learning.",
  },
];

const FAQS = [
  {
    q: "Do I need a partner to join?",
    a: "No partner required! Many students join solo. We rotate partners during class so everyone gets to dance and meet new people.",
  },
  {
    q: "I've never danced before. Is Level 1 right for me?",
    a: "Absolutely. Level 1 is designed for complete beginners. No experience needed. We start from the very first step and build your confidence from there.",
  },
  {
    q: "What should I wear?",
    a: "Comfortable clothing you can move in. For footwear, smooth-soled shoes work best (avoid rubber-soled shoes that stick to the floor). Dance heels optional.",
  },
  {
    q: "What's the difference between Level 1 and Level 2?",
    a: "Level 1 covers fundamentals: basic steps, timing, basic turns, and partner connection - a 4-hour crash course. Level 2 builds on that with advanced combinations, styling, and social dance skills - a 6-hour intensive. If you're new to salsa, start with Level 1.",
  },
  {
    q: "Is Early Bird pricing still available?",
    a: "Early Bird has closed. Regular pricing now applies: 300 AED for Level 1, 450 AED for Level 2. You can also drop in to any single 2-hour class for 165 AED.",
  },
  {
    q: "Can I take both levels?",
    a: "Yes! Many students take both. Level 1 runs 3-5 PM and Level 2 runs 5-7 PM on the same dates, so you can do both in one day if you're ready.",
  },
  {
    q: "How many people are in each class?",
    a: "Classes are capped at 20 students to keep the ratio close and make sure Saj & Emi can give everyone hands-on attention. Spots go fast. Book ahead to guarantee your place.",
  },
  {
    q: "What if I can't make it? Is there a refund?",
    a: "We don't offer cash refunds, but we've got you covered: your payment is credited in full toward another class, workshop, or one of our socials on the Latin Crazy Tribe platform. Just message us on WhatsApp and we'll sort it out.",
  },
];

const WHATSAPP_SAJ = "https://wa.me/971527799915";
const WHATSAPP_EMI = "https://wa.me/971586425833";
const WHATSAPP_URL = WHATSAPP_SAJ;
const INSTAGRAM_URL = "https://instagram.com/latincrazytribe";
const WEBSITE_URL = "https://latincrazytribe.com";

// ===== ANIMATION HELPERS =====
function useScrollReveal() {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("reveal-in");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -60px 0px" }
    );
    const els = document.querySelectorAll("[data-reveal]");
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);
}

// Scroll progress + hero parallax are handled by CSS scroll-driven animations
// (animation-timeline: scroll(root)), no JS scroll listeners, runs off the main thread.

function useCountUp(target: number, start: boolean, decimals = 0) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!start) return;
    let frame: number;
    const duration = 1500;
    const startTime = performance.now();
    const animate = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setVal(target * eased);
      if (progress < 1) frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [target, start, decimals]);
  return decimals > 0 ? val.toFixed(decimals) : Math.floor(val).toString();
}

// ===== COMPONENTS =====
function ScrollProgress() {
  return (
    <div className="fixed top-0 left-0 right-0 z-[60] h-0.5 bg-transparent">
      <div
        className="scroll-progress-bar h-full w-full"
        style={{
          background: "var(--teal)",
          boxShadow: "0 0 10px rgba(0,201,190,0.6)",
        }}
      />
    </div>
  );
}

function Reveal({ children, delay = 0, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <div
      data-reveal
      className={`reveal-hidden ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

function StatCounter({ stat, start }: { stat: typeof STATS[0]; start: boolean }) {
  const val = useCountUp(stat.value, start, stat.decimals || 0);
  return (
    <div className="text-center">
      <div className="font-display text-4xl sm:text-5xl font-black" style={{ color: "var(--teal)" }}>
        {val}{stat.suffix}
      </div>
      <div className="text-xs sm:text-sm text-white/50 mt-2 uppercase tracking-wider">{stat.label}</div>
    </div>
  );
}

function StickyMobileCTA() {
  const [show, setShow] = useState(false);
  const sentinel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = sentinel.current;
    if (!el) return;
    // Show once the 600px sentinel scrolls above the viewport top. IntersectionObserver
    // fires only on boundary crossings, no per-frame scroll handler.
    const observer = new IntersectionObserver(
      ([entry]) => setShow(entry.boundingClientRect.top < 0),
      { threshold: 0 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return (
    <>
      <div ref={sentinel} aria-hidden className="absolute top-[600px] left-0 h-px w-px pointer-events-none" />
      <div
        className={`fixed bottom-0 left-0 right-0 z-50 md:hidden transition-transform duration-300 ${
          show ? "translate-y-0" : "translate-y-full"
        }`}
      >
      <div className="backdrop-blur-xl bg-black/85 border-t border-white/10 px-4 py-3 flex items-center justify-between gap-3">
        <div>
          <p className="text-xs text-white/50">From 235 AED</p>
          <p className="text-sm font-bold text-white">Limited spots left</p>
        </div>
        <a
          href="#courses"
          className="font-bold text-sm px-5 py-2.5 rounded-lg whitespace-nowrap animate-pulse-glow"
          style={{ background: "var(--teal)", color: "#000" }}
        >
          Book Now →
        </a>
      </div>
      </div>
    </>
  );
}

// ===== CHECKOUT (registration-before-payment) =====
// Shared type + context so any "Pay" trigger across the page can open the
// same modal. The modal collects buyer info + optional coupon, then the
// server (/api/create-payment) looks up the price, applies the coupon and
// 2.5% processing fee, saves the registration to Supabase, and returns a
// Ziina hosted-checkout redirect_url.
type CheckoutRequest = { courseLevel: "level1" | "level2"; pricingTier: "regular" | "single_class"; priceLabel: string };

function PayButton({
  courseLevel,
  pricingTier,
  label,
  price,
  unit,
  note,
  highlight,
  onSelect,
}: {
  courseLevel: "level1" | "level2";
  pricingTier: "regular" | "single_class";
  label: string;
  price: string;
  unit: string;
  note?: string;
  highlight?: boolean;
  onSelect: (req: CheckoutRequest) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onSelect({ courseLevel, pricingTier, priceLabel: `${label} - ${price} ${unit}` })}
      className="w-full flex items-center justify-between rounded-xl px-4 py-3 transition-all hover:scale-[1.01]"
      style={highlight
        ? { background: "rgba(240,165,0,0.08)", border: "1px solid rgba(240,165,0,0.2)" }
        : { background: "rgba(0,0,0,0.3)", border: "1px solid rgba(255,255,255,0.05)" }}
    >
      <div className="text-left">
        <p className="text-sm font-semibold text-white">{label}</p>
        {note && <p className="text-xs" style={{ color: "rgba(240,165,0,0.7)" }}>{note}</p>}
      </div>
      <div className="flex items-center gap-2">
        <div className="text-right">
          <span className="font-display text-2xl font-black" style={{ color: highlight ? "var(--gold)" : "var(--teal)" }}>
            {price}
          </span>
          <span className="text-white/35 text-sm ml-1">{unit}</span>
        </div>
        <span className="text-white/40 text-sm">Pay →</span>
      </div>
    </button>
  );
}

function CheckoutModal({ request, onClose }: { request: CheckoutRequest | null; onClose: () => void }) {
  const [form, setForm] = useState({ fullName: "", whatsapp: "", email: "", yearsDancing: "", firstTimeSalsa: "", couponCode: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (request) setForm({ fullName: "", whatsapp: "", email: "", yearsDancing: "", firstTimeSalsa: "", couponCode: "" });
    setError("");
  }, [request]);

  if (!request) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.firstTimeSalsa) {
      setError("Please let us know if this is your first time doing Salsa.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/create-payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          course_level: request.courseLevel,
          pricing_tier: request.pricingTier,
          full_name: form.fullName,
          whatsapp: form.whatsapp,
          email: form.email,
          years_dancing: form.yearsDancing,
          first_time_salsa: form.firstTimeSalsa === "yes",
          coupon_code: form.couponCode,
        }),
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || "Payment failed to start");
      window.location.href = data.redirect_url;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setLoading(false);
    }
  };

  const inputStyle = { background: "rgba(0,0,0,0.4)", border: "1px solid rgba(255,255,255,0.08)" };
  const inputFocus = (e: React.FocusEvent<HTMLInputElement | HTMLSelectElement>) => { e.currentTarget.style.borderColor = "rgba(0,201,190,0.5)"; e.currentTarget.style.outline = "none"; };
  const inputBlur = (e: React.FocusEvent<HTMLInputElement | HTMLSelectElement>) => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)"; };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 overflow-y-auto"
      style={{ background: "rgba(0,0,0,0.75)", backdropFilter: "blur(4px)" }}
      onClick={(e) => { if (e.target === e.currentTarget && !loading) onClose(); }}>
      <form onSubmit={handleSubmit}
        className="w-full max-w-md rounded-3xl p-6 sm:p-8 space-y-4 my-8"
        style={{ background: "var(--charcoal-mid)", border: "1px solid rgba(0,201,190,0.3)" }}>
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs uppercase tracking-wider" style={{ color: "var(--teal)" }}>Almost there</p>
            <h3 className="font-display text-2xl font-black text-white">{request.priceLabel}</h3>
          </div>
          <button type="button" onClick={onClose} disabled={loading}
            className="text-white/40 hover:text-white text-2xl leading-none disabled:opacity-40">×</button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-white/40 mb-1.5 uppercase tracking-wider">Full Name</label>
            <input type="text" required placeholder="Your name" value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              onFocus={inputFocus} onBlur={inputBlur}
              className="w-full rounded-xl px-3 py-2.5 text-white text-sm placeholder-white/25" style={inputStyle} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-white/40 mb-1.5 uppercase tracking-wider">WhatsApp</label>
            <input type="tel" required placeholder="+971 5x xxx xxxx" value={form.whatsapp}
              onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
              onFocus={inputFocus} onBlur={inputBlur}
              className="w-full rounded-xl px-3 py-2.5 text-white text-sm placeholder-white/25" style={inputStyle} />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-white/40 mb-1.5 uppercase tracking-wider">Email</label>
          <input type="email" required placeholder="you@example.com" value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            onFocus={inputFocus} onBlur={inputBlur}
            className="w-full rounded-xl px-3 py-2.5 text-white text-sm placeholder-white/25" style={inputStyle} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-white/40 mb-1.5 uppercase tracking-wider">Years Dancing</label>
            <input type="text" required placeholder="e.g. 0, 2, 5+" value={form.yearsDancing}
              onChange={(e) => setForm({ ...form, yearsDancing: e.target.value })}
              onFocus={inputFocus} onBlur={inputBlur}
              className="w-full rounded-xl px-3 py-2.5 text-white text-sm placeholder-white/25" style={inputStyle} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-white/40 mb-1.5 uppercase tracking-wider">First Salsa time?</label>
            <select required value={form.firstTimeSalsa}
              onChange={(e) => setForm({ ...form, firstTimeSalsa: e.target.value })}
              onFocus={inputFocus} onBlur={inputBlur}
              className="w-full rounded-xl px-3 py-2.5 text-sm appearance-none"
              style={{ ...inputStyle, color: form.firstTimeSalsa ? "#fff" : "rgba(255,255,255,0.25)" }}>
              <option value="" disabled>Select…</option>
              <option value="yes">Yes, first time</option>
              <option value="no">No, danced before</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-white/40 mb-1.5 uppercase tracking-wider">Coupon Code <span className="normal-case text-white/25">(optional)</span></label>
          <input type="text" placeholder="Have a discount code?" value={form.couponCode}
            onChange={(e) => setForm({ ...form, couponCode: e.target.value.toUpperCase() })}
            onFocus={inputFocus} onBlur={inputBlur}
            className="w-full rounded-xl px-3 py-2.5 text-white text-sm placeholder-white/25 uppercase" style={inputStyle} />
        </div>

        {error && <p className="text-xs" style={{ color: "#fca5a5" }}>{error}</p>}

        <button type="submit" disabled={loading}
          className="w-full font-bold text-lg py-3.5 rounded-xl transition-opacity hover:opacity-90 disabled:opacity-60 disabled:cursor-wait"
          style={{ background: "var(--teal)", color: "#000" }}>
          {loading ? "Redirecting to payment..." : "Continue to Payment →"}
        </button>
        <p className="text-center text-xs text-white/30">A 2.5% processing fee applies. Secure payment via Ziina.</p>
      </form>
    </div>
  );
}

// ===== MAIN PAGE =====
function Index() {
  useScrollReveal();
  const [statsVisible, setStatsVisible] = useState(false);
  const statsRef = useRef<HTMLDivElement>(null);
  const [checkoutRequest, setCheckoutRequest] = useState<CheckoutRequest | null>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && setStatsVisible(true),
      { threshold: 0.3 }
    );
    if (statsRef.current) observer.observe(statsRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="min-h-screen text-white overflow-x-hidden" style={{ background: "var(--charcoal)" }}>
      <ScrollProgress />
      <StickyMobileCTA />
      <FloatingWhatsApp />
      <CheckoutModal request={checkoutRequest} onClose={() => setCheckoutRequest(null)} />

      {/* ===== NAV ===== */}
      <nav className="fixed top-0 left-0 right-0 z-50 backdrop-blur-xl border-b" style={{ background: "rgba(13,13,13,0.85)", borderColor: "rgba(255,255,255,0.06)" }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src="/images/byou-logo.png" alt="B-YOU by Saj & Emi" className="h-11 w-auto object-contain" />
          </div>
          <div className="hidden md:flex items-center gap-6 text-sm text-white/60">
            <a href="#courses" className="hover:text-white transition-colors">Courses</a>
            <a href="#learn" className="hover:text-white transition-colors">What You'll Learn</a>
            <a href="#instructors" className="hover:text-white transition-colors">Instructors</a>
            <a href="#location" className="hover:text-white transition-colors">Location</a>
            <a href="#faq" className="hover:text-white transition-colors">FAQ</a>
          </div>
          <div className="flex items-center gap-3">
            <a
              href="#register"
              className="hidden sm:inline-block text-sm font-semibold text-white/60 hover:text-white transition-colors"
            >
              Join The Tribe
            </a>
            <a
              href="#courses"
              className="font-bold px-4 py-2 rounded-lg text-sm hover:opacity-90 transition-opacity animate-pulse-glow"
              style={{ background: "var(--teal)", color: "#000" }}
            >
              Book Now
            </a>
          </div>
        </div>
      </nav>

      {/* ===== HERO ===== */}
      <section className="relative min-h-screen flex items-center justify-center pt-16">
        {/* Background video */}
        <div className="absolute inset-0 overflow-hidden">
          <video
            autoPlay
            muted
            loop
            playsInline
            className="parallax-hero absolute inset-0 w-full h-full object-cover"
          >
            <source src="/videos/hero-dance.mp4" type="video/mp4" />
          </video>
        </div>
        <div className="absolute inset-0" style={{ background: "linear-gradient(to bottom, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0.5) 50%, var(--charcoal) 100%)" }} />

        {/* Teal ambient orbs */}
        <div className="absolute top-1/4 left-10 w-72 h-72 rounded-full blur-[120px] animate-float-slow" style={{ background: "rgba(0,201,190,0.12)" }} />
        <div className="absolute bottom-1/4 right-10 w-80 h-80 rounded-full blur-[140px] animate-float-slower" style={{ background: "rgba(0,201,190,0.08)" }} />

        {/* Subtle gradient lines */}
        <div className="absolute top-0 left-1/4 w-px h-full animate-line-glow" style={{ background: "linear-gradient(to bottom, transparent, rgba(0,201,190,0.15), transparent)" }} />
        <div className="absolute top-0 right-1/3 w-px h-full animate-line-glow-delayed" style={{ background: "linear-gradient(to bottom, transparent, rgba(0,201,190,0.10), transparent)" }} />

        <div className="relative z-10 text-center px-4 max-w-4xl mx-auto py-20">
          {/* Brand eyebrow */}
          <div className="inline-flex items-center gap-2 mb-5 animate-fade-in-up">
            <div className="h-px w-8" style={{ background: "var(--teal)" }} />
            <span className="text-xs tracking-[0.35em] uppercase font-semibold" style={{ color: "var(--teal)" }}>
              B-You Method by Saj &amp; Emi
            </span>
            <div className="h-px w-8" style={{ background: "var(--teal)" }} />
          </div>

          <h1 className="font-display text-7xl sm:text-8xl md:text-9xl font-black leading-none tracking-wide animate-fade-in-up-delayed">
            <span className="text-white">SALSA</span>{" "}
            <span style={{ color: "var(--teal)", filter: "drop-shadow(0 0 25px rgba(0,201,190,0.5))" }}>ON1</span>
          </h1>
          <p className="font-display text-xl sm:text-2xl tracking-[0.5em] uppercase text-white/70 mt-4 animate-fade-in-up-delayed-2">
            Crash Course · Dubai
          </p>

          <div className="mt-6 animate-fade-in-up-delayed-3">
            <MorphingTextReveal
              texts={["Feel The Music", "Find Your Rhythm", "Join The Tribe", "Dance Your Story"]}
              interval={2800}
              className="font-display text-2xl sm:text-3xl font-black tracking-wide [&_span]:text-[var(--teal)]"
            />
          </div>

          <p className="text-lg sm:text-xl text-white/60 mt-6 font-light max-w-xl mx-auto">
            No partner. No experience. Just bring your energy and we'll handle the rest.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 mt-6 animate-fade-in-up-delayed-3">
            <span className="text-xs font-semibold px-4 py-1.5 rounded-full uppercase tracking-wide hover:scale-105 transition-transform"
              style={{ border: "1px solid rgba(0,201,190,0.4)", background: "rgba(0,201,190,0.08)", color: "var(--teal)" }}>
              ✓ No Partner Required
            </span>
            <span className="text-xs font-semibold px-4 py-1.5 rounded-full uppercase tracking-wide hover:scale-105 transition-transform"
              style={{ border: "1px solid rgba(0,201,190,0.3)", background: "rgba(0,201,190,0.06)", color: "rgba(0,201,190,0.8)" }}>
              ✓ No Experience Needed
            </span>
            <a href="#courses"
              className="text-xs font-bold px-4 py-1.5 rounded-full uppercase tracking-wide hover:scale-105 transition-transform animate-pulse-glow-gold"
              style={{ border: "1px solid rgba(240,165,0,0.5)", background: "rgba(240,165,0,0.12)", color: "var(--gold)" }}>
              ⚡ Limited Spots - Book Now
            </a>
          </div>

          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-in-up-delayed-4">
            <a
              href="#courses"
              className="group relative font-bold text-lg px-8 py-4 rounded-xl hover:opacity-90 transition-opacity animate-pulse-glow"
              style={{ background: "var(--teal)", color: "#000" }}
            >
              Book Now
              <span className="ml-2 inline-block group-hover:translate-x-1 transition-transform">→</span>
            </a>
            <a
              href="#register"
              className="border border-white/20 text-white font-medium text-lg px-8 py-4 rounded-xl hover:bg-white/5 transition-colors"
            >
              Join The Tribe
            </a>
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-6 text-sm text-white/40 animate-fade-in-up-delayed-4">
            <span className="flex items-center gap-2">
              <span style={{ color: "var(--teal)" }}>📅</span> July 11, 18 &amp; 19
            </span>
            <span className="flex items-center gap-2">
              <span style={{ color: "var(--teal)" }}>📍</span> The Dome, JLT, Dubai
            </span>
          </div>
        </div>

      </section>

      {/* ===== EARLY BIRD CLOSED NOTICE ===== */}
      <section className="relative py-20 px-4 overflow-hidden">
        <div className="absolute inset-0" style={{ background: "linear-gradient(135deg, rgba(0,201,190,0.04) 0%, transparent 60%)" }} />

        <Reveal>
          <div className="relative max-w-2xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider px-4 py-2 rounded-full mb-6"
              style={{ border: "1px solid rgba(255,255,255,0.15)", background: "rgba(255,255,255,0.05)", color: "rgba(255,255,255,0.6)" }}>
              Early Bird Has Closed
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-black text-white mb-4">
              Regular Pricing <span style={{ color: "var(--teal)" }}>Now Open</span>
            </h2>
            <p className="text-white/45 text-sm mb-8">
              Early Bird pricing has ended. Book now at Regular price before spots fill up.
            </p>
            <a
              href="#courses"
              className="inline-block font-bold px-8 py-3.5 rounded-xl hover:opacity-90 transition-opacity animate-pulse-glow"
              style={{ background: "var(--teal)", color: "#000" }}
            >
              Book Now →
            </a>
          </div>
        </Reveal>
      </section>

      {/* ===== MARQUEE TICKER ===== */}
      <div className="relative overflow-hidden border-y py-4" style={{ background: "rgba(0,201,190,0.04)", borderColor: "rgba(0,201,190,0.15)" }}>
        <div className="flex animate-marquee whitespace-nowrap">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="flex items-center gap-8 px-8">
              <span className="font-display text-lg tracking-wider" style={{ color: "var(--teal)" }}>JOIN THE TRIBE</span>
              <span className="text-white/20">◆</span>
              <span className="font-display text-lg tracking-wider text-white">NO PARTNER REQUIRED</span>
              <span className="text-white/20">◆</span>
              <span className="font-display text-lg tracking-wider" style={{ color: "var(--teal)" }}>DANCE YOUR STORY</span>
              <span className="text-white/20">◆</span>
              <span className="font-display text-lg tracking-wider text-white/70">B-YOU METHOD</span>
              <span className="text-white/20">◆</span>
              <span className="font-display text-lg tracking-wider" style={{ color: "var(--gold)" }}>SPOTS FILLING FAST</span>
              <span className="text-white/20">◆</span>
              <span className="font-display text-lg tracking-wider text-white">LIMITED SPOTS</span>
              <span className="text-white/20">◆</span>
            </div>
          ))}
        </div>
      </div>

      {/* ===== STATS BAR ===== */}
      <section className="relative py-20 px-4" ref={statsRef}>
        <div className="max-w-5xl mx-auto">
          <Reveal>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              {STATS.map((stat, i) => (
                <Reveal key={i} delay={i * 100}>
                  <StatCounter stat={stat} start={statsVisible} />
                </Reveal>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ===== VIBE VIDEO ===== */}
      <section className="relative h-[60vh] min-h-[400px] overflow-hidden">
        <video autoPlay muted loop playsInline className="absolute inset-0 w-full h-full object-cover">
          <source src="/videos/salsa-party.mp4" type="video/mp4" />
        </video>
        <div className="absolute inset-0" style={{ background: "linear-gradient(to bottom, var(--charcoal) 0%, rgba(0,0,0,0.35) 50%, var(--charcoal) 100%)" }} />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center px-4 max-w-2xl">
            <Reveal>
              <p className="text-xs tracking-[0.35em] uppercase font-semibold mb-3" style={{ color: "var(--teal)" }}>The Tribe Energy</p>
              <h2 className="font-display text-4xl sm:text-6xl font-black leading-tight text-white">
                Real People.<br />Real <span style={{ color: "var(--teal)" }}>Connections.</span>
              </h2>
              <p className="text-white/60 text-base sm:text-lg mt-6 max-w-lg mx-auto">
                Step into a community that dances together. Every class, every social, every moment. This is The Tribe.
              </p>
              <a
                href="#register"
                className="inline-block mt-8 font-bold px-8 py-3.5 rounded-xl hover:opacity-90 transition-opacity animate-pulse-glow"
                style={{ background: "var(--teal)", color: "#000" }}
              >
                Join The Tribe →
              </a>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ===== WHAT YOU'LL LEARN ===== */}
      <section id="learn" className="relative py-24 px-4">
        <div className="relative max-w-6xl mx-auto">
          <Reveal>
            <div className="text-center mb-16">
              <p className="text-xs tracking-[0.35em] uppercase font-semibold mb-3" style={{ color: "var(--teal)" }}>What You'll Learn</p>
              <TextReveal
                word="Master the Fundamentals"
                tag="h2"
                className="font-display text-4xl sm:text-5xl font-black text-white"
              />
              <h2 className="font-display text-4xl sm:text-5xl font-black text-white mt-1">
                Dance with <span style={{ color: "var(--teal)" }}>Confidence</span>
              </h2>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {LEARN_ITEMS.map((item, i) => (
              <Reveal key={i} delay={i * 80}>
                <div className="group relative rounded-2xl p-6 hover:-translate-y-1 transition-all duration-300 h-full"
                  style={{ background: "var(--charcoal-mid)", border: "1px solid rgba(255,255,255,0.07)" }}
                  onMouseEnter={e => (e.currentTarget.style.borderColor = "rgba(0,201,190,0.3)")}
                  onMouseLeave={e => (e.currentTarget.style.borderColor = "rgba(255,255,255,0.07)")}
                >
                  <div className="text-4xl mb-4 group-hover:scale-110 transition-transform">{item.icon}</div>
                  <h3 className="font-display text-xl font-black text-white mb-2">{item.title}</h3>
                  <p className="text-sm text-white/55 leading-relaxed">{item.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ===== COURSES ===== */}
      <section id="courses" className="relative py-24 px-4">
        <div className="max-w-6xl mx-auto">
          <Reveal>
            <div className="text-center mb-16">
              <p className="text-xs tracking-[0.35em] uppercase font-semibold mb-3" style={{ color: "var(--teal)" }}>Course Details</p>
              <h2 className="font-display text-4xl sm:text-5xl font-black text-white">
                Choose Your <span style={{ color: "var(--teal)" }}>Level</span>
              </h2>
              <p className="text-white/45 mt-4 max-w-2xl mx-auto">
                Two intensive crash courses designed to take you from your first step to the social dance floor.
              </p>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {COURSES.map((course, i) => (
              <Reveal key={i} delay={i * 150}>
                <div
                  className="relative rounded-3xl overflow-hidden hover:-translate-y-1 transition-all duration-300 h-full"
                  style={{
                    background: "var(--charcoal-mid)",
                    border: "1px solid rgba(0,201,190,0.2)",
                    boxShadow: "0 0 50px rgba(0,201,190,0.06)",
                  }}
                >
                  <div className="h-1" style={{ background: "linear-gradient(to right, var(--teal), rgba(0,201,190,0.2))" }} />
                  <div className="p-8">
                    <div className="flex items-start justify-between mb-6">
                      <div>
                        <span className="inline-block text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full mb-3"
                          style={{ background: "rgba(0,201,190,0.12)", color: "var(--teal)" }}>
                          {course.level}
                        </span>
                        <h3 className="font-display text-3xl font-black text-white">{course.title}</h3>
                        <p className="text-sm font-semibold mt-1" style={{ color: "var(--teal)" }}>{course.subtitle}</p>
                      </div>
                    </div>
                    <p className="text-white/55 text-sm leading-relaxed mb-6">{course.blurb}</p>

                    <div className="space-y-3 mb-6">
                      {course.dates.map((d, j) => (
                        <div key={j} className="flex items-center gap-4 rounded-xl px-4 py-3"
                          style={{ background: "rgba(0,0,0,0.3)", border: "1px solid rgba(255,255,255,0.05)" }}>
                          <span className="text-2xl">📅</span>
                          <div className="flex-1">
                            <p className="text-white font-semibold text-sm">{d.day}</p>
                            <p className="text-white/45 text-xs">{d.time}</p>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="space-y-2 mb-6">
                      <p className="text-xs uppercase tracking-wider text-white/35 mb-3">Pricing - tap to pay</p>
                      {course.pricing.map((p, j) => (
                        <PayButton
                          key={j}
                          courseLevel={course.courseLevel}
                          pricingTier={TIER_KEY[p.label]}
                          label={p.label}
                          note={p.note}
                          price={p.price}
                          unit={p.unit}
                          highlight={p.label === "Early Bird"}
                          onSelect={setCheckoutRequest}
                        />
                      ))}
                    </div>

                    <div className="flex items-center gap-2">
                      {course.tags.map((tag, j) => (
                        <span key={j} className="text-xs uppercase tracking-wide text-white/40">
                          {tag}{j < course.tags.length - 1 ? " •" : ""}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
          <p className="text-center text-white/35 text-sm mt-8">
            🎟️ Coupon codes available for Cabin Crew & Bachata Members - <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" style={{ color: "var(--teal)", textDecoration: "underline" }}>Contact us on WhatsApp</a>
          </p>
        </div>
      </section>

      {/* ===== VIDEO SECTION ===== */}
      <section className="relative py-24 px-4 overflow-hidden">
        <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, transparent, rgba(0,201,190,0.04) 50%, transparent)" }} />
        <div className="relative max-w-4xl mx-auto">
          <Reveal>
            <div className="text-center mb-12">
              <p className="text-xs tracking-[0.35em] uppercase font-semibold mb-3" style={{ color: "var(--teal)" }}>See It In Action</p>
              <TextReveal
                word="Watch Us Dance"
                tag="h2"
                className="font-display text-4xl sm:text-5xl font-black text-white"
              />
              <p className="text-white/45 mt-4 max-w-xl mx-auto text-sm leading-relaxed">
                Get a feel for the energy, the method, and what you'll experience in class.
              </p>
            </div>
          </Reveal>

          <Reveal delay={150}>
            <VideoSwitcher
              videos={[
                { id: "1axeDGCL1SFfYBR_KwdVKt1lUvZ-WZNf8", label: "Video 1" },
                { id: "1YeXyKb33beQpaNuj-I3gHxg57b-EXYel", label: "Video 2" },
              ]}
            />
          </Reveal>
        </div>
      </section>

      {/* ===== SOCIAL DANCING CAROUSEL ===== */}
      <SocialDancingCarousel />

      {/* ===== TESTIMONIALS ===== */}
      <section className="relative py-24 overflow-hidden">
        <div className="absolute top-0 left-1/4 w-72 h-72 rounded-full blur-[120px]" style={{ background: "rgba(0,201,190,0.06)" }} />
        <div className="absolute bottom-0 right-1/4 w-72 h-72 rounded-full blur-[120px]" style={{ background: "rgba(0,201,190,0.04)" }} />

        <div className="relative">
          <Reveal>
            <div className="text-center mb-14 px-4">
              <p className="text-xs tracking-[0.35em] uppercase font-semibold mb-3" style={{ color: "var(--teal)" }}>Student Stories</p>
              <TextReveal
                word="What The Tribe Says"
                tag="h2"
                className="font-display text-4xl sm:text-5xl font-black text-white"
              />
            </div>
          </Reveal>

          <TestimonialsCarousel
            speed={30}
            direction="left"
            cardHeight={200}
            testimonials={TESTIMONIALS.map(t => ({
              text: t.text,
              name: t.name,
              role: t.role,
              image: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(t.name)}&backgroundColor=00c9be&fontColor=ffffff`,
            }))}
          />
          <TestimonialsCarousel
            speed={25}
            direction="right"
            cardHeight={200}
            testimonials={[...TESTIMONIALS].reverse().map(t => ({
              text: t.text,
              name: t.name,
              role: t.role,
              image: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(t.name)}&backgroundColor=00c9be&fontColor=ffffff`,
            }))}
            className="mt-4"
          />
        </div>
      </section>

      {/* ===== INSTRUCTORS ===== */}
      <section id="instructors" className="relative py-24 px-4 overflow-hidden">
        <div className="absolute top-1/2 left-0 w-96 h-96 rounded-full blur-[130px]" style={{ background: "rgba(0,201,190,0.07)" }} />
        <div className="absolute top-1/2 right-0 w-96 h-96 rounded-full blur-[130px]" style={{ background: "rgba(0,201,190,0.05)" }} />

        <div className="relative max-w-6xl mx-auto">
          <Reveal>
            <div className="text-center mb-16">
              <p className="text-xs tracking-[0.35em] uppercase font-semibold mb-3" style={{ color: "var(--teal)" }}>Your Instructors</p>
              <TextReveal
                word="Meet Saj & Emi"
                tag="h2"
                className="font-display text-4xl sm:text-5xl font-black text-white"
              />
              <p className="text-white/45 mt-4 max-w-2xl mx-auto">
                The B-YOU Method - where purpose meets passion. Two dancers dedicated to helping you find your rhythm and become the dancer you're meant to be.
              </p>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {[
              {
                img: "/images/instructors-back.jpg", name: "Saj", fullName: "Sajidul Quader",
                role: "Founder & Lead Instructor",
                desc: "10+ years teaching Salsa, Bachata and BachaZouk across Dubai. Founder of Latin Crazy Tribe - one of Dubai's most active Latin dance communities with 8 international festivals hosted.",
                tags: ["Salsa On1", "Bachata Sensual", "BachaZouk", "10+ Years"],
                ig: "https://instagram.com/sajknightsbachata",
              },
              {
                img: "/images/instructors-pose.jpg", name: "Emi", fullName: "Noemi Perna",
                role: "Co-Founder & Instructor",
                desc: "Italian-born, Dubai-based dance educator specialising in body movement, feminine styling and lead-follow technique. Co-creator of the B-YOU Method curriculum.",
                tags: ["Bachata Styling", "Body Movement", "Salsa", "Kizomba"],
                ig: "https://instagram.com/emi_dancer_dubai",
              },
            ].map((inst, i) => (
              <Reveal key={i} delay={i * 150}>
                <div className="relative group">
                  <div className="relative overflow-hidden rounded-3xl" style={{ border: "1px solid rgba(0,201,190,0.15)" }}>
                    <img
                      src={inst.img}
                      alt={`${inst.fullName} - B-YOU Method Instructor`}
                      className="w-full h-[500px] object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                    <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.4) 55%, transparent 100%)" }} />
                    <a
                      href={inst.ig}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${inst.name} on Instagram`}
                      className="absolute top-5 right-5 z-10 flex items-center justify-center w-11 h-11 rounded-full transition-all hover:scale-110"
                      style={{ background: "rgba(0,0,0,0.5)", border: "1px solid rgba(255,255,255,0.2)", backdropFilter: "blur(8px)" }}
                    >
                      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                        <path d="M16 11.37A4 4 0 1112.63 8 4 4 0 0116 11.37z" />
                        <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                      </svg>
                    </a>
                    <div className="absolute bottom-0 left-0 right-0 p-8">
                      <div className="flex flex-wrap gap-2 mb-3">
                        {inst.tags.map(tag => (
                          <span key={tag} className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full"
                            style={{ border: "1px solid rgba(0,201,190,0.35)", color: "var(--teal)", background: "rgba(0,201,190,0.08)" }}>
                            {tag}
                          </span>
                        ))}
                      </div>
                      <h3 className="font-display text-3xl font-black text-white">{inst.name}</h3>
                      <p className="text-white/50 text-xs uppercase tracking-wider mt-0.5 mb-2">{inst.role}</p>
                      <p className="text-white/65 text-sm leading-relaxed">{inst.desc}</p>
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal delay={300}>
            <div className="text-center mt-16">
              <div className="inline-flex items-center gap-4">
                <div className="h-px w-12" style={{ background: "linear-gradient(to right, transparent, var(--teal))" }} />
                <p className="font-display text-xl sm:text-2xl text-white/70 italic">
                  "Dance With Purpose. Live With Passion."
                </p>
                <div className="h-px w-12" style={{ background: "linear-gradient(to left, transparent, var(--teal))" }} />
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ===== LOCATION ===== */}
      <section id="location" className="relative py-24 px-4">
        <div className="max-w-4xl mx-auto">
          <Reveal>
            <div className="text-center mb-12">
              <p className="text-xs tracking-[0.35em] uppercase font-semibold mb-3" style={{ color: "var(--teal)" }}>Location</p>
              <h2 className="font-display text-4xl sm:text-5xl font-black text-white">
                Find Us at <span style={{ color: "var(--teal)" }}>The Dome</span>
              </h2>
            </div>
          </Reveal>

          <Reveal delay={100}>
            <div className="relative rounded-3xl overflow-hidden" style={{ background: "var(--charcoal-mid)", border: "1px solid rgba(255,255,255,0.07)" }}>
              <div className="grid grid-cols-1 md:grid-cols-2">
                <div className="relative h-64 md:h-auto min-h-[300px]">
                  <iframe
                    title="The Dome, JLT, Dubai"
                    src="https://www.google.com/maps?q=The+Dome+Al+Thanyah+Fifth+Jumeirah+Lakes+Towers+Dubai&output=embed"
                    className="absolute inset-0 w-full h-full"
                    style={{ border: 0, filter: "invert(0.9) hue-rotate(180deg) brightness(0.75) contrast(1.2)" }}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
                <div className="p-8 md:p-10 flex flex-col justify-center">
                  <div className="space-y-6">
                    <div className="flex items-start gap-4">
                      <span className="text-3xl">📍</span>
                      <div>
                        <p className="text-xs uppercase tracking-wider text-white/35 mb-1">Venue</p>
                        <p className="text-lg font-bold text-white">The Dome</p>
                        <p className="text-sm text-white/55 mt-1">Al Thanyah Fifth<br />Jumeirah Lakes Towers<br />Dubai, UAE</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-4">
                      <span className="text-3xl">🚇</span>
                      <div>
                        <p className="text-xs uppercase tracking-wider text-white/35 mb-1">Getting Here</p>
                        <p className="text-sm text-white/55">JLT Metro Station - 5 min walk. Free parking available at The Dome.</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-4">
                      <span className="text-3xl">👥</span>
                      <div>
                        <p className="text-xs uppercase tracking-wider text-white/35 mb-1">Class Size</p>
                        <p className="text-sm text-white/55">Capped at <strong className="text-white">20 students</strong> per class for hands-on attention from Saj &amp; Emi.</p>
                      </div>
                    </div>
                    <a
                      href="https://www.google.com/maps/search/?api=1&query=The+Dome+Al+Thanyah+Fifth+Jumeirah+Lakes+Towers+Dubai"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 font-semibold text-sm hover:opacity-80 transition-opacity"
                      style={{ color: "var(--teal)" }}
                    >
                      Get Directions →
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ===== FAQ ===== */}
      <section id="faq" className="relative py-24 px-4">
        <div className="max-w-3xl mx-auto">
          <Reveal>
            <div className="text-center mb-16">
              <p className="text-xs tracking-[0.35em] uppercase font-semibold mb-3" style={{ color: "var(--teal)" }}>Questions</p>
              <h2 className="font-display text-4xl sm:text-5xl font-black text-white">
                Frequently <span style={{ color: "var(--teal)" }}>Asked</span>
              </h2>
            </div>
          </Reveal>

          <div className="space-y-4">
            {FAQS.map((faq, i) => (
              <Reveal key={i} delay={i * 60}>
                <FAQItem faq={faq} index={i} />
              </Reveal>
            ))}
          </div>

          <Reveal delay={200}>
            <div className="text-center mt-12">
              <p className="text-white/45 text-sm mb-4">Still have questions?</p>
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 font-semibold hover:opacity-80 transition-opacity"
                style={{ color: "var(--teal)" }}
              >
                💬 Message us on WhatsApp →
              </a>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ===== REGISTRATION FORM ===== */}
      <section id="register" className="relative py-24 px-4 overflow-hidden">
        <div className="absolute top-1/4 left-1/3 w-72 h-72 rounded-full blur-[130px]" style={{ background: "rgba(0,201,190,0.07)" }} />
        <div className="absolute bottom-1/4 right-1/3 w-72 h-72 rounded-full blur-[130px]" style={{ background: "rgba(0,201,190,0.05)" }} />

        <div className="relative max-w-2xl mx-auto">
          <Reveal>
            <div className="text-center mb-12">
              <p className="text-xs tracking-[0.35em] uppercase font-semibold mb-3" style={{ color: "var(--teal)" }}>Not ready to book?</p>
              <h2 className="font-display text-4xl sm:text-5xl font-black text-white">
                Join <span style={{ color: "var(--teal)" }}>The Tribe</span>
              </h2>
              <p className="text-white/55 mt-4 text-base max-w-lg mx-auto leading-relaxed">
                Get on our list, no payment now. We'll send you class updates and everything you need to know.
              </p>
              <p className="text-sm mt-3">
                Already know what you want? <a href="#courses" className="font-semibold underline" style={{ color: "var(--teal)" }}>Jump straight to pricing ↑</a>
              </p>
              <div className="flex flex-wrap justify-center gap-4 mt-5 text-xs text-white/40">
                <span>✓ No partner needed</span>
                <span>✓ No experience needed</span>
                <span>✓ Level 1 from 300 AED</span>
              </div>
            </div>
          </Reveal>

          <Reveal delay={100}>
            <RegistrationForm onRequestCheckout={setCheckoutRequest} />
          </Reveal>
        </div>
      </section>

      {/* ===== FINAL CTA ===== */}
      <section className="relative py-24 px-4 overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-20"
          style={{ backgroundImage: "url(/images/salsa-scene.png)" }}
        />
        <div className="absolute inset-0" style={{ background: "linear-gradient(to bottom, var(--charcoal), rgba(13,13,13,0.8), var(--charcoal))" }} />

        <Reveal>
          <div className="relative max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider px-4 py-2 rounded-full mb-8 animate-pulse-glow-gold"
              style={{ border: "1px solid rgba(240,165,0,0.35)", background: "rgba(240,165,0,0.08)", color: "var(--gold)" }}>
              ⚡ Limited Spots Available
            </div>

            <h2 className="font-display text-5xl sm:text-6xl font-black leading-tight text-white">
              Ready to <span style={{ color: "var(--teal)" }}>Dance?</span>
            </h2>
            <p className="text-lg text-white/55 mt-6 max-w-xl mx-auto">
              Join the B-YOU Method and discover the joy of Salsa On1.
              No partner, no experience. Just bring your energy and we'll do the rest.
            </p>

            <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
              <a
                href="#courses"
                className="font-bold text-lg px-10 py-4 rounded-xl hover:opacity-90 transition-opacity shadow-[0_0_50px_rgba(0,201,190,0.2)] animate-pulse-glow"
                style={{ background: "var(--teal)", color: "#000" }}
              >
                Book Now →
              </a>
              <a
                href="https://latincrazytribe.com"
                target="_blank"
                rel="noopener noreferrer"
                className="border border-white/20 text-white font-medium text-lg px-8 py-4 rounded-xl hover:bg-white/5 transition-colors"
              >
                Visit latincrazytribe.com
              </a>
            </div>

            <p className="text-white/30 text-sm mt-8">
              Classes are capped at 20 students. Don't miss out.
            </p>
          </div>
        </Reveal>
      </section>

      {/* ===== FOOTER ===== */}
      <footer className="border-t py-12 px-4" style={{ background: "#0a0a0a", borderColor: "rgba(255,255,255,0.06)" }}>
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            <div>
              <img src="/images/byou-logo.png" alt="B-YOU by Saj & Emi" className="h-20 w-auto object-contain mb-4" />
              <p className="text-white/45 text-sm">Dance Your Story. The B-YOU Method by Saj &amp; Emi.</p>
              <p className="text-white/25 text-xs mt-2 tracking-[0.2em] uppercase">Move • Connect • Express</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider text-white/35 mb-4">Get in Touch</p>
              <div className="space-y-3 text-sm">
                <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-3 text-white/60 transition-colors hover:text-white"
                  onMouseEnter={e => (e.currentTarget.style.color = "var(--teal)")}
                  onMouseLeave={e => (e.currentTarget.style.color = "rgba(255,255,255,0.6)")}>
                  📷 @latincrazytribe
                </a>
                <a href={WHATSAPP_SAJ} target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-3 text-white/60 transition-colors"
                  onMouseEnter={e => (e.currentTarget.style.color = "var(--teal)")}
                  onMouseLeave={e => (e.currentTarget.style.color = "rgba(255,255,255,0.6)")}>
                  💬 Saj - +971 52 779 9915
                </a>
                <a href={WHATSAPP_EMI} target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-3 text-white/60 transition-colors"
                  onMouseEnter={e => (e.currentTarget.style.color = "var(--teal)")}
                  onMouseLeave={e => (e.currentTarget.style.color = "rgba(255,255,255,0.6)")}>
                  💬 Emi - +971 58 642 5833
                </a>
                <a href={WEBSITE_URL} target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-3 text-white/60 transition-colors"
                  onMouseEnter={e => (e.currentTarget.style.color = "var(--teal)")}
                  onMouseLeave={e => (e.currentTarget.style.color = "rgba(255,255,255,0.6)")}>
                  🌐 latincrazytribe.com
                </a>
              </div>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider text-white/35 mb-4">Quick Links</p>
              <div className="space-y-3 text-sm">
                {["#courses|Course Details", "#learn|What You'll Learn", "#instructors|Instructors", "#location|Location", "#faq|FAQ", "#register|Register"].map((item) => {
                  const [href, label] = item.split("|");
                  const isRegister = href === "#register";
                  return (
                    <a key={href} href={href}
                      className="block text-white/60 transition-colors"
                      style={isRegister ? { color: "var(--teal)", fontWeight: 600 } : {}}
                      onMouseEnter={e => (e.currentTarget.style.color = isRegister ? "var(--teal-bright)" : "rgba(255,255,255,0.9)")}
                      onMouseLeave={e => (e.currentTarget.style.color = isRegister ? "var(--teal)" : "rgba(255,255,255,0.6)")}>
                      {label}
                    </a>
                  );
                })}
              </div>
            </div>
          </div>
          <div className="border-t pt-6 flex flex-col sm:flex-row items-center justify-between gap-4" style={{ borderColor: "rgba(255,255,255,0.05)" }}>
            <p className="text-white/25 text-xs">© 2026 B-YOU Method. All rights reserved.</p>
            <p className="text-white/25 text-xs tracking-[0.2em] uppercase">B-YOU Method by Saj &amp; Emi · latincrazytribe.com</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

// ===== SOCIAL DANCING CAROUSEL =====
const SOCIAL_VIDEOS = [
  { id: "1QqnLJB-LEp0JT_nXgeQfU88tYQUnQc0H", label: "On The Floor" },
  { id: "1Mk4FxEmXZQuBtjSbyfEOVpU21iOfj5ta", label: "Feel The Rhythm" },
  { id: "1ZV40dfrQ4PpYblIV5f879cnVPXK8gwwO", label: "Connection" },
  { id: "1X3F12T03zuTZ380Hi-3vosBrFIaJ_nhb", label: "Lead & Follow" },
  { id: "1cTMQCyf2zGtYsqDqRHcyTEzhcP9SBVe1", label: "Flow State" },
  { id: "17tcJhcb1NLyz-n2s23rocWY68XKY4yJB", label: "Pure Salsa" },
];

function SocialDancingCarousel() {
  const [active, setActive] = useState(0);
  const [fading, setFading] = useState(false);
  const frameRef = useRef<HTMLDivElement>(null);

  const switchTo = useCallback((i: number) => {
    if (i === active || fading) return;
    setFading(true);
    setTimeout(() => {
      setActive(i);
      setFading(false);
    }, 250);
  }, [active, fading]);

  return (
    <section className="relative py-24 px-4 overflow-hidden">
      <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(0,201,190,0.03) 0%, transparent 100%)" }} />
      <div className="relative max-w-5xl mx-auto">

        <Reveal>
          <div className="text-center mb-12">
            <p className="text-xs tracking-[0.35em] uppercase font-semibold mb-3" style={{ color: "var(--teal)" }}>The Instructors In Action</p>
            <TextReveal
              word="Social Dancing"
              tag="h2"
              className="font-display text-4xl sm:text-5xl font-black text-white"
            />
            <p className="text-white/45 mt-4 max-w-xl mx-auto text-sm leading-relaxed">
              Watch Saj & Emi on the social dance floor. The real thing, unscripted, in the moment.
            </p>
          </div>
        </Reveal>

        {/* Featured player */}
        <Reveal delay={100}>
          <div
            ref={frameRef}
            className="relative rounded-3xl overflow-hidden transition-opacity duration-250"
            style={{
              border: "1px solid rgba(0,201,190,0.25)",
              aspectRatio: "16/9",
              opacity: fading ? 0 : 1,
              transition: "opacity 0.25s ease",
            }}
          >
            <iframe
              key={active}
              src={`https://drive.google.com/file/d/${SOCIAL_VIDEOS[active].id}/preview`}
              title={`Saj & Emi Social Dancing - ${SOCIAL_VIDEOS[active].label}`}
              allow="autoplay"
              allowFullScreen
              className="absolute inset-0 w-full h-full"
              loading="lazy"
            />
            {/* Active label */}
            <div className="absolute bottom-0 left-0 right-0 px-5 py-4 pointer-events-none"
              style={{ background: "linear-gradient(to top, rgba(0,0,0,0.8), transparent)" }}>
              <span className="text-white font-bold text-sm">{SOCIAL_VIDEOS[active].label}</span>
              <span className="text-white/40 text-xs ml-2">{active + 1} / {SOCIAL_VIDEOS.length}</span>
            </div>
          </div>
        </Reveal>

        {/* Thumbnail strip */}
        <Reveal delay={200}>
          <div className="flex gap-3 mt-5 overflow-x-auto pb-2 snap-x snap-mandatory scrollbar-hide">
            {SOCIAL_VIDEOS.map((v, i) => (
              <button
                key={i}
                onClick={() => switchTo(i)}
                className="flex-shrink-0 snap-start relative rounded-xl overflow-hidden transition-all duration-300 focus:outline-none"
                style={{
                  width: 120,
                  height: 68,
                  border: `2px solid ${i === active ? "var(--teal)" : "rgba(255,255,255,0.08)"}`,
                  opacity: i === active ? 1 : 0.5,
                  transform: i === active ? "scale(1.04)" : "scale(1)",
                  background: "var(--charcoal-mid)",
                }}
                aria-label={`Play ${v.label}`}
              >
                {/* Mini iframe preview - only render nearby cards for perf */}
                {Math.abs(i - active) <= 2 ? (
                  <iframe
                    src={`https://drive.google.com/file/d/${v.id}/preview`}
                    title={v.label}
                    className="absolute inset-0 w-full h-full pointer-events-none"
                    style={{ transform: "scale(1.4)", transformOrigin: "center" }}
                    loading="lazy"
                    tabIndex={-1}
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="font-display text-2xl font-black text-white/20">{i + 1}</span>
                  </div>
                )}
                {/* Active teal glow ring */}
                {i === active && (
                  <div className="absolute inset-0 rounded-xl pointer-events-none"
                    style={{ boxShadow: "inset 0 0 0 2px var(--teal)" }} />
                )}
                {/* Label on hover */}
                <div className="absolute bottom-0 left-0 right-0 px-1.5 py-1 text-[9px] font-bold text-white truncate"
                  style={{ background: "rgba(0,0,0,0.7)" }}>
                  {v.label}
                </div>
              </button>
            ))}
          </div>

          {/* Prev / Next controls */}
          <div className="flex items-center justify-between mt-5">
            <button
              onClick={() => switchTo((active - 1 + SOCIAL_VIDEOS.length) % SOCIAL_VIDEOS.length)}
              className="flex items-center gap-2 text-sm font-semibold px-4 py-2 rounded-xl transition-all"
              style={{ background: "rgba(255,255,255,0.06)", color: "rgba(255,255,255,0.6)", border: "1px solid rgba(255,255,255,0.1)" }}
            >
              ← Prev
            </button>
            {/* Dot indicators */}
            <div className="flex gap-2">
              {SOCIAL_VIDEOS.map((_, i) => (
                <button key={i} onClick={() => switchTo(i)}
                  className="rounded-full transition-all duration-300"
                  style={{
                    width: i === active ? 20 : 6,
                    height: 6,
                    background: i === active ? "var(--teal)" : "rgba(255,255,255,0.2)",
                  }}
                />
              ))}
            </div>
            <button
              onClick={() => switchTo((active + 1) % SOCIAL_VIDEOS.length)}
              className="flex items-center gap-2 text-sm font-semibold px-4 py-2 rounded-xl transition-all"
              style={{ background: "rgba(255,255,255,0.06)", color: "rgba(255,255,255,0.6)", border: "1px solid rgba(255,255,255,0.1)" }}
            >
              Next →
            </button>
          </div>
        </Reveal>

        {/* Instagram follow CTAs */}
        <Reveal delay={250}>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-10">
            <a
              href="https://instagram.com/latincrazytribe"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 text-sm font-semibold px-5 py-3 rounded-xl transition-all hover:opacity-85"
              style={{ background: "rgba(0,201,190,0.08)", border: "1px solid rgba(0,201,190,0.3)", color: "var(--teal)" }}
            >
              <InstagramIcon />
              @latincrazytribe
            </a>
            <a
              href="https://instagram.com/latinnightsdubai"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 text-sm font-semibold px-5 py-3 rounded-xl transition-all hover:opacity-85"
              style={{ background: "rgba(0,201,190,0.08)", border: "1px solid rgba(0,201,190,0.3)", color: "var(--teal)" }}
            >
              <InstagramIcon />
              @latinnightsdubai
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function InstagramIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1112.63 8 4 4 0 0116 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  );
}

// ===== VIDEO SWITCHER =====
function VideoSwitcher({ videos }: { videos: { id: string; label: string }[] }) {
  const [active, setActive] = useState(0);
  return (
    <div>
      {videos.length > 1 && (
        <div className="flex gap-2 mb-4 justify-center">
          {videos.map((v, i) => (
            <button
              key={i}
              onClick={() => setActive(i)}
              className="px-5 py-2 rounded-xl text-sm font-bold transition-all"
              style={{
                background: active === i ? "var(--teal)" : "rgba(255,255,255,0.06)",
                color: active === i ? "#000" : "rgba(255,255,255,0.5)",
                border: `1px solid ${active === i ? "var(--teal)" : "rgba(255,255,255,0.1)"}`,
              }}
            >
              {v.label}
            </button>
          ))}
        </div>
      )}
      <div className="relative rounded-3xl overflow-hidden" style={{ border: "1px solid rgba(0,201,190,0.2)", aspectRatio: "16/9" }}>
        <iframe
          key={active}
          src={`https://drive.google.com/file/d/${videos[active].id}/preview`}
          title={`B-YOU Method - ${videos[active].label}`}
          allow="autoplay"
          allowFullScreen
          className="absolute inset-0 w-full h-full"
          loading="lazy"
        />
      </div>
    </div>
  );
}

// ===== FLOATING WHATSAPP =====
function FloatingWhatsApp() {
  const [visible, setVisible] = useState(false);
  const sentinel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = sentinel.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.boundingClientRect.top < 0),
      { threshold: 0 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return (
    <>
    <div ref={sentinel} aria-hidden className="absolute top-[300px] left-0 h-px w-px pointer-events-none" />
    <a
      href="https://wa.me/971586425833?text=Hi%20Emi!%20I%27m%20interested%20in%20the%20Salsa%20On1%20Crash%20Course."
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 font-semibold text-sm px-4 py-3 rounded-2xl shadow-2xl transition-all duration-300"
      style={{
        background: "#25D366",
        color: "#000",
        opacity: visible ? 1 : 0,
        pointerEvents: visible ? "auto" : "none",
        transform: visible ? "translateY(0) scale(1)" : "translateY(12px) scale(0.95)",
        boxShadow: "0 8px 32px rgba(37,211,102,0.35)",
      }}
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
      </svg>
      Chat with Emi
    </a>
    </>
  );
}

// ===== FAQ ITEM =====
function FAQItem({ faq, index }: { faq: { q: string; a: string }; index: number }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="rounded-xl overflow-hidden transition-colors"
      style={{ background: "var(--charcoal-mid)", border: `1px solid ${open ? "rgba(0,201,190,0.25)" : "rgba(255,255,255,0.07)"}` }}>
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between gap-4 px-6 py-4 text-left"
      >
        <span className="text-white font-semibold text-sm sm:text-base">{faq.q}</span>
        <span className="text-xl transition-transform duration-300 flex-shrink-0"
          style={{ color: "var(--teal)", transform: open ? "rotate(45deg)" : "rotate(0deg)" }}>
          +
        </span>
      </button>
      <div className="overflow-hidden transition-all duration-300" style={{ maxHeight: open ? "200px" : "0px" }}>
        <p className="px-6 pb-4 text-white/55 text-sm leading-relaxed">{faq.a}</p>
      </div>
    </div>
  );
}

// ===== REGISTRATION FORM =====
// ── Google Apps Script endpoint ──────────────────────────────────────────────
// 1. Open your Google Sheet → Extensions → Apps Script
// 2. Paste the code from the APPS_SCRIPT_CODE comment below → Save → Deploy
//    as Web App (Execute as: Me, Access: Anyone) → copy the /exec URL here:
const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbxfFafwoxj7qLRLLS6S9_8yXGeLmAmGa0AOewyKGEWtkS7o9C9rYaQIqVaUZMCwXoD9/exec";
// APPS_SCRIPT_CODE:
// function doPost(e) {
//   var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
//   var d = JSON.parse(e.postData.contents);
//   sheet.appendRow([new Date(),d.name,d.email,d.phone,d.course,d.heard,"New Lead"]);
//   return ContentService.createTextOutput(JSON.stringify({ok:true}))
//     .setMimeType(ContentService.MimeType.JSON);
// }
// ─────────────────────────────────────────────────────────────────────────────

function RegistrationForm({ onRequestCheckout }: { onRequestCheckout: (req: CheckoutRequest) => void }) {
  const [step, setStep] = useState<"form" | "loading" | "success">("form");
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    course: "Salsa",
    heard: "",
    message: "",
    consent: false,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStep("loading");

    // Marketing attribution: capture UTM tags + page context at submit time
    const params = new URLSearchParams(window.location.search);
    const payload = {
      ...formData,
      consent: formData.consent ? "Yes" : "No",
      utm_source: params.get("utm_source") || "",
      utm_medium: params.get("utm_medium") || "",
      utm_campaign: params.get("utm_campaign") || "",
      page_url: window.location.href,
      timestamp: new Date().toISOString(),
    };

    try {
      await fetch(GOOGLE_SCRIPT_URL, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
    } catch {
      // no-cors won't surface errors - treat as ok, lead still gets Wix links
    }

    setStep("success");
  };

  if (step === "loading") {
    return (
      <div className="rounded-3xl p-12 text-center" style={{ background: "var(--charcoal-mid)", border: "1px solid rgba(255,255,255,0.07)" }}>
        <div className="inline-block w-10 h-10 border-4 rounded-full animate-spin mb-4"
          style={{ borderColor: "rgba(0,201,190,0.2)", borderTopColor: "var(--teal)" }} />
        <p className="text-white/55 text-sm">Saving your spot...</p>
      </div>
    );
  }

  if (step === "success") {
    return (
      <div className="rounded-3xl p-8 text-center space-y-6" style={{ background: "var(--charcoal-mid)", border: "1px solid rgba(0,201,190,0.3)" }}>
        <div className="text-5xl">🎉</div>
        <div>
          <h3 className="font-display text-2xl font-black text-white mb-2">You're in, {formData.name.split(" ")[0]}!</h3>
          <p className="text-white/55 text-sm leading-relaxed">
            We've received your interest. Ready to book the Salsa On1 crash course? Spots are filling up.
          </p>
        </div>
        <div className="space-y-3">
          <button type="button"
              onClick={() => onRequestCheckout({ courseLevel: "level1", pricingTier: "regular", priceLabel: "Level 1 - Beginners - 300 AED" })}
              className="flex items-center justify-between w-full rounded-2xl px-5 py-4 font-bold text-black transition-opacity hover:opacity-90"
              style={{ background: "var(--teal)" }}>
              <span>Pay for Level 1 - Beginners</span>
              <span className="text-sm font-black">300 AED →</span>
            </button>
            <button type="button"
              onClick={() => onRequestCheckout({ courseLevel: "level2", pricingTier: "regular", priceLabel: "Level 2 - Improvers - 450 AED" })}
              className="flex items-center justify-between w-full rounded-2xl px-5 py-4 font-bold text-black transition-opacity hover:opacity-90"
              style={{ background: "var(--gold)" }}>
              <span>Pay for Level 2 - Improvers</span>
              <span className="text-sm font-black">450 AED →</span>
            </button>
          <a href="https://wa.me/971586425833?text=Hi%20Emi%2C%20I%20just%20signed%20up%20for%20the%20Salsa%20crash%20course!"
            target="_blank" rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 w-full rounded-2xl px-5 py-3 text-sm font-semibold transition-opacity hover:opacity-80"
            style={{ background: "rgba(37,211,102,0.12)", border: "1px solid rgba(37,211,102,0.3)", color: "#25d366" }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
            Questions? Message us on WhatsApp
          </a>
        </div>
        <p className="text-xs text-white/30">We'll follow up with your class schedule and location details.</p>
      </div>
    );
  }

  const inputStyle = { background: "rgba(0,0,0,0.4)", border: "1px solid rgba(255,255,255,0.08)" };
  const inputFocus = (e: React.FocusEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => { e.currentTarget.style.borderColor = "rgba(0,201,190,0.5)"; e.currentTarget.style.outline = "none"; };
  const inputBlur = (e: React.FocusEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)"; };

  return (
    <form onSubmit={handleSubmit} className="rounded-3xl p-6 sm:p-8 space-y-5"
      style={{ background: "var(--charcoal-mid)", border: "1px solid rgba(255,255,255,0.07)" }}>

      {/* Style selection */}
      <div>
        <label className="block text-xs font-semibold text-white/40 mb-3 uppercase tracking-wider">Which style are you into?</label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {["Salsa", "Bachata", "Kizomba", "Other"].map((opt) => (
            <button key={opt} type="button"
              onClick={() => setFormData({ ...formData, course: opt })}
              className="text-center rounded-xl px-3 py-3 transition-all"
              style={formData.course === opt
                ? { border: "1px solid rgba(0,201,190,0.5)", background: "rgba(0,201,190,0.08)" }
                : { border: "1px solid rgba(255,255,255,0.08)", background: "rgba(0,0,0,0.3)" }}>
              <p className="text-sm font-bold" style={{ color: formData.course === opt ? "var(--teal)" : "#fff" }}>{opt}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Name + Phone */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-white/40 mb-2 uppercase tracking-wider">Full Name</label>
          <input type="text" required placeholder="Your name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            onFocus={inputFocus} onBlur={inputBlur}
            className="w-full rounded-xl px-4 py-3 text-white text-sm placeholder-white/25 transition-all"
            style={inputStyle} />
        </div>
        <div>
          <label className="block text-xs font-semibold text-white/40 mb-2 uppercase tracking-wider">WhatsApp Number</label>
          <input type="tel" required placeholder="+971 5x xxx xxxx"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            onFocus={inputFocus} onBlur={inputBlur}
            className="w-full rounded-xl px-4 py-3 text-white text-sm placeholder-white/25 transition-all"
            style={inputStyle} />
        </div>
      </div>

      {/* Email */}
      <div>
        <label className="block text-xs font-semibold text-white/40 mb-2 uppercase tracking-wider">Email Address</label>
        <input type="email" required placeholder="you@example.com"
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          onFocus={inputFocus} onBlur={inputBlur}
          className="w-full rounded-xl px-4 py-3 text-white text-sm placeholder-white/25 transition-all"
          style={inputStyle} />
      </div>

      {/* How did you hear */}
      <div>
        <label className="block text-xs font-semibold text-white/40 mb-2 uppercase tracking-wider">How did you hear about us?</label>
        <select value={formData.heard}
          onChange={(e) => setFormData({ ...formData, heard: e.target.value })}
          onFocus={inputFocus} onBlur={inputBlur}
          className="w-full rounded-xl px-4 py-3 text-sm transition-all appearance-none"
          style={{ ...inputStyle, color: formData.heard ? "#fff" : "rgba(255,255,255,0.25)" }}>
          <option value="" disabled>Select one…</option>
          <option value="Instagram">Instagram</option>
          <option value="TikTok">TikTok</option>
          <option value="Facebook">Facebook</option>
          <option value="WhatsApp">WhatsApp</option>
          <option value="Friend / referral">Friend / referral</option>
          <option value="Ambassador referral">Ambassador referral</option>
          <option value="Attended a social or party">Attended a social or party</option>
          <option value="Attended the festival">Attended the festival</option>
          <option value="Google search">Google search</option>
          <option value="Other">Other</option>
        </select>
      </div>

      {/* Optional message */}
      <div>
        <label className="block text-xs font-semibold text-white/40 mb-2 uppercase tracking-wider">Anything else? <span className="normal-case text-white/25">(optional)</span></label>
        <textarea rows={2} placeholder="Preferred class times, questions, dance level…"
          value={formData.message}
          onChange={(e) => setFormData({ ...formData, message: e.target.value })}
          onFocus={inputFocus} onBlur={inputBlur}
          className="w-full rounded-xl px-4 py-3 text-white text-sm placeholder-white/25 transition-all resize-y"
          style={inputStyle} />
      </div>

      {/* Consent */}
      <label className="flex items-start gap-3 cursor-pointer">
        <input type="checkbox" required
          checked={formData.consent}
          onChange={(e) => setFormData({ ...formData, consent: e.target.checked })}
          className="mt-0.5 h-4 w-4 shrink-0"
          style={{ accentColor: "var(--teal)" }} />
        <span className="text-xs text-white/45 leading-relaxed">
          I agree to be contacted by Latin Crazy Tribe via WhatsApp, email, or phone about classes, events, and offers.
        </span>
      </label>

      <button type="submit"
        className="w-full font-bold text-lg py-4 rounded-xl transition-opacity hover:opacity-90 animate-pulse-glow"
        style={{ background: "var(--teal)", color: "#000" }}>
        Reserve My Spot - It's Free to Register →
      </button>

      <p className="text-center text-xs text-white/30">
        No payment now. We'll send you the booking link to secure your place.
      </p>

      <div className="relative flex items-center py-1">
        <div className="flex-1 h-px" style={{ background: "rgba(255,255,255,0.08)" }} />
        <span className="px-3 text-[11px] uppercase tracking-wider text-white/30">or</span>
        <div className="flex-1 h-px" style={{ background: "rgba(255,255,255,0.08)" }} />
      </div>

      <button
        type="button"
        onClick={() => onRequestCheckout({ courseLevel: "level1", pricingTier: "regular", priceLabel: "Level 1 - Beginners - 300 AED" })}
        className="flex items-center justify-between w-full rounded-xl px-5 py-4 font-bold transition-opacity hover:opacity-90"
        style={{ background: "rgba(240,165,0,0.1)", border: "1px solid rgba(240,165,0,0.35)", color: "var(--gold)" }}>
        <span>⚡ Skip the Wait - Pay Now</span>
        <span className="font-display text-lg font-black">300 AED →</span>
      </button>
      <p className="text-center text-xs text-white/30 -mt-2">
        Secure payment via Ziina, instant confirmation.
      </p>
    </form>
  );
}

// ===== PAYMENT SUCCESS PAGE =====
// Ziina redirects here after checkout. The payment intent id is NOT trusted
// blindly - we call /api/verify-payment to confirm the real status server-side
// before showing "Paid" (the URL alone isn't proof of payment).
export function PaymentSuccess() {
  const [state, setState] = useState<"checking" | "paid" | "pending" | "failed" | "error">("checking");
  const params = new URLSearchParams(window.location.search);
  const ref = params.get("ref") || "";
  const pi = params.get("pi") || "";

  useEffect(() => {
    if (!pi) {
      setState("error");
      return;
    }
    fetch(`/api/verify-payment?pi=${encodeURIComponent(pi)}`)
      .then((r) => r.json())
      .then((data) => {
        if (!data.ok) return setState("error");
        if (data.status === "completed" || data.status === "succeeded") setState("paid");
        else if (data.status === "pending" || data.status === "requires_payment_instrument") setState("pending");
        else setState("failed");
      })
      .catch(() => setState("error"));
  }, [pi]);

  return (
    <div className="min-h-screen flex items-center justify-center px-4" style={{ background: "var(--charcoal)" }}>
      <div className="max-w-md w-full rounded-3xl p-8 text-center space-y-5"
        style={{ background: "var(--charcoal-mid)", border: "1px solid rgba(0,201,190,0.3)" }}>
        {state === "checking" && (
          <>
            <div className="inline-block w-10 h-10 border-4 rounded-full animate-spin"
              style={{ borderColor: "rgba(0,201,190,0.2)", borderTopColor: "var(--teal)" }} />
            <p className="text-white/55 text-sm">Confirming your payment...</p>
          </>
        )}
        {state === "paid" && (
          <>
            <div className="text-5xl">🎉</div>
            <h1 className="font-display text-2xl font-black text-white">Payment Confirmed!</h1>
            <p className="text-white/55 text-sm leading-relaxed">
              You're booked in. Booking reference: <span className="text-white font-semibold">{ref}</span>.
              We'll WhatsApp you the class details shortly.
            </p>
            <a href="https://wa.me/971586425833" target="_blank" rel="noopener noreferrer"
              className="inline-block font-bold px-6 py-3 rounded-xl"
              style={{ background: "var(--teal)", color: "#000" }}>
              Message us on WhatsApp
            </a>
          </>
        )}
        {state === "pending" && (
          <>
            <div className="text-5xl">⏳</div>
            <h1 className="font-display text-2xl font-black text-white">Payment Processing</h1>
            <p className="text-white/55 text-sm leading-relaxed">
              Your payment is still being confirmed. This can take a moment - refresh this page shortly.
            </p>
          </>
        )}
        {(state === "failed" || state === "error") && (
          <>
            <div className="text-5xl">⚠️</div>
            <h1 className="font-display text-2xl font-black text-white">Payment Not Confirmed</h1>
            <p className="text-white/55 text-sm leading-relaxed">
              We couldn't confirm this payment. If money was taken from your account, message us and we'll sort it out immediately.
            </p>
            <a href="https://wa.me/971586425833" target="_blank" rel="noopener noreferrer"
              className="inline-block font-bold px-6 py-3 rounded-xl"
              style={{ background: "var(--teal)", color: "#000" }}>
              Message us on WhatsApp
            </a>
          </>
        )}
        <a href="/" className="block text-xs text-white/30 underline">Back to homepage</a>
      </div>
    </div>
  );
}

export default Index;
