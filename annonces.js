(() => {
  "use strict";

  const scene = document.getElementById("scene-banniere");
  if (!scene || scene.dataset.annoncesInitialisees) return;
  scene.dataset.annoncesInitialisees = "1";

  const style = document.createElement("style");
  style.textContent = `
    #scene-banniere { position: relative; }
    .annonce-parchemin {
      position: absolute;
      z-index: 4;
      left: 30%;
      top: 58%;
      width: 40%;
      min-height: 18%;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 2.2% 4.2%;
      box-sizing: border-box;
      opacity: 0;
      visibility: hidden;
      transform: translateY(12px) scale(.82) rotate(-4deg) skewX(-4deg);
      transform-origin: center;
      color: #493016;
      text-align: center;
      background:
        radial-gradient(ellipse at 12% 18%, #fff4ce 0, transparent 38%),
        radial-gradient(ellipse at 88% 82%, #b98243 0, transparent 45%),
        linear-gradient(105deg, #c18b4e 0%, #f5dfaa 9%, #ead09a 50%, #f8e8bd 91%, #b77c3e 100%);
      border: 2px solid #8a592d;
      border-radius: 9px / 13px;
      box-shadow: 0 5px 15px #241508a8, inset 0 0 0 2px #fff0c080, inset 0 0 18px #98612e66;
      transition: opacity .8s ease, transform .8s cubic-bezier(.2,.8,.2,1), visibility .8s;
      pointer-events: none;
    }
    .annonce-parchemin::before, .annonce-parchemin::after {
      content: "";
      position: absolute;
      top: -5%;
      bottom: -5%;
      width: 5.5%;
      border: 2px solid #805027;
      border-radius: 50% / 12%;
      background: linear-gradient(90deg, #9b6736, #f1d49a 45%, #a66c36);
      box-shadow: 1px 2px 4px #321b0d88;
    }
    .annonce-parchemin::before { left: -3.2%; }
    .annonce-parchemin::after { right: -3.2%; }
    .annonce-parchemin-contenu {
      position: relative;
      z-index: 1;
      width: 100%;
      font: 600 clamp(10px, 1.35vw, 17px)/1.28 Georgia, "Times New Roman", serif;
      text-shadow: 0 1px #fff5d5;
    }
    .annonce-parchemin-titre {
      display: block;
      margin-bottom: .3em;
      color: #704019;
      font-size: 1.12em;
      font-weight: bold;
    }
    .annonce-parchemin-ligne { display: block; }
    .annonce-etoiles {
      position: absolute;
      z-index: 5;
      inset: 49% 27% 18% 27%;
      pointer-events: none;
      overflow: visible;
    }
    .annonce-etoiles span {
      position: absolute;
      color: #ffe99b;
      font: bold clamp(13px, 2vw, 24px) Georgia, serif;
      opacity: 0;
      text-shadow: 0 0 5px #fff3bd, 0 0 13px #f4c65e, 0 0 22px #e4a52f;
      animation: scintille 1.8s ease-in-out infinite;
    }
    .annonce-etoiles span:nth-child(1) { left: 5%; top: 10%; animation-delay: 0s; }
    .annonce-etoiles span:nth-child(2) { left: 22%; top: 70%; animation-delay: .4s; }
    .annonce-etoiles span:nth-child(3) { left: 48%; top: 0; animation-delay: .8s; }
    .annonce-etoiles span:nth-child(4) { left: 76%; top: 65%; animation-delay: .2s; }
    .annonce-etoiles span:nth-child(5) { right: 3%; top: 12%; animation-delay: 1s; }
    .annonce-etoiles span:nth-child(6) { left: 36%; bottom: -5%; animation-delay: .6s; }
    .annonce-etoiles span:nth-child(7) { right: 24%; top: -8%; animation-delay: 1.2s; }
    @keyframes scintille {
      0%, 100% { opacity: 0; transform: scale(.45) rotate(0deg); }
      45%, 60% { opacity: 1; transform: scale(1.15) rotate(35deg); }
    }
    #scene-banniere.annonces-actives .annonce-parchemin {
      opacity: 1; visibility: visible; transform: translateY(0) scale(1) rotate(-4deg) skewX(-4deg);
    }
    #scene-banniere.annonces-actives .annonce-etoiles span { animation-play-state: running; }
    @media (max-width: 560px) {
      .annonce-parchemin { left: 28%; top: 58%; width: 44%; min-height: 18%; padding: 1.5% 4%; }
      .annonce-parchemin-contenu { font-size: clamp(8px, 2.1vw, 12px); }
      .annonce-etoiles { inset: 49% 23% 18% 23%; }
    }
    @media (prefers-reduced-motion: reduce) {
      .annonce-parchemin { transition: none; transform: none; }
      .annonce-etoiles span { animation: none; opacity: .7; }
    }
  `;
  document.head.appendChild(style);

  function ajouterTexte(parent, classe, valeur) {
    const element = document.createElement("span");
    element.className = classe;
    element.textContent = valeur;
    parent.appendChild(element);
  }

  function afficher(data) {
    try { if (sessionStorage.getItem("annoncesElvenarVues") === "1") return; } catch (_) {}
    const annonces = Array.isArray(data.annonces) ? data.annonces : [];
    const parchemin = document.createElement("div");
    parchemin.className = "annonce-parchemin";
    parchemin.setAttribute("role", "status");
    parchemin.setAttribute("aria-live", "polite");
    const contenu = document.createElement("div");
    contenu.className = "annonce-parchemin-contenu";

    if (!annonces.length) {
      ajouterTexte(contenu, "annonce-parchemin-titre", "Aucune amélioration");
      ajouterTexte(contenu, "annonce-parchemin-ligne", "disponible actuellement");
    } else {
      const noms = [...new Set(annonces.map(a => a.assistant || a.titre || "Assistant"))];
      ajouterTexte(contenu, "annonce-parchemin-titre", "Amélioration(s) disponible(s)");
      ajouterTexte(contenu, "annonce-parchemin-ligne", "dans " + noms.join(", "));
    }
    parchemin.appendChild(contenu);

    const etoiles = document.createElement("div");
    etoiles.className = "annonce-etoiles";
    etoiles.setAttribute("aria-hidden", "true");
    ["✦", "✧", "✦", "✧", "✦", "✧", "✦"].forEach(s => {
      const e = document.createElement("span");
      e.textContent = s;
      etoiles.appendChild(e);
    });
    scene.append(parchemin, etoiles);

    // Laisser le parchemin lisible, puis révéler à nouveau la carte intacte.
    requestAnimationFrame(() => scene.classList.add("annonces-actives"));
    window.setTimeout(() => {
      scene.classList.remove("annonces-actives");
      window.setTimeout(() => {
        parchemin.remove();
        etoiles.remove();
      }, 900);
    }, 10000);
    try { sessionStorage.setItem("annoncesElvenarVues", "1"); } catch (_) {}
  }

  function attendreFinIntro() {
    const intro = document.getElementById("intro");
    if (!intro || getComputedStyle(intro).display === "none") {
      afficher({ annonces: [] });
      return;
    }
    const observer = new MutationObserver(() => {
      if (intro.classList.contains("fin") || getComputedStyle(intro).display === "none") {
        observer.disconnect();
        window.setTimeout(() => charger(), 950);
      }
    });
    observer.observe(intro, { attributes: true, attributeFilter: ["class", "style"] });
  }

  function charger() {
    fetch("bibliotheque/phenix.json", { cache: "no-store" })
      .then(r => { if (!r.ok) throw new Error("Journal indisponible"); return r.json(); })
      .then(afficher)
      .catch(() => { /* Ne jamais annoncer "aucune amélioration" si le journal ne répond pas. */ });
  }

  attendreFinIntro();
})();
