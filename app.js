/* Purnima Creations: page behaviour */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const img = n => `images/p${n}.jpg`;
  const ART_COLORS = {
    "blue-pottery": "#1f3c8f", "rajasthani": "#c4402f", "mandala": "#d17a12", "mughal": "#177e7a",
    "mirror": "#7a6a8f", "mosaic": "#1b8fa3", "kundan": "#b0862a", "dot": "#6b3fa0", "zentangle": "#2b2b2b",
    "pichwai": "#c93d68", "madhubani": "#b4532f", "block-print": "#4f7a3a", "portraits": "#8a4b2b",
    "tile": "#2a5bb8", "contemporary": "#9a4d7a"
  };
  const artById = Object.fromEntries(ART_FORMS.map(a => [a.id, a]));
  const catById = Object.fromEntries(CATEGORIES.map(c => [c.id, c]));
  const state = { cat: "all", art: "all", q: "" };
  const inspired = a => a.own ? `Neha's own style: ${a.name}` : `Inspired by ${a.name}`;
  const PHONE = CONTACT.whatsapp ? `+${CONTACT.whatsapp.slice(0, 2)} ${CONTACT.whatsapp.slice(2, 7)} ${CONTACT.whatsapp.slice(7)}` : "";

  /* ---- Hero, about, gifting imagery ---- */
  LIFESTYLE.hero.forEach((n, i) => { const el = $(`#hero-${i + 1}`); if (el) el.src = img(n); });
  LIFESTYLE.gifting.forEach((n, i) => { const el = $(`#gift-${i + 1}`); if (el) { el.src = img(n); el.loading = "lazy"; } });
  $("#about-img").src = img(LIFESTYLE.studio);
  $("#about-img-2").src = img(LIFESTYLE.keyholders);
  $("#year").textContent = new Date().getFullYear();

  /* ---- Marquee ---- */
  const names = ["Made to order", "Customisations welcome", "Handmade in Jaipur", "Shipping across India", "Shipping worldwide", "Your colours, your design"].map(t => `<span>${t}</span>`).join("");
  $("#marquee").innerHTML = names + names;

  /* ---- Collections ---- */
  $("#cat-grid").innerHTML = CATEGORIES.map(c =>
    `<button class="cat-card" data-cat="${c.id}">
      <div class="cat-img"><img src="${img(c.cover)}" alt="${c.name}" loading="lazy"></div>
      <div class="cat-body"><h3>${c.name}<small>Shop →</small></h3><p>${c.blurb}</p></div>
    </button>`).join("");
  $("#cat-grid").addEventListener("click", e => {
    const card = e.target.closest(".cat-card"); if (!card) return;
    setFilter({ cat: card.dataset.cat, art: "all" }); scrollToShop();
  });

  /* ---- Filter chips ---- */
  const chip = (type, id, label, color) =>
    `<button class="chip" data-type="${type}" data-id="${id}" ${color ? `style="--c:${color}"` : ""}>${color ? '<span class="dot"></span>' : ""}${label}</button>`;
  $("#cat-chips").innerHTML = chip("cat", "all", "All pieces") + CATEGORIES.map(c => chip("cat", c.id, c.name)).join("");
  $("#art-chips").innerHTML = chip("art", "all", "All inspirations") +
    ART_FORMS.filter(a => PRODUCTS.some(p => p.art === a.id)).map(a => chip("art", a.id, a.name, ART_COLORS[a.id])).join("");
  document.querySelectorAll(".chips").forEach(row => row.addEventListener("click", e => {
    const b = e.target.closest(".chip"); if (!b) return;
    setFilter({ [b.dataset.type]: b.dataset.id });
  }));

  $("#search").addEventListener("input", e => setFilter({ q: e.target.value }));

  function setFilter(next) { Object.assign(state, next); renderProducts(); }
  function scrollToShop() { $("#shop").scrollIntoView({ behavior: "smooth" }); }

  /* ---- Product grid ---- */
  function renderProducts() {
    document.querySelectorAll(".chip").forEach(b =>
      b.setAttribute("aria-pressed", String(state[b.dataset.type] === b.dataset.id)));
    const q = state.q.trim().toLowerCase();
    const list = PRODUCTS.filter(p => (state.cat === "all" || p.cat === state.cat) && (state.art === "all" || p.art === state.art) &&
      (!q || p.code.toLowerCase().includes(q) || p.name.toLowerCase().includes(q)));
    const bits = [];
    if (state.cat !== "all") bits.push(catById[state.cat].name);
    if (state.art !== "all") bits.push(inspired(artById[state.art]));
    if (q) bits.push(`"${state.q.trim()}"`);
    $("#result-count").textContent = !list.length
      ? "Nothing matches this search yet. Try another art form, or ask us to create it for you."
      : bits.length ? `Showing: ${bits.join(" · ")}` : "";
    $("#product-grid").innerHTML = list.map((p, i) => {
      const a = artById[p.art];
      return `<button class="product" data-i="${PRODUCTS.indexOf(p)}" style="--c:${ART_COLORS[p.art]};animation-delay:${Math.min(i, 12) * 35}ms">
        <div class="p-img"><span class="p-code">${p.code}</span><img src="${img(p.img)}" alt="${p.name} (${p.code}), ${inspired(a)}" loading="lazy"></div>
        <div class="p-body"><span class="p-tag">${inspired(a)}</span><h3>${p.name}</h3><p>${p.desc}</p><span class="p-more">View details →</span></div>
      </button>`;
    }).join("");
  }
  $("#product-grid").addEventListener("click", e => {
    const b = e.target.closest(".product"); if (b) openModal(PRODUCTS[+b.dataset.i]);
  });

  /* ---- Art forms ---- */
  $("#art-grid").innerHTML = ART_FORMS.map(a => {
    const count = PRODUCTS.filter(p => p.art === a.id).length;
    return `<article class="art-card" style="--c:${ART_COLORS[a.id]}">
      <div class="art-img"><img src="${img(a.img)}" alt="A piece by Neha Mathur inspired by ${a.name}" loading="lazy"></div>
      <div><h3>${a.name}</h3><p class="art-origin">${a.origin}</p></div>
      <p class="art-desc">${a.desc}</p>
      ${count ? `<button data-art="${a.id}">See the pieces →</button>` : ""}
    </article>`;
  }).join("");
  $("#art-grid").addEventListener("click", e => {
    const b = e.target.closest("button[data-art]"); if (!b) return;
    setFilter({ art: b.dataset.art, cat: "all" }); scrollToShop();
  });

  /* ---- Modal ---- */
  const modal = $("#modal");
  let current = null;
  function openModal(p) {
    current = p;
    const a = artById[p.art];
    modal.style.setProperty("--c", ART_COLORS[p.art]);
    $("#modal-img").src = img(p.img);
    $("#modal-img").alt = `${p.name}, handmade by Neha Mathur`;
    $("#modal-cat").textContent = catById[p.cat].name;
    $("#modal-code").textContent = `Product no. ${p.code}`;
    $("#modal-title").textContent = p.name;
    $("#modal-desc").textContent = p.desc;
    $("#modal-art-label").textContent = a.own ? "Neha's own style" : "Inspired by";
    $("#modal-art-name").textContent = a.name;
    $("#modal-art-origin").textContent = a.origin;
    $("#modal-art-desc").textContent = a.desc;
    const wa = waLink(`Hello Neha, I'd like to order / know more about product no. ${p.code}: "${p.name}" (${catById[p.cat].name}).`);
    const enq = $("#modal-enquire");
    enq.href = wa || "#contact";
    enq.target = wa ? "_blank" : "";
    enq.rel = wa ? "noopener" : "";
    modal.showModal();
  }
  $("#modal-close").addEventListener("click", () => modal.close());
  modal.addEventListener("click", e => { if (e.target === modal) modal.close(); });
  $("#modal-enquire").addEventListener("click", e => {
    if (CONTACT.whatsapp) return;
    e.preventDefault(); modal.close();
    $("#enquiry-piece").value = `${current.code} · ${current.name}`;
    $("#contact").scrollIntoView({ behavior: "smooth" });
  });
  $("#modal-more").addEventListener("click", () => {
    modal.close(); setFilter({ art: current.art, cat: "all" }); scrollToShop();
  });

  /* ---- Contact ---- */
  function waLink(text) { return CONTACT.whatsapp ? `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(text)}` : ""; }
  const icons = {
    wa: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.5-3.9-4.7-4.1-.1-.2-1.1-1.5-1.1-2.8s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.3 0 .5l-.4.6-.3.4c.1.2.6 1 1.3 1.6.9.8 1.7 1.1 1.9 1.2.2.1.4.1.5-.1l.7-.9c.2-.2.3-.2.5-.1l1.9.9c.3.1.4.2.5.3.1.2.1.7-.1 1.2z"/></svg>',
    mail: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
    ig: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>',
    pin: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/></svg>'
  };
  const items = [];
  if (CONTACT.whatsapp) items.push(`<li><span class="ci">${icons.wa}</span><a href="${waLink("Hello Neha!")}" target="_blank" rel="noopener">WhatsApp ${PHONE}</a></li>`);
  if (CONTACT.email) items.push(`<li><span class="ci">${icons.mail}</span><a href="mailto:${CONTACT.email}">${CONTACT.email}</a></li>`);
  if (CONTACT.instagram) items.push(`<li><span class="ci">${icons.ig}</span><a href="https://instagram.com/${CONTACT.instagram}" target="_blank" rel="noopener">@${CONTACT.instagram}</a></li>`);
  items.push(`<li><span class="ci">${icons.pin}</span><span>${CONTACT.city}</span></li>`);
  $("#contact-list").innerHTML = items.join("");

  /* Enquiry form: the WhatsApp button is a real link, rebuilt as the visitor types */
  const form = $("#enquiry-form");
  const msg = () => {
    const f = new FormData(form);
    return `Hello Neha, this is ${f.get("name") || ""}.\nEnquiry: ${f.get("piece") || "-"}\n${f.get("message") || ""}`;
  };
  if (CONTACT.whatsapp) {
    $("#enquiry-actions").innerHTML = `<a class="btn btn-wa" id="wa-send" target="_blank" rel="noopener">Send on WhatsApp</a>`;
    const send = $("#wa-send");
    const sync = () => { send.href = waLink(msg()); };
    form.addEventListener("input", sync); sync();
    send.addEventListener("click", e => {
      if (!new FormData(form).get("name").trim()) { e.preventDefault(); $("#form-note").textContent = "Please add your name so Neha knows who's writing."; return; }
      sync(); $("#form-note").textContent = `WhatsApp opens with your message. If it doesn't, message ${PHONE} directly.`;
    });
  } else {
    $("#enquiry-actions").innerHTML = `<button type="submit" class="btn">Send enquiry</button>`;
  }
  form.addEventListener("submit", e => { e.preventDefault(); if (CONTACT.whatsapp) $("#wa-send").click(); });

  /* ---- Custom orders, phone number spots ---- */
  document.querySelectorAll("[data-phone]").forEach(el => el.textContent = PHONE);
  document.querySelectorAll("[data-wa]").forEach(el => {
    if (!CONTACT.whatsapp) return;
    el.href = waLink(el.dataset.wa); el.target = "_blank"; el.rel = "noopener";
  });

  /* ---- Mobile nav ---- */
  const toggle = $(".nav-toggle"), nav = $(".nav");
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
  });
  nav.addEventListener("click", e => { if (e.target.closest("a")) { nav.classList.remove("open"); toggle.setAttribute("aria-expanded", "false"); } });

  renderProducts();
})();
