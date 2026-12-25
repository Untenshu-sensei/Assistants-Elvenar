(() => {
  "use strict";
  const CLE = "elvenar_assistants_partage_v1";
  const STYLE_ID = "style-bandeau-assistants-commun";
  const BANNER_ID = "bandeau-assistants-commun";
  const LIB_URL = "./bibliotheque_batiments.json";
  let bibliotheque = null;
  let actualisationEnCours = false;

  const normaliser = s => String(s || "").normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "").toLowerCase()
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
      .bandeau-assistants-commun{display:block;position:relative;overflow:hidden;width:100%;max-width:1500px;box-sizing:border-box;margin:0;padding:7px 0;color:#f8e7bd;background:rgba(8,15,29,.96);border:1px solid rgba(231,199,123,.65);border-radius:7px;box-shadow:0 2px 8px rgba(0,0,0,.24);font:600 14px/1.4 Georgia,"Times New Roman",serif;white-space:nowrap;z-index:20}
      .bandeau-assistants-commun[hidden]{display:none!important}
      #site-navigation>.bandeau-assistants-commun{flex:1 1 260px;width:auto;min-width:0;max-width:none;margin:0}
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
    const toolbar = document.getElementById("toolbar")
      || document.getElementById("site-navigation")
      || document.getElementById("elvbar");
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
    else if (!document.getElementById("toolbar") && document.getElementById("site-navigation")) {
      /* Dans la barre « Aller à », à droite de la liste des assistants. */
      document.getElementById("site-navigation").appendChild(banner);
    }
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

  /* Stock à jour : on lit d'abord la mémoire de Stock, sinon le résumé partagé. */
  function objetsStock(partage) {
    try {
      const etat = JSON.parse(localStorage.getItem("elvStock.v4") || "null");
      if (etat && Array.isArray(etat.objets)) return etat.objets;
    } catch (_) {}
    return partage.stock && Array.isArray(partage.stock.objets) ? partage.stock.objets : [];
  }

  /* « Tour X » correspond aussi à « Tour X niveau 2 » (mots entiers uniquement). */
  function memeBatiment(a, b) {
    return !!a && !!b && (" " + a + " ").includes(" " + b + " ")
      || !!a && !!b && (" " + b + " ").includes(" " + a + " ");
  }

  function alertesArtefacts(partage) {
    const batiments = partage.ville && Array.isArray(partage.ville.batiments) ? partage.ville.batiments : [];
    const alertes = [];
    objetsStock(partage).forEach(o => {
      const concerne = String(o.batimentConcerne || "").trim();
      const estArtefact = /artefact/i.test(String(o.nom || "")) || !!concerne;
      if (!estArtefact || (Number(o.stock) || 0) <= 0) return;
      const cible = normaliser(concerne);
      let trouves = batiments.filter(b => cible && normaliser(b.nom) === cible);
      if (!trouves.length) trouves = batiments.filter(b => memeBatiment(normaliser(b.nom), cible));
      trouves.forEach(b => alertes.push({
        texte: "Vous pouvez compléter " + b.nom + " avec : " + o.nom,
        page: "Remaniement.html",
        cle: "artefact|" + normaliser(b.nom) + "|" + normaliser(o.nom)
      }));
    });
    return alertes;
  }

  /* Set renseigné dans Stock : on prévient dès que deux objets différents du même set sont en stock. */
  function alertesSets(partage) {
    const sets = new Map();
    objetsStock(partage).forEach(o => {
      const nom = String(o.setNom || "").trim();
      if (!nom || (Number(o.stock) || 0) <= 0) return;
      const cle = normaliser(nom);
      if (!sets.has(cle)) sets.set(cle, { nom, objets: [] });
      sets.get(cle).objets.push(o.nom + (Number(o.stock) > 1 ? " (x" + o.stock + ")" : ""));
    });
    return [...sets].filter(([, s]) => s.objets.length > 1).map(([cle, s]) => ({
      texte: "Set " + s.nom + " : " + s.objets.length + " objets en stock à poser (" + s.objets.join(", ") + ")",
      page: "Stock.html",
      cle: "set|" + cle + "|" + s.objets.join("|")
    }));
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


  function afficher() {
    if (actualisationEnCours) return;
    actualisationEnCours = true;
    try {
      const partage = lirePartage();
      const infos = [];
      const cite = informationsCite();
      if (cite) infos.push(cite);
      infos.push(...alertesArtefacts(partage), ...alertesSets(partage), ...alertesEnsembles(partage));
      const uniques = [...new Map(infos.map(a => [a.cle, a])).values()];
      if (!uniques.length) {
        uniques.push({
          texte: "Aucune amélioration disponible actuellement.",
          page: null,
          cle: "aucune"
        });
      }
      const banner = installerBandeau();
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
    afficher();
    chargerBibliotheque();
    window.addEventListener("resize", positionnerBandeau);
    window.addEventListener("storage", e => {
      if (e.key === CLE || e.key === "elvStock.v4" || e.key === "elvenar_shared_dashboard") afficher();
    });
    ["elvenar:stock-update", "elvenar:city-update"].forEach(n => window.addEventListener(n, afficher));
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", demarrer, { once: true });
  else demarrer();
})();
