/* ============================================================
   AEKI Media — Interactive Indonesian Coffee Media homepage
   ============================================================ */

const { useState, useEffect, useMemo, useRef } = React;

// Inline tweaks: simple panel + protocol, no external dep
function useTweaks(defaults) {
  const [v, setV] = useState(defaults);
  const set = (k, val) => {
    const edits = typeof k === 'object' ? k : { [k]: val };
    setV((p) => ({ ...p, ...edits }));
    try {window.parent.postMessage({ type: '__edit_mode_set_keys', edits }, '*');} catch (e) {}
  };
  return [v, set];
}

function TweaksPanel({ children }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const onMsg = (e) => {
      const t = e?.data?.type;
      if (t === '__activate_edit_mode') setOpen(true);else
      if (t === '__deactivate_edit_mode') setOpen(false);
    };
    window.addEventListener('message', onMsg);
    try {window.parent.postMessage({ type: '__edit_mode_available' }, '*');} catch (e) {}
    return () => window.removeEventListener('message', onMsg);
  }, []);
  if (!open) return null;
  return (
    <div className="tweaks-panel">
      <div className="tweaks-header">
        <span>Tweaks</span>
        <button onClick={() => {setOpen(false);try {window.parent.postMessage({ type: '__edit_mode_dismissed' }, '*');} catch (e) {}}}>✕</button>
      </div>
      <div className="tweaks-body">{children}</div>
    </div>);

}
function TweakSection({ label, children }) {
  return <div className="tweaks-section"><div className="tweaks-section-label">{label}</div>{children}</div>;
}
function TweakRadio({ label, value, options, onChange }) {
  const opts = options.map((o) => typeof o === 'object' ? o : { value: o, label: o });
  return (
    <div className="tweaks-radio">
      <div className="tweaks-radio-label">{label}</div>
      <div className="tweaks-radio-track">
        {opts.map((o) =>
        <button key={o.value}
        className={"tweaks-radio-opt" + (o.value === value ? " is-active" : "")}
        onClick={() => onChange(o.value)}>{o.label}</button>
        )}
      </div>
    </div>);

}

/* --------- Tweak defaults (host-persistable JSON block) --------- */
const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "heroLayout": "framed",
  "accent": "coffee",
  "adDensity": "full"
} /*EDITMODE-END*/;

/* --------- DATA --------- */

const ARTICLES = [
// hero
{ id: "h1", kind: "hero", tag: "Liputan Khusus", category: "Berita", title: "Era Emas Rantai Pasok Kopi Indonesia: Membangun Sinergi Dari Petani Hingga Pasar Global", excerpt: "Sejak 1979, AEKI menjadi jembatan antara 2 juta pelaku industri kopi nusantara. Di tengah dinamika pasar dunia 2026, asosiasi ini memimpin transformasi menuju kopi specialty bersertifikasi global.", author: "Redaksi AEKI", date: "5 Mei 2026" },
// berita terbaru — 6
{ id: "n1", kind: "card", category: "Berita", title: "Kopi Indonesia: Jenis Dan Sejarah Yang Wajib Diketahui", author: "Tim Redaksi", date: "4 Mei 2026", img: 1 },
{ id: "n2", kind: "card", category: "Pasar", title: "Update Harga Kopi Dunia 2026: Fluktuasi Pasar Global", author: "Irfan Anwar", date: "3 Mei 2026", img: 2 },
{ id: "n3", kind: "card", category: "Ekspor", title: "Cara Ekspor Kopi: Prosedur, Dokumen, Dan Biayanya", author: "BPD AEKI", date: "2 Mei 2026", img: 3 },
{ id: "n4", kind: "card", category: "Ekspor", title: "EUDR Mulai Berlaku: Kesiapan Eksportir Kopi Indonesia Menuju Eropa", author: "Tim Redaksi", date: "1 Mei 2026", img: 6 },
{ id: "n5", kind: "card", category: "Berita", title: "AEKI Gelar Rapat Koordinasi Eksportir Se-Sumatra Di Medan", author: "BPD Sumut", date: "30 April 2026", img: 9 },
{ id: "n6", kind: "card", category: "Pasar", title: "Cadangan Kopi Brazil Menyusut, Indonesia Berpeluang Tambah Pangsa", author: "Irfan Anwar", date: "29 April 2026", img: 11 },
// alat & perlengkapan — 2 large
{ id: "g1", kind: "large", category: "Industri", title: "Teknologi Pasca-Panen Terbaru: Inovasi Untuk Petani Kopi Indonesia", author: "Tim Riset AEKI", date: "28 April 2026", img: 4 },
{ id: "g2", kind: "large", category: "Roasting", title: "Mesin Sangrai Lokal Vs Impor: Mana Yang Lebih Cocok Untuk UMKM?", author: "Pelatihan AEKI", date: "27 April 2026", img: 5 },
// panduan daerah — 4
{ id: "c1", kind: "guide", category: "Daerah", title: "Panduan Lengkap Kopi Gayo: Dari Kebun Aceh Tengah Hingga Pelabuhan Belawan", author: "BPD Aceh", date: "26 April 2026", img: 6 },
{ id: "c2", kind: "guide", category: "Daerah", title: "Toraja Sapan: Kopi Premium Dari Pegunungan Sulawesi Selatan", author: "BPD Sulsel", date: "25 April 2026", img: 7 },
{ id: "c3", kind: "guide", category: "Daerah", title: "Kintamani Bali: Karakteristik Cita Rasa Citrus Yang Mendunia", author: "BPD Bali", date: "24 April 2026", img: 8 },
{ id: "c4", kind: "guide", category: "Daerah", title: "Mandailing Sumatra Utara: Warisan Tradisi Robusta Berkualitas Ekspor", author: "BPD Sumut", date: "23 April 2026", img: 9 },
// explainers — 4
{ id: "e1", kind: "explainer", category: "Pengetahuan", title: "Apa Itu Cupping Dalam Industri Kopi?", date: "22 April 2026", img: 10 },
{ id: "e2", kind: "explainer", category: "Pengetahuan", title: "Apa Itu Fermentasi Anaerobik Kopi?", date: "21 April 2026", img: 11 },
{ id: "e3", kind: "explainer", category: "Pengetahuan", title: "Bisakah Saya Minum Kopi Saat Puasa?", date: "20 April 2026", img: 12 },
{ id: "e4", kind: "explainer", category: "Pengetahuan", title: "Apa Itu Kompetisi Barista Indonesia?", date: "19 April 2026", img: 3 },
// press — 4
{ id: "p1", kind: "press", category: "Siaran Pers", title: "AEKI Hadiri International Coffee Expo (MICE) 2026 Di Melbourne", date: "15 April 2026", img: 7 },
{ id: "p2", kind: "press", category: "Siaran Pers", title: "Kerjasama Strategis AEKI Dengan Australian Specialty Coffee Association", date: "14 April 2026", img: 1 },
{ id: "p3", kind: "press", category: "Siaran Pers", title: "Penandatanganan MoU AEKI Dengan Bank BRI Untuk Pembiayaan Petani", date: "12 April 2026", img: 4 },
{ id: "p4", kind: "press", category: "Siaran Pers", title: "AEKI Dukung Program Replanting Nasional Kementerian Pertanian", date: "10 April 2026", img: 8 }];


