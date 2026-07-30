// Helpers
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

/* Año footer */
const yNow = new Date().getFullYear();
const yearEl = $("#year");
if (yearEl) yearEl.textContent = yNow;
const yearUpd = $("#year-update");
if (yearUpd) yearUpd.textContent = yNow;

/* Burger menu */
const burger = $("#burger");
const nav = $("#nav");
if (burger && nav) {
  burger.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    burger.setAttribute("aria-expanded", open ? "true" : "false");
  });
  // cerrar al clicar link
  $$(".nav-link", nav).forEach(a => a.addEventListener("click", () => nav.classList.remove("is-open")));
}

/* Reveal on scroll */
const revealEls = $$(".reveal");
const ioReveal = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) e.target.classList.add("is-visible");
  });
}, { threshold: 0.15 });

revealEls.forEach(el => ioReveal.observe(el));

/* Counters */
const counterEls = $$(".stat-number[data-count]");
const animateCount = (el) => {
  const target = Number(el.dataset.count || "0");
  const duration = 1200; // ms
  const from = 0;

  el.textContent = from.toString();
  const start = performance.now();

  const tick = (t) => {
    const p = Math.min(1, (t - start) / duration);
    const val = Math.floor(from + (target - from) * (1 - Math.pow(1 - p, 3)));
    el.textContent = val.toString();
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
};

const ioCount = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting && !e.target.dataset.done) {
      e.target.dataset.done = "1";
      animateCount(e.target);
    }
  });
}, { threshold: 0.6 });

counterEls.forEach(el => ioCount.observe(el));

/* HERO Carousel */
const carousel = document.querySelector("[data-carousel]");
if (carousel) {
  const slides = $$(".hero-slide", carousel);
  const dotsWrap = $("[data-dots]", carousel);
  const btnPrev = $("[data-prev]", carousel);
  const btnNext = $("[data-next]", carousel);



  // crear dots
  slides.forEach((_, i) => {
    const b = document.createElement("button");
    b.className = "dot" + (i === 0 ? " is-active" : "");
    b.type = "button";
    b.addEventListener("click", () => go(i));
    dotsWrap.appendChild(b);
  });

  const dots = $$(".dot", dotsWrap);
  let idx = 0;
  let timer = null;

  const render = () => {
    slides.forEach((s, i) => s.classList.toggle("is-active", i === idx));
    dots.forEach((d, i) => d.classList.toggle("is-active", i === idx));
  };

  const go = (i) => {
    idx = (i + slides.length) % slides.length;
    render();
    restart();
  };

  const next = () => go(idx + 1);
  const prev = () => go(idx - 1);

  btnNext && btnNext.addEventListener("click", next);
  btnPrev && btnPrev.addEventListener("click", prev);

  const restart = () => {
    clearInterval(timer);
    timer = setInterval(next, 5000);
  };

  render();
  restart();
}

/* Filtros proyectos */
const chips = $$(".chip[data-filter]");
if (chips.length) {
  const items = $$(".project[data-cat]");
  const placeholder = document.querySelector('.project[data-placeholder="true"]');

  chips.forEach(chip => {
    chip.addEventListener("click", () => {
      chips.forEach(c => c.classList.remove("is-active"));
      chip.classList.add("is-active");
      const f = chip.dataset.filter;

      // 1) Filtrado normal (solo tarjetas con data-cat)
      items.forEach(it => {
        const cats = (it.dataset.cat || "").split(/\s+/);
        const ok = (f === "all") || cats.includes(f);
        it.style.display = ok ? "" : "none";
      });

      // 2) Placeholder: NO en "all", SÍ en el resto
      if (placeholder) {
        placeholder.style.display = (f === "all") ? "none" : "";
      }
    });
  });

  // Estado inicial: como empiezas en "Todos", lo ocultamos
  if (placeholder) placeholder.style.display = "none";
}


/* Reviews carousel (Inicio) */
function initReviewCarousel() {
  const wrap = document.querySelector("[data-review-carousel]");
  if (!wrap) return;

  const items = [...wrap.querySelectorAll(".review-item")];
  const dotsWrap = wrap.querySelector("[data-review-dots]");
  if (!items.length || !dotsWrap) return;

  let idx = items.findIndex((el) => el.classList.contains("is-active"));
  if (idx < 0) idx = 0;

  // build dots
  dotsWrap.innerHTML = "";
  const dots = items.map((_, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "review-dot" + (i === idx ? " is-active" : "");
    b.setAttribute("aria-label", `Ver reseña ${i + 1}`);
    b.addEventListener("click", () => go(i, true));
    dotsWrap.appendChild(b);
    return b;
  });

  function paint() {
    items.forEach((el, i) => el.classList.toggle("is-active", i === idx));
    dots.forEach((d, i) => d.classList.toggle("is-active", i === idx));
  }

  let t = null;
  function schedule() {
    clearInterval(t);
    t = setInterval(() => go((idx + 1) % items.length, false), 5500);
  }

  function go(next, user) {
    idx = next;
    paint();
    if (user) schedule();
  }

  paint();
  schedule();
}

