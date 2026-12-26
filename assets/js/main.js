/* ==========================================================
   EDIT YOUR DETAILS HERE - everything else updates automatically
   ========================================================== */
const SITE = {
  brand: "HK Developers",                // company name (shown in the header, footer and page titles)
  tagline: "Web, mobile & AI development studio",
  owner: "HK Developers",
  email: "shahv7411@gmail.com",
  github: "https://github.com/vikaswebdeveloper",
  linkedin: "https://linkedin.com/in/vikasvpp",
  phone: "+91 73032 88076",
  location: "Delhi, India · Working worldwide",
  plausibleDomain: "",                   // privacy-friendly analytics: set to your site's domain (e.g. "hkdevelopers.in") after adding it at plausible.io; empty = off
  web3formsKey: "201a05b9-3fc3-4f71-b2be-e0d5d6ee208f", // get a free key at web3forms.com
};

/* ==========================================================
   TEAM: add one object per member and the cards on the Home
   and About pages update automatically.
   photo: path from the site root (or leave "" to show initials)
   ========================================================== */
const TEAM = [
  {
    name: "Vikas Shah",
    role: "Co-founder · Full-stack & AI developer",
    photo: "assets/img/vikas.webp",
    bio: "MERN-stack and AI developer. Leads the architecture and delivery of full-stack apps, booking platforms and AI tools.",
    skills: ["React", "Next.js", "Node.js", "Python", "AI / LLM"],
    github: "https://github.com/vikaswebdeveloper",
    linkedin: "https://linkedin.com/in/vikasvpp",
  },
];

// Links are clean folder URLs ("about/" = about/index.html); "" means Home.
const PROJECTS = [
  ["AI & automation", "projects/?type=ai"],
  ["Booking & ticketing", "projects/?type=booking"],
  ["Business software & commerce", "projects/?type=software"],
  ["Business websites", "projects/?type=websites"],
];
const EXPLORE = [
  ["Home", ""], ["About", "about/"], ["Services", "services/"],
  ["Pricing", "pricing/"], ["Journey", "experience/"], ["Clients", "clients/"],
  ["Reviews", "reviews/"], ["FAQ", "faq/"], ["Contact", "contact/"],
];
const LEGAL = [
  ["Privacy Policy", "legal/privacy/"],
  ["Terms of Service", "legal/terms/"],
  ["Refund & Cancellation", "legal/refund-policy/"],
  ["Cookie Policy", "legal/cookies/"],
  ["Disclaimer", "legal/disclaimer/"],
  ["Accessibility", "legal/accessibility/"],
  ["Sitemap", "sitemap/"],
];

// Navbar: main pages are plain links; everything else sits in the collapsible "More" menu.
const NAV = [
  ["Projects", "projects/"],
  ["Services", "services/"],
  ["Pricing", "pricing/"],
  ["About", "about/"],
  ["Journey", "experience/"],
  ["Reviews", "reviews/"],
];
// Group = [icon, title, subtitle, [[label, link], ...]]
const MENUS = [
  { label: "More", groups: [
    ["", "Support", "Clients and getting in touch", [["Clients", "clients/"], ["FAQ", "faq/"], ["Contact", "contact/"]]],
    ["", "Legal", "Terms of working together", [["Legal overview", "legal/"], ["Privacy Policy", "legal/privacy/"], ["Terms of Service", "legal/terms/"], ["Refund & Cancellation", "legal/refund-policy/"]]],
    ["", "Site info", "Policies about this site", [["Cookie Policy", "legal/cookies/"], ["Disclaimer", "legal/disclaimer/"], ["Accessibility", "legal/accessibility/"], ["Sitemap", "sitemap/"]]],
  ]},
];
const root = document.body.dataset.root || "";
const html = document.documentElement;
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const path = location.pathname.replace(/\\/g, "/");
const norm = (p) => p.replace(/index\.html$/, "");
const homeHref = root || "./";
const homePath = new URL(homeHref, location.href).pathname;
const atHome = norm(path) === homePath;
const isActive = (href) =>
  href === "" ? atHome : norm(path).endsWith("/" + href);