const POPULAR = [
"Daftar Negara Tujuan Ekspor Kopi Indonesia 2026",
"Standar Mutu Ekspor Kopi: Panduan Lengkap SNI",
"Mengenal 7 Single Origin Coffee Indonesia",
"Kebijakan Replanting Kopi Nasional 2026",
"Sertifikasi EUDR: Apa Yang Harus Dilakukan Eksportir?"];


const NAV_ITEMS = ["Berita", "Pasar", "Ekspor", "Daerah", "Industri", "Pengetahuan", "Siaran Pers"];

const PARTNERS = [
{ name: "AEKI - AICE", file: "aeki-aice.png", category: "Asosiasi" },
{ name: "fnb.tech", file: "fnb-tech.jpg", category: "Mitra Komersial" },
{ name: "fnb.coffee", file: "fnb-coffee.png", category: "Mitra Komersial" },
{ name: "specialtycoffee.id", file: "specialtycoffee.jpg", category: "Mitra Komersial" },
{ name: "originalluwak.com", file: "originalluwak.png", category: "Mitra Komersial" },
{ name: "kopiluwak.coffee", file: "kopiluwak.webp", category: "Mitra Komersial" },
{ name: "Excelso", file: "excelso.jpg", category: "Industri" },
{ name: "Bank BRI", file: "bri.jpg", category: "Perbankan" },
{ name: "Bank Mandiri", file: "mandiri.jpg", category: "Perbankan" },
{ name: "Bank Indonesia", file: "bank-indonesia.png", category: "Perbankan" },
{ name: "Pertamina", file: "pertamina.png", category: "BUMN" },
{ name: "BUMN", file: "bumn.png", category: "BUMN" },
{ name: "Kementerian Perdagangan", file: "kemendag.png", category: "Pemerintah" },
{ name: "Kementerian Pertanian", file: "kementan.png", category: "Pemerintah" },
{ name: "PT Arvis Sanada Sanni Indonesia", file: "arvis-sanada.jpg", category: "Eksportir" },
{ name: "PT Ujang Jaya International", file: "ujang-jaya.jpg", category: "Eksportir" },
{ name: "CV Sidikalang", file: "sidikalang.jpg", category: "Eksportir" },
{ name: "Kopepi Ketiara Cooperative", file: "kopepi-ketiara.jpg", category: "Koperasi" }];


/* --------- AD CREATIVES — 24 slots distributed across partners --------- */
// Each ad has a brand (one of 6 partners), a placement, and creative content.
// Brands: fnbtech, fnbcoffee, specialty, luwak (kopiluwak), original (originalluwak), online (kopi.online -> using fnb)
// Plus partner-style ads using real logos: bri, mandiri, excelso, etc.

