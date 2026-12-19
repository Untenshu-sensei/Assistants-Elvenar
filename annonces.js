(() => {
  "use strict";

  const scene = document.getElementById("scene-banniere");
  if (!scene || scene.dataset.annoncesInitialisees) return;
  scene.dataset.annoncesInitialisees = "1";

  const style = document.createElement("style");
  style.textContent = `
    #scene-banniere { position: relative; overflow: hidden; }

    .annonce-brume {
      position: absolute;
      z-index: 12;
      left: 18%;
      top: 48%;
      width: 70%;
      height: 43%;
      display: flex;
      align-items: center;
      justify-content: center;
      opacity: 0;
      visibility: visible;
      pointer-events: none;
      transform: scaleX(.035) scaleY(.42);
      transform-origin: 0% 66%;
      filter: blur(18px);
      transition:
        transform 4.2s cubic-bezier(.2,.72,.2,1),
        opacity 3.2s ease,
        filter 4.2s ease;
    }

    /* Une nappe de brume claire et nacrée, sans masse colorée au centre. */
    .annonce-brume::before,
    .annonce-brume::after {
      content: "";
      position: absolute;
      inset: 12% -3% 4% 0;
      border-radius: 50%;
      background:
        radial-gradient(ellipse 18% 36% at 8% 68%, rgba(255,239,205,.38), transparent 100%),
        radial-gradient(ellipse 27% 48% at 27% 55%, rgba(222,235,255,.34), transparent 100%),
        radial-gradient(ellipse 24% 40% at 48% 64%, rgba(247,239,224,.32), transparent 100%),
        radial-gradient(ellipse 28% 46% at 70% 48%, rgba(213,230,255,.3), transparent 100%),
        radial-gradient(ellipse 19% 34% at 91% 61%, rgba(255,239,205,.28), transparent 100%);
      filter: blur(17px);
      animation: brume-ondule 6s ease-in-out infinite alternate;
    }
    .annonce-brume::after {
      inset: 28% -2% -2% 5%;
      opacity: .7;
      background:
        radial-gradient(ellipse 30% 28% at 18% 50%, rgba(255,248,231,.25), transparent 100%),
        radial-gradient(ellipse 34% 30% at 54% 46%, rgba(218,231,250,.24), transparent 100%),
        radial-gradient(ellipse 26% 26% at 83% 56%, rgba(255,248,231,.22), transparent 100%);
      filter: blur(22px);
      animation: brume-ondule 7s ease-in-out infinite alternate-reverse;
    }
    .annonce-brume-train {
      position: absolute;
      z-index: 0;
      left: -1%;
      top: 56%;
      width: 36%;
      height: 22%;
      border-radius: 50%;
      background:
        radial-gradient(ellipse at 10% 55%, rgba(255,235,190,.36), transparent 70%),
        radial-gradient(ellipse at 58% 48%, rgba(224,235,250,.28), transparent 75%);
      filter: blur(15px);
      opacity: 0;
      transform: scaleX(.08);
      transform-origin: 0% 50%;
      transition: opacity 3.2s ease, transform 4.2s cubic-bezier(.2,.72,.2,1);
    }
    .annonce-brume-contenu {
      position: relative;
      z-index: 2;
      width: 92%;
      max-width: 92%;
      padding: 2% 3%;
      box-sizing: border-box;
      text-align: center;
      color: #fff8e8;
      opacity: 0;
      filter: blur(8px);
      transform: translateY(8px);
      transition: opacity 1.45s ease, filter 1.45s ease, transform 1.45s ease;
      font: 600 clamp(12px, 1.65vw, 19px)/1.4 "Segoe Script", "Monotype Corsiva", "URW Chancery L", cursive;
      letter-spacing: .025em;
      text-shadow:
        0 0 3px rgba(255,255,255,1),
        0 0 9px rgba(255,255,255,1),
        0 0 17px rgba(222,190,255,1),
        0 0 28px rgba(115,170,255,.95),
        0 1px 4px rgba(30,18,48,.95);
    }
    .annonce-brume-titre {
      display: block;
      margin-bottom: .28em;
      color: #fff0c5;
      font-size: 1.18em;
      line-height: 1.35;
      text-shadow: 0 0 6px #fff, 0 0 15px #e3b8ff, 0 0 25px #82baff;
    }
    .annonce-brume-ligne { display: block; font-style: italic; }

    .annonce-lettre {
      display: inline-block;
      opacity: 0;
      filter: blur(5px);
      transform: translateY(5px);
      transition: opacity 1.35s ease, filter 1.35s ease, transform 1.35s ease;
    }
    #scene-banniere.annonce-texte-visible .annonce-lettre {
      opacity: 1;
      filter: blur(0);
      transform: translateY(0);
    }
    #scene-banniere.annonce-texte-dissout .annonce-lettre {
      opacity: 0;
      filter: blur(8px);
      transform: translate(7px, -11px) rotate(12deg) scale(.72);
      transition-duration: 1.55s;
    }

    .annonce-brume-etincelles {
      position: absolute;
      z-index: 3;
      inset: -4% -2%;
    }
    .annonce-brume-etincelles span {
      position: absolute;
      opacity: 0;
      font-family: Georgia, serif;
      font-weight: bold;
      font-size: clamp(12px, 1.8vw, 22px);
      animation: poussiere-feerique 2.7s ease-in-out infinite;
    }
    .annonce-brume-etincelles span:nth-child(1) { left: 8%; top: 25%; color: #ffe28e; text-shadow: 0 0 7px #fff, 0 0 17px #ffc45f; }
    .annonce-brume-etincelles span:nth-child(2) { left: 25%; top: 4%; color: #e4c4ff; text-shadow: 0 0 7px #fff, 0 0 17px #b58aff; animation-delay: .4s; }
    .annonce-brume-etincelles span:nth-child(3) { left: 44%; bottom: 1%; color: #a9dcff; text-shadow: 0 0 7px #fff, 0 0 17px #66baff; animation-delay: .8s; }
    .annonce-brume-etincelles span:nth-child(4) { right: 23%; top: 1%; color: #ffc9e8; text-shadow: 0 0 7px #fff, 0 0 17px #ff91d2; animation-delay: 1.1s; }
    .annonce-brume-etincelles span:nth-child(5) { right: 7%; top: 38%; color: #c9f3d4; text-shadow: 0 0 7px #fff, 0 0 17px #79e7a5; animation-delay: .6s; }
    .annonce-brume-etincelles span:nth-child(6) { left: 15%; bottom: 3%; color: #a9dcff; text-shadow: 0 0 7px #fff, 0 0 17px #66baff; animation-delay: 1.4s; }
    .annonce-brume-etincelles span:nth-child(7) { right: 38%; bottom: 0; color: #ffe28e; text-shadow: 0 0 7px #fff, 0 0 17px #ffc45f; animation-delay: 1.7s; }
    .annonce-brume-etincelles span:nth-child(8) { right: 11%; top: 7%; color: #e4c4ff; text-shadow: 0 0 7px #fff, 0 0 17px #b58aff; animation-delay: 2s; }

    #scene-banniere.annonces-actives .annonce-brume {
      opacity: 1;
      visibility: visible;
      transform: translate(0, 0) scale(1) rotate(0);
      filter: blur(0)
        drop-shadow(0 0 12px rgba(255,239,205,.22))
        drop-shadow(0 0 20px rgba(190,213,245,.18));
    }
    #scene-banniere.annonces-actives .annonce-brume-train {
      opacity: .85;
      transform: scaleX(1);
    }
    #scene-banniere.annonce-texte-visible .annonce-brume-contenu {
      opacity: 1;
      filter: blur(0);
      transform: translateY(0);
    }
    .annonce-brume.dissolution {
      opacity: 0;
      transform: translate(3%, -4%) scale(1.12) rotate(4deg);
      filter: blur(25px) saturate(1.3);
      transition: opacity 2.8s ease, filter 2.8s ease, transform 2.8s ease;
    }

    @keyframes brume-ondule {
      from { transform: translate(-1%, 2%) scale(1); }
      to { transform: translate(2%, -2%) scale(1.04); }
    }
    @keyframes poussiere-feerique {
      0%, 100% { opacity: 0; transform: translateY(7px) scale(.45) rotate(-10deg); }
      38%, 62% { opacity: .95; transform: translateY(-5px) scale(1.08) rotate(20deg); }
    }
    @media (max-width: 560px) {
      .annonce-brume { left: 8%; top: 49%; width: 88%; height: 39%; }
      .annonce-brume-contenu { font-size: clamp(10px, 2.7vw, 15px); }
      .annonce-brume-titre { font-size: 1.12em; }
    }
    @media (prefers-reduced-motion: reduce) {
      .annonce-brume, .annonce-brume::before, .annonce-brume::after,
      .annonce-brume-etincelles span, .annonce-lettre {
        animation: none !important;
        transition: none !important;
      }
    }
  `;
  document.head.appendChild(style);

  function ajouterTexte(parent, classe, valeur) {
    const element = document.createElement("span");
    element.className = classe;
    Array.from(valeur).forEach((caractere, index) => {
      const lettre = document.createElement("span");
      lettre.className = "annonce-lettre";
      lettre.textContent = caractere === " " ? "\\u00a0" : caractere;
      lettre.style.transitionDelay = Math.min(index * 0.018, 0.55) + "s";
      element.appendChild(lettre);
    });
    parent.appendChild(element);
  }

  function afficher(data) {
    const annonces = Array.isArray(data.annonces) ? data.annonces : [];
    const brume = document.createElement("div");
    brume.className = "annonce-brume";
    brume.setAttribute("role", "status");
    brume.setAttribute("aria-live", "polite");

    const train = document.createElement("div");
    train.className = "annonce-brume-train";
    train.setAttribute("aria-hidden", "true");
    brume.appendChild(train);

    const contenu = document.createElement("div");
    contenu.className = "annonce-brume-contenu";
    if (!annonces.length) {
      ajouterTexte(contenu, "annonce-brume-titre", "Aucune amélioration");
      ajouterTexte(contenu, "annonce-brume-ligne", "disponible actuellement");
    } else {
      const noms = [...new Set(annonces.map(a => a.assistant || a.titre || "Assistant"))];
      ajouterTexte(contenu, "annonce-brume-titre", "Amélioration(s) disponible(s)");
      ajouterTexte(contenu, "annonce-brume-ligne", "dans " + noms.join(", "));
    }
    brume.appendChild(contenu);

    const etincelles = document.createElement("div");
    etincelles.className = "annonce-brume-etincelles";
    etincelles.setAttribute("aria-hidden", "true");
    ["✦", "✧", "✦", "✧", "✦", "✧", "✦", "✧"].forEach(s => {
      const e = document.createElement("span");
      e.textContent = s;
      etincelles.appendChild(e);
    });
    brume.appendChild(etincelles);
    scene.appendChild(brume);

    requestAnimationFrame(() => scene.classList.add("annonces-actives"));

    // La fumée se forme pendant que le texte commence doucement à apparaître.
    window.setTimeout(() => scene.classList.add("annonce-texte-visible"), 3650);

    // Lecture courte, puis dissolution des lettres et disparition de la brume.
    window.setTimeout(() => {
      scene.classList.add("annonce-texte-dissout");
      window.setTimeout(() => {
        brume.classList.add("dissolution");
        window.setTimeout(() => {
          scene.classList.remove("annonces-actives", "annonce-texte-visible", "annonce-texte-dissout");
          brume.remove();
        }, 2900);
      }, 2500);
    }, 5600);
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
        // Laisser le voile de l'introduction s'effacer avant que la brume de l'annonce n'arrive.
        window.setTimeout(charger, 950);
      }
    });
    observer.observe(intro, { attributes: true, attributeFilter: ["class", "style"] });
  }

  function charger() {
    fetch("bibliotheque/phenix.json", { cache: "no-store" })
      .then(r => { if (!r.ok) throw new Error("Journal indisponible"); return r.json(); })
      .then(afficher)
      .catch(() => { /* Ne pas annoncer une absence d'amélioration si le journal est inaccessible. */ });
  }

  attendreFinIntro();
})();