const chev = `<svg class="chev" viewBox="0 0 10 6" width="10" height="6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M1 1l4 4 4-4"/></svg>`;
const menuHTML = ({ label, groups }) => `
      <div class="dropdown" style="--cols:${groups.length}">
        <button class="link more-btn ${groups.some((g) => g[3].some(([, h]) => isActive(h))) ? "active" : ""}" aria-expanded="false" aria-haspopup="true">${label} ${chev}</button>
        <div class="menu">
          ${groups.map(([icon, title, sub, items], i) => `
          <div class="menu-group ${items.some(([, h]) => isActive(h)) ? "has-active" : ""}" style="--i:${i}">
            <button class="group-head" type="button"><span class="gt"><strong>${title}</strong><small>${sub}</small></span>${chev}</button>
            <div class="group-links">${items.map(([t, h]) => `<a class="${isActive(h) ? "active" : ""}" href="${root}${h}">${t}</a>`).join("")}</div>
          </div>`).join("")}
        </div>
      </div>`;

/* ---------- Error reports to the monitoring service (Nursing), through our own /api/log function ----------
   Runs on the live site only, sends at most 3 distinct reports per page view, and ignores errors that are not ours
   (browser extensions, "Script error." from other sites). Only the error text, file and page path are sent. */
(() => {
  if (!/^https?:$/.test(location.protocol) || /^(localhost|127\.|\[::1\])/.test(location.hostname)) return;
  const sent = new Set();
  const report = (kind, message, stack) => {
    message = String(message || "").trim();
    if (!message || sent.size >= 3 || sent.has(message)) return;
    sent.add(message);
    try {
      navigator.sendBeacon("/api/log", new Blob([JSON.stringify({ kind, message: message.slice(0, 500), stack: String(stack || "").slice(0, 1500), url: location.pathname })], { type: "application/json" }));
    } catch (e) { /* reporting must never break the page */ }
  };
  const path = (u) => { try { return new URL(u, location.href).pathname; } catch (e) { return String(u || ""); } };
  addEventListener("error", (e) => {
    if (e.target && e.target !== window) { // an image, script or stylesheet of ours failed to load
      const src = e.target.src || e.target.href || "";
      if (src.startsWith(location.origin)) report("resource", "Failed to load " + path(src));
      return;
    }
    if (!e.message || e.message === "Script error." || (e.filename && !e.filename.startsWith(location.origin))) return;
    report("error", e.message, `${path(e.filename)}:${e.lineno}:${e.colno}
${(e.error && e.error.stack) || ""}`);
  }, true);
  addEventListener("unhandledrejection", (e) => {
    const r = e.reason;
    report("rejection", (r && r.message) || r, r && r.stack);
  });
  addEventListener("securitypolicyviolation", (e) => {
    if (/extension/i.test(e.blockedURI)) return;
    report("csp", `${e.violatedDirective} blocked ${e.blockedURI}`, e.sourceFile ? `${path(e.sourceFile)}:${e.lineNumber}` : "");
  });
})();

/* ---------- Analytics: Plausible (no cookies, no personal data). Off until SITE.plausibleDomain is set; honours Do Not Track ---------- */
if (SITE.plausibleDomain && navigator.doNotTrack !== "1" && /^https?:$/.test(location.protocol) && !/^(localhost|127\.)/.test(location.hostname)) {
  const sc = document.createElement("script");
  sc.defer = true; sc.dataset.domain = SITE.plausibleDomain; sc.src = "https://plausible.io/js/script.js";
  document.head.append(sc);
}
const track = (name) => { try { window.plausible && window.plausible(name); } catch (e) { /* analytics must never break the page */ } };

/* ---------- Theme (saved choice, else system) ---------- */
html.dataset.theme = localStorage.getItem("theme") || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");

/* ---------- Logo (K monogram, animated via CSS) ---------- */
const logoImg = (full) => {
  const [cls, n, w, h] = full ? ["logo-mark", "logo-mark", 655, 275] : ["logo-hk", "logo-hk", 655, 275];
  return `<img class="${cls} lt" src="${root}assets/img/${n}.webp" alt="" width="${w}" height="${h}" decoding="async">` +
    `<img class="${cls} dk" src="${root}assets/img/${n.replace("hk", "hk-dark").replace("mark", "mark-dark")}.webp" alt="" width="${w}" height="${h}" decoding="async">`;
};
// The artwork already contains "HK", so the live wordmark carries the rest of the name (it also adapts to light and dark mode)
const brandWord = () => { const rest = SITE.brand.split(" ").slice(1).join(" ") || SITE.brand; return `<span>${rest}</span>`; };
const logo = (full = false) => `<a class="logo" href="${homeHref}" aria-label="${SITE.brand} home">${logoImg(full)}<span class="word">${brandWord()}</span></a>`;
const link = (href, text, extra = "") => `<a href="${root}${href || ""}${root || href ? "" : "./"}" ${extra}>${text}</a>`;

