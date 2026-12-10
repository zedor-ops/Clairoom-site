/* ---------- Comparateur avant / après ---------- */
function initCompare(root) {
  const range = root.querySelector("input[type=range]");
  const set = (v) => root.style.setProperty("--pos", v + "%");
  range.addEventListener("input", () => set(range.value));
  set(range.value);
  return {
    load(avant, apres) {
      root.querySelector(".c-before img").src = avant;
      root.querySelector(".c-after").src = apres;
      range.value = 50; set(50);
    },
  };
}

/* ---------- Formulaires (envoi vers Formspree) ---------- */
document.querySelectorAll("form[data-ajax]").forEach((form) => {
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const msg = form.querySelector(".form-msg");
    const btn = form.querySelector("button[type=submit]");
    btn.disabled = true;
    try {
      if (form.action.includes("VOTRE_ID_FORMSPREE")) throw new Error("non-configure");
      const res = await fetch(form.action, {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" },
      });
      if (!res.ok) {
        // Formspree renvoie le détail de l'erreur (ex. e-mail invalide) en JSON
        const data = await res.json().catch(() => ({}));
        const detail = (data.errors || []).map((x) => x.message).join(" ");
        throw new Error(detail || "envoi");
      }
      msg.textContent = form.dataset.success || "Merci ! Votre demande a bien été envoyée. Réponse sous 24h.";
      msg.className = "form-msg ok"; form.reset();
    } catch (err) {
      msg.textContent = err.message === "non-configure"
        ? "Formulaire pas encore relié à Formspree (identifiant à renseigner)."
        : err.message && err.message !== "envoi" && err.message !== "Failed to fetch"
          ? "L'envoi n'a pas abouti : " + err.message
          : "L'envoi n'a pas abouti. Vérifiez votre connexion et réessayez.";
      msg.className = "form-msg err";
    }
    msg.hidden = false; btn.disabled = false;
  });
});

/* ---------- Menu mobile ---------- */
const navToggle = document.querySelector(".nav-toggle");
if (navToggle) {
  const header = document.querySelector(".nav");
  const setOpen = (open) => {
    header.classList.toggle("nav-open", open);
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
  };
  navToggle.addEventListener("click", () => setOpen(!header.classList.contains("nav-open")));
  header.querySelectorAll(".nav-links a, .nav-links button").forEach((el) => el.addEventListener("click", () => setOpen(false)));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && header.classList.contains("nav-open")) { setOpen(false); navToggle.focus(); } });
}

/* ---------- Popup « Espace Agence bientôt disponible » ---------- */
document.querySelectorAll("[data-open-dialog]").forEach((btn) => {
  const dlg = document.getElementById(btn.dataset.openDialog);
  if (!dlg || typeof dlg.showModal !== "function") return;
  btn.addEventListener("click", () => {
    dlg.showModal();
    dlg.querySelector("input[type=email]")?.focus();
  });
  dlg.querySelector(".modal-close").addEventListener("click", () => dlg.close());
  // clic à l'extérieur (sur le fond) = fermeture ; Échap est géré nativement par <dialog>
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener("close", () => btn.focus());
});

/* ---------- Landing ---------- */
// Les boutons des offres indiquent au formulaire l'offre choisie
document.querySelectorAll("[data-plan]").forEach((a) =>
  a.addEventListener("click", () => {
    const f = document.querySelector('#contact input[name="offre"]');
    if (f) f.value = a.dataset.plan;
  })
);

const demo = document.getElementById("demo-compare");
if (demo) {
  const c = initCompare(demo);
  document.querySelectorAll(".tab").forEach((t) =>
    t.addEventListener("click", () => {
      document.querySelectorAll(".tab").forEach((x) => x.classList.remove("active"));
      t.classList.add("active");
      c.load(`img/${t.dataset.room}-avant.jpg`, `img/${t.dataset.room}-apres.jpg`);
    })
  );
}

/* ---------- Espace agence (protégé par Cloudflare Access) ---------- */
const dossier = document.getElementById("dossier");
if (dossier && typeof CONFIG_AGENCE !== "undefined") {
  const cfg = CONFIG_AGENCE;
  document.getElementById("agence-nom").textContent = cfg.nomAgence;
  document.getElementById("agence-intro").textContent = cfg.messageIntro;
  document.getElementById("fb-agence").value = cfg.nomAgence;
  const c = initCompare(document.getElementById("agence-compare"));
  const band = document.getElementById("ref-band");
  const thumbs = document.getElementById("thumbs");
  const show = (i) => {
    const b = cfg.biens[i];
    c.load(b.imageAvant, b.imageApres);
    band.textContent = `Réf. ${b.reference} — ${b.piece}`;
    thumbs.querySelectorAll("button").forEach((x, j) => x.classList.toggle("active", i === j));
  };
  cfg.biens.forEach((b, i) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.innerHTML = `<img src="${b.imageApres}" alt=""><span>Réf. ${b.reference}</span>`;
    btn.addEventListener("click", () => show(i));
    thumbs.appendChild(btn);
  });
  show(0);
}