const AD_BRANDS = {
  fnbtech: {
    name: "fnb.tech",
    domain: "fnb.tech",
    bg: "linear-gradient(135deg, #0a3d1f 0%, #1a6f3f 50%, #2bb673 100%)",
    fg: "#ffffff",
    accent: "#4ade80",
    headline: "Empowering F&B Innovators",
    sub: "Platform teknologi terdepan untuk industri kuliner Indonesia",
    cta: "Pelajari →",
    logo: "fnb-tech.jpg"
  },
  fnbcoffee: {
    name: "fnb.coffee",
    domain: "fnb.coffee",
    bg: "linear-gradient(135deg, #0a3d1f 0%, #2bb673 100%)",
    fg: "#ffffff",
    accent: "#a4e0a8",
    headline: "Direktori Industri Kopi Indonesia",
    sub: "Temukan supplier, roastery, dan partner bisnis kopi terverifikasi",
    cta: "Jelajahi →",
    logo: "fnb-coffee.png"
  },
  specialty: {
    name: "Indonesia Specialty Coffee",
    domain: "specialtycoffee.id",
    bg: "linear-gradient(180deg, #f5f1ea 0%, #e8dcc4 100%)",
    fg: "#1a3a1a",
    accent: "#2d5a2d",
    headline: "Indonesian Specialty Coffee",
    sub: "Premium beans, certified origin",
    cta: "Belanja Sekarang",
    logo: "specialtycoffee.jpg",
    light: true
  },
  luwak: {
    name: "Kopi Luwak Coffee",
    domain: "kopiluwak.coffee",
    bg: "linear-gradient(135deg, #1a1208 0%, #3a2818 100%)",
    fg: "#ffffff",
    accent: "#d4af37",
    headline: "Liquid Gold of Sumatra",
    sub: "Premium Kopi Luwak dari dataran tinggi Aceh",
    cta: "Discover",
    logo: "kopiluwak.webp"
  },
  original: {
    name: "Original Luwak",
    domain: "originalluwak.com",
    bg: "linear-gradient(170deg, #f4ede0 0%, #e2d3b8 100%)",
    fg: "#3a2818",
    accent: "#a45d47",
    headline: "Original Luwak",
    sub: "Authentic since the highlands of Aceh",
    cta: "Visit →",
    logo: "originalluwak.png",
    light: true
  },
  online: {
    name: "Kopi Online",
    domain: "kopi.online",
    bg: "linear-gradient(135deg, #21245b 0%, #3d4a8e 100%)",
    fg: "#ffffff",
    accent: "#a45d47",
    headline: "Marketplace Kopi Nusantara",
    sub: "Platform B2B & B2C terlengkap untuk perdagangan kopi",
    cta: "Mulai Belanja →"
  },
  excelso: {
    name: "Excelso Coffee",
    domain: "excelso.co.id",
    bg: "linear-gradient(135deg, #006b6b 0%, #00a8a8 100%)",
    fg: "#ffffff",
    accent: "#ffffff",
    headline: "From Indonesian Beans, Crafted For You",
    sub: "Pengalaman kopi specialty Indonesia di setiap gerai",
    cta: "Temukan Gerai",
    logo: "excelso.jpg"
  },
  bri: {
    name: "Bank BRI",
    domain: "bri.co.id",
    bg: "linear-gradient(135deg, #003d82 0%, #0066cc 100%)",
    fg: "#ffffff",
    accent: "#ffd700",
    headline: "Pembiayaan Petani Kopi Indonesia",
    sub: "Solusi keuangan untuk eksportir & koperasi kopi",
    cta: "Konsultasi",
    logo: "bri.jpg"
  },
  mandiri: {
    name: "Bank Mandiri",
    domain: "bankmandiri.co.id",
    bg: "linear-gradient(135deg, #003d6e 0%, #1d4f8c 100%)",
    fg: "#ffffff",
    accent: "#ffc107",
    headline: "Trade Finance Kopi Specialty",
    sub: "Kemudahan pembiayaan ekspor untuk pelaku industri kopi",
    cta: "Pelajari →",
    logo: "mandiri.jpg"
  },
  arvis: {
    name: "PT Arvis Sanada",
    domain: "arvissanada.co.id",
    bg: "linear-gradient(135deg, #2c1810 0%, #5a3a22 100%)",
    fg: "#ffffff",
    accent: "#d4a574",
    headline: "Green Coffee Beans Exporter",
    sub: "Eksportir green beans terverifikasi sejak 1998",
    cta: "Hubungi Kami",
    logo: "arvis-sanada.jpg"
  },
  ujang: {
    name: "PT Ujang Jaya International",
    domain: "ujangjaya.com",
    bg: "linear-gradient(135deg, #1a4d1a 0%, #2d7d2d 100%)",
    fg: "#ffffff",
    accent: "#9bd49b",
    headline: "Eksportir Kopi Robusta & Arabika",
    sub: "Kualitas konsisten untuk pasar internasional",
    cta: "Profil Perusahaan",
    logo: "ujang-jaya.jpg"
  },
  sidikalang: {
    name: "CV Sidikalang",
    domain: "sidikalangcoffee.id",
    bg: "linear-gradient(135deg, #1a1a1a 0%, #c8201f 100%)",
    fg: "#ffffff",
    accent: "#ffffff",
    headline: "Coffee & Commodities Exporter",
    sub: "Sumatra Mandheling premium grade",
    cta: "Lihat Katalog",
    logo: "sidikalang.jpg"
  }
};