/* ---------- Header ---------- */
document.body.insertAdjacentHTML("afterbegin", `
<header class="site" id="site-header"><div class="bar">
  ${logo()}
  <nav class="main">
    <div class="links" id="links">
      ${NAV.map(([t, h]) => `<a class="link ${isActive(h) ? "active" : ""}" href="${root}${h}">${t}</a>`).join("")}
      ${MENUS.map(menuHTML).join("")}
      <a class="btn mobile-cta" href="${root}contact/">Let's talk</a>
    </div>
  </nav>
  <div class="head-actions">
    <a class="btn" href="${root}contact/">Let's talk</a>
    <button class="theme-toggle" id="theme-btn" aria-label="Toggle light and dark theme">
      <svg class="sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>
      <svg class="moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z"/></svg>
      <span class="ripple"></span>
    </button>
    <button class="menu-btn" id="menu-btn" aria-label="Menu" aria-expanded="false"><span></span></button>
  </div>
</div></header>`);

/* ---------- Footer ---------- */
document.body.insertAdjacentHTML("beforeend", `
<footer class="site"><div class="container">
  <div class="foot-grid">
    <div class="foot-brand">
      ${logo(true)}
      <p>${SITE.tagline}. Building fast, reliable products for startups and businesses.</p>
    </div>
    <div><h4>Explore</h4><ul>${EXPLORE.map(([t, h]) => `<li>${link(h, t)}</li>`).join("")}</ul></div>
    <div><h4>Projects</h4><ul>${PROJECTS.map(([t, h]) => `<li>${link(h, t)}</li>`).join("")}<li>${link("projects/", "All 13 projects →")}</li></ul></div>
    <div><h4>Legal</h4><ul>${LEGAL.map(([t, h]) => `<li>${link(h, t)}</li>`).join("")}</ul></div>
    <div><h4>Connect</h4><ul>
      <li><a href="mailto:${SITE.email}">Email</a></li>
      <li><a href="${SITE.github}" target="_blank" rel="noopener">GitHub</a></li>
      <li><a href="${SITE.linkedin}" target="_blank" rel="noopener">LinkedIn</a></li>
      <li><span class="muted" style="font-size:.9rem">${SITE.location}</span></li>
    </ul></div>
  </div>
  <div class="foot-bottom">
    <span>© ${new Date().getFullYear()} ${SITE.brand}. All rights reserved. · ${link("legal/privacy/", "Privacy")} · ${link("legal/terms/", "Terms")} · ${link("legal/", "All legal")}</span>
    <button class="to-top" id="to-top">Back to top ↑</button>
  </div>
</div></footer>`);

/* ---------- Logo click: spin, then navigate / scroll top ---------- */
document.querySelectorAll(".logo").forEach((el) => {
  el.addEventListener("click", (e) => {
    e.preventDefault();
    el.classList.remove("spin"); void el.offsetWidth; el.classList.add("spin");
    if (atHome) scrollTo({ top: 0, behavior: "smooth" });
    else setTimeout(() => (location.href = el.href), reduced ? 0 : 450);
  });
});

/* ---------- Theme toggle with circular reveal ---------- */
const themeBtn = document.getElementById("theme-btn");
themeBtn.addEventListener("click", () => {
  const next = html.dataset.theme === "dark" ? "light" : "dark";
  const apply = () => { html.dataset.theme = next; localStorage.setItem("theme", next); };
  themeBtn.classList.remove("pop"); void themeBtn.offsetWidth; themeBtn.classList.add("pop");
  if (!document.startViewTransition || reduced) {
    html.classList.add("theme-anim"); apply();
    setTimeout(() => html.classList.remove("theme-anim"), 600);
    return;
  }
  const r = themeBtn.getBoundingClientRect();
  const x = r.left + r.width / 2, y = r.top + r.height / 2;
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const t = document.startViewTransition(apply);
  t.ready.then(() =>
    html.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
      { duration: 650, easing: "cubic-bezier(.4,0,.2,1)", pseudoElement: "::view-transition-new(root)" }
    )
  );
});

