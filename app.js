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
    const shown = PRODUCTS.filter(p => (state.cat === "all" || p.cat === state.cat) && (state.art === "all" || p.art === state.art) &&
      (!q || p.code.toLowerCase().includes(q) || p.name.toLowerCase().includes(q)));
    const bits = [];
    if (state.cat !== "all") bits.push(catById[state.cat].name);
    if (state.art !== "all") bits.push(inspired(artById[state.art]));
    if (q) bits.push(`"${state.q.trim()}"`);
    $("#result-count").textContent = !shown.length
      ? "Nothing matches this search yet. Try another art form, or ask us to create it for you."
      : bits.length ? `Showing: ${bits.join(" · ")}` : "";
    $("#product-grid").innerHTML = shown.map((p, i) => {
      const a = artById[p.art];
      return `<article class="product" style="--c:${ART_COLORS[p.art]};animation-delay:${Math.min(i, 12) * 35}ms">
        <button class="p-open" data-i="${PRODUCTS.indexOf(p)}">
        <div class="p-img"><span class="p-code">${p.code}</span><img src="${img(p.img)}" alt="${p.name} (${p.code}), ${inspired(a)}" loading="lazy"></div>
        <div class="p-body"><span class="p-tag">${inspired(a)}</span><h3>${p.name}</h3><p>${p.desc}</p><span class="p-more">View details →</span></div>
        </button>
        <button class="p-add" data-code="${p.code}">+ Add to enquiry</button>
      </article>`;
    }).join("");
    paintAddButtons();
  }
  $("#product-grid").addEventListener("click", e => {
    const add = e.target.closest(".p-add"); if (add) { toggleItem(add.dataset.code); return; }
    const b = e.target.closest(".p-open"); if (b) openModal(PRODUCTS[+b.dataset.i]);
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
    paintAddButtons();
    modal.showModal();
  }
  $("#modal-close").addEventListener("click", () => modal.close());
  modal.addEventListener("click", e => { if (e.target === modal) modal.close(); });
  $("#modal-enquire").addEventListener("click", e => {
    if (CONTACT.whatsapp) return;
    e.preventDefault(); modal.close();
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
  if (CONTACT.instagram) items.push(`<li><span class="ci">${icons.ig}</span><a href="https://www.instagram.com/${CONTACT.instagram}/" target="_blank" rel="noopener">@${CONTACT.instagram}</a></li>`);
  items.push(`<li><span class="ci">${icons.pin}</span><span>${CONTACT.city}</span></li>`);
  $("#contact-list").innerHTML = items.join("");

  /* ---- Enquiry list: pieces a visitor picks, kept on their own device ---- */
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const byCode = Object.fromEntries(PRODUCTS.map(p => [p.code, p]));
  let list = [];
  try { list = JSON.parse(localStorage.getItem("pc-enquiry") || "[]").filter(x => x && byCode[x.code]); } catch { list = []; }
  const inList = code => list.some(x => x.code === code);
  const save = () => { try { localStorage.setItem("pc-enquiry", JSON.stringify(list)); } catch { /* private browsing */ } };

  function toggleItem(code) {
    const adding = !inList(code);
    if (adding) list.push({ code, qty: 1, note: "" }); else list = list.filter(x => x.code !== code);
    listChanged();
    toast(adding ? `Added ${byCode[code].name}. <a href="#contact">View your list</a>` : `Removed ${byCode[code].name}.`);
  }
  function listChanged() { save(); renderList(); paintAddButtons(); syncForm(); }
  function paintAddButtons() {
    document.querySelectorAll(".p-add").forEach(b => {
      const on = inList(b.dataset.code);
      b.classList.toggle("on", on); b.textContent = on ? "✓ In your list" : "+ Add to enquiry";
      b.setAttribute("aria-pressed", String(on));
    });
    if (current) $("#modal-add").textContent = inList(current.code) ? "✓ In your list" : "Add to enquiry";
    $("#list-count").textContent = list.length; $("#list-count").hidden = !list.length;
    $("#list-btn").setAttribute("aria-label", `Enquiry list, ${list.length} added`);
  }
  function renderList() {
    $("#elist-empty").hidden = !!list.length;
    $("#elist").innerHTML = list.map(x => {
      const p = byCode[x.code];
      return `<li data-code="${x.code}"><img src="${img(p.img)}" alt="">
        <div><strong>${p.name}</strong><small>${p.code}</small>
          <input class="e-note" value="${esc(x.note)}" maxlength="200" placeholder="Colours or changes (optional)" aria-label="Colours or changes for ${p.name}"></div>
        <label class="e-qty">Qty<input type="number" min="1" max="9999" value="${x.qty}"></label>
        <button type="button" class="e-remove" aria-label="Remove ${p.name}">×</button></li>`;
    }).join("");
  }
  $("#elist").addEventListener("input", e => {
    const x = list.find(i => i.code === e.target.closest("li").dataset.code); if (!x) return;
    if (e.target.matches(".e-note")) x.note = e.target.value;
    else x.qty = Math.min(9999, Math.max(1, parseInt(e.target.value, 10) || 1));
    save(); syncForm();
  });
  $("#elist").addEventListener("click", e => { const b = e.target.closest(".e-remove"); if (b) toggleItem(b.closest("li").dataset.code); });
  $("#modal-add").addEventListener("click", () => { toggleItem(current.code); modal.close(); });

  let toastTimer;
  function toast(html) {
    const t = $("#toast"); t.innerHTML = html; t.hidden = false;
    clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.hidden = true; }, 4000);
  }

  /* ---- Sending. With CONTACT.enquiryUrl set, the enquiry is saved to the CSV; WhatsApp always works too. ---- */
  const form = $("#enquiry-form"), note = $("#form-note"), actions = $("#enquiry-actions");
  const canSave = !!CONTACT.enquiryUrl;
  actions.innerHTML = (canSave ? `<button type="submit" class="btn" id="save-send">Send enquiry</button>` : "") +
    `<a class="btn btn-wa" id="wa-send" target="_blank" rel="noopener">Send on WhatsApp</a>`;
  if (canSave) note.textContent = "Your details are saved so Neha can reply to this enquiry.";
  const wa = $("#wa-send");
  const fields = () => Object.fromEntries([...new FormData(form)].map(([k, v]) => [k, String(v).trim()]));
  function message() {
    const f = fields();
    return [`Hello Neha, this is ${f.name || ""}.`,
      list.length ? "I'd like to enquire about:\n" + list.map((x, i) => `${i + 1}. ${x.code} ${byCode[x.code].name} × ${x.qty}${x.note.trim() ? ` (${x.note.trim()})` : ""}`).join("\n") : "",
      f.occasion && `Occasion: ${f.occasion}`, f.city && `Delivery city: ${f.city}`, f.phone && `My number: ${f.phone}`, f.message].filter(Boolean).join("\n");
  }
  function syncForm() { wa.href = waLink(message()); }
  function problem(needPhone) {
    const f = fields();
    if (!f.name) return ["name", "Please add your name so Neha knows who's writing."];
    if (needPhone && f.phone.replace(/\D/g, "").length < 8) return ["phone", "Please add your WhatsApp number so Neha can reply."];
    if (!list.length && !f.message && !f.occasion) return ["message", "Add a piece to your list, or tell Neha what you'd like."];
    return null;
  }
  function blocked(needPhone) {
    const p = problem(needPhone); if (!p) return false;
    note.textContent = p[1]; form.elements[p[0]].focus(); return true;
  }
  form.addEventListener("input", syncForm);
  wa.addEventListener("click", e => {
    if (blocked(false)) { e.preventDefault(); return; }
    syncForm();
    const sent = list;
    // Wait a moment so the link opens with the full list before the list is emptied.
    setTimeout(() => {
      list = []; listChanged();
      note.innerHTML = `WhatsApp opens with your enquiry written out. Press send there.${sent.length ? ` Your list here is now empty. <button type="button" class="restore">WhatsApp didn't open? Bring my list back</button>` : ` If it doesn't open, message ${PHONE}.`}`;
      const back = $(".restore", note);
      if (back) back.addEventListener("click", () => {
        list = sent.concat(list.filter(x => !sent.some(y => y.code === x.code)));
        listChanged(); note.textContent = `Your list is back. You can also message ${PHONE} directly.`;
      });
    }, 400);
  });
  form.addEventListener("submit", async e => {
    e.preventDefault();
    if (!canSave) { wa.click(); return; }
    if (blocked(true)) return;
    const btn = $("#save-send"); btn.disabled = true; btn.textContent = "Sending…";
    try {
      const r = await fetch(CONTACT.enquiryUrl, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ ...fields(), items: list.map(x => ({ ...x, name: byCode[x.code].name })) }) });
      const out = await r.json();
      if (!out.ok) throw new Error(out.error);
      list = []; form.reset(); listChanged();
      note.textContent = `Thank you! Your enquiry has been sent.${out.ref ? ` Your enquiry number is ${out.ref}.` : ""}`;
    } catch {
      note.textContent = "Sorry, that didn't go through. Your list is still here, so please tap “Send on WhatsApp” instead.";
    }
    btn.disabled = false; btn.textContent = "Send enquiry";
  });

  /* ---- Workshops ---- */
  $("#ws-photos").innerHTML = WORKSHOPS.photos.map(p => `<figure><img src="images/workshops/${p.img}.jpg" alt="${p.alt}" loading="lazy"><figcaption>${p.cap}</figcaption></figure>`).join("");
  $("#ws-activities").innerHTML = WORKSHOPS.activities.map(a => `<li>${a.replace("&", "&amp;")}</li>`).join("");
  $("#ws-army").textContent = WORKSHOPS.army.join(" · ");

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
  const closeNav = () => { nav.classList.remove("open"); toggle.setAttribute("aria-expanded", "false"); };
  nav.addEventListener("click", e => { if (e.target.closest("a")) closeNav(); });
  $(".brand").addEventListener("click", closeNav);

  renderProducts(); renderList(); syncForm();
})();
