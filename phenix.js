(function () {
  "use strict";
  if (document.getElementById("phenix-widget")) return;

  var style = document.createElement("style");
  style.textContent = [
    "#phenix-widget{position:fixed;right:18px;bottom:18px;z-index:99999;font-family:Arial,sans-serif;color:#f5f0e5}",
    "#phenix-toggle{width:58px;height:58px;border:1px solid #d9b96e;border-radius:50%;background:linear-gradient(145deg,#293b32,#111e1a);color:#f4d98e;font-size:30px;cursor:pointer;box-shadow:0 4px 18px #0008}",
    "#phenix-toggle:hover{transform:translateY(-2px);box-shadow:0 6px 22px #000a}",
    "#phenix-panel{display:none;position:absolute;right:0;bottom:70px;width:min(360px,calc(100vw - 36px));max-height: min(65vh,520px);overflow:auto;background:#17251f;border:1px solid #b89a58;border-radius:14px;box-shadow:0 12px 36px #000b;padding:16px}",
    "#phenix-panel.ouvert{display:block}",
    "#phenix-panel h2{margin:0 34px 5px 0;color:#f2d58c;font: bold 20px Georgia,serif;text-align:left}",
    "#phenix-etat{margin:0 0 14px;color:#cbd5ca;font-size:12px}",
    ".phenix-annonce{padding:11px 0;border-top:1px solid #ffffff24}",
    ".phenix-annonce strong{display:block;color:#f4dfaa;font-size:14px;margin-bottom:5px}",
    ".phenix-annonce p{margin:0;color:#e5e9e1;font-size:13px;line-height:1.45;white-space:pre-line}",
    ".phenix-annonce time{display:block;color:#aab8a9;font-size:11px;margin-top:7px}",
    ".phenix-fermer{position:absolute;right:12px;top:10px;border:0;background:transparent;color:#e9dfc8;font-size:23px;cursor:pointer}",
    "#phenix-point{display:none;position:absolute;right:1px;top:1px;width:13px;height:13px;border-radius:50%;background:#e8a34c;border:2px solid #17251f}",
    "#phenix-widget.nouveau #phenix-point{display:block}",
    "@media(max-width:520px){#phenix-widget{right:12px;bottom:12px}#phenix-toggle{width:52px;height:52px}}"
  ].join("");
  document.head.appendChild(style);

  var root = document.createElement("div");
  root.id = "phenix-widget";
  root.innerHTML = '<button id="phenix-toggle" type="button" aria-label="Ouvrir les nouvelles du Phénix" aria-expanded="false">🕊️<span id="phenix-point"></span></button>' +
    '<section id="phenix-panel" role="dialog" aria-label="Nouvelles du Phénix" aria-live="polite">' +
    '<button class="phenix-fermer" type="button" aria-label="Fermer">×</button><h2>Le Phénix</h2>' +
    '<p id="phenix-etat">Vérification des améliorations…</p><div id="phenix-contenu"></div></section>';
  document.body.appendChild(root);

  var toggle = document.getElementById("phenix-toggle");
  var panel = document.getElementById("phenix-panel");
  var etat = document.getElementById("phenix-etat");
  var contenu = document.getElementById("phenix-contenu");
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
  var derniereVersion = "";

  function texte(parent, tag, value, className) {
    var el = document.createElement(tag);
    if (className) el.className = className;
    el.textContent = value == null ? "" : String(value);
    parent.appendChild(el);
    return el;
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
        etat.textContent = "Veille active · aucune amélioration nouvelle publiée.";
        texte(contenu, "p", "Le Phénix signalera ici les améliorations dès qu'elles auront été intégrées et vérifiées.");
        return;
      }
      etat.textContent = annonces.length + " amélioration(s) publiée(s) · " + (data.mise_a_jour || "date non précisée");
      annonces.forEach(function (a) {
        var bloc = document.createElement("article");
        bloc.className = "phenix-annonce";
        texte(bloc, "strong", a.titre || "Amélioration");
        texte(bloc, "p", a.description || "");
        if (a.date) texte(bloc, "time", a.date);
        if (Array.isArray(a.fichiers) && a.fichiers.length) {
          var files = a.fichiers.join(" · ");
          texte(bloc, "time", "Fichiers : " + files);
        }
        contenu.appendChild(bloc);
      });
    })
    .catch(function () {
      etat.textContent = "Veille active · informations momentanément indisponibles.";
      texte(contenu, "p", "Le Phénix n'a pas pu charger le journal des améliorations.");
    });
})();