/* ---------- Navbar menus: hover (desktop) or click to open; click outside / Esc to close ---------- */
const dropdowns = [...document.querySelectorAll(".dropdown")];
const setOpen = (dd, open) => { dd.classList.toggle("open", open); dd.querySelector(".more-btn").setAttribute("aria-expanded", open); };
const closeAll = (except) => dropdowns.forEach((d) => d !== except && setOpen(d, false));
dropdowns.forEach((dd) => {
  dd.querySelector(".more-btn").addEventListener("click", (e) => {
    e.stopPropagation();
    closeAll(dd); setOpen(dd, !dd.classList.contains("open"));
  });
  dd.addEventListener("mouseenter", () => matchMedia("(min-width: 56.3125em)").matches && closeAll(dd));
});
document.addEventListener("click", (e) => { if (!e.target.closest(".dropdown")) closeAll(); });
document.addEventListener("keydown", (e) => e.key === "Escape" && closeAll());
// On mobile each category card is collapsible (accordion); on desktop they sit open in a row
document.querySelectorAll(".group-head").forEach((h) =>
  h.addEventListener("click", () => {
    if (!matchMedia("(max-width: 56.25em)").matches) return;
    const g = h.parentElement, open = !g.classList.contains("open");
    g.parentElement.querySelectorAll(".menu-group").forEach((x) => x.classList.remove("open"));
    g.classList.toggle("open", open);
  })
);

/* ---------- Mobile menu / back to top ---------- */
const menuBtn = document.getElementById("menu-btn"), links = document.getElementById("links");
menuBtn.onclick = () => {
  const open = menuBtn.classList.toggle("open");
  links.classList.toggle("open", open);
  menuBtn.setAttribute("aria-expanded", open);
};

/* ---------- Floating navbar: shrinks and gains depth once the page is scrolled (it always stays visible) ---------- */
const siteHeader = document.getElementById("site-header");
let headTick = false;
const headScroll = () => {
  headTick = false;
  const was = siteHeader.classList.contains("scrolled"), now = scrollY > 16;
  siteHeader.classList.toggle("scrolled", now);
  if (was !== now && typeof followPill === "function") followPill(); // the bar changes width: keep the highlight on its link
};
addEventListener("scroll", () => { if (!headTick) { headTick = true; requestAnimationFrame(headScroll); } }, { passive: true });
headScroll();

/* Sliding highlight that follows the pointer across the links and rests on the current page (desktop) */
const pill = document.createElement("span");
pill.className = "nav-pill"; pill.setAttribute("aria-hidden", "true");
links.prepend(pill);
const navItems = [...links.querySelectorAll("a.link, .more-btn")];
const desktopNav = () => matchMedia("(min-width: 56.3125em)").matches;
const placePill = (el, instant) => {
  if (!el || !desktopNav()) { pill.style.opacity = 0; return; }
  if (instant) pill.style.transition = "none";
  pill.style.width = el.offsetWidth + "px";
  pill.style.height = el.offsetHeight + "px";
  const bar = links.closest(".bar").getBoundingClientRect(), r = el.getBoundingClientRect();
  pill.style.transform = `translate(${r.left - bar.left}px, -50%)`;
  pill.style.opacity = 1;
  if (instant) { void pill.offsetWidth; pill.style.transition = ""; }
};
const restPill = (instant) => placePill(links.querySelector("a.link.active, .more-btn.active"), instant);
let hoverEl = null;
const currentEl = () => hoverEl || links.querySelector("a.link.active, .more-btn.active");
navItems.forEach((el) => {
  el.addEventListener("mouseenter", () => { hoverEl = el; placePill(el); });
  el.addEventListener("focus", () => { hoverEl = el; placePill(el); });
});
links.addEventListener("mouseleave", () => { hoverEl = null; restPill(); });
links.addEventListener("focusout", () => { hoverEl = null; restPill(); });
// While the bar animates its width (on scroll) the links move, so re-place the highlight every frame until it settles
function followPill() {
  const end = performance.now() + 750;
  (function frame() { placePill(currentEl(), true); if (performance.now() < end) requestAnimationFrame(frame); })();
}
restPill(true);
links.closest(".bar").addEventListener("animationend", () => restPill(true)); // the bar scales in on load: measure after it settles
addEventListener("resize", () => placePill(currentEl(), true));
addEventListener("load", () => restPill(true));
document.fonts?.ready.then(() => restPill(true));
document.getElementById("to-top")?.addEventListener("click", () => scrollTo({ top: 0, behavior: "smooth" }));

