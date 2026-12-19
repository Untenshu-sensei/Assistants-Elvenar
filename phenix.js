(function () {
  "use strict";
  if (document.getElementById("phenix-widget")) return;

  var style = document.createElement("style");
  style.textContent = [
    "#phenix-widget{position:fixed;inset:0;z-index:99990;pointer-events:none;font-family:Georgia,serif}",
    "#phenix-vol{position:absolute;top:10vh;left:0;width:620px;height:300px;max-width:none;pointer-events:none;filter:drop-shadow(0 10px 18px #24100099);transform:translateX(110vw);animation:phenix-traversee 13s cubic-bezier(.35,.05,.6,.95) 1.2s 1 both}",
    "@keyframes phenix-traversee{0%{transform:translateX(110vw) translateY(18px) scale(.82)}8%{transform:translateX(88vw) translateY(-4px) scale(.94)}25%{transform:translateX(62vw) translateY(8px) scale(1)}50%{transform:translateX(28vw) translateY(-8px) scale(1.02)}75%{transform:translateX(-8vw) translateY(5px) scale(.98)}100%{transform:translateX(-720px) translateY(-12px) scale(.9)}}",
    "#phenix-vol .phenix-aile{transform-box:fill-box;transform-origin:55% 90%;animation:phenix-battement 1.05s ease-in-out infinite alternate}",
    "@keyframes phenix-battement{from{transform:rotate(-8deg) scaleY(.91)}to{transform:rotate(9deg) scaleY(1.08)}}",
    "#phenix-vol .phenix-queue{transform-box:fill-box;transform-origin:0 50%;animation:phenix-queue 1.8s ease-in-out infinite alternate}",
    "@keyframes phenix-queue{from{transform:skewY(-2deg)}to{transform:skewY(3deg)}}",
    "#phenix-vol .phenix-parchemin{filter:drop-shadow(0 5px 5px #32190099)}",
    "#phenix-vol .phenix-message{font: bold 16px Georgia,serif;fill:#513017;text-anchor:middle}",
    "#phenix-vol .phenix-message-small{font: italic 13px Georgia,serif;fill:#513017;text-anchor:middle}",
    "#phenix-toggle{position:fixed;right:20px;bottom:20px;z-index:99999;width:64px;height:64px;border:2px solid #e8bd62;border-radius:50%;background:radial-gradient(circle at 35% 25%,#ffe8a0,#a84b0b 58%,#32180d);color:#fff3c2;font-size:30px;cursor:pointer;box-shadow:0 0 0 4px #5a310c88,0 5px 22px #0009;pointer-events:auto}",
    "#phenix-toggle:hover{transform:scale(1.08)}",
    "#phenix-point{display:none;position:absolute;right:-2px;top:-3px;width:15px;height:15px;border-radius:50%;background:#e53e28;border:2px solid #fff0c8}",
    "#phenix-widget.nouveau #phenix-point{display:block}",
    "#phenix-panel{display:none;position:fixed;right:20px;bottom:96px;z-index:100000;width:min(380px,calc(100vw - 40px));max-height:65vh;overflow:auto;box-sizing:border-box;padding:18px;background:linear-gradient(145deg,#263a36,#101d1c);border:2px solid #c69b4c;border-radius:12px;box-shadow:0 12px 36px #000b;color:#f5ead0;pointer-events:auto}",
    "#phenix-panel.ouvert{display:block}",
    "#phenix-panel h2{margin:0 34px 5px 0;color:#f2d58c;font:bold 22px Georgia,serif}",
    "#phenix-etat{margin:0 0 14px;color:#d4d8c8;font:12px Arial,sans-serif}",
    ".phenix-annonce{padding:12px 0;border-top:1px solid #ffffff2b}",
    ".phenix-annonce strong{display:block;color:#f4dfaa;font: bold 15px Georgia,serif;margin-bottom:5px}",
    ".phenix-annonce p{margin:0;color:#f0eee4;font:13px/1.5 Arial,sans-serif;white-space:pre-line}",
    ".phenix-annonce time{display:block;color:#c5b99c;font:11px Arial,sans-serif;margin-top:7px}",
    ".phenix-fermer{position:absolute;right:12px;top:8px;border:0;background:transparent;color:#e9dfc8;font-size:25px;cursor:pointer}",
    "@media(max-width:600px){#phenix-vol{width:520px;height:252px;top:14vh;animation-name:phenix-traversee-mobile}@keyframes phenix-traversee-mobile{0%{transform:translateX(105vw) translateY(10px) scale(.72)}100%{transform:translateX(-540px) translateY(-8px) scale(.78)}}#phenix-toggle{right:12px;bottom:12px;width:56px;height:56px}#phenix-panel{right:12px;bottom:78px}}",
    "@media(prefers-reduced-motion:reduce){#phenix-vol{animation-duration:2s}#phenix-vol .phenix-aile,#phenix-vol .phenix-queue{animation:none}}"
  ].join("");
  document.head.appendChild(style);

  var root = document.createElement("div");
  root.id = "phenix-widget";
  root.innerHTML =
    '<button id="phenix-toggle" type="button" aria-label="Ouvrir les annonces du Phénix" aria-expanded="false">✦<span id="phenix-point"></span></button>' +
    '<section id="phenix-panel" role="dialog" aria-label="Annonces du Phénix" aria-live="polite">' +
    '<button class="phenix-fermer" type="button" aria-label="Fermer">×</button><h2>Le Phénix vous informe</h2>' +
    '<p id="phenix-etat">Lecture du journal des améliorations…</p><div id="phenix-contenu"></div></section>';
  document.body.appendChild(root);

  var toggle = document.getElementById("phenix-toggle");
  var panel = document.getElementById("phenix-panel");
  var etat = document.getElementById("phenix-etat");
  var contenu = document.getElementById("phenix-contenu");
  var derniereVersion = "0";

  function texte(parent, tag, value, className) {
    var el = document.createElement(tag);
    if (className) el.className = className;
    el.textContent = value == null ? "" : String(value);
    parent.appendChild(el);
    return el;
  }
  function ouvrir() {
    panel.classList.toggle("ouvert");
    var ouvert = panel.classList.contains("ouvert");
    toggle.setAttribute("aria-expanded", ouvert ? "true" : "false");
    if (ouvert) {
      root.classList.remove("nouveau");
      try { localStorage.setItem("phenix-vu", derniereVersion); } catch (e) {}
    }
  }
  toggle.addEventListener("click", ouvrir);
  panel.querySelector(".phenix-fermer").addEventListener("click", ouvrir);

  function creerVol(messageLignes) {
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("id", "phenix-vol");
    svg.setAttribute("viewBox", "0 0 620 300");
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", messageLignes.join(" "));
    svg.innerHTML = [
      '<defs>',
      '<linearGradient id="ph-plume" x1="0" y1="0" x2="0.8" y2="1"><stop stop-color="#fff5a8"/><stop offset=".35" stop-color="#ffb52e"/><stop offset=".72" stop-color="#e75a12"/><stop offset="1" stop-color="#7e210d"/></linearGradient>',
      '<linearGradient id="ph-or" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff7bd"/><stop offset=".45" stop-color="#ffb72e"/><stop offset="1" stop-color="#b83a0b"/></linearGradient>',
      '<linearGradient id="ph-parch" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff1c5"/><stop offset=".5" stop-color="#e8c98c"/><stop offset="1" stop-color="#b98548"/></linearGradient>',
      '<radialGradient id="ph-flamme"><stop stop-color="#fffbd0"/><stop offset=".45" stop-color="#ffc13e"/><stop offset="1" stop-color="#e64b0b" stop-opacity="0"/></radialGradient>',
      '</defs>',
      '<g class="phenix-queue" fill="url(#ph-plume)" stroke="#a63a0b" stroke-width="1.2">',
      '<path d="M365 148 C445 105 502 37 610 24 C552 73 530 111 470 143 C535 122 574 101 617 91 C558 151 496 170 424 172 C504 174 548 202 592 244 C506 220 452 195 384 184Z"/>',
      '<path d="M360 157 C452 145 510 130 600 148 C526 170 480 184 408 178Z" opacity=".9"/>',
      '<path d="M358 164 C438 183 490 230 542 286 C468 253 415 215 362 182Z"/>',
      '<path d="M385 151 Q470 82 548 55 Q490 122 414 160Z" fill="#ffe58a"/>',
      '</g>',
      '<g class="phenix-aile" fill="url(#ph-plume)" stroke="#a53b0b" stroke-width="1.1">',
      '<path d="M300 148 C330 82 370 17 467 3 C423 39 414 67 400 99 C446 52 484 37 527 32 C483 82 444 116 385 149 C439 123 471 124 505 133 C451 160 398 173 340 177Z"/>',
      '<path d="M310 148 C337 85 364 52 410 29 C383 75 372 112 349 157Z" fill="#fff1a0"/>',
      '<path d="M325 153 Q387 84 459 53 Q412 118 347 166Z" fill="#ffd04d"/>',
      '<path d="M336 161 Q406 117 469 104 Q410 153 350 174Z" fill="#f28a1c"/>',
      '</g>',
      '<g fill="url(#ph-plume)" stroke="#a6420c" stroke-width="1.3">',
      '<path d="M258 147 C287 111 334 105 385 130 C365 164 322 187 268 173Z"/>',
      '<path d="M278 157 Q318 129 360 135 Q329 165 282 169Z" fill="#fff0a0"/>',
      '<path d="M240 145 Q263 119 289 113 L277 145Z" fill="#f7a51f"/>',
      '</g>',
      '<g fill="url(#ph-or)" stroke="#9e3109" stroke-width="1.5">',
      '<path d="M248 141 C227 126 210 128 194 140 C210 151 231 157 253 154Z"/>',
      '<path d="M250 145 C220 151 207 174 205 194 C229 185 249 169 264 155Z"/>',
      '<path d="M252 135 C235 111 232 94 242 77 C258 95 264 114 262 138Z"/>',
      '<path d="M269 139 C263 112 270 94 289 82 C291 106 284 126 277 145Z"/>',
      '<path d="M281 143 C286 122 302 111 322 111 C311 132 299 145 284 153Z"/>',
      '<path d="M260 146 C251 123 252 105 262 91 C273 115 274 132 269 149Z"/>',
      '</g>',
      '<path d="M265 146 C292 123 333 130 359 151 C339 181 294 192 261 166Z" fill="url(#ph-plume)" stroke="#8f2d0b" stroke-width="2"/>',
      '<path d="M265 153 Q293 143 329 155 Q301 171 271 165Z" fill="#ffe77b"/>',
      '<path d="M245 139 Q225 120 207 129 Q215 141 239 148Z" fill="#ffdb59" stroke="#9e3109" stroke-width="2"/>',
      '<path d="M207 130 L188 137 L211 143Z" fill="#7f250d"/>',
      '<circle cx="229" cy="132" r="4.3" fill="#fff4b0"/><circle cx="230" cy="132" r="2.1" fill="#2b170c"/>',
      '<path d="M244 151 Q258 163 251 177" fill="none" stroke="#9b310c" stroke-width="3" stroke-linecap="round"/>',
      '<path d="M295 184 Q285 203 273 209 M314 184 Q309 202 297 210" fill="none" stroke="#a63b0a" stroke-width="4" stroke-linecap="round"/>',
      '<path d="M273 209 l-12 5 m12 -5 l-4 9 m28 -8 l-12 7 m12 -7 l-2 10" stroke="#8c2c0a" stroke-width="3" stroke-linecap="round"/>',
      '<g class="phenix-parchemin">',
      '<path d="M9 112 Q22 103 34 110 L169 111 Q183 103 194 114 L190 224 Q177 233 165 225 L32 226 Q17 235 7 223Z" fill="url(#ph-parch)" stroke="#74451f" stroke-width="4"/>',
      '<path d="M8 111 Q-2 119 8 130 L8 210 Q-1 221 9 228 M192 113 Q203 121 192 132 L192 210 Q203 222 190 227" fill="none" stroke="#d7a65e" stroke-width="8" stroke-linecap="round"/>',
      '<path d="M20 121 Q93 115 180 121 M20 215 Q94 220 180 215" fill="none" stroke="#fff0c1" stroke-width="2" opacity=".65"/>',
      '<path d="M38 232 Q100 242 164 232" fill="none" stroke="#8a572e" stroke-width="2"/>',
      '</g>'
    ].join("");
    var text = document.createElementNS("http://www.w3.org/2000/svg", "text");
    text.setAttribute("x", "99");
    text.setAttribute("y", messageLignes.length > 1 ? "157" : "174");
    text.setAttribute("class", "phenix-message");
    messageLignes.slice(0,3).forEach(function (line, i) {
      var tspan = document.createElementNS("http://www.w3.org/2000/svg", "tspan");
      tspan.setAttribute("x", "99");
      tspan.setAttribute("dy", i === 0 ? "0" : "19");
      tspan.textContent = line;
      text.appendChild(tspan);
    });
    svg.appendChild(text);
    document.body.appendChild(svg);
  }

  fetch("bibliotheque/phenix.json", { cache: "no-store" })
    .then(function (r) { if (!r.ok) throw new Error("Fichier indisponible"); return r.json(); })
    .then(function (data) {
      var annonces = Array.isArray(data.annonces) ? data.annonces : [];
      derniereVersion = String(data.version || data.mise_a_jour || "0");
      var vue = "";
      try { vue = localStorage.getItem("phenix-vu") || ""; } catch (e) {}
      if (annonces.length && vue !== derniereVersion) root.classList.add("nouveau");

      if (!annonces.length) {
        etat.textContent = "Aucune amélioration publiée pour le moment.";
        texte(contenu, "p", "Le Phénix veille sur les assistants. Il annoncera ici chaque amélioration vérifiée.");
        creerVol(["Aucune amélioration", "pour le moment"]);
        return;
      }

      etat.textContent = annonces.length + " amélioration(s) disponible(s) · " + (data.mise_a_jour || "nouveautés");
      var assistants = [];
      annonces.forEach(function (a) {
        var nom = a.assistant || a.titre || "Assistant";
        if (assistants.indexOf(nom) === -1) assistants.push(nom);
        var bloc = document.createElement("article");
        bloc.className = "phenix-annonce";
        texte(bloc, "strong", nom);
        texte(bloc, "p", a.description || a.titre || "");
        if (a.date) texte(bloc, "time", a.date);
        if (Array.isArray(a.fichiers) && a.fichiers.length) texte(bloc, "time", "Éléments : " + a.fichiers.join(" · "));
        contenu.appendChild(bloc);
      });
      var lignes = ["Amélioration(s) disponible(s)", "dans : " + assistants.join(", ")];
      creerVol(lignes);
    })
    .catch(function () {
      etat.textContent = "Journal des améliorations indisponible.";
      texte(contenu, "p", "Impossible de charger le journal du Phénix.");
      creerVol(["Journal momentanément", "indisponible"]);
    });
})();