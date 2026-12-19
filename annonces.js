(() => {
  "use strict";

  const scene = document.getElementById("scene-banniere");
  if (!scene || scene.dataset.annoncesInitialisees) return;
  scene.dataset.annoncesInitialisees = "1";

  function afficher(data) {
    const annonces = Array.isArray(data.annonces) ? data.annonces : [];
    const bloc = document.createElement("div");
    bloc.setAttribute("role", "status");
    bloc.setAttribute("aria-live", "polite");
    bloc.style.cssText = "position:absolute;z-index:12;left:10%;right:10%;bottom:5%;padding:8px 12px;text-align:center;color:#fff8e8;font:600 clamp(12px,1.5vw,18px)/1.4 Georgia,serif;text-shadow:0 1px 3px #24182d;pointer-events:none;";

    if (!annonces.length) {
      bloc.textContent = "Aucune amélioration disponible actuellement";
    } else {
      const noms = [...new Set(annonces.map(a => a.assistant || a.titre || "Assistant"))];
      bloc.textContent = "Amélioration(s) disponible(s) dans " + noms.join(", ");
    }
    scene.appendChild(bloc);
    window.setTimeout(() => bloc.remove(), 6500);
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