/* ---------- Fill placeholders: <span data-site="email"> ---------- */
document.querySelectorAll("[data-site]").forEach((el) => {
  el.textContent = SITE[el.dataset.site];
  if (el.tagName === "A" && el.dataset.site === "email") el.href = "mailto:" + SITE.email;
  if (el.tagName === "A" && el.dataset.site === "phone") el.href = "tel:" + SITE.phone.replace(/\s/g, "");
});

/* ---------- Team cards: <div class="grid team-grid" data-team></div> is filled from the TEAM list ---------- */
document.querySelectorAll("[data-team]").forEach((box) => {
  const initials = (n) => n.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  const social = (m) => [["GitHub", m.github], ["LinkedIn", m.linkedin]].filter(([, u]) => u)
    .map(([t, u]) => `<a href="${u}" target="_blank" rel="noopener" aria-label="${m.name} on ${t}">${t} ↗</a>`).join("");
  box.innerHTML = TEAM.map((m) => `
    <article class="card member">
      <div class="avatar-lg">${m.photo ? `<img src="${root}${m.photo}" alt="Portrait of ${m.name}" loading="lazy">` : `<span>${initials(m.name)}</span>`}</div>
      <h3>${m.name}</h3><span class="role">${m.role}</span>
      <p>${m.bio}</p>
      <div class="tags">${(m.skills || []).map((t) => `<span class="tag">${t}</span>`).join("")}</div>
      <div class="social">${social(m)}</div>
    </article>`).join("");
});

/* ---------- Scroll reveal with stagger ---------- */
document.querySelectorAll(".grid, .stats, .timeline, .filters, .steps, .principles").forEach((p) =>
  [...p.children].forEach((c, i) => { c.classList.add("reveal"); c.style.setProperty("--i", i % 6); })
);
const io = new IntersectionObserver(
  (es) => es.forEach((e) => e.isIntersecting && (e.target.classList.add("in"), io.unobserve(e.target))),
  { threshold: 0.12 }
);
document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

/* ---------- Count-up stats ---------- */
document.querySelectorAll("[data-count]").forEach((el) => {
  const end = +el.dataset.count, suffix = el.dataset.suffix || "";
  const obs = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    obs.disconnect();
    const t0 = performance.now();
    (function tick(t) {
      const p = Math.min((t - t0) / 1200, 1);
      el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    })(t0);
  });
  obs.observe(el);
});

/* ---------- Project filter (groups by solution) ---------- */
document.querySelectorAll(".chip[data-filter]").forEach((chip) =>
  chip.addEventListener("click", () => {
    document.querySelectorAll(".chip").forEach((c) => c.classList.toggle("on", c === chip));
    document.querySelectorAll(".proj-group").forEach((g) =>
      g.classList.toggle("hide", chip.dataset.filter !== "all" && g.dataset.cat !== chip.dataset.filter)
    );
  })
);

/* Open the projects list pre-filtered, e.g. projects/?type=ai (older names still work) */
const typeAlias = { business: "websites", fullstack: "software" };
const typeParam = new URLSearchParams(location.search).get("type");
const wanted = typeAlias[typeParam] || typeParam;
if (wanted) document.querySelector(`.chip[data-filter="${CSS.escape(wanted)}"]`)?.click();

