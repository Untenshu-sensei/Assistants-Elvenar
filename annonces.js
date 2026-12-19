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
      left: 13%;
      top: 34%;
      width: 76%;
      height: 48%;
      display: flex;
      align-items: center;
      justify-content: center;
      opacity: 0;
      visibility: visible;
      pointer-events: none;
      transform: translate(0, 0) scale(.055) rotate(-18deg);
      transform-origin: 7% 72%;
      filter: blur(24px) saturate(1.2);
      transition:
        transform 4.1s cubic-bezier(.18,.72,.2,1),
        opacity 3.5s ease,
        filter 4.1s ease;
    }

    /* La fumée reste translucide : elle traverse légèrement la scène sans l'effacer. */
    .annonce-brume::before,
    .annonce-brume::after {
      content: "";
      position: absolute;
      inset: -10% -8%;
      border-radius: 48% 52% 43% 57% / 52% 43% 57% 48%;
      background:
        radial-gradient(ellipse at 14% 62%, rgba(255,218,153,.78), transparent 34%),
        radial-gradient(ellipse at 32% 35%, rgba(190,151,255,.76), transparent 42%),
        radial-gradient(ellipse at 53% 62%, rgba(116,177,255,.72), transparent 43%),
        radial-gradient(ellipse at 75% 38%, rgba(255,226,168,.72), transparent 39%),
        radial-gradient(ellipse at 52% 50%, rgba(219,192,255,.64), transparent 65%);
      filter: blur(12px) saturate(1.65);
      animation: brume-ondule 5.5s ease-in-out infinite alternate;
    }
    .annonce-brume::after {
      inset: 9% -13% -12% 5%;
      opacity: .8;
      background:
        radial-gradient(ellipse at 20% 58%, rgba(255,236,190,.62), transparent 42%),
        radial-gradient(ellipse at 48% 38%, rgba(158,123,255,.68), transparent 49%),
        radial-gradient(ellipse at 80% 56%, rgba(105,185,255,.62), transparent 44%);
      filter: blur(19px) saturate(1.7);
      animation-direction: alternate-reverse;
      animation-duration: 7s;
    }
    .annonce-brume-train {
      position: absolute;
      z-index: 0;
      left: -1%;
      top: 59%;
      width: 44%;
      height: 27%;
      border-radius: 50%;
      background:
        radial-gradient(ellipse at 15% 50%, rgba(255,218,153,.42), transparent 42%),
        radial-gradient(ellipse at 56% 48%, rgba(177,137,255,.34), transparent 62%);
      filter: blur(19px);
      opacity: 0;
      transform: rotate(-12deg) scale(.35);
      transform-origin: 0% 50%;
      transition: opacity 3.5s ease, transform 4.1s cubic-bezier(.18,.72,.2,1);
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
      filter: blur(0) saturate(1.5)
        drop-shadow(0 0 13px rgba(255,211,126,.48))
        drop-shadow(0 0 27px rgba(151,111,255,.38));
    }
    #scene-banniere.annonces-actives .annonce-brume-train {
      opacity: .95;
      transform: rotate(-12deg) scale(1);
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
      from { transform: translate(-2%, 2%) scale(.96) rotate(-3deg); }
      to { transform: translate(3%, -2%) scale(1.06) rotate(3deg); }
    }
    @keyframes poussiere-feerique {
      0%, 100% { opacity: 0; transform: translateY(7px) scale(.45) rotate(-10deg); }
      38%, 62% { opacity: .95; transform: translateY(-5px) scale(1.08) rotate(20deg); }
    }
    @media (max-width: 560px) {
      .annonce-brume { left: 5%; top: 38%; width: 90%; height: 43%; }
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
