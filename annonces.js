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


  // Suivi des sauvegardes de transfert uniquement. Les sauvegardes locales automatiques ne sont jamais observées.
  const META_EXPORTS = "elvenar_assistants_exports_v1";
  const ASSISTANTS = {
    "Remaniement.html": { id: "remaniement", nom: "Remaniement", selecteur: "#btnExport" },
    "Combats.html": { id: "combats", nom: "Combats", selecteur: "[data-elvenar-export='combats']" },
    "Module Tactique Express.html": { id: "tactique-express", nom: "Module Tactique Express", selecteur: "#backup-export" },
    "Academie.html": { id: "academie", nom: "Académie", selecteur: "#backup-export" },
    "Artisanat.html": { id: "artisanat", nom: "Artisanat", selecteur: "#backup-export" },
    "Stock.html": { id: "stock", nom: "Stock", selecteur: "#exporter" },
    "Strategie.html": { id: "strategie", nom: "Stratégie", selecteur: "[onclick*='exporterSauvegardeFichier']" }
  };
  let assistantCourant = null;
  let observateurExports = null;

  function lireHistoriqueExports() {
    try { return JSON.parse(localStorage.getItem(META_EXPORTS) || "{}") || {}; }
    catch (_) { return {}; }
  }

  function dateLisible(ts) {
    return ts && Number.isFinite(Number(ts))
      ? new Date(Number(ts)).toLocaleString("fr-FR")
      : "date non disponible";
  }

  function ageLisible(ts) {
    const jours = Math.floor(Math.max(0, Date.now() - Number(ts)) / 86400000);
    if (jours === 0) return "aujourd'hui";
    return "il y a " + jours + (jours === 1 ? " jour" : " jours");
  }

  function installerRappelVisible() {
    let rappel = document.getElementById("rappel-sauvegarde-global");
    if (!rappel) {
      rappel = document.createElement("div");
      rappel.id = "rappel-sauvegarde-global";
      rappel.setAttribute("role", "status");
      rappel.setAttribute("aria-live", "polite");
      const toolbar = document.getElementById("toolbar");
      const nav = document.getElementById("site-navigation") || document.querySelector("nav");
      const main = document.querySelector("main");
      if (toolbar && toolbar.parentNode) toolbar.insertAdjacentElement("afterend", rappel);
      else if (nav && nav.parentNode) nav.insertAdjacentElement("afterend", rappel);
      else if (main && main.parentNode) main.parentNode.insertBefore(rappel, main);
      else document.body.insertBefore(rappel, document.body.firstChild);
    }
    const toolbar = document.getElementById("toolbar");
    if (toolbar) {
      const bas = Math.ceil(toolbar.getBoundingClientRect().bottom) + 4;
      rappel.style.cssText = "position:fixed;top:" + bas + "px;left:12px;right:12px;z-index:2147483646;box-sizing:border-box;margin:0 auto;max-width:1500px;padding:7px 12px;border:1px solid #8b7654;border-radius:7px;background:rgba(15,24,39,.97);color:#f4ead8;font:600 13px/1.4 Arial,sans-serif;text-align:center;box-shadow:0 2px 8px #0005";
    } else {
      rappel.style.cssText = "position:sticky;top:0;z-index:10000;display:block;box-sizing:border-box;width:calc(100% - 24px);max-width:1500px;margin:8px auto;padding:7px 12px;border:1px solid #8b7654;border-radius:7px;background:rgba(15,24,39,.97);color:#f4ead8;font:600 13px/1.4 Arial,sans-serif;text-align:center;box-shadow:0 2px 8px #0005";
    }
    return rappel;
  }

  function actualiserRappelExport() {
    if (!assistantCourant) return;
    const rappel = installerRappelVisible();
    const historique = lireHistoriqueExports();
    const entree = historique[assistantCourant.id];
    const date = entree && Number(entree.date) ? Number(entree.date) : 0;
    if (date) {
      const jours = Math.floor(Math.max(0, Date.now() - date) / 86400000);
      rappel.className = jours >= 7 ? "ancien" : "recent";
      rappel.textContent = "Dernière sauvegarde de transfert : " + dateLisible(date) + " · " + ageLisible(date) + ".";
      rappel.title = "Date du dernier fichier de transfert créé depuis cet appareil. Les sauvegardes automatiques locales ne sont pas comptées.";
      rappel.style.borderColor = jours >= 7 ? "#d69b45" : "#548b66";
      rappel.style.color = jours >= 7 ? "#ffe0a3" : "#c9efce";
    } else {
      rappel.className = "ancien";
      rappel.textContent = "Sauvegarde de transfert : aucune sauvegarde effectuée sur cet appareil.";
      rappel.title = "Cette indication concerne uniquement les fichiers exportés pour transférer les données vers un autre appareil.";
      rappel.style.borderColor = "#d69b45";
      rappel.style.color = "#ffe0a3";
    }
  }

  function signalerExport(id) {
    const cfg = Object.values(ASSISTANTS).find(a => a.id === id);
    if (!cfg) return;
    try {
      const historique = lireHistoriqueExports();
      historique[id] = { date: Date.now(), assistant: cfg.nom };
      localStorage.setItem(META_EXPORTS, JSON.stringify(historique));
      window.dispatchEvent(new CustomEvent("elvenar:export-update"));
      actualiserRappelExport();
      afficher();
    } catch (_) {}
  }

  window.elvenarSignalerExport = signalerExport;

  function installerSuiviExports() {
    const fichier = decodeURIComponent(location.pathname.split("/").pop() || "");
    assistantCourant = ASSISTANTS[fichier] || null;
    if (!assistantCourant) return;
    actualiserRappelExport();
    if (!observateurExports) {
      observateurExports = new MutationObserver(() => actualiserRappelExport());
      observateurExports.observe(document.documentElement, { childList: true, subtree: true });
    }
    window.addEventListener("storage", e => {
      if (e.key === META_EXPORTS) {
        actualiserRappelExport();
        afficher();
      }
    });
    window.addEventListener("elvenar:export-update", () => {
      actualiserRappelExport();
      afficher();
    });
  }

  function informationsDernieresExports() {
    const historique = lireHistoriqueExports();
    return Object.values(ASSISTANTS)
      .map(cfg => {
        const entree = historique[cfg.id];
        if (!entree || !entree.date) return null;
        return {
          texte: "Dernière sauvegarde de transfert — " + cfg.nom + " : " + dateLisible(entree.date) + " (" + ageLisible(entree.date) + ")",
          page: Object.keys(ASSISTANTS).find(f => ASSISTANTS[f].id === cfg.id),
          cle: "export|" + cfg.id + "|" + entree.date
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
    installerSuiviExports();
    afficher();
    chargerBibliotheque();
    window.addEventListener("resize", () => { positionnerBandeau(); actualiserRappelExport(); });
    window.addEventListener("storage", e => {
      if (e.key === CLE || e.key === "elvenar_shared_dashboard") afficher();
    });
    ["elvenar:stock-update", "elvenar:city-update"].forEach(n => window.addEventListener(n, afficher));
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", demarrer, { once: true });
  else demarrer();
})();