/* ---------- Themed dropdowns (native <select> stays hidden and keeps the value) ---------- */
document.querySelectorAll("form select").forEach((sel, n) => {
  const wrap = document.createElement("div");
  wrap.className = "cselect";
  const btn = document.createElement("button");
  btn.type = "button"; btn.className = "cselect-btn";
  btn.setAttribute("aria-haspopup", "listbox"); btn.setAttribute("aria-expanded", "false");
  const text = document.createElement("span");
  btn.append(text);
  btn.insertAdjacentHTML("beforeend", '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 8 5 5 5-5"/></svg>');
  const list = document.createElement("ul");
  list.className = "cselect-list"; list.setAttribute("role", "listbox"); list.id = "cselect-" + n;
  btn.setAttribute("aria-controls", list.id);
  const opts = [...sel.options].map((o, i) => {
    const li = document.createElement("li");
    li.className = "cselect-opt"; li.setAttribute("role", "option"); li.textContent = o.textContent;
    li.onmousedown = (e) => e.preventDefault();
    li.onclick = (e) => { e.preventDefault(); choose(i); close(); btn.focus(); }; // preventDefault: stops the parent <label> re-clicking the button
    li.onmouseenter = () => highlight(i, false);
    list.append(li);
    return li;
  });
  let active = sel.selectedIndex;
  const sync = () => {
    text.textContent = sel.options[sel.selectedIndex]?.textContent || "";
    opts.forEach((li, i) => li.setAttribute("aria-selected", i === sel.selectedIndex));
  };
  const highlight = (i, scroll = true) => {
    active = Math.max(0, Math.min(opts.length - 1, i));
    opts.forEach((li, j) => li.classList.toggle("active", j === active));
    if (scroll) opts[active].scrollIntoView({ block: "nearest" });
  };
  const choose = (i) => { sel.selectedIndex = i; sync(); sel.dispatchEvent(new Event("change", { bubbles: true })); };
  const isOpen = () => wrap.classList.contains("open");
  const open = () => {
    document.querySelectorAll(".cselect.open").forEach((c) => c !== wrap && c.classList.remove("open"));
    const r = btn.getBoundingClientRect();
    wrap.classList.toggle("up", innerHeight - r.bottom < 280 && r.top > innerHeight - r.bottom);
    wrap.classList.add("open"); btn.setAttribute("aria-expanded", "true"); highlight(sel.selectedIndex);
  };
  const close = () => { wrap.classList.remove("open"); btn.setAttribute("aria-expanded", "false"); };
  btn.onclick = () => (isOpen() ? close() : open());
  btn.onkeydown = (e) => {
    const k = e.key;
    if (k === "Escape" && isOpen()) { e.preventDefault(); close(); }
    else if (k === "ArrowDown" || k === "ArrowUp") { e.preventDefault(); if (!isOpen()) open(); else highlight(active + (k === "ArrowDown" ? 1 : -1)); }
    else if (k === "Home" || k === "End") { if (isOpen()) { e.preventDefault(); highlight(k === "Home" ? 0 : opts.length - 1); } }
    else if ((k === "Enter" || k === " ") && isOpen()) { e.preventDefault(); choose(active); close(); }
    else if (k === "Tab") close();
    else if (k.length === 1 && /\S/.test(k)) { // type-ahead
      const i = opts.findIndex((li) => li.textContent.trim().toLowerCase().startsWith(k.toLowerCase()));
      if (i > -1) { if (isOpen()) highlight(i); else choose(i); }
    }
  };
  document.addEventListener("click", (e) => { if (!wrap.contains(e.target)) close(); });
  sel.form.addEventListener("reset", () => setTimeout(sync));
  wrap.append(btn, list);
  sel.before(wrap);
  sel.style.display = "none";
  sync();
});

/* ---------- Contact form -> Web3Forms (falls back to email app) ---------- */
const form = document.getElementById("contact-form");
if (form) {
  const status = document.getElementById("form-status");
  const btn = form.querySelector("button[type=submit]");
  const say = (msg, ok) => { status.textContent = msg; status.style.color = ok ? "#16a34a" : "#dc2626"; };
  const openMailApp = (d) => {
    const body = `${d.get("message")}\n\nService: ${d.get("service")}\nBudget: ${d.get("budget")}\n- ${d.get("name")} (${d.get("email")})`;
    location.href = `mailto:${SITE.email}?subject=${encodeURIComponent("Project enquiry from " + d.get("name"))}&body=${encodeURIComponent(body)}`;
  };
  form.onsubmit = async (e) => {
    e.preventDefault();
    const d = new FormData(form);
    if (d.get("botcheck")) return; // honeypot: bots fill this hidden field
    if (!SITE.web3formsKey || SITE.web3formsKey.startsWith("PASTE")) return openMailApp(d);
    const label = btn.textContent;
    btn.disabled = true; btn.textContent = "Sending…"; say("", true);
    try {
      d.append("access_key", SITE.web3formsKey);
      d.append("subject", "Project enquiry from " + d.get("name"));
      d.append("from_name", SITE.brand + " website");
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST", headers: { Accept: "application/json" }, body: d,
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message || "Request failed");
      form.reset(); track("Contact form sent");
      say("Thanks! Your message is on its way. I'll reply within 24 hours.", true);
    } catch (err) {
      say("Sorry, that didn't send. Please try again or email " + SITE.email + ".", false);
    } finally {
      btn.disabled = false; btn.textContent = label;
    }
  };
}

