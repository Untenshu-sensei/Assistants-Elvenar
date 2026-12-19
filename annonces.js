(() => {
  "use strict";

  const scene = document.getElementById("scene-banniere");
  if (!scene || scene.dataset.annoncesInitialisees) return;
  scene.dataset.annoncesInitialisees = "1";

  const style = document.createElement("style");
  style.textContent = `
    .bandeau-annonces {
      display: block;
      width: 100%;
      overflow: hidden;
      padding: 9px 0;
      color: #f8e7bd;
      background: rgba(8, 15, 29, .92);
      border-top: 1px solid rgba(231, 199, 123, .35);
      font: 600 14px/1.35 Georgia, "Times New Roman", serif;
      white-space: nowrap;
    }
    .bandeau-annonces-defilement {
      display: flex;
      width: max-content;
      animation: defilement-annonces 24s linear infinite;
    }
    .bandeau-annonces-texte {
      flex: 0 0 auto;
      padding-right: 5rem;
    }
    @keyframes defilement-annonces {
      from { transform: translateX(0); }
      to { transform: translateX(-50%); }
    }
    @media (prefers-reduced-motion: reduce) {
      .bandeau-annonces-defilement { animation: none; }
      .bandeau-annonces { white-space: normal; text-align: center; }
    }
  `;
  document.head.appendChild(style);

  function afficher(data) {
    const annonces = Array.isArray(data.annonces) ? data.annonces : [];
    const texte = annonces.length
      ? "✦ Amélioration(s) disponible(s) dans " + [...new Set(annonces.map(a => a.assistant || a.titre || "un assistant"))].join(", ") + " ✦"
      : "Aucune amélioration disponible actuellement";
    const bandeau = document.createElement("div");
    bandeau.className = "bandeau-annonces";
    bandeau.setAttribute("role", "status");
    bandeau.setAttribute("aria-live", "polite");
    const defilement = document.createElement("div");
    defilement.className = "bandeau-annonces-defilement";
    for (let i = 0; i < 2; i++) {
      const repetition = document.createElement("span");
      repetition.className = "bandeau-annonces-texte";
      repetition.textContent = texte;
      defilement.appendChild(repetition);
    }
    bandeau.appendChild(defilement);
    scene.appendChild(bandeau);
  }

  function charger() {
    fetch("bibliotheque/phenix.json", { cache: "no-store" })
      .then(r => { if (!r.ok) throw new Error("Journal indisponible"); return r.json(); })
      .then(afficher)
      .catch(() => {});
  }

  const intro = document.getElementById("intro");
  if (!intro || getComputedStyle(intro).display === "none") {
    charger();
    return;
  }

  const observer = new MutationObserver(() => {
    if (intro.classList.contains("fin") || getComputedStyle(intro).display === "none") {
      observer.disconnect();
      window.setTimeout(charger, 950);
    }
  });
  observer.observe(intro, { attributes: true, attributeFilter: ["class", "style"] });
})();
