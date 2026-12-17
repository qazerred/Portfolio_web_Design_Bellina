// Vice, l'assistente del portfolio.
(function () {
    // Da compilare quando Cloudflare è collegato. Se vuoti, restano le risposte pronte.
    var INDIRIZZO = "https://vice-portfolio.qazerred.workers.dev";
    var CHIAVE_ANTIBOT = "0x4AAAAAAGzh3ay1W_2NSB-X";

    var PRONTE = [
        ["Chi è Aaron?", "Aaron frequenta il corso di Nuove Tecnologie dell'Arte all'Accademia di Belle Arti di Catania. Crea bot e assistenti con l'intelligenza artificiale.", "aboutme.html", "Vai ad About Me"],
        ["Che progetti ha fatto?", "Sei progetti: un receptionist per B&B, Silvano per due escape room, un bot per Amazon, l'app Quiete, me e un'agenzia di bot.", "progetti.html", "Guarda i progetti"],
        ["Chi sei tu?", "Sono Vice, un personaggio 3D con uno scheletro che mi fa muovere, occhi e bocca compresi. Aaron mi ha creato per non mostrare la faccia nei suoi video.", "progetto5.html", "Scopri Vice"],
        ["Come lo contatto?", "Trovi email, telefono e Instagram di Aaron nella pagina Contatti.", "contatti.html", "Vai ai contatti"]
    ];

    var ERRORI = {
        troppo_veloce: "Vai un po' troppo veloce per me. Aspetta un minuto e riprova.",
        visitatore_finito: "Per oggi abbiamo parlato tanto! Torna domani, oppure scrivi ad Aaron.",
        giorno_finito: "Per oggi ho finito le energie. Puoi usare le domande pronte qui sotto o scrivere ad Aaron.",
        antibot: "Non sono riuscito a controllare che tu non sia un robot. Riprova tra poco.",
        altro: "Adesso non riesco a rispondere. Puoi usare le domande pronte qui sotto o scrivere ad Aaron."
    };

    var attiva = INDIRIZZO !== "" && CHIAVE_ANTIBOT !== "";
    var ATTESA = "Vice sta scrivendo...";
    var storia = [];
    var occupato = false;

    var stile = document.createElement("style");
    stile.textContent = `
    .vice-bottone { position: fixed; right: 20px; bottom: 20px; z-index: 200; width: 84px; height: 84px; padding: 0; border: 3px solid #9D8BFF; border-radius: 50%; background: #1E1A3A; cursor: pointer; overflow: hidden; }
    .vice-busto { display: block; background: url("vice-busto.webp") 0 0 / 400% 100% no-repeat; }
    .vice-bottone .vice-busto { width: 104px; height: 104px; margin: 0 0 -26px -13px; }
    .vice-bottone:hover { border-color: #F3F1FF; }
    .vice-finestra { position: fixed; right: 20px; bottom: 116px; z-index: 200; width: 350px; height: 580px; max-height: calc(100vh - 136px); display: flex; flex-direction: column; box-sizing: border-box; background: #15122A; color: #F3F1FF; border: 2px solid #9D8BFF; border-radius: 4px; overflow: hidden; font-family: Georgia, serif; font-size: 16px; line-height: 1.4; text-align: left; }
    .vice-finestra[hidden] { display: none; }
    .vice-finestra button, .vice-finestra input { font-family: inherit; font-size: 16px; }
    .vice-testa { position: relative; flex: none; height: 170px; overflow: hidden; background: #1E1A3A; border-bottom: 2px solid #2D2850; }
    .vice-testa .vice-busto { width: 190px; height: 190px; margin: 4px auto 0; }
    .vice-testa strong { position: absolute; left: 14px; top: 12px; font-size: 20px; }
    .vice-chiudi { position: absolute; right: 6px; top: 6px; width: 40px; height: 40px; border: 0; background: none; color: #F3F1FF; cursor: pointer; }
    .vice-messaggi { flex: 1; overflow-y: auto; padding: 12px; display: flex; flex-direction: column; gap: 10px; }
    .vice-msg { max-width: 85%; padding: 9px 12px; border-radius: 4px; background: #1E1A3A; white-space: pre-wrap; overflow-wrap: anywhere; align-self: flex-start; box-sizing: border-box; }
    .vice-msg a { display: block; margin-top: 6px; }
    .vice-mio { align-self: flex-end; background: #9D8BFF; color: #0D0B18; }
    .vice-pronte { display: flex; flex-wrap: wrap; gap: 6px; padding: 8px 12px; border-top: 2px solid #2D2850; }
    .vice-pronte button { padding: 6px 10px; border: 1px solid #9D8BFF; border-radius: 4px; background: none; color: #F3F1FF; cursor: pointer; font-size: 14px; }
    .vice-pronte button:hover { background: #1E1A3A; }
    .vice-scrivi { display: flex; gap: 8px; padding: 0 12px 8px; margin: 0; }
    .vice-scrivi input { flex: 1; min-width: 0; padding: 10px; border: 1px solid #6E62B0; border-radius: 4px; background: #0D0B18; color: #F3F1FF; }
    .vice-scrivi button { padding: 10px 14px; border: 0; border-radius: 4px; background: #9D8BFF; color: #0D0B18; cursor: pointer; }
    .vice-scrivi button:disabled { opacity: 0.5; cursor: default; }
    .vice-avviso { margin: 0; padding: 0 12px 10px; font-size: 13px; color: #B9B2DC; }
    .vice-antibot:not(:empty) { padding: 0 12px; }
    .vice-bottone:focus-visible, .vice-finestra :focus-visible { outline: 3px solid #F3F1FF; outline-offset: 2px; }
    @media (max-width: 700px) {
        .vice-finestra { right: 10px; left: 10px; width: auto; bottom: 108px; max-height: calc(100dvh - 120px); }
        .vice-bottone { right: 14px; bottom: 14px; }
    }
    @media (max-height: 640px) {
        .vice-testa { height: 110px; }
        .vice-testa .vice-busto { width: 130px; height: 130px; }
    }`;
    document.head.appendChild(stile);

    function crea(tipo, classe, testo) {
        var e = document.createElement(tipo);
        if (classe) e.className = classe;
        if (testo) e.textContent = testo; // sempre testo, mai codice HTML
        return e;
    }

    // Il mezzo busto: un'immagine con 4 espressioni affiancate.
    var FERMO = 0, OCCHI_CHIUSI = 1, BOCCA_POCO = 2, BOCCA_APERTA = 3;
    var busti = [], parla = null;
    var muoviti = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    function busto() {
        var b = crea("span", "vice-busto");
        b.setAttribute("aria-hidden", "true");
        busti.push(b);
        return b;
    }
    function espressione(n) {
        busti.forEach(function (b) { b.style.backgroundPosition = (n * 100 / 3) + "% 0"; });
    }
    function sbatti() {
        if (!parla) {
            espressione(OCCHI_CHIUSI);
            setTimeout(function () { if (!parla) espressione(FERMO); }, 130);
        }
        setTimeout(sbatti, 2500 + Math.random() * 3000);
    }
    function muoviBocca(testo) {
        if (!muoviti) return;
        clearInterval(parla);
        var giri = Math.min(45, Math.ceil(testo.length / 3)), bocche = [BOCCA_POCO, BOCCA_APERTA, BOCCA_POCO, FERMO];
        parla = setInterval(function () {
            if (giri-- <= 0) { clearInterval(parla); parla = null; espressione(FERMO); return; }
            espressione(bocche[Math.floor(Math.random() * bocche.length)]);
        }, 110);
    }
    if (muoviti) setTimeout(sbatti, 2000);

    var bottone = crea("button", "vice-bottone");
    bottone.type = "button";
    bottone.setAttribute("aria-label", "Parla con Vice");
    bottone.setAttribute("aria-expanded", "false");
    bottone.appendChild(busto());

    var finestra = crea("div", "vice-finestra");
    finestra.hidden = true;
    finestra.setAttribute("role", "dialog");
    finestra.setAttribute("aria-label", "Chat con Vice");

    var testa = crea("div", "vice-testa");
    var chiudi = crea("button", "vice-chiudi", "✕");
    chiudi.type = "button";
    chiudi.setAttribute("aria-label", "Chiudi la chat");
    testa.append(busto(), crea("strong", "", "Vice"), chiudi);

    var messaggi = crea("div", "vice-messaggi");
    messaggi.setAttribute("role", "log");
    messaggi.setAttribute("aria-live", "polite");

    var pronte = crea("div", "vice-pronte");
    PRONTE.forEach(function (p) {
        var b = crea("button", "", p[0]);
        b.type = "button";
        b.onclick = function () {
            if (occupato) return;
            scrivi(p[0], true);
            scrivi(p[1], false, p[2], p[3]);
        };
        pronte.appendChild(b);
    });

    var antibot = crea("div", "vice-antibot");
    var modulo = crea("form", "vice-scrivi");
    var campo = crea("input");
    campo.type = "text";
    campo.maxLength = 300;
    campo.autocomplete = "off";
    campo.placeholder = "Scrivi a Vice...";
    campo.setAttribute("aria-label", "Scrivi a Vice");
    var invia = crea("button", "", "Invia");
    invia.type = "submit";
    modulo.append(campo, invia);

    finestra.append(testa, messaggi, pronte);
    if (attiva) {
        finestra.append(antibot, modulo, crea("p", "vice-avviso", "Vice è un'intelligenza artificiale e può sbagliare. Non scrivere dati personali."));
    }
    document.body.append(bottone, finestra);

    function scrivi(testo, mio, link, nomeLink) {
        var m = crea("div", "vice-msg" + (mio ? " vice-mio" : ""), testo);
        if (link) {
            var a = crea("a", "", nomeLink);
            a.href = link;
            m.appendChild(a);
        }
        messaggi.appendChild(m);
        messaggi.scrollTop = messaggi.scrollHeight;
        if (!mio && testo !== ATTESA) muoviBocca(testo);
        return m;
    }

    function apri(si) {
        finestra.hidden = !si;
        bottone.setAttribute("aria-expanded", String(si));
        if (!si) { bottone.focus(); return; }
        if (!messaggi.childNodes.length) {
            scrivi("Ciao, sono Vice! " + (attiva ? "Chiedimi di Aaron e dei suoi progetti." : "Scegli una domanda qui sotto."));
        }
        if (attiva) { caricaAntibot().catch(function () {}); campo.focus(); } else { chiudi.focus(); }
    }
    bottone.onclick = function () { apri(finestra.hidden); };
    chiudi.onclick = function () { apri(false); };
    finestra.addEventListener("keydown", function (e) { if (e.key === "Escape") apri(false); });

    // Controllo antibot di Cloudflare: si carica solo quando si apre la chat.
    var caricamento = null, widget = null, attesa = null;
    function caricaAntibot() {
        if (!caricamento) {
            caricamento = new Promise(function (ok, no) {
                var s = document.createElement("script");
                s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
                s.onload = function () {
                    widget = window.turnstile.render(antibot, {
                        sitekey: CHIAVE_ANTIBOT,
                        theme: "dark",
                        execution: "execute",
                        appearance: "interaction-only",
                        callback: function (g) { if (attesa) attesa.ok(g); },
                        "error-callback": function () { if (attesa) attesa.no("antibot"); return true; }
                    });
                    ok();
                };
                s.onerror = function () { caricamento = null; s.remove(); no("antibot"); };
                document.head.appendChild(s);
            });
        }
        return caricamento;
    }
    function gettone() {
        return caricaAntibot().then(function () {
            return new Promise(function (ok, no) {
                var t = setTimeout(function () { no("antibot"); }, 60000);
                attesa = {
                    ok: function (g) { clearTimeout(t); attesa = null; ok(g); },
                    no: function (e) { clearTimeout(t); attesa = null; no(e); }
                };
                window.turnstile.reset(widget); // ogni gettone vale una volta sola
                window.turnstile.execute(widget);
            });
        });
    }

    async function chiedi(domanda) {
        var g = await gettone();
        var r = await fetch(INDIRIZZO, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ gettone: g, messaggi: storia.slice(-4).concat({ chi: "utente", testo: domanda }) }),
            signal: AbortSignal.timeout(40000)
        });
        var dati = await r.json();
        if (!r.ok || !dati.risposta) throw dati.errore || "altro";
        return dati.risposta;
    }

    modulo.addEventListener("submit", async function (e) {
        e.preventDefault();
        var domanda = campo.value.trim();
        if (!domanda || occupato) return;
        occupato = invia.disabled = true;
        campo.value = "";
        scrivi(domanda, true);
        var punti = scrivi(ATTESA);
        try {
            var risposta = await chiedi(domanda);
            punti.remove();
            scrivi(risposta);
            storia.push({ chi: "utente", testo: domanda }, { chi: "vice", testo: risposta });
        } catch (errore) {
            punti.remove();
            scrivi(ERRORI[errore] || ERRORI.altro, false, "contatti.html", "Vai ai contatti");
        }
        occupato = invia.disabled = false;
        campo.focus();
    });
})();
