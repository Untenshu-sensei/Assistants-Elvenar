(() => {
  "use strict";
  const CLE = "elvenar_assistants_partage_v1";
  const STYLE_ID = "style-bandeau-assistants-commun";
  const BANNER_ID = "bandeau-assistants-commun";
  const LIB_URL = "./bibliotheque_batiments.json";
  let bibliotheque = null;
  let actualisationEnCours = false;

  const normaliser = s => String(s || "").normalize("NFD")
    .replace(/[\\u0300-\\u036f]/g, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, " ").trim();

  function lirePartage() {
    try { return JSON.parse(localStorage.getItem(CLE) || "{}") || {}; }
    catch (_) { return {}; }
  }

  function ajouterStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `
      .bandeau-assistants-commun{display:block;position:relative;overflow:hidden;width:calc(100% - 24px);max-width:1500px;box-sizing:border-box;margin:9px auto 13px;padding:9px 0;color:#f8e7bd;background:rgba(8,15,29,.96);border:1px solid rgba(231,199,123,.65);border-radius:7px;box-shadow:0 2px 8px rgba(0,0,0,.24);font:600 14px/1.4 Georgia,"Times New Roman",serif;white-space:nowrap;z-index:20}
      .bandeau-assistants-commun[hidden]{display:none!important}
      .bandeau-assistants-commun .defilement{display:flex;width:max-content;animation:defilement-assistants-commun 32s linear infinite}
      .bandeau-assistants-commun .message{display:inline-flex;align-items:center;gap:.45rem;flex:0 0 auto;padding:0 3rem}
      .bandeau-assistants-commun a{color:#ffe08b;text-decoration:underline;text-underline-offset:2px;font-weight:700}
      .bandeau-assistants-commun a:hover,.bandeau-assistants-commun a:focus{color:#fff;text-decoration-thickness:2px}
      @keyframes defilement-assistants-commun{from{transform:translateX(0)}to{transform:translateX(-50%)}}
      @media(prefers-reduced-motion:reduce){.bandeau-assistants-commun{white-space:normal;text-align:center}.bandeau-assistants-commun .defilement{display:block;width:auto;animation:none}.bandeau-assistants-commun .message{display:inline-flex;flex-wrap:wrap;padding:.15rem .5rem}}
      /* Tous les anciens bandeaux visuels sont regroupés dans le bandeau commun. */
      #phenixBanner,#phenixTicker,#syncBanner,.stock-conseil-defilant{display:none!important}
    `;
    document.head.appendChild(style);
  }

  function positionnerBandeau() {
    const toolbar = document.getElementById("toolbar");
    const banner = document.getElementById(BANNER_ID);
    if (!toolbar || !banner) return;
    const integre = banner.parentElement?.id === "scene-banniere" || banner.parentElement === toolbar;
    const haut = Math.ceil(toolbar.offsetHeight) + 4;
    if (integre) {
      banner.style.position = "static";
      banner.style.top = "auto";
      banner.style.left = "auto";
      banner.style.right = "auto";
      banner.style.zIndex = "auto";
    } else {
      banner.style.position = "fixed";
      banner.style.top = haut + "px";
      banner.style.left = "0";
      banner.style.right = "0";
      banner.style.zIndex = "8";
    }
    const bas = integre ? haut : (banner.hidden ? haut : haut + banner.getBoundingClientRect().height + 8);
    ["list", "panel"].forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      el.style.top = bas + "px";
      el.style.maxHeight = "calc(100vh - " + (bas + 8) + "px)";
    });
  }

  function installerBandeau() {
    let banner = document.getElementById(BANNER_ID);
    if (banner) return banner;
    banner = document.createElement("div");
    banner.id = BANNER_ID;
    banner.className = "bandeau-assistants-commun";
    banner.setAttribute("role", "status");
    banner.setAttribute("aria-live", "polite");
    banner.setAttribute("aria-label", "Informations partagées entre les assistants");
    const scene = document.getElementById("scene-banniere");
    if (scene) scene.appendChild(banner);
    else {
      const main = document.querySelector("main");
      const nav = document.querySelector("#site-navigation, nav");
      if (main && main.parentNode) main.parentNode.insertBefore(banner, main);
      else if (nav && nav.parentNode) nav.parentNode.insertBefore(banner, nav.nextSibling);
      else document.body.insertBefore(banner, document.body.firstChild);
    }
    positionnerBandeau();
    return banner;
  }

  function informationsCite() {
    try {
      const v = JSON.parse(localStorage.getItem("elvenar_shared_dashboard") || "{}");
      if (v && (v.unlockedSpaces != null || v.freeSpaces != null)) {
        const n = x => Number(x || 0).toLocaleString("fr-FR");
        const date = v.maj || v.lastUpdate;
        const dateTexte = date && !isNaN(new Date(date).getTime()) ? " · mise à jour " + new Date(date).toLocaleString("fr-FR") : "";
        return { texte: "Cité mise à jour depuis Remaniement : " + n(v.unlockedSpaces) + " cases débloquées · " + n(v.freeSpaces) + " espaces libres" + dateTexte, page: "Remaniement.html", cle: "cite|" + n(v.unlockedSpaces) + "|" + n(v.freeSpaces) + "|" + String(date || "") };
      }
    } catch (_) {}
    return null;
  }

  function alertesArtefacts(partage) {
    const objets = partage.stock && Array.isArray(partage.stock.objets) ? partage.stock.objets : [];
    const batiments = partage.ville && Array.isArray(partage.ville.batiments) ? partage.ville.batiments : [];
    const alertes = [];
    objets.forEach(o => {
      if (!/artefact/i.test(String(o.nom || "")) || (Number(o.stock) || 0) <= 0 || !String(o.batimentConcerne || "").trim()) return;
      const cible = normaliser(o.batimentConcerne);
      batiments.forEach(b => {
        if (cible && cible === normaliser(b.nom)) alertes.push({
          texte: "Amélioration disponible pour " + b.nom + " : " + o.nom,
          page: "Remaniement.html",
          cle: "artefact|" + normaliser(b.nom) + "|" + normaliser(o.nom)
        });
      });
    });
    return alertes;
  }

  function alertesEnsembles(partage) {
    if (!Array.isArray(bibliotheque)) return [];
    const objets = partage.stock && Array.isArray(partage.stock.objets) ? partage.stock.objets : [];
    const ville = partage.ville || {};
    const poses = Array.isArray(ville.piecesPlacees) ? ville.piecesPlacees : [];
    if (!poses.length || !objets.length) return [];
    const groupes = new Map();
    bibliotheque.forEach(f => {
      const ens = f && f.details_bonus && f.details_bonus.ensemble;
      if (!ens || !ens.setID || !f.id) return;
      if (!groupes.has(ens.setID)) groupes.set(ens.setID, []);
      groupes.get(ens.setID).push(f);
    });
    const alertes = [];
    groupes.forEach((pieces, setID) => {
      const idsPosees = new Set(poses.filter(p => pieces.some(f => String(f.id) === String(p.id))).map(p => String(p.id)));
      if (!idsPosees.size) return;
      const enReserve = pieces.reduce((total, f) => {
        const noms = [f.nom_fr, f.nom].filter(Boolean).map(normaliser);
        return total + objets.reduce((n, o) => {
          const nom = normaliser(o.nom);
          return n + (noms.some(x => x && (x === nom || x.startsWith(nom + " ") || nom.startsWith(x + " "))) ? Math.max(0, Number(o.stock) || 0) : 0);
        }, 0);
      }, 0);
      if (!enReserve) return;
      const nomSet = pieces[0].details_bonus.ensemble.nom || pieces[0].nom_ensemble || "cet ensemble";
      alertes.push({
        texte: nomSet + " : des pièces sont déjà posées dans la cité et d'autres sont en réserve. Une pose supplémentaire pourrait compléter les bonus selon les contacts.",
        page: "Stock.html",
        cle: "set|" + setID
      });
    });
    return alertes;
  }


  // Suivi commun des sauvegardes : une date n'est créée qu'au moment d'une vraie écriture
  // dans la clé de données propre à l'assistant. Les anciennes données sans date restent signalées comme inconnues.
  const META_SAUVEGARDES = "elvenar_assistants_sauvegardes_v1";
  const ASSISTANTS = {
    "Remaniement.html": { nom: "Remaniement", cles: ["elvenar_planner_save_v1.3"], ancre: "#btnSave", mode: "manuel" },
    "Combats.html": { nom: "Combats", cles: ["elvCombats"], ancre: "#app", mode: "automatique" },
    "Module Tactique Express.html": { nom: "Module Tactique Express", cles: ["elvProfil"], ancre: "#btnProfil", mode: "validation" },
    "Academie.html": { nom: "Académie", cles: ["elvAcad"], ancre: "#app h1", mode: "automatique" },
    "Artisanat.html": { nom: "Artisanat", cles: ["elvenar_artisanat_slots_v8"], ancre: ".save-slot-btn", mode: "automatique" },
    "Stock.html": { nom: "Stock", cles: ["elvStock.v4"], ancre: "h1", mode: "automatique" },
    "Strategie.html": { nom: "Stratégie", cles: ["elvenar_evolutif_v33"], ancre: "[onclick*='exporterSauvegardeFichier']", mode: "automatique" }
  };
  let assistantCourant = null;
  let observateurRappel = null;

  function lireHistoriqueSauvegardes() {
    try { return JSON.parse(localStorage.getItem(META_SAUVEGARDES) || "{}") || {}; }
    catch (_) { return {}; }
  }

  function dateLisible(ts) {
    return ts && Number.isFinite(Number(ts))
      ? new Date(Number(ts)).toLocaleString("fr-FR")
      : "date non disponible";
  }

  function installerSuiviSauvegardes() {
    const fichier = decodeURIComponent(location.pathname.split("/").pop() || "");
    assistantCourant = ASSISTANTS[fichier] || null;
    if (!assistantCourant || window.__elvenarSuiviSauvegardesInstalle) return;
    window.__elvenarSuiviSauvegardesInstalle = true;

    const originalSetItem = Storage.prototype.setItem;
    Storage.prototype.setItem = function(cle, valeur) {
      originalSetItem.call(this, cle, valeur);
      if (this !== localStorage || !assistantCourant || !assistantCourant.cles.includes(String(cle))) return;
      try {
        const historique = lireHistoriqueSauvegardes();
        historique[assistantCourant.nom] = { date: Date.now(), cle: String(cle) };
        originalSetItem.call(localStorage, META_SAUVEGARDES, JSON.stringify(historique));
        window.dispatchEvent(new CustomEvent("elvenar:save-update"));
        actualiserRappelSauvegarde();
        afficher();
      } catch (_) {}
    };
    actualiserRappelSauvegarde();
    if (!observateurRappel) {
      observateurRappel = new MutationObserver(records => { if (records.every(m => m.target.id === "rappel-sauvegarde-assistant" || m.target.closest?.("#rappel-sauvegarde-assistant"))) return; actualiserRappelSauvegarde(); });
      observateurRappel.observe(document.documentElement, { childList: true, subtree: true });
    }
    window.addEventListener("storage", e => {
      if (e.key === META_SAUVEGARDES) actualiserRappelSauvegarde();
    });
  }

  function actualiserRappelSauvegarde() {
    if (!assistantCourant) return;
    const historique = lireHistoriqueSauvegardes();
    const entree = historique[assistantCourant.nom];
    const date = entree && Number(entree.date) ? Number(entree.date) : 0;
    const existe = assistantCourant.cles.some(k => localStorage.getItem(k) !== null);
    let rappel = document.getElementById("rappel-sauvegarde-assistant");
    if (!rappel) {
      rappel = document.createElement("div");
      rappel.id = "rappel-sauvegarde-assistant";
      rappel.setAttribute("role", "status");
      rappel.style.cssText = "display:inline-block;margin:6px 0;padding:5px 9px;border:1px solid #8b7654;border-radius:6px;background:rgba(15,24,39,.92);color:#f4ead8;font:12px/1.4 Arial,sans-serif;vertical-align:middle";
      const css = document.createElement("style");
      css.textContent = "#rappel-sauvegarde-assistant.ancien{border-color:#d69b45;color:#ffe0a3}#rappel-sauvegarde-assistant.recent{border-color:#548b66;color:#c9efce}";
      document.head.appendChild(css);
    }
    const age = date ? Date.now() - date : null;
    const ancien = age !== null && age > 7 * 24 * 60 * 60 * 1000;
    rappel.className = ancien || (!date && existe) ? "ancien" : "recent";
    if (date) {
      rappel.textContent = "💾 " + assistantCourant.nom + " — " + (assistantCourant.mode === "manuel" ? "dernier enregistrement" : "dernière sauvegarde") + " : " + dateLisible(date) +
        (assistantCourant.mode === "automatique" ? " (automatique)" : "") +
        (ancien ? " · actualisation conseillée (plus de 7 jours)" : "");
    } else if (existe) {
      rappel.textContent = "💾 " + assistantCourant.nom + " — données présentes, date du dernier enregistrement inconnue.";
    } else {
      rappel.textContent = "💾 " + assistantCourant.nom + " — aucun enregistrement trouvé.";
    }

    const ancre = document.querySelector(assistantCourant.ancre);
    if (ancre) {
      if (ancre.matches(".save-slot-btn")) {
        const parent = ancre.parentElement;
        if (parent && !parent.querySelector("#rappel-sauvegarde-assistant")) parent.appendChild(rappel);
      } else if (ancre.matches("h1")) {
        if (!ancre.parentElement?.querySelector("#rappel-sauvegarde-assistant")) ancre.insertAdjacentElement("afterend", rappel);
      } else if (ancre.id === "app") {
        if (!ancre.contains(rappel)) ancre.insertBefore(rappel, ancre.firstChild);
      } else if (ancre.id === "btnSave") {
        const details = ancre.closest("details");
        if (details && !details.querySelector("#rappel-sauvegarde-assistant")) details.appendChild(rappel);
      } else if (ancre.id === "btnProfil") {
        const ligne = ancre.parentElement;
        if (ligne && !ligne.querySelector("#rappel-sauvegarde-assistant")) ligne.appendChild(rappel);
      } else {
        const parent = ancre.parentElement;
        if (parent && !parent.querySelector("#rappel-sauvegarde-assistant")) parent.appendChild(rappel);
      }
    } else {
      const titre = document.querySelector("h1");
      if (titre && !titre.parentElement?.querySelector("#rappel-sauvegarde-assistant")) titre.insertAdjacentElement("afterend", rappel);
    }
  }

  function informationsDernieresSauvegardes() {
    const historique = lireHistoriqueSauvegardes();
    return Object.entries(ASSISTANTS)
      .map(([fichier, cfg]) => {
        const entree = historique[cfg.nom];
        if (!entree || !entree.date) return null;
        return {
          texte: "Dernier enregistrement — " + cfg.nom + " : " + dateLisible(entree.date),
          page: fichier,
          cle: "sauvegarde|" + cfg.nom + "|" + entree.date
        };
      })
      .filter(Boolean);
  }

  function afficher() {
    if (actualisationEnCours) return;
    actualisationEnCours = true;
    try {
      const partage = lirePartage();
      const infos = [];
      const cite = informationsCite();
      if (cite) infos.push(cite);
      infos.push(...informationsDernieresSauvegardes());
      infos.push(...alertesArtefacts(partage), ...alertesEnsembles(partage));
      const uniques = [...new Map(infos.map(a => [a.cle, a])).values()];
      const banner = installerBandeau();
      if (!uniques.length) {
        banner.replaceChildren();
        banner.hidden = true;
        banner.dataset.alertes = "";
        positionnerBandeau();
        return;
      }
      banner.hidden = false;
      const defilement = document.createElement("div");
      defilement.className = "defilement";
      for (let copie = 0; copie < 2; copie++) {
        const groupe = document.createElement("span");
        groupe.className = "message";
        uniques.forEach((a, index) => {
          if (index) {
            const sep = document.createElement("span");
            sep.textContent = "✦";
            groupe.appendChild(sep);
          }
          const lien = document.createElement(a.page ? "a" : "span");
          lien.textContent = (a.page ? "🔔 " : "ℹ ") + a.texte;
          if (a.page) lien.href = a.page;
          groupe.appendChild(lien);
        });
        defilement.appendChild(groupe);
      }
      banner.replaceChildren(defilement);
      banner.dataset.alertes = uniques.map(a => a.cle).join(";");
      positionnerBandeau();
    } catch (e) {
      const banner = installerBandeau();
      banner.hidden = false;
      banner.textContent = "Informations partagées momentanément indisponibles.";
      positionnerBandeau();
    } finally {
      actualisationEnCours = false;
    }
  }

  async function chargerBibliotheque() {
    try {
      const reponse = await fetch(LIB_URL, { cache: "no-cache" });
      if (!reponse.ok) return;
      const data = await reponse.json();
      bibliotheque = Array.isArray(data.batiments) ? data.batiments : [];
    } catch (_) {
      bibliotheque = [];
    }
    afficher();
  }

  function demarrer() {
    ajouterStyle();
    installerBandeau();
    installerSuiviSauvegardes();
    afficher();
    chargerBibliotheque();
    window.addEventListener("resize", positionnerBandeau);
    window.addEventListener("storage", e => {
      if (e.key === CLE || e.key === "elvenar_shared_dashboard") afficher();
    });
    ["elvenar:stock-update", "elvenar:city-update"].forEach(n => window.addEventListener(n, afficher));
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", demarrer, { once: true });
  else demarrer();
})();