/* 24 ad placements distributed across the page */
const AD_SLOTS = [
// top leaderboard
{ id: "ad01", placement: "leaderboard-top", brand: "fnbtech" },
// sidebar (right)
{ id: "ad02", placement: "sidebar", brand: "specialty" },
{ id: "ad03", placement: "sidebar-tall", brand: "luwak" },
{ id: "ad04", placement: "sidebar", brand: "original" },
{ id: "ad05", placement: "sidebar", brand: "online" },
{ id: "ad06", placement: "sidebar", brand: "fnbtech" },
{ id: "ad07", placement: "sidebar", brand: "fnbcoffee" },
{ id: "ad08", placement: "sidebar", brand: "bri" },
{ id: "ad09", placement: "sidebar", brand: "excelso" },
{ id: "ad10", placement: "sidebar", brand: "mandiri" },
{ id: "ad11", placement: "sidebar", brand: "arvis" },
// in-content billboards
{ id: "ad12", placement: "billboard", brand: "fnbcoffee" },
{ id: "ad13", placement: "billboard", brand: "fnbtech" },
{ id: "ad14", placement: "billboard", brand: "online" },
// strip rows (3 ads each)
{ id: "ad15", placement: "strip", brand: "luwak" },
{ id: "ad16", placement: "strip", brand: "original" },
{ id: "ad17", placement: "strip", brand: "online" },
{ id: "ad18", placement: "strip", brand: "specialty" },
{ id: "ad19", placement: "strip", brand: "fnbcoffee" },
{ id: "ad20", placement: "strip", brand: "ujang" },
{ id: "ad21", placement: "strip", brand: "sidikalang" },
{ id: "ad22", placement: "strip", brand: "arvis" },
{ id: "ad23", placement: "strip", brand: "excelso" },
// bottom leaderboard
{ id: "ad24", placement: "leaderboard-bottom", brand: "online" }];


/* --------- Decorative placeholder backgrounds for article images --------- */
const PLACEHOLDER_BG = {
  1: "linear-gradient(135deg, #4a3520 0%, #2a1f15 100%)",
  2: "linear-gradient(135deg, #d4a574 0%, #8b6f47 100%)",
  3: "linear-gradient(135deg, #21245b 0%, #3d4a8e 100%)",
  4: "linear-gradient(135deg, #6b3410 0%, #a45d47 100%)",
  5: "linear-gradient(135deg, #3a2818 0%, #6b4030 100%)",
  6: "linear-gradient(135deg, #1f3a5f 0%, #2d5a8a 100%)",
  7: "linear-gradient(135deg, #8b5a2b 0%, #c9985f 100%)",
  8: "linear-gradient(135deg, #2a3a2a 0%, #4a6a4a 100%)",
  9: "linear-gradient(135deg, #5a2a3a 0%, #8a4a5a 100%)",
  10: "linear-gradient(135deg, #3a3a5a 0%, #21245b 100%)",
  11: "linear-gradient(135deg, #6a4a2a 0%, #a47a4a 100%)",
  12: "linear-gradient(135deg, #2a4a3a 0%, #4a7a5a 100%)"
};
const PLACEHOLDER_GLYPH = {
  1: "🌍", 2: "⚖", 3: "📊", 4: "🌱", 5: "☕", 6: "🚢",
  7: "🏆", 8: "🌿", 9: "🏛", 10: "📱", 11: "🎓", 12: "🌾"
};

/* ============================================================
   AD COMPONENTS
   ============================================================ */

function AdLabel({ light }) {
  return <span className={"ad-label" + (light ? " light" : "")}>Iklan</span>;
}

function AdLeaderboard({ ad }) {
  const b = AD_BRANDS[ad.brand];
  if (ad.bgImage) {
    return (
      <a href="#" className="ad-leaderboard ad-image" onClick={(e) => e.preventDefault()}>
        <AdLabel light />
        <img src={ad.bgImage} alt={b.name} />
      </a>);
  }
  return (
    <a href="#" className="ad-leaderboard" style={{ background: b.bg, color: b.fg }} onClick={(e) => e.preventDefault()}>
      <AdLabel light={!b.light} />
      <div className="ad-lb-text">
        <div className="ad-domain" style={{ color: b.accent }}>{b.domain}</div>
        <h3 className="ad-headline">{b.headline}</h3>
        <p className="ad-sub">{b.sub}</p>
      </div>
      <div className="ad-cta-pill" style={{ background: b.accent, color: b.light ? "#ffffff" : b.brand === "specialty" ? "#1a3a1a" : "#0a0a0a" }}>{b.cta}</div>
    </a>);

}

function AdBillboard({ ad }) {
  const b = AD_BRANDS[ad.brand];
  if (ad.bgImage) {
    return (
      <a href="#" className="ad-billboard ad-image" onClick={(e) => e.preventDefault()}>
        <AdLabel light />
        <img src={ad.bgImage} alt={b.name} style={{ height: "0px" }} />
      </a>);
  }
  return (
    <a href="#" className="ad-billboard" style={{ background: b.bg, color: b.fg }} onClick={(e) => e.preventDefault()}>
      <AdLabel light={!b.light} />
      {b.logo ? <img className="ad-logo-mark" src={`assets/partners/${b.logo}`} alt={b.name} /> : null}
      <div className="ad-bb-text">
        <div className="ad-domain" style={{ color: b.accent }}>{b.domain}</div>
        <h3 className="ad-headline">{b.headline}</h3>
        <p className="ad-sub">{b.sub}</p>
      </div>
      <div className="ad-cta-pill" style={{ background: b.accent, color: b.light ? "#ffffff" : "#0a0a0a" }}>{b.cta}</div>
    </a>);

}

function AdStripItem({ ad }) {
  const b = AD_BRANDS[ad.brand];
  if (ad.bgImage) {
    return (
      <a href="#" className="ad-strip-item ad-image" onClick={(e) => e.preventDefault()}>
        <AdLabel light />
        <img src={ad.bgImage} alt={b.name} />
      </a>);
  }
  return (
    <a href="#" className="ad-strip-item" style={{ background: b.bg, color: b.fg }} onClick={(e) => e.preventDefault()}>
      <AdLabel light={!b.light} />
      <div className="ad-strip-inner">
        <div className="ad-domain" style={{ color: b.accent }}>{b.domain}</div>
        <h4 className="ad-strip-title">{b.headline}</h4>
        {b.logo ? <img className="ad-strip-logo" src={`assets/partners/${b.logo}`} alt={b.name} /> : null}
      </div>
    </a>);

}