initReviewCarousel();

const y = document.getElementById("year");
if (y) y.textContent = new Date().getFullYear();



/* Splash screen (first load per tab) */
(() => {
  try {
    const key = "cc_splash_shown";
    if (sessionStorage.getItem(key)) return;

    const splash = document.createElement("div");
    splash.className = "splash";
    splash.setAttribute("role", "status");
    splash.setAttribute("aria-label", "Cargando");

    const img = document.createElement("img");
    img.className = "splash__logo";
    img.src = "Imagenes/banner-speech.png";
    img.alt = "Construcciones Chamusiños";

    splash.appendChild(img);
    document.body.appendChild(splash);

    // Bloquea scroll mientras está visible
    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";

    const hide = () => {
      splash.classList.add("is-hiding");
      setTimeout(() => {
        splash.remove();
        document.documentElement.style.overflow = prevOverflow || "";
      }, 450);
    };

    // 2 segundos (tipo Nike)
    setTimeout(hide, 2000);
    sessionStorage.setItem(key, "1");
  } catch (e) {
    // si falla, no bloqueamos la web
  }
})();

/* Cookies banner */
(() => {
  const LS_KEY = "cc_cookie_consent"; // "accepted" | "rejected"
  if (localStorage.getItem(LS_KEY)) return;

  const banner = document.createElement("div");
  banner.className = "cookie-banner";

  banner.innerHTML = `
    <div class="cookie-banner__row">
      <div>
        <p class="cookie-banner__title"><strong>Cookies</strong></p>
        <p class="cookie-banner__text">
          Usamos cookies técnicas para el funcionamiento básico del sitio. Puedes aceptar o rechazar su uso.
          Más información en <a href="cookies.html">Política de cookies</a>.
        </p>
      </div>
      <div class="cookie-banner__actions">
        <button class="cookie-btn" data-cookie="reject">Rechazar</button>
        <button class="cookie-btn cookie-btn--primary" data-cookie="accept">Aceptar</button>
      </div>
    </div>
  `;

  requestAnimationFrame(() => banner.classList.add("is-visible"));

  banner.addEventListener("click", (ev) => {
    const btn = ev.target.closest("button[data-cookie]");
    if (!btn) return;
    const v = btn.dataset.cookie === "accept" ? "accepted" : "rejected";
    localStorage.setItem(LS_KEY, v);

    banner.classList.remove("is-visible");
    setTimeout(() => banner.remove(), 350);
  });
})();

// ===== Contact: generar WhatsApp + Email (sin backend) =====
(() => {
  const btnWa = document.getElementById("btnWa");
  const btnMail = document.getElementById("btnMail");
  if (!btnWa || !btnMail) return; // solo en contacto.html

  const tipo = document.getElementById("cTipo");
  const zona = document.getElementById("cZona");
  const msg = document.getElementById("cMsg");

  const PHONE = "34636490475";
  const EMAIL = "construccioneschamusinos@gmail.com";

  function buildText() {
    const t = (tipo?.value || "").trim();
    const z = (zona?.value || "").trim();
    const m = (msg?.value || "").trim();

    const lines = [];
    lines.push("Hola, quería pedir presupuesto.");
    if (t) lines.push(`Tipo de trabajo: ${t}`);
    if (z) lines.push(`Zona: ${z}`);
    if (m) lines.push("");
    if (m) lines.push(m);

    return lines.join("\n");
  }

  function refreshLinks() {
    const text = buildText();

    // WhatsApp
    btnWa.href = `https://wa.me/${PHONE}?text=${encodeURIComponent(text)}`;

    // Email
    const subject = `Presupuesto - ${tipo?.value || "Consulta"}`;
    btnMail.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
  }

  ["input", "change"].forEach(evt => {
    tipo?.addEventListener(evt, refreshLinks);
    zona?.addEventListener(evt, refreshLinks);
    msg?.addEventListener(evt, refreshLinks);
  });

  refreshLinks();
})();
