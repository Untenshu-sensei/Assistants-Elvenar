(() => {
  "use strict";

  const scene = document.getElementById("scene-banniere");
  if (!scene || scene.dataset.annoncesInitialisees) return;
  scene.dataset.annoncesInitialisees = "1";

  const style = document.createElement("style");
  style.textContent = `
    .bandeau-annonces {
      display:block;width:100%;overflow:hidden;padding:9px 0;
      color:#f8e7bd;background:rgba(8,15,29,.92);
      border-top:1px solid rgba(231,199,123,.35);
      font:600 14px/1.35 Georgia,"Times New Roman",serif;white-space:nowrap;
    }
    .bandeau-annonces-defilement {
      display:flex;width:max-content;animation:defilement-annonces 24s linear infinite;
    }
    .bandeau-annonces-texte {flex:0 0 auto;padding-right:5rem}
    @keyframes defilement-annonces {
      from {transform:translateX(0)}
      to {transform:translateX(-50%)}
    }
    @media(prefers-reduced-motion:reduce) {
      .bandeau-annonces-defilement {animation:none}
      .bandeau-annonces {white-space:normal;text-align:center}
    }
  `;
  document.head.appendChild(style);

  const bandeau = document.createElement("div");
  bandeau.className = "bandeau-annonces";
  bandeau.setAttribute("role","status");
  bandeau.setAttribute("aria-live","polite");
  const defilement = document.createElement("div");
  defilement.className = "bandeau-annonces-defilement";
  bandeau.appendChild(defilement);
  scene.appendChild(bandeau);

  function lireAnnonces() {
    try {
      const partage = JSON.parse(localStorage.getItem("elvenar_assistants_partage_v1") || "{}");
      const objets = partage.stock && Array.isArray(partage.stock.objets) ? partage.stock.objets : [];
      const batiments = partage.ville && Array.isArray(partage.ville.batiments) ? partage.ville.batiments : [];
      const normaliser = s => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
      const alertes = [];
      objets.forEach(o => {
        if (!/artefact/i.test(String(o.nom || "")) || (Number(o.stock) || 0) <= 0 || !String(o.batimentConcerne || "").trim()) return;
        const cible = normaliser(o.batimentConcerne);
        batiments.forEach(b => {
          if (cible && cible === normaliser(b.nom)) alertes.push({objet:o.nom,batiment:b.nom});
        });
      });
      return [...new Map(alertes.map(a => [a.batiment + "|" + a.objet,a])).values()];
    } catch (e) {
      return [];
    }
  }

  function actualiser() {
    const alertes = lireAnnonces();
    const texte = alertes.length
      ? "✦ " + alertes.length + " amélioration(s) possible(s) détectée(s) dans Remaniement : " +
        [...new Set(alertes.map(a => a.batiment))].join(", ") + " ✦"
      : "Aucune amélioration disponible actuellement";
    defilement.replaceChildren();
    for (let i=0;i<2;i++) {
      const repetition=document.createElement("span");
      repetition.className="bandeau-annonces-texte";
      repetition.textContent=texte;
      defilement.appendChild(repetition);
    }
  }

  actualiser();
  window.addEventListener("storage", e => {
    if (e.key === "elvenar_assistants_partage_v1") actualiser();
  });
  window.addEventListener("elvenar:stock-update", actualiser);
  window.addEventListener("elvenar:city-update", actualiser);
})();