function AdSidebar({ ad }) {
  const b = AD_BRANDS[ad.brand];
  const tall = ad.placement === "sidebar-tall";
  if (ad.bgImage) {
    return (
      <a href="#" className={"ad-sidebar ad-image" + (tall ? " ad-sidebar--tall" : "")} onClick={(e) => e.preventDefault()}>
        <AdLabel light />
        <img src={ad.bgImage} alt={b.name} style={{ objectFit: "cover", height: "350px" }} />
      </a>);
  }
  return (
    <a href="#" className={"ad-sidebar" + (tall ? " ad-sidebar--tall" : "")} style={{ background: b.bg, color: b.fg }} onClick={(e) => e.preventDefault()}>
      <AdLabel light={!b.light} />
      <div className="ad-domain" style={{ color: b.accent }}>{b.domain}</div>
      {b.logo ? <img className="ad-sb-logo" src={`assets/partners/${b.logo}`} alt={b.name} /> : <div className="ad-sb-logo ad-sb-logo--placeholder">{b.name.split(" ")[0]}</div>}
      <h4 className="ad-sb-title">{b.headline}</h4>
      <p className="ad-sb-sub">{b.sub}</p>
      <div className="ad-cta-pill" style={{ background: b.accent, color: b.light ? "#ffffff" : "#0a0a0a" }}>{b.cta}</div>
    </a>);

}

/* ============================================================
   ARTICLE COMPONENTS
   ============================================================ */

function ArticleImage({ img, ratio = "4/3", overlay }) {
  const style = { aspectRatio: ratio, background: PLACEHOLDER_BG[img] || PLACEHOLDER_BG[1] };
  return (
    <div className="article-img" style={style}>
      <span className="article-img-glyph">{PLACEHOLDER_GLYPH[img] || "☕"}</span>
      {overlay}
    </div>);

}

function HeroArticle({ article, layout, onOpen }) {
  return (
    <article className={"hero-article hero-article--" + layout} onClick={onOpen}>
      <div className="hero-image" style={{ backgroundImage: 'url(assets/coffee-hero.webp)' }}>
        <div className="hero-image-overlay">
          <span className="hero-tag">{article.tag}</span>
        </div>
      </div>
      <div className="hero-text">
        <h1 className="hero-title">{article.title}</h1>
        <div className="article-meta">
          <span className="date">{article.date}</span>
          <span className="dot">·</span>
          <span>oleh <strong>{article.author}</strong></span>
          <span className="dot">·</span>
          <span className="cat-pill">{article.category}</span>
        </div>
        <p className="hero-excerpt">{article.excerpt}</p>
      </div>
    </article>);

}

function ArticleCard({ a, size, ratio }) {
  return (
    <a href="#" className={"article-card " + (size || "")} onClick={(e) => e.preventDefault()} style={{ opacity: "0.9" }}>
      <ArticleImage img={a.img} ratio={ratio || "4/3"} />
      <span className="card-eyebrow">{a.category}</span>
      <h3 className="card-title" style={{ height: "5px", margin: "0px 0px 50px" }}>{a.title}</h3>
      <div className="byline" style={{ padding: "0px", margin: "50px", letterSpacing: "0px", height: "18px", fontWeight: "400", width: "15px" }}>
        {a.author ? <>oleh <strong>{a.author}</strong> · </> : null}
        <span className="date">{a.date}</span>
      </div>
    </a>);

}

/* ============================================================
   MAIN APP
   ============================================================ */