/* ---------- Polish: progress bar, back-to-top, rotating headline, marquee, spotlight, tilt ---------- */
const bar = document.createElement("div"); bar.className = "progress"; document.body.prepend(bar);
const fab = document.createElement("button"); fab.className = "fab"; fab.setAttribute("aria-label", "Back to top"); fab.textContent = "↑";
fab.onclick = () => scrollTo({ top: 0, behavior: "smooth" }); document.body.append(fab);
// Quick contact: a WhatsApp button (number comes from SITE.phone). It hides while the footer is on screen.
const wa = document.createElement("a");
wa.className = "wa"; wa.target = "_blank"; wa.rel = "noopener";
wa.href = `https://wa.me/${SITE.phone.replace(/\D/g, "")}?text=${encodeURIComponent("Hi " + SITE.brand + ", I'd like to discuss a project.")}`;
wa.setAttribute("aria-label", "Chat with us on WhatsApp");
wa.innerHTML = `<span class="wa-ico"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/><g transform="translate(6.6 6.5) scale(.45)"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" fill="#fff" stroke-width="2.2"/></g></svg></span><span class="wa-text">Chat with us</span>`;
wa.addEventListener("click", () => track("WhatsApp click"));
document.body.append(wa);
const footEl = document.querySelector("footer.site");
if (footEl) new IntersectionObserver(([e]) => wa.classList.toggle("away", e.isIntersecting)).observe(footEl);

const onScroll = () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
  fab.classList.toggle("show", scrollY > 600);
};
addEventListener("scroll", onScroll, { passive: true }); onScroll();

// Typewriter headline: <span class="rotator" data-words="a,b,c">
const rot = document.querySelector(".rotator");
if (rot && !reduced) {
  const words = rot.dataset.words.split(","); let w = 0, c = words[0].length, del = true;
  (function type() {
    const word = words[w];
    rot.textContent = word.slice(0, c);
    let wait = del ? 45 : 85;
    if (!del && c === word.length) { del = true; wait = 1700; }
    else if (del && c === 0) { del = false; w = (w + 1) % words.length; wait = 350; }
    else c += del ? -1 : 1;
    setTimeout(type, wait);
  })();
  // first pass starts by deleting the initial word, then cycles
}

// Marquee: duplicate content so the loop is seamless
document.querySelectorAll(".marquee .track").forEach((t) => (t.innerHTML += t.innerHTML));

// Cursor spotlight on cards
document.addEventListener("pointermove", (e) => {
  const card = e.target.closest?.(".card");
  if (!card) return;
  const r = card.getBoundingClientRect();
  card.style.setProperty("--mx", `${e.clientX - r.left}px`);
  card.style.setProperty("--my", `${e.clientY - r.top}px`);
});

// Subtle 3D tilt on project cards (fine pointers only)
if (!reduced && matchMedia("(hover: hover)").matches) {
  document.querySelectorAll("a.project").forEach((card) => {
    card.classList.add("tilt");
    const fast = "transform .15s ease-out, opacity .7s, border-color .25s, box-shadow .35s";
    card.addEventListener("pointerenter", () => { card.style.transitionDelay = "0s"; card.style.transition = fast; card.style.transitionDelay = "0s"; });
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      card.style.setProperty("--ry", `${x * 7}deg`); card.style.setProperty("--rx", `${-y * 7}deg`);
    });
    card.addEventListener("pointerleave", () => { card.style.setProperty("--rx", "0deg"); card.style.setProperty("--ry", "0deg"); });
  });
}
