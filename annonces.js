(() => {
  "use strict";

  const scene = document.getElementById("scene-banniere");
  if (!scene || scene.dataset.annoncesInitialisees) return;
  scene.dataset.annoncesInitialisees = "1";

  const style = document.createElement("style");
  style.textContent = `
    #scene-banniere { position: relative; overflow: hidden; }

    /* La brume magique jaillit de la petite lampe posée au bout de la table. */
    .annonce-brume {
      position: absolute;
      z-index: 4;
      left: 35%;
      top: 51%;
      width: 34%;
      height: 23%;
      display: flex;
      align-items: center;
      justify-content: center;
      opacity: 0;
      visibility: hidden;
      pointer-events: none;
      transform: translate(-24%, -135%) scale(.28);
      transform-origin: 12% 8%;
      transition: transform 2.8s cubic-bezier(.18,.72,.24,1), opacity 2.7s ease, filter 2.7s ease, visibility 2.7s;
      filter: blur(0) drop-shadow(0 3px 14px rgba(245,218,157,.52));
    }
    /* Plusieurs nappes superposées donnent du volume à la fumée. */
    .annonce-brume::before {
      background:
        radial-gradient(ellipse at 18% 55%, rgba(245,231,205,.72), transparent 49%),
        radial-gradient(ellipse at 38% 30%, rgba(255,249,230,.86), transparent 48%),
        radial-gradient(ellipse at 63% 55%, rgba(229,215,193,.78), transparent 53%),
        radial-gradient(ellipse at 82% 36%, rgba(255,244,218,.72), transparent 47%),
        radial-gradient(ellipse at 52% 82%, rgba(213,203,190,.58), transparent 55%);
      filter: blur(12px);
    }
    }
    .annonce-brume::before,
    .annonce-brume::after {
      content: "";
      position: absolute;
      inset: 3% -5%;
      border-radius: 48% 52% 43% 57% / 52% 43% 57% 48%;
      background:
        radial-gradient(ellipse at 50% 50%, rgba(255,248,229,.72) 0%, rgba(242,226,201,.52) 38%, rgba(207,198,188,.28) 65%, transparent 82%);
      filter: blur(11px);
      animation: brume-vivante 4.8s ease-in-out infinite alternate;
    }
    .annonce-brume::after {
      inset: 10% -12% -8% 2%;
      opacity: .82;
      background:
        radial-gradient(ellipse at 22% 52%, rgba(255,248,228,.55), transparent 58%),
        radial-gradient(ellipse at 58% 40%, rgba(207,199,192,.48), transparent 62%),
        radial-gradient(ellipse at 82% 62%, rgba(244,226,197,.5), transparent 56%);
      filter: blur(19px);
      animation-delay: -2.1s;
      transform: rotate(-7deg);
    }
    .annonce-brume-train {
      position: absolute;
      z-index: -1;
      left: -29%;
      top: -112%;
      width: 62%;
      height: 170%;
      border-radius: 50%;
      background:
        radial-gradient(ellipse at 70% 82%, rgba(255,239,197,.55), transparent 58%),
        radial-gradient(ellipse at 45% 45%, rgba(235,222,193,.38), transparent 68%);
      filter: blur(13px);
      opacity: .8;
      transform: rotate(28deg);
    }
    .annonce-brume-contenu {
      position: relative;
      z-index: 1;
      max-width: 88%;
      padding: 3% 5%;
      color: #49351f;
      text-align: center;
      opacity: 0;
      filter: blur(7px);
      transform: translateY(5px);
      transition: opacity 1.8s ease .9s, filter 2s ease .9s, transform 2s ease .9s;
      font: 700 clamp(10px, 1.35vw, 17px)/1.3 Georgia, "Times New Roman", serif;
      text-shadow: 0 1px 3px rgba(255,250,226,.95), 0 0 8px rgba(255,244,208,.85);
    }
    .annonce-brume-titre {
      display: block;
      margin-bottom: .28em;
      color: #69451f;
      font-size: 1.08em;
    }
    .annonce-brume-ligne { display: block; }
    #scene-banniere.annonces-actives .annonce-brume-contenu {
      opacity: 1;
      filter: blur(0);
      transform: translateY(0);
    }
    .annonce-brume-etincelles {
      position: absolute;
      inset: -8% -5%;
      z-index: 2;
    }
    .annonce-brume-etincelles span {
      position: absolute;
      color: #fff0b5;
      font: bold clamp(10px, 1.5vw, 18px) Georgia, serif;
      text-shadow: 0 0 5px #fff, 0 0 12px #f4d17a;
      opacity: 0;
      animation: brume-etincelle 2.2s ease-in-out infinite;
    }
    .annonce-brume-etincelles span:nth-child(1) { left: 8%; top: 22%; }
    .annonce-brume-etincelles span:nth-child(2) { left: 28%; bottom: 3%; animation-delay: .6s; }
    .annonce-brume-etincelles span:nth-child(3) { left: 55%; top: 0; animation-delay: 1.1s; }
    .annonce-brume-etincelles span:nth-child(4) { right: 8%; top: 35%; animation-delay: .3s; }
    .annonce-brume-etincelles span:nth-child(5) { right: 27%; bottom: 0; animation-delay: 1.5s; }

    @keyframes brume-vivante {
      from { transform: translate(-2%, 1%) scale(.96) rotate(-2deg); }
      to { transform: translate(2%, -2%) scale(1.05) rotate(2deg); }
    }
    @keyframes brume-etincelle {
      0%, 100% { opacity: 0; transform: scale(.5); }
      45%, 60% { opacity: .95; transform: scale(1.1); }
    }
    #scene-banniere.annonces-actives .annonce-brume {
      opacity: 1;
      visibility: visible;
      transform: translate(0, 0) scale(1);
      filter: blur(0) drop-shadow(0 3px 14px rgba(245,218,157,.52));
    }
    .annonce-brume.dissolution {
      opacity: 0;
      filter: blur(22px) drop-shadow(0 0 26px rgba(245,218,157,0));
    }
    #scene-banniere.annonces-actives .annonce-brume::before,
    #scene-banniere.annonces-actives .annonce-brume::after { opacity: 1; }

    @media (max-width: 560px) {
      .annonce-brume { left: 31%; top: 51%; width: 42%; height: 23%; }
      .annonce-brume-contenu { font-size: clamp(8px, 2.1vw, 12px); }
      .annonce-brume-train { left: -22%; top: -90%; }
    }
    @media (prefers-reduced-motion: reduce) {
      .annonce-brume { transition: opacity .5s ease, filter .5s ease; transform: none; }
      .annonce-brume::before, .annonce-brume::after,
      .annonce-brume-etincelles span { animation: none; }
    }
    /* Apparition féerique : la magie jaillit de la petite lampe sur la table. */
    .annonce-brume {
      left: 35%; top: 51%; width: 34%; height: 23%;
      transform-origin: 100% 88%;
      transform: translate(22%, 18%) scale(.10);
      transition: left 5s cubic-bezier(.2,.7,.2,1), top 5s cubic-bezier(.2,.7,.2,1), width 5s ease, height 5s ease, transform 5s cubic-bezier(.2,.7,.2,1), opacity 2s ease, filter 5s ease;
      filter: blur(1px) drop-shadow(0 0 9px rgba(255,211,126,.95)) drop-shadow(0 0 22px rgba(151,111,255,.7));
    }
    .annonce-brume::before, .annonce-brume::after {
      border-radius: 48% 52% 43% 57% / 52% 43% 57% 48%;
      background:
        radial-gradient(ellipse at 18% 55%, rgba(255,211,126,.92), transparent 43%),
        radial-gradient(ellipse at 36% 30%, rgba(192,145,255,.86), transparent 48%),
        radial-gradient(ellipse at 57% 62%, rgba(106,174,255,.78), transparent 48%),
        radial-gradient(ellipse at 78% 35%, rgba(255,232,169,.82), transparent 43%),
        radial-gradient(ellipse at 52% 50%, rgba(211,194,255,.56), transparent 68%);
      filter: blur(15px) saturate(1.55);
      animation: brume-ensorcelee 5.2s ease-in-out infinite alternate;
    }
    .annonce-brume::after {
      inset: 14% -13% -12% 4%; opacity: .9;
      background:
        radial-gradient(ellipse at 20% 50%, rgba(255,219,139,.65), transparent 50%),
        radial-gradient(ellipse at 52% 42%, rgba(145,111,255,.68), transparent 58%),
        radial-gradient(ellipse at 82% 58%, rgba(101,190,255,.62), transparent 52%);
      filter: blur(23px) saturate(1.7);
      animation: brume-ensorcelee 6.4s ease-in-out infinite alternate-reverse;
    }
    .annonce-brume-train {
      left: 55%; top: 45%; width: 95%; height: 42%;
      background:
        radial-gradient(ellipse at 8% 50%, rgba(255,211,126,.9), transparent 25%),
        radial-gradient(ellipse at 38% 50%, rgba(174,132,255,.62), transparent 43%),
        radial-gradient(ellipse at 72% 50%, rgba(101,174,255,.52), transparent 48%);
      filter: blur(15px) saturate(1.8); opacity: .95;
      transform: rotate(-12deg);
      animation: train-feerique 4.5s ease-in-out infinite alternate;
    }
    .annonce-brume-contenu {
      color: #38264f;
      text-shadow: 0 0 4px #fff4cf, 0 0 12px rgba(210,179,255,.95), 0 0 22px rgba(120,165,255,.8);
      transition: opacity 3.2s ease, filter 3.2s ease, transform 3.2s ease;
    }
    .annonce-brume-titre { color: #53336f; }
    #scene-banniere.annonces-actives .annonce-brume-contenu { opacity: 0; filter: blur(9px); transform: translateY(8px); }
    #scene-banniere.annonce-texte-visible .annonce-brume-contenu { opacity: 1; filter: blur(0); transform: translateY(0); }
    .annonce-brume-etincelles span {
      color: #fff3bd; font-size: clamp(11px, 1.7vw, 21px);
      text-shadow: 0 0 5px #fff, 0 0 13px #d5a5ff, 0 0 23px #78baff;
      animation: poussiere-feerique 3.4s ease-in-out infinite;
    }
    .annonce-brume-etincelles span:nth-child(6) { left: 17%; top: 65%; animation-delay: .9s; }
    .annonce-brume-etincelles span:nth-child(7) { left: 43%; top: 8%; animation-delay: 1.6s; }
    .annonce-brume-etincelles span:nth-child(8) { right: 17%; top: 72%; animation-delay: .4s; }
    .annonce-brume-etincelles span:nth-child(9) { right: 38%; top: 18%; animation-delay: 2s; }
    .annonce-brume-etincelles span:nth-child(10) { left: 3%; top: 48%; animation-delay: 1.2s; }
    .annonce-brume-etincelles span:nth-child(11) { right: 3%; top: 48%; animation-delay: 2.4s; }
    .annonce-brume-etincelles span:nth-child(12) { left: 68%; bottom: 4%; animation-delay: .7s; }
    @keyframes brume-ensorcelee {
      from { transform: translate(-3%, 2%) rotate(-5deg) scale(.92); }
      to { transform: translate(4%, -3%) rotate(6deg) scale(1.12); }
    }
    @keyframes train-feerique {
      from { opacity: .48; transform: translate(-3%, 5%) rotate(-17deg) scale(.86); }
      to { opacity: 1; transform: translate(4%, -4%) rotate(-7deg) scale(1.12); }
    }
    @keyframes poussiere-feerique {
      0%,100% { opacity: 0; transform: translateY(8px) scale(.35) rotate(0); }
      35%,65% { opacity: 1; transform: translateY(-7px) scale(1.15) rotate(35deg); }
    }
    #scene-banniere.annonces-actives .annonce-brume {
      left: 35%; top: 51%; width: 34%; height: 23%;
      transform: translate(0,0) scale(1);
      opacity: 1; visibility: visible;
      filter: blur(0) drop-shadow(0 0 13px rgba(255,211,126,.95)) drop-shadow(0 0 30px rgba(151,111,255,.85));
    }
    .annonce-brume.dissolution {
      opacity: 0; transform: translate(-2%,-5%) scale(1.22);
      filter: blur(28px) drop-shadow(0 0 35px rgba(151,111,255,0));
      transition: opacity 6s ease, filter 6s ease, transform 6s ease;
    }
    #scene-banniere.annonces-actives .annonce-brume::before,
    #scene-banniere.annonces-actives .annonce-brume::after { opacity: 1; }
  `;
  document.head.appendChild(style);

  function ajouterTexte(parent, classe, valeur) {
    const element = document.createElement("span");
    element.className = classe;
    element.textContent = valeur;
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
    ["✦", "✧", "✦", "✧", "✦", "·", "✧", "✦", "·", "✧", "✦", "✧"].forEach(s => {
      const e = document.createElement("span");
      e.textContent = s;
      etincelles.appendChild(e);
    });
    brume.appendChild(etincelles);
    scene.appendChild(brume);

    requestAnimationFrame(() => scene.classList.add("annonces-actives"));
    // La magie atteint la carte avant que le texte ne se révèle.
    window.setTimeout(() => scene.classList.add("annonce-texte-visible"), 5200);
    window.setTimeout(() => {
      scene.classList.remove("annonce-texte-visible");
      brume.classList.add("dissolution");
      window.setTimeout(() => {
        scene.classList.remove("annonces-actives");
        brume.remove();
      }, 6200);
    }, 15500);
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