function AekiMediaSite() {
  const [tweaks, setTweak] = useTweaks(TWEAK_DEFAULTS);
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("Semua");
  const [newsletter, setNewsletter] = useState({ email: "", state: "idle" });
  const [showSearch, setShowSearch] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);

  // Apply accent override
  useEffect(() => {
    const accent = tweaks.accent;
    const map = { coffee: "#a45d47", green: "#2d7d4f", red: "#c8201f", gold: "#b8862a" };
    document.documentElement.style.setProperty("--accent", map[accent] || map.coffee);
  }, [tweaks.accent]);

  // Back to top scroll
  useEffect(() => {
    const onScroll = () => setShowBackToTop(window.scrollY > 600);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Filtered articles based on search + active filter
  const filteredArticles = useMemo(() => {
    const q = search.toLowerCase().trim();
    return ARTICLES.filter((a) => {
      if (a.kind === "hero") return false;
      if (activeFilter !== "Semua" && a.category !== activeFilter) return false;
      if (!q) return true;
      return a.title.toLowerCase().includes(q) ||
      (a.author || "").toLowerCase().includes(q) ||
      a.category.toLowerCase().includes(q);
    });
  }, [search, activeFilter]);

  const searchResults = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return [];
    return ARTICLES.filter((a) =>
    a.title.toLowerCase().includes(q) ||
    (a.author || "").toLowerCase().includes(q) ||
    a.category.toLowerCase().includes(q)
    ).slice(0, 6);
  }, [search]);

  const heroArticle = ARTICLES.find((a) => a.kind === "hero");

  // Filter / density helpers
  const adsByPlacement = (p) => AD_SLOTS.filter((a) => a.placement === p);
  const density = tweaks.adDensity;
  const showAd = (idx, total) => {
    if (density === "minimal") return idx < Math.ceil(total * 0.4);
    if (density === "medium") return idx < Math.ceil(total * 0.7);
    return true;
  };

  // News + Filtered cards
  const filterCategories = ["Semua", "Berita", "Pasar", "Ekspor", "Daerah", "Industri", "Pengetahuan", "Siaran Pers"];

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!newsletter.email.includes("@")) {
      setNewsletter((s) => ({ ...s, state: "error" }));
      return;
    }
    setNewsletter((s) => ({ ...s, state: "loading" }));
    setTimeout(() => setNewsletter({ email: "", state: "success" }), 800);
  };

  return (
    <div className="aeki-site">
      {/* TOP LEADERBOARD */}
      {adsByPlacement("leaderboard-top").map((ad) =>
      <div key={ad.id} className="ad-bar"><AdLeaderboard ad={ad} /></div>
      )}

      {/* HEADER */}
      <header className="site-header" data-screen-label="01 Header">
        <div className="header-top container">
          <div className="presented-by">
            <div className="presented-by-img">☕</div>
            <div className="presented-by-text">
              <div className="label">Special Projects Desk</div>
              <a className="name" href="#">Presented by AEKI-AICE</a>
            </div>
          </div>

          <div className="site-logo">
            <img src="assets/aeki-logo.png" alt="AEKI - AICE" className="site-logo-img" style={{ objectFit: "contain", width: "300px", height: "50px" }} />
            <div className="logo-tagline">Indonesian Coffee Media</div>
          </div>

          <div className="header-cta">
            <button className="btn-outline" onClick={() => setShowSearch((s) => !s)} aria-label="Cari">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
              <span>Cari</span>
            </button>
            <button className="btn-primary">Daftar Anggota</button>
          </div>
        </div>

        <nav className="site-nav container">
          <ul className="nav-menu">
            {NAV_ITEMS.map((item) =>
            <li key={item}>
                <a
                href="#"
                className={activeFilter === item ? "is-active" : ""}
                onClick={(e) => {e.preventDefault();setActiveFilter(item);document.getElementById("filter-section")?.scrollIntoView({ block: "start", behavior: "smooth" });}}>
                {item}</a>
              </li>
            )}
          </ul>
        </nav>

        {/* Expanding search */}
        {showSearch &&
        <div className="search-panel container">
            <input
            autoFocus
            type="text"
            placeholder="Cari artikel, penulis, atau kategori..."
            value={search}
            onChange={(e) => setSearch(e.target.value)} />
          
            <button className="search-close" onClick={() => {setShowSearch(false);setSearch("");}}>✕</button>
            {search &&
          <div className="search-results">
                {searchResults.length === 0 ?
            <div className="search-empty">Tidak ada hasil untuk "<strong>{search}</strong>"</div> :

            <ul>
                    {searchResults.map((r) =>
              <li key={r.id}>
                        <a href="#" onClick={(e) => e.preventDefault()}>
                          <span className="search-cat">{r.category}</span>
                          <span className="search-title">{r.title}</span>
                          {r.author ? <span className="search-author">oleh {r.author}</span> : null}
                        </a>
                      </li>
              )}
                  </ul>
            }
              </div>
          }
          </div>
        }
      </header>

      {/* MAIN GRID */}
      <div className="container">
        <div className="main-grid" style={{ height: "7000px" }}>
          <main className="main-col" style={{ height: "1px" }}>
            {/* HERO */}
            <HeroArticle article={heroArticle} layout={tweaks.heroLayout} />

            {/* IN-CONTENT BILLBOARD #1 */}
            {showAd(0, 3) && <AdBillboard ad={adsByPlacement("billboard")[0]} />}

            {/* FILTER PILLS */}
            <div id="filter-section" className="filter-bar">
              <div className="filter-bar-label">Filter:</div>
              <div className="filter-pills">
                {filterCategories.map((c) =>
                <button
                  key={c}
                  className={"pill" + (activeFilter === c ? " is-active" : "")}
                  onClick={() => setActiveFilter(c)}>
                  {c}</button>
                )}
              </div>
              {(search || activeFilter !== "Semua") &&
              <div className="filter-result-count">
                  {filteredArticles.length} artikel{search ? ` untuk "${search}"` : ""}
                </div>
              }
            </div>

            {/* ARTICLE GRID OR DEFAULT SECTIONS */}
            {search || activeFilter !== "Semua" ?
            <FilteredView articles={filteredArticles} /> :

            <DefaultLayout adsByPlacement={adsByPlacement} showAd={showAd} />
            }

            {/* PRESS RELEASES */}
            <div className="section-rule">
              <h2>Siaran Pers Industri</h2>
            </div>
            <div className="grid-2">
              {ARTICLES.filter((a) => a.kind === "press").slice(0, 2).map((a) => <ArticleCard key={a.id} a={a} ratio="16/10" />)}
            </div>

            {/* BOTTOM BILLBOARD */}
            {showAd(2, 3) && <AdBillboard ad={adsByPlacement("billboard")[2]} />}

            <div className="grid-2" style={{ marginTop: 32 }}>
              {ARTICLES.filter((a) => a.kind === "press").slice(2).map((a) => <ArticleCard key={a.id} a={a} ratio="16/10" />)}
            </div>
          </main>

          {/* SIDEBAR */}
          <aside className="sidebar">
            {adsByPlacement("sidebar").slice(0, 1).map((ad, i) =>
            showAd(i, 10) ? <AdSidebar key={ad.id} ad={ad} /> : null)}

            {adsByPlacement("sidebar-tall").map((ad, i) =>
            showAd(i, 1) ? <AdSidebar key={ad.id} ad={ad} /> : null)}

            {/* POPULAR POSTS */}
            <div className="widget">
              <h4 className="widget-h">Paling Banyak Dibaca</h4>
              <ol className="popular-list">
                {POPULAR.map((title, i) =>
                <li key={i}>
                    <span className="popular-num">{String(i + 1).padStart(2, "0")}</span>
                    <div className="popular-content">
                      <a href="#" className="popular-title" onClick={(e) => e.preventDefault()}>{title}</a>
                      <div className="popular-meta">{i + 1} {i === 0 ? "hari" : "minggu"} yang lalu</div>
                    </div>
                  </li>
                )}
              </ol>
            </div>

            {adsByPlacement("sidebar").slice(1, 4).map((ad, i) =>
            showAd(i + 1, 10) ? <AdSidebar key={ad.id} ad={ad} /> : null)}

            {/* NEWSLETTER */}
            <form className="widget widget--newsletter" onSubmit={handleSubscribe}>
              <h4 className="widget-h">Dapatkan Wawasan Kopi</h4>
              <p className="widget-sub">Berlangganan newsletter mingguan AEKI untuk update pasar, regulasi ekspor, dan analisis industri.</p>
              {newsletter.state === "success" ?
              <div className="newsletter-success">
                  <div className="check">✓</div>
                  <div>Terima kasih! Cek email Anda untuk konfirmasi.</div>
                  <button type="button" className="link-btn" onClick={() => setNewsletter({ email: "", state: "idle" })}>Berlangganan email lain</button>
                </div> :

              <>
                  <input
                  type="email"
                  placeholder="Email Anda"
                  value={newsletter.email}
                  onChange={(e) => setNewsletter({ email: e.target.value, state: "idle" })}
                  aria-invalid={newsletter.state === "error"} />
                
                  {newsletter.state === "error" && <div className="newsletter-error">Mohon masukkan email yang valid</div>}
                  <button type="submit" disabled={newsletter.state === "loading"}>
                    {newsletter.state === "loading" ? "Mengirim..." : "Berlangganan"}
                  </button>
                </>
              }
            </form>

            {adsByPlacement("sidebar").slice(4).map((ad, i) =>
            showAd(i + 4, 10) ? <AdSidebar key={ad.id} ad={ad} /> : null)}
          </aside>
        </div>
      </div>

      {/* PARTNERS */}
      <section className="partners-section">
        <div className="container">
          <div className="partners-label">Mitra AEKI - AICE</div>
          <h2>Didukung Oleh Lembaga Dan Pemimpin Industri Terkemuka</h2>
          <div className="partners-grid">
            {PARTNERS.map((p) =>
            <div key={p.name} className="partner-card" title={p.name}>
                <div className="partner-logo-wrap">
                  <img src={`assets/partners/${p.file}`} alt={p.name} loading="lazy" />
                </div>
                <div className="partner-name">{p.name}</div>
                <div className="partner-cat">{p.category}</div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* BOTTOM LEADERBOARD */}
      {adsByPlacement("leaderboard-bottom").map((ad) =>
      <div key={ad.id} className="ad-bar ad-bar--dark"><AdLeaderboard ad={ad} /></div>
      )}

      {/* FOOTER */}
      <footer className="site-footer">
        <div className="container">
          <nav className="footer-nav">
            <a href="#">Tentang Kami</a>
            <a href="#">Kontak</a>
            <a href="#">Pasang Iklan</a>
            <a href="#">Karir Industri Kopi</a>
            <a href="#">Newsletter</a>
            <a href="#">Kebijakan Privasi</a>
            <a href="#">Kebijakan Cookie</a>
          </nav>
          <div className="footer-bottom">
            <img src="assets/aeki-logo.png" alt="AEKI" className="footer-logo" />
            <div className="footer-social">
              <a href="#" aria-label="Instagram"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" /></svg></a>
              <a href="#" aria-label="Twitter"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M24 4.557a9.83 9.83 0 01-2.828.775 4.932 4.932 0 002.165-2.724 9.864 9.864 0 01-3.127 1.195 4.916 4.916 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.061a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.937 4.937 0 004.604 3.417 9.868 9.868 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.054 0 13.999-7.496 13.999-13.986 0-.209 0-.42-.015-.63A9.936 9.936 0 0024 4.557z" /></svg></a>
              <a href="#" aria-label="Facebook"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M9 8h-3v4h3v12h5v-12h3.642l.358-4h-4v-1.667c0-.955.192-1.333 1.115-1.333h2.885v-5h-3.808c-3.596 0-5.192 1.583-5.192 4.615v3.385z" /></svg></a>
              <a href="#" aria-label="LinkedIn"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" /></svg></a>
            </div>
          </div>
          <div className="copyright">© 2026 Asosiasi Eksportir Kopi Indonesia (AEKI-AICE). Semua hak dilindungi undang-undang.</div>
        </div>
      </footer>

      {/* BACK TO TOP */}
      {showBackToTop &&
      <button className="back-to-top" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} aria-label="Kembali ke atas">↑</button>
      }

      {/* TWEAKS PANEL */}
      <TweaksPanel>
        <TweakSection label="Layout">
          <TweakRadio
            label="Hero layout"
            value={tweaks.heroLayout}
            options={[{ value: "framed", label: "Framed" }, { value: "stacked", label: "Stacked" }, { value: "split", label: "Split" }]}
            onChange={(v) => setTweak("heroLayout", v)} />
          
        </TweakSection>
        <TweakSection label="Branding">
          <TweakRadio
            label="Accent color"
            value={tweaks.accent}
            options={[{ value: "coffee", label: "Coffee" }, { value: "green", label: "Green" }, { value: "red", label: "Red" }, { value: "gold", label: "Gold" }]}
            onChange={(v) => setTweak("accent", v)} />
          
        </TweakSection>
        <TweakSection label="Ads">
          <TweakRadio
            label="Ad density"
            value={tweaks.adDensity}
            options={[{ value: "minimal", label: "Minimal" }, { value: "medium", label: "Medium" }, { value: "full", label: "Full (24)" }]}
            onChange={(v) => setTweak("adDensity", v)} />
          
        </TweakSection>
      </TweaksPanel>
    </div>);

}

