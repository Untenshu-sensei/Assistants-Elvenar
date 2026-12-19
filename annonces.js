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

    /* Apparition de la lampe vers l'avant de la table : lente, dense et féerique. */
    .annonce-brume { z-index:12; left:29%; top:50%; width:45%; height:30%; transform-origin:0% 55%; transform:translate(-22%,-8%) scale(.08) rotate(-18deg); opacity:0; filter:blur(20px) saturate(1.7); transition:transform 3.8s cubic-bezier(.16,.68,.18,1), opacity 3.8s ease, filter 3.8s ease; }
    .annonce-brume::before, .annonce-brume::after { inset:-10% -12%; background:radial-gradient(ellipse at 16% 54%,rgba(255,215,137,.98) 0%,rgba(255,215,137,.7) 27%,transparent 54%),radial-gradient(ellipse at 35% 32%,rgba(184,139,255,.96) 0%,rgba(184,139,255,.68) 32%,transparent 62%),radial-gradient(ellipse at 59% 61%,rgba(111,174,255,.92) 0%,rgba(111,174,255,.62) 31%,transparent 62%),radial-gradient(ellipse at 80% 38%,rgba(255,232,177,.98) 0%,rgba(255,232,177,.66) 28%,transparent 57%),radial-gradient(ellipse at 49% 52%,rgba(202,174,255,.82) 0%,rgba(202,174,255,.5) 48%,transparent 78%); filter:blur(6px) saturate(2.15); animation:brume-ensorcelee 6s ease-in-out infinite alternate; }
    .annonce-brume::after { inset:3% -14% -13% -8%; opacity:1; background:radial-gradient(ellipse at 21% 63%,rgba(255,225,164,.86),transparent 44%),radial-gradient(ellipse at 47% 38%,rgba(164,124,255,.9),transparent 54%),radial-gradient(ellipse at 79% 55%,rgba(101,184,255,.86),transparent 50%),radial-gradient(ellipse at 58% 76%,rgba(242,205,255,.68),transparent 58%); filter:blur(12px) saturate(2.2); animation:brume-ensorcelee 7.5s ease-in-out infinite alternate-reverse; }
    .annonce-brume-train { left:42%; top:4%; width:90%; height:76%; background:radial-gradient(ellipse at 4% 50%,rgba(255,220,147,.95),transparent 24%),radial-gradient(ellipse at 38% 50%,rgba(182,134,255,.8),transparent 46%),radial-gradient(ellipse at 73% 50%,rgba(105,176,255,.72),transparent 50%); filter:blur(8px) saturate(2.2); opacity:1; }
    .annonce-brume-contenu { z-index:5; max-width:100%; width:100%; box-sizing:border-box; padding:2% 2%; color:#fff0c9; font:600 clamp(10px,1.25vw,16px)/1.45 'Segoe Script','Monotype Corsiva','Lucida Calligraphy',cursive; letter-spacing:.04em; white-space:pre-wrap; text-shadow:0 0 5px #fff,0 0 14px rgba(226,190,255,.98),0 0 26px rgba(114,169,255,.9),0 1px 3px #28143d; transition:opacity 3s ease,filter 3s ease,transform 3s ease; }
    .annonce-brume-titre { color:#fff2ce; font:600 clamp(13px,1.55vw,19px)/1.35 'Monotype Corsiva','Segoe Script',cursive; letter-spacing:.035em; text-shadow:0 0 7px #fff,0 0 17px #d5a5ff,0 0 30px #78baff; }
    .annonce-brume-titre::before { content:'✧  '; color:#ffe4a0; } .annonce-brume-titre::after { content:'  ✧'; color:#d9c0ff; } .annonce-brume-ligne { font-style:italic; }
    .annonce-lettre { display:inline-block; opacity:0; filter:blur(7px); transform:translateY(5px); transition:opacity 2.8s ease,filter 2.8s ease,transform 2.8s ease; }
    #scene-banniere.annonces-actives .annonce-brume { left:29%; top:50%; width:45%; height:30%; transform:translate(0,0) scale(1) rotate(0); opacity:1; visibility:visible; filter:blur(0) saturate(1.9) drop-shadow(0 0 22px rgba(255,211,126,1)) drop-shadow(0 0 46px rgba(151,111,255,.95)); }
    #scene-banniere.annonces-actives .annonce-brume-contenu { opacity:1; filter:blur(0); transform:translateY(0); }
    #scene-banniere.annonce-texte-visible .annonce-lettre { opacity:1; filter:blur(0); transform:translateY(0); }
    #scene-banniere.annonce-texte-dissout .annonce-lettre { animation:lettre-sucre 4.2s ease-in forwards; }
    #scene-banniere.annonce-texte-dissout .annonce-lettre:nth-child(5n+1) { animation-delay:0s; } #scene-banniere.annonce-texte-dissout .annonce-lettre:nth-child(5n+2) { animation-delay:.7s; } #scene-banniere.annonce-texte-dissout .annonce-lettre:nth-child(5n+3) { animation-delay:1.5s; } #scene-banniere.annonce-texte-dissout .annonce-lettre:nth-child(5n+4) { animation-delay:.35s; } #scene-banniere.annonce-texte-dissout .annonce-lettre:nth-child(5n) { animation-delay:1.1s; }
    @keyframes lettre-sucre { 0%{opacity:1;filter:blur(0);transform:translate(0,0) scale(1)} 35%{opacity:.9;filter:blur(1px);transform:translate(var(--derive-x,4px),-4px) scale(.96)} 100%{opacity:0;filter:blur(9px);transform:translate(12px,-17px) rotate(18deg) scale(.55)} }
    .annonce-brume.dissolution { opacity:0; transform:scale(1.16) rotate(4deg); filter:blur(32px) saturate(1.8); transition:opacity 5.5s ease,filter 5.5s ease,transform 5.5s ease; }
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
    /* Réglages finaux : enchaînement immédiat et nuage nettement plus dense. */
    .annonce-brume { z-index:12; transition:transform 3.2s cubic-bezier(.18,.72,.24,1), opacity 3.2s ease, filter 3.2s ease; }
    .annonce-brume::before { background:radial-gradient(ellipse at 16% 54%,rgba(255,218,148,1) 0%,rgba(255,218,148,.94) 30%,transparent 57%),radial-gradient(ellipse at 36% 30%,rgba(190,137,255,1) 0%,rgba(190,137,255,.92) 36%,transparent 64%),radial-gradient(ellipse at 61% 60%,rgba(105,174,255,.98) 0%,rgba(105,174,255,.88) 35%,transparent 64%),radial-gradient(ellipse at 82% 37%,rgba(255,235,184,1) 0%,rgba(255,235,184,.9) 31%,transparent 60%),radial-gradient(ellipse at 50% 50%,rgba(216,188,255,.95) 0%,rgba(216,188,255,.82) 52%,transparent 78%); filter:blur(4px) saturate(2.4); }
    .annonce-brume::after { background:radial-gradient(ellipse at 20% 54%,rgba(255,228,174,.96),transparent 48%),radial-gradient(ellipse at 48% 42%,rgba(157,111,255,.95),transparent 56%),radial-gradient(ellipse at 80% 56%,rgba(94,174,255,.92),transparent 50%); filter:blur(8px) saturate(2.5); opacity:1; }
    .annonce-brume-train { opacity:1; filter:blur(7px) saturate(2.5); }
    .annonce-brume-contenu { font-size:clamp(8px,.88vw,11px) !important; line-height:1.28 !important; max-width:100% !important; width:100% !important; padding:1% !important; }
    .annonce-brume-titre { font-size:clamp(9px,1vw,12px) !important; line-height:1.2 !important; }
    .annonce-lettre { font-size:inherit; }
    #scene-banniere.annonces-actives .annonce-brume { filter:blur(0) saturate(2.5) drop-shadow(0 0 25px rgba(255,211,126,1)) drop-shadow(0 0 55px rgba(151,111,255,1)); }
    .annonce-brume.dissolution { transition:opacity 5.5s ease,filter 5.5s ease,transform 5.5s ease; }
  `;
  document.head.appendChild(style);

  function ajouterTexte(parent, classe, valeur) {
    const element = document.createElement('span');
    element.className = classe;
    Array.from(valeur).forEach((caractere, index) => {
      const lettre = document.createElement('span');
      lettre.className = 'annonce-lettre';
      lettre.textContent = caractere === ' ' ? '\u00a0' : caractere;
      lettre.style.setProperty('--derive-x', ((index % 3) - 1) * 6 + 'px');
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
    ["✦", "✧", "✦", "✧", "✦", "·", "✧", "✦", "·", "✧", "✦", "✧"].forEach(s => {
      const e = document.createElement("span");
      e.textContent = s;
      etincelles.appendChild(e);
    });
    brume.appendChild(etincelles);
    scene.appendChild(brume);

    requestAnimationFrame(() => scene.classList.add("annonces-actives"));
    // La brume voyage et s’épaissit avant que les lettres ne se révèlent.
    window.setTimeout(() => scene.classList.add("annonce-texte-visible"), 3500);
    // Le texte reste un instant, puis ses lettres se dissolvent séparément.
    window.setTimeout(() => {
      scene.classList.add("annonce-texte-dissout");
      window.setTimeout(() => {
        brume.classList.add("dissolution");
        window.setTimeout(() => {
          scene.classList.remove("annonces-actives", "annonce-texte-visible", "annonce-texte-dissout");
          brume.remove();
        }, 5600);
      }, 5200);
    }, 24500);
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
        charger();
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