/* ============================================================
   DEFAULT (no-filter) layout — all sections in editorial order
   ============================================================ */
function DefaultLayout({ adsByPlacement, showAd }) {
  const news = ARTICLES.filter((a) => a.kind === "card");
  const large = ARTICLES.filter((a) => a.kind === "large");
  const guides = ARTICLES.filter((a) => a.kind === "guide");
  const explainers = ARTICLES.filter((a) => a.kind === "explainer");
  const stripAds = AD_SLOTS.filter((a) => a.placement === "strip");

  return (
    <>
      <div className="section-rule">
        <h2>Berita Terbaru</h2>
      </div>
      <div className="grid-3">
        {news.slice(0, 3).map((a) => <ArticleCard key={a.id} a={a} />)}
      </div>

      {/* AD STRIP 1 */}
      <div className="ad-strip">
        {stripAds.slice(0, 3).map((ad, i) => showAd(i, 3) ? <AdStripItem key={ad.id} ad={ad} /> : null)}
      </div>

      <div className="grid-3">
        {news.slice(3, 6).map((a) => <ArticleCard key={a.id} a={a} />)}
      </div>

      {/* INDUSTRY */}
      <div className="section-rule">
        <h2>Alat & Perlengkapan Industri</h2>
      </div>
      <div className="grid-2">
        {large.map((a) => <ArticleCard key={a.id} a={a} size="large" ratio="16/10" />)}
      </div>

      {/* BILLBOARD #2 */}
      {showAd(1, 3) && <AdBillboard ad={adsByPlacement("billboard")[1]} />}

      {/* CITY GUIDES */}
      <div className="section-rule">
        <h2>Panduan Daerah Kopi</h2>
      </div>
      <div className="grid-2">
        {guides.map((a) => <ArticleCard key={a.id} a={a} ratio="5/3" />)}
      </div>

      {/* AD STRIP 2 */}
      <div className="ad-strip">
        {stripAds.slice(3, 6).map((ad, i) => showAd(i + 3, 6) ? <AdStripItem key={ad.id} ad={ad} /> : null)}
      </div>

      {/* SPECIAL PROJECTS */}
      <section className="special-projects">
        <div className="sp-header">
          <div className="sp-mark">AEKI</div>
          <div>
            <h2 className="sp-title">Special<br />Projects</h2>
            <span className="sp-presented">Dipersembahkan oleh AEKI - AICE</span>
          </div>
        </div>
        <p className="sp-lede">Liputan mendalam tentang isu-isu strategis perkopian Indonesia:</p>
        <ul className="sp-list">
          <li><a href="#">Di Aceh, Kopi Gayo Membangun Standar Baru Specialty Coffee Asia Tenggara</a></li>
          <li><a href="#">Going Global: Eksportir Indonesia Memasuki Era Single Origin Premium</a></li>
          <li><a href="#">Rahasia Kopi Robusta Lampung: Sejak Era Kolonial Hingga Pasar Eropa Modern</a></li>
          <li><a href="#">Hutan Kopi Tumbuh Di Dataran Tinggi Bali — Cara Petani Mempertahankannya</a></li>
        </ul>
      </section>

      {/* EXPLAINERS */}
      <div className="section-rule">
        <h2>Pengetahuan Kopi</h2>
      </div>
      <div className="grid-4">
        {explainers.map((a) => <ArticleCard key={a.id} a={a} ratio="1/1" />)}
      </div>

      {/* AD STRIP 3 */}
      <div className="ad-strip">
        {stripAds.slice(6, 9).map((ad, i) => showAd(i + 6, 9) ? <AdStripItem key={ad.id} ad={ad} /> : null)}
      </div>
    </>);

}

/* ============================================================
   FILTERED VIEW
   ============================================================ */
function FilteredView({ articles }) {
  if (articles.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-glyph">☕</div>
        <h3>Tidak ada artikel yang cocok</h3>
        <p>Coba kata kunci atau kategori lain.</p>
      </div>);

  }
  return (
    <div className="grid-3">
      {articles.map((a) => <ArticleCard key={a.id} a={a} />)}
    </div>);

}

try {
  ReactDOM.createRoot(document.getElementById("root")).render(<AekiMediaSite />);
} catch (e) {
  document.getElementById("root").innerHTML = '<pre style="padding:32px;color:#c00;background:#fff;">Render error: ' + (e && e.message) + '</pre>';
  console.error(e);
}