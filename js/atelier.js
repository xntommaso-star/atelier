// ATELIER · script di index.html e menu.html (i dati sono in data.js)
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const fermo = matchMedia("(prefers-reduced-motion: reduce)");
const radice = document.documentElement;
radice.classList.add("js");

function nuovo(tag, testo, classe) {
  const el = document.createElement(tag);
  if (testo !== undefined) el.textContent = testo;
  if (classe) el.className = classe;
  return el;
}
const slug = (nome) => nome.toLowerCase();
const limita = (n, a = 0, b = 1) => Math.max(a, Math.min(b, n));
function foto(file, alt, misure = "100vw", fuoco) {
  const img = nuovo("img");
  img.loading = "lazy";
  img.decoding = "async";
  img.sizes = misure;
  img.srcset = `${file}-800.webp 800w, ${file}.webp 1800w`;
  img.src = `${file}.webp`;
  img.alt = alt;
  if (fuoco) img.style.setProperty("--fuoco", fuoco);
  return img;
}

// "Cinque atti: capesante, risotto, … e tiramisù (bevande escluse)"
const [testoDegustazione, prezzoDegustazione] = DATA.menu.Degustazione[0];
const [, titoloAtti, elencoAtti, condizioni] = testoDegustazione.match(/^([^:]+):\s*([^(]+?)\s*(?:\((.+)\))?$/) || [, "Degustazione", testoDegustazione, ""];
const atti = elencoAtti.split(/, | e /);
$$("[data-atti-titolo]").forEach((el) => { el.textContent = titoloAtti; });
$$("[data-atti-prezzo]").forEach((el) => { el.textContent = `€ ${prezzoDegustazione} a persona${condizioni ? `, ${condizioni}` : ""}.`; });

/* ---------- Navigazione a tutto schermo ---------- */
const testata = $(".top"), indice = $(".indice"), apri = $(".apri");
const viste = { "index.html": "salsa", "menu.html": "tartufi", "esperienza.html": "nav-cucina", "gallery.html": "nav-gallery", "prenotazioni.html": "tavolo", "contatti.html": "nav-contatti" };
const voci = $$("nav a", indice);
voci.forEach((a, i) => {
  a.style.setProperty("--i", i);
  const mostra = () => $$(".vista img").forEach((img) => img.classList.toggle("accesa", img.dataset.pagina === a.getAttribute("href")));
  a.addEventListener("pointerenter", mostra);
  a.addEventListener("focus", mostra);
});
apri.addEventListener("click", () => {
  if (!$(".vista img")) $(".vista").append(...Object.entries(viste).map(([pagina, nome]) => {
    const img = foto(`images/luce/${nome}`, "", "42vw");
    img.dataset.pagina = pagina;
    return img;
  }));
  indice.showModal();
  apri.setAttribute("aria-expanded", "true");
  (voci.find((a) => a.hasAttribute("aria-current")) || voci[0]).focus();
});
$(".chiudi").addEventListener("click", () => indice.close());
indice.addEventListener("close", () => { apri.setAttribute("aria-expanded", "false"); apri.focus(); });

/* ---------- Recapiti e orari ---------- */
$$("[data-recapiti]").forEach((el) => {
  const tel = nuovo("a", DATA.telefono), mail = nuovo("a", DATA.email);
  tel.href = `tel:${DATA.telefono.replace(/ /g, "")}`;
  mail.href = `mailto:${DATA.email}`;
  el.replaceChildren(nuovo("strong", DATA.indirizzo.replace(/ (?=\d)/g, "\u00a0")), tel, mail);
});
$$("[data-orari]").forEach((el) => el.replaceChildren(...DATA.orari.replace(/\.$/, "").split(", ").map((riga) => {
  const p = nuovo("p"), [, giorno, resto] = riga.match(/^(\S+)\s+(.*)$/) || [, riga, ""];
  p.append(nuovo("span", giorno), " ", nuovo("span", resto));
  return p;
})));

/* ---------- Home ---------- */
const dichiarazione = $(".dichiarazione");
if (dichiarazione) dichiarazione.replaceChildren(...dichiarazione.textContent.trim().split(/\s+/).flatMap((parola) => [nuovo("span", parola), " "]));
if ($("[data-atti]")) $("[data-atti]").replaceChildren(...atti.flatMap((atto, i) => {
  const parola = nuovo("span", i ? atto : atto[0].toUpperCase() + atto.slice(1));
  return [parola, i === atti.length - 1 ? "." : i === atti.length - 2 ? " e " : ", "];
}));

/* ---------- La carta ---------- */
const tabs = $(".tabs");
let sezioni = [];
if ($("#carta")) {
  // Nella pagina c'è già la carta scritta da strumenti/carta.mjs, per chi non ha JavaScript: qui prende il suo posto quella con foto e filtro
  [tabs, $("#carta"), $("#atti")].forEach((el) => el.replaceChildren());
  // Telefono: se la foto è uscita dallo schermo, scegliere un piatto la riporta in vista sotto l'indice
  const inVista = (sezione) => {
    if (!matchMedia("(max-width: 900px)").matches) return;
    const q = $(".quadro", sezione).getBoundingClientRect(), t = $("h2", sezione).getBoundingClientRect();
    if (q.top >= tabs.getBoundingClientRect().bottom - 6 && q.bottom <= innerHeight) return;
    guida = performance.now() + 900;
    radice.classList.add("giu");
    scrollTo({ top: scrollY + Math.min(q.top, t.top) - tabs.offsetHeight - (sezione.id === "secondi" ? 0 : 10), behavior: fermo.matches ? "instant" : "smooth" });
  };
  const portate = Object.keys(DATA.menu).filter((n) => n !== "Degustazione");
  // Allergeni: una riga per piatto e per atto. Il filtro "Evito" li segnala, senza nascondere nulla
  const schede = [];
  const rigaAllergeni = (elemento, allergeni, atto) => {
    if (!allergeni) return [];
    const riga = nuovo("span", undefined, "allergeni");
    schede.push({ elemento, allergeni, riga, atto });
    return [riga];
  };
  portate.forEach((nome) => {
    const sezione = nuovo("section", undefined, "portata griglia"), titolo = nuovo("h2", nome);
    const lista = nuovo("ul", undefined, "elenco"), quadro = nuovo("figure", undefined, "quadro luce entra");
    sezione.id = slug(nome);
    titolo.id = `t-${sezione.id}`;
    sezione.setAttribute("aria-labelledby", titolo.id);
    DATA.menu[nome].forEach(([piatto, prezzo, codice, descrizione, allergeni], i) => {
      const f = DATA.foto[codice], li = nuovo("li"), b = nuovo("button", undefined, "piatto");
      const img = foto(f.file, f.alt, "(max-width: 900px) 100vw, " + (nome === "Secondi" ? "100vw" : "50vw"), f.fuoco);
      const scegli = () => {
        $$(".piatto", lista).forEach((x) => x.setAttribute("aria-pressed", x === b));
        $$("img", quadro).forEach((x) => {
          x.classList.toggle("accesa", x === img);
          x.setAttribute("aria-hidden", x !== img);
        });
      };
      b.type = "button";
      b.append(nuovo("strong", piatto), nuovo("b", `€ ${prezzo}`));
      if (descrizione) b.append(nuovo("span", descrizione));
      b.append(...rigaAllergeni(li, allergeni));
      b.addEventListener("click", () => { scegli(); inVista(sezione); });
      b.addEventListener("focus", scegli);
      b.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && scegli());
      li.append(b);
      lista.append(li);
      quadro.append(img);
      if (!i) scegli();
    });
    sezione.append(quadro, titolo, lista);
    $("#carta").append(sezione);
  });

  const ordinali = ["Primo", "Secondo", "Terzo", "Quarto", "Quinto", "Sesto", "Settimo", "Ottavo"];
  const tutti = portate.flatMap((n) => DATA.menu[n]);
  $("#atti").append(...atti.map((atto, i) => {
    const dati = DATA.atti[i] || {}, li = nuovo("li", undefined, "atto"), palco = nuovo("div", undefined, "palco"), luce = nuovo("div", undefined, "luce"), testo = nuovo("div", undefined, "testo");
    if (dati.file) luce.append(foto(dati.file, "", "100vw", dati.fuoco));
    const [, , , descrizione, allergeni] = tutti.find((p) => p[2] === dati.piatto) || [];
    const nota = nuovo("p", `${ordinali[i] ? `${ordinali[i]} atto. ` : ""}${descrizione ? `${descrizione}.` : ""}`);
    nota.append(...rigaAllergeni(li, allergeni, true));
    testo.append(nuovo("h3", atto), nota);
    palco.append(luce, testo);
    li.append(palco);
    return li;
  }));

  const presenti = new Set(schede.flatMap((s) => s.allergeni));
  if (presenti.size) {
    const elenco = (voci, unione = "e") => voci.join(", ").replace(/, ([^,]+)$/, ` ${unione} $1`);
    const filtro = nuovo("details", undefined, "evito"), titolo = nuovo("summary"), frase = nuovo("span"), gruppo = nuovo("fieldset"), esito = nuovo("p", undefined, "esito"), azzera = nuovo("button", "Azzera", "filo");
    const scelte = [...new Set([...DATA.allergeni, ...presenti])].filter((nome) => presenti.has(nome)).map((nome) => {
      const label = nuovo("label"), input = nuovo("input");
      input.type = "checkbox";
      input.value = nome;
      label.append(input, nome);
      return label;
    });
    const aggiornaFiltro = () => {
      const evitati = scelte.map((l) => $("input", l)).filter((x) => x.checked).map((x) => x.value);
      schede.forEach((s) => {
        const trovati = s.allergeni.filter((nome) => evitati.includes(nome)), altri = s.allergeni.filter((nome) => !evitati.includes(nome));
        s.evita = trovati.length > 0;
        s.elemento.classList.toggle("da-evitare", s.evita);
        s.riga.textContent = s.evita ? `Da evitare: contiene ${elenco(trovati)}${altri.length ? ` (e ${altri.join(", ")})` : ""}` : s.allergeni.length ? `Contiene ${elenco(s.allergeni)}` : "Nessun allergene indicato";
      });
      const piatti = schede.filter((s) => !s.atto), serviti = schede.filter((s) => s.atto), senza = piatti.filter((s) => !s.evita).length, atti = serviti.filter((s) => s.evita).length;
      frase.textContent = evitati.length ? `Evito ${elenco(evitati)}` : "Allergie? Segnate cosa evitate";
      esito.textContent = evitati.length ? `${senza} ${senza === 1 ? "piatto" : "piatti"} su ${piatti.length} senza ${elenco(evitati, "né")}. Nella degustazione ${atti ? `${atti === 1 ? "un atto" : `${atti} atti`} su ${serviti.length} da evitare` : "nessun atto da evitare"}.` : "Scegliete uno o più ingredienti: i piatti che li contengono vengono segnalati.";
      azzera.hidden = !evitati.length;
    };
    gruppo.append(nuovo("legend", "Evito"), ...scelte);
    esito.setAttribute("role", "status");
    azzera.type = "button";
    azzera.addEventListener("click", () => {
      scelte.forEach((l) => { $("input", l).checked = false; });
      aggiornaFiltro();
      $("input", gruppo).focus();
    });
    gruppo.addEventListener("change", aggiornaFiltro);
    titolo.append(frase);
    filtro.append(titolo, gruppo, esito, azzera, nuovo("p", "Allergeni di esempio. Confermate sempre gli ingredienti con il personale.", "nota"));
    $("#carta").prepend(filtro);
    aggiornaFiltro();
  }

  Object.keys(DATA.menu).forEach((nome) => {
    const a = nuovo("a", nome);
    a.href = `#${slug(nome)}`;
    tabs.append(a);
  });
  sezioni = [...$$(".portata"), $("#degustazione")];
}

/* ---------- Gallery ---------- */
const lightbox = $(".lightbox");
if (lightbox) {
  const tavole = $$(".tavola"), grande = $("img", lightbox);
  let qui = 0;
  const mostra = (i) => {
    qui = (i + tavole.length) % tavole.length;
    const piccola = $("img", tavole[qui]);
    grande.classList.remove("nuova");
    void grande.offsetWidth;
    grande.classList.add("nuova");
    grande.src = piccola.getAttribute("src");
    grande.alt = piccola.alt;
    $("p", lightbox).textContent = $(".nome", tavole[qui]).textContent;
  };
  tavole.forEach((b, i) => b.addEventListener("click", () => { mostra(i); lightbox.showModal(); }));
  $(".prima", lightbox).addEventListener("click", () => mostra(qui - 1));
  $(".dopo", lightbox).addEventListener("click", () => mostra(qui + 1));
  $(".via", lightbox).addEventListener("click", () => lightbox.close());
  grande.addEventListener("click", () => lightbox.close());
  lightbox.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") mostra(qui - 1);
    if (e.key === "ArrowRight") mostra(qui + 1);
  });
  let da = null;
  lightbox.addEventListener("touchstart", (e) => { da = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
  lightbox.addEventListener("touchend", (e) => {
    const passo = da === null ? 0 : e.changedTouches[0].clientX - da;
    if (Math.abs(passo) > 50) mostra(qui + (passo < 0 ? 1 : -1));
  });
  // Chiudendo, il fuoco torna alla foto che si stava guardando
  lightbox.addEventListener("close", () => tavole[qui].focus());
}

/* ---------- Prenotazioni (demo: non invia nulla) ---------- */
const modulo = $(".modulo form");
if (modulo) {
  const campi = modulo.elements, stato = $(".stato"), biglietto = $(".posto figcaption"), ore = $(".ore"), ospiti = $(".ospiti");
  const invito = biglietto.textContent;
  const adesso = new Date();
  const oggi = new Date(adesso - adesso.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  const giorno = () => new Date(`${campi.data.value}T12:00`).getDay();
  const scelto = (nome) => ($(`[name="${nome}"]:checked`, modulo) || { value: "" }).value;
  const scelta = (nome, valore) => {
    const label = nuovo("label"), input = nuovo("input");
    input.type = "radio";
    input.name = nome;
    input.value = valore;
    label.append(input, String(valore));
    return label;
  };
  modulo.noValidate = true;
  campi.data.min = oggi;
  const limite = new Date(adesso - adesso.getTimezoneOffset() * 60000); limite.setUTCFullYear(limite.getUTCFullYear() + 1);
  const ultimoGiorno = limite.toISOString().slice(0, 10); // si prenota fino a un anno prima
  campi.data.max = ultimoGiorno;
  const oltre = scelta("ospiti", "gruppo");
  oltre.lastChild.textContent = "Più di 8";
  ospiti.replaceChildren(...Array.from({ length: 8 }, (_, i) => scelta("ospiti", i + 1)), oltre);
  $("input[value='2']", ospiti).checked = true;

  // Carta o degustazione: la scelta sta anche nell'indirizzo (?esperienza=degustazione), così resta ricaricando la pagina
  const degustazione = () => scelto("esperienza") === "degustazione";
  const esperienza = () => $$("[data-per]", modulo).forEach((el) => { el.hidden = el.dataset.per !== scelto("esperienza"); });
  $(`[name="esperienza"][value="${new URLSearchParams(location.search).get("esperienza") === "degustazione" ? "degustazione" : "carta"}"]`, modulo).checked = true;

  // Oltre 8 persone si scrive il numero; l'occasione è facoltativa e suggerisce cosa scrivere nelle richieste
  const gruppo = () => scelto("ospiti") === "gruppo", MAX_GRUPPO = 40;
  const numero = () => (gruppo() ? campi.gruppo.value.trim() : scelto("ospiti"));
  const IDEE = { Compleanno: "Nelle richieste potete scrivere chi festeggia e se volete una candelina sul dolce.", Anniversario: "Nelle richieste potete chiedere un tavolo appartato o un brindisi all’arrivo.", Lavoro: "Nelle richieste potete indicare i tempi da rispettare e come preferite il conto.", "Altra occasione": "Raccontateci l’occasione nelle richieste." };
  const dettagli = () => {
    $(".gruppo", modulo).hidden = !gruppo();
    $("#d-occasione").textContent = IDEE[scelto("occasione")] || "";
  };

  const frase = () => {
    if (!campi.data.value) return "";
    const data = new Date(`${campi.data.value}T12:00`).toLocaleDateString("it-IT", { weekday: "long", day: "numeric", month: "long" });
    const ora = scelto("ora"), n = numero();
    return `${data[0].toUpperCase()}${data.slice(1)}${ora ? `, ore ${ora}` : ""}, ${n === "1" ? "un ospite" : n ? `${n} ospiti` : "più di 8 ospiti"}, ${degustazione() ? "menu degustazione" : "alla carta"}.`;
  };
  const errore = (nome, testo = "") => {
    $(`#e-${nome}`).textContent = testo;
    const campo = nome === "ora" ? $("[name='ora']", modulo) && ore : campi[nome];
    if (campo) testo ? campo.setAttribute("aria-invalid", "true") : campo.removeAttribute("aria-invalid");
  };
  const orari = () => {
    const prima = scelto("ora"), chiuso = campi.data.value && giorno() === DATA.giornoChiuso;
    let slot = !campi.data.value || chiuso ? [] : giorno() === DATA.giornoPranzo ? DATA.pranzo : DATA.cena;
    if (campi.data.value === oggi) slot = slot.filter((t) => t > adesso.toTimeString().slice(0, 5));
    ore.replaceChildren(...(slot.length ? slot.map((t) => scelta("ora", t))
      : [nuovo("p", chiuso ? "Il lunedì siamo chiusi: scegliete un’altra data." : campi.data.value ? "Nessun orario disponibile." : "Scegliete prima la data.")]));
    const uguale = $(`[value="${prima}"]`, ore);
    if (uguale) uguale.checked = true;
  };
  orari();
  const scrivi = () => { biglietto.textContent = frase() || (degustazione() ? `Menu degustazione. ${invito}` : invito); };
  esperienza();
  dettagli();
  scrivi();
  campi.data.addEventListener("change", () => { orari(); errore("ora"); scrivi(); });
  modulo.addEventListener("input", (e) => {
    stato.textContent = "";
    if (e.target.name === "esperienza") {
      esperienza();
      try { history.replaceState(history.state, "", degustazione() ? "?esperienza=degustazione" : location.pathname); } catch { /* indirizzo non modificabile: la scelta resta nel modulo */ }
    }
    if (e.target.name === "ospiti") errore("gruppo");
    dettagli();
    if ($(`#e-${e.target.name}`)) errore(e.target.name);
    scrivi();
  });
  // Cellulari e fissi italiani, con o senza +39; numeri esteri con il prefisso
  const telefonoValido = (t) => {
    const n = t.replace(/[\s./()-]/g, "").replace(/^00/, "+");
    if (/^\+(?!39)/.test(n)) return /^\+[1-9]\d{7,14}$/.test(n);
    return /^(3[1-9]\d{7,8}|0[1-9]\d{4,9})$/.test(n.replace(/^\+39/, ""));
  };
  const mancanze = () => {
    const manca = {
      data: !campi.data.value ? "Scegliete una data." : campi.data.value < oggi ? "Scegliete una data futura." : campi.data.value > ultimoGiorno ? "Scegliete una data entro un anno da oggi." : giorno() === DATA.giornoChiuso ? "Il lunedì siamo chiusi: scegliete un’altra data." : "",
      ora: scelto("ora") ? "" : campi.data.value && $("input", ore) ? "Scegliete un orario." : "",
      gruppo: !gruppo() || (/^\d+$/.test(numero()) && +numero() >= 9 && +numero() <= MAX_GRUPPO) ? "" : +numero() >= 1 && +numero() <= 8 ? "Fino a 8 ospiti scegliete il numero qui sopra." : `Scrivete un numero da 9 a ${MAX_GRUPPO}.`,
      nome: /\p{L}.*\p{L}/u.test(campi.nome.value) ? "" : "Scrivete il vostro nome.",
      email: /^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/.test(campi.email.value.trim()) ? "" : "Scrivete un indirizzo email valido.",
      telefono: !campi.telefono.value.trim() ? "Scrivete un numero di telefono." : telefonoValido(campi.telefono.value) ? "" : "Controllate il numero, per esempio 333 000 0000. Dall’estero aggiungete il prefisso, con il +."
    };
    // Data futura ma senza più orari (oggi, a servizio finito)
    if (!manca.data && !manca.ora && !scelto("ora")) manca.data = "Per questa data non ci sono orari: sceglietene un’altra.";
    return manca;
  };
  const completo = () => !Object.values(mancanze()).some(Boolean);

  /* Riepilogo: prende il posto del modulo, che resta compilato. Il tasto Indietro del browser riporta al modulo */
  const riepilogo = $(".riepilogo"), passaggio = $(".passaggio", riepilogo), concludi = $(".concludi", riepilogo), uscita = $(".uscita", riepilogo);
  const invitoFinale = passaggio.textContent;
  const indirizzo = () => (degustazione() ? "?esperienza=degustazione" : location.pathname);
  const registra = (metodo, stato, url) => { try { history[metodo](stato, "", url); } catch { /* cronologia non disponibile: il passaggio funziona lo stesso */ } };
  // Nella cronologia solo data, ora, ospiti e occasione: nome e recapiti restano nel modulo
  const ricordo = () => ({ riepilogo: true, data: campi.data.value, ora: scelto("ora"), ospiti: scelto("ospiti"), gruppo: gruppo() ? numero() : "", occasione: scelto("occasione") });
  const fatto = (si) => {
    passaggio.textContent = si ? "La prova finisce qui. Nessuna richiesta è stata inviata e il tavolo non è prenotato." : invitoFinale;
    concludi.hidden = si;
    uscita.hidden = !si;
  };
  const riempi = () => {
    const data = new Date(`${campi.data.value}T12:00`).toLocaleDateString("it-IT", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    const voci = [
      ["Esperienza", degustazione() ? "Degustazione" : "Alla carta", degustazione() && $("[data-atti-prezzo]", modulo).textContent],
      ["Data", data[0].toUpperCase() + data.slice(1)],
      ["Ora", scelto("ora")],
      ["Ospiti", numero(), gruppo() && "Per i gruppi la conferma arriverebbe per telefono."],
      ["Occasione", scelto("occasione")],
      ["Nome", campi.nome.value.trim()],
      ["Recapiti", `${campi.email.value.trim()}\n${campi.telefono.value.trim()}`],
      ["Richieste", campi.note.value.trim()]
    ];
    $("dl", riepilogo).replaceChildren(...voci.filter(([, valore]) => valore).map(([nome, valore, nota]) => {
      const riga = nuovo("div"), dd = nuovo("dd", valore);
      if (nota) dd.append(nuovo("small", nota));
      riga.append(nuovo("dt", nome), dd);
      return riga;
    }));
  };
  const mostra = (si) => {
    if (si) { riempi(); fatto(false); }
    modulo.hidden = si;
    riepilogo.hidden = !si;
    (si ? $("h2", riepilogo) : $("[name='esperienza']:checked", modulo)).focus({ preventScroll: true });
    const inCima = () => scrollTo({ top: scrollY + modulo.parentElement.getBoundingClientRect().top - testata.offsetHeight, behavior: "instant" });
    inCima();
    requestAnimationFrame(inCima);
  };
  modulo.addEventListener("submit", (e) => {
    e.preventDefault();
    const manca = mancanze(), primo = Object.keys(manca).find((nome) => manca[nome]);
    Object.entries(manca).forEach(([nome, testo]) => errore(nome, testo));
    stato.textContent = primo ? "Controllate i campi evidenziati." : "";
    if (primo) return (primo === "ora" ? $("input", ore) : campi[primo]).focus();
    registra("pushState", ricordo(), `${indirizzo()}#riepilogo`);
    mostra(true);
  });
  $(".modifica", riepilogo).addEventListener("click", () => (history.state?.riepilogo ? history.back() : mostra(false)));
  concludi.addEventListener("click", () => { fatto(true); passaggio.focus({ preventScroll: true }); });
  // Avanti verso il riepilogo: si riscrive con i dati attuali, ma solo se il modulo è ancora completo
  const riapri = () => {
    const si = completo();
    registra("replaceState", si ? ricordo() : null, si ? `${indirizzo()}#riepilogo` : indirizzo());
    if (si || modulo.hidden) mostra(si);
  };
  addEventListener("popstate", (e) => {
    if (e.state?.riepilogo) riapri();
    else if (!location.hash && modulo.hidden) mostra(false);
  });
  // Pagina ricaricata sul riepilogo: data, ora, ospiti e occasione tornano dalla cronologia; se nome e recapiti mancano si riparte dal modulo
  addEventListener("pageshow", (e) => {
    const prima = history.state;
    dettagli(); // il browser può aver ripristinato le scelte senza avvisare
    scrivi();
    if (e.persisted || !prima?.riepilogo) return;
    campi.data.value = prima.data;
    orari();
    [["ora", prima.ora], ["ospiti", prima.ospiti], ["occasione", prima.occasione || ""]].forEach(([nome, valore]) => { const el = $(`[name="${nome}"][value="${valore}"]`, modulo); if (el) el.checked = true; });
    campi.gruppo.value = prima.gruppo || "";
    dettagli();
    scrivi();
    riapri();
  });
}

/* ---------- Domande: risposte a parole chiave ---------- */
const chat = $("#chat"), log = $(".log"), opener = $(".chat-open");
function say(text, who = "bot") {
  const p = nuovo("p", text, who);
  if (who === "bot" && text.includes("pagina Prenotazioni")) {
    const a = nuovo("a", "Vai al modulo");
    a.href = "prenotazioni.html";
    p.append(" ", a);
  }
  log.append(p);
  log.scrollTop = log.scrollHeight;
}
function answer(question) {
  const q = question.toLowerCase();
  if (/allerg|intoller|glutine|lattosio|celiac/.test(q)) return "Per allergie e intolleranze è necessario confermare gli ingredienti con il personale.";
  if (/prenot|tavolo|riserv/.test(q)) return "Potete compilare il modulo nella pagina Prenotazioni. È una demo: non invia richieste.";
  if (/orari|apert|aprite|chius|quando/.test(q)) return DATA.orari;
  if (/degustaz/.test(q)) return `Degustazione a € ${DATA.menu.Degustazione[0][1]}. ${DATA.menu.Degustazione[0][0]}.`;
  const course = Object.keys(DATA.menu).find((c) => q.includes(c.toLowerCase()));
  if (course) return DATA.menu[course].map((d) => `${d[0]} (€ ${d[1]})`).join("; ");
  if (/menu|menù|piatt|prezz|mangi/.test(q)) return "La carta comprende antipasti, primi, secondi, dolci e degustazione. Quale vi interessa?";
  if (/dove|indirizzo|telefono|contatt|email/.test(q)) return `${DATA.indirizzo}, ${DATA.telefono}, ${DATA.email} (recapiti di esempio).`;
  return "Non ho una risposta per questa domanda. Potete chiedere di menu, orari e prenotazioni.";
}
function ask(q) { say(q, "me"); say(answer(q)); }
function setChat(open) {
  chat.hidden = !open;
  radice.classList.toggle("chat-aperta", open);
  opener.setAttribute("aria-expanded", open);
  (open ? $(".ask input") : opener).focus();
}
say("Buonasera, posso aiutarvi con menu, orari o prenotazioni.");
opener.addEventListener("click", () => setChat(chat.hidden));
$(".chat-close").addEventListener("click", () => setChat(false));
$$(".quick button").forEach((b) => b.addEventListener("click", () => ask(b.textContent)));
$(".ask").addEventListener("submit", (e) => {
  e.preventDefault();
  const input = $("input", e.target);
  if (input.value.trim()) ask(input.value.trim());
  input.value = "";
});
addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !chat.hidden && !indice.open) setChat(false);
});

/* ---------- Luce e scorrimento ---------- */
const visti = new IntersectionObserver((voci) => voci.forEach((v) => {
  if (!v.isIntersecting) return;
  v.target.classList.add("in");
  visti.unobserve(v.target);
}), { threshold: 0.18 });
$$(".entra, .sale, .mappa").forEach((el) => visti.observe(el));

const apertura = $(".apertura"), palchi = $$(".atto"), parole = dichiarazione ? $$("span", dichiarazione) : [];
const toni = $$("[data-tono-sezione], .portata");
const tonoDi = (el) => el.dataset.tonoSezione || { secondi: "scuro", dolci: "sabbia" }[el.id] || "chiaro";
let guida = 0, ultimo = scrollY, attesa = false, attuale;
function aggiorna() {
  attesa = false;
  const y = scrollY, alto = innerHeight;
  if (Math.abs(y - ultimo) > 6) {
    radice.classList.toggle("giu", (y > ultimo || performance.now() < guida) && y > 160);
    ultimo = y;
  }
  // Nella seconda metà della pagina il fondo è quello del piè di pagina: niente rimbalzo chiaro sotto
  radice.classList.toggle("fine", y > (radice.scrollHeight - alto) / 2);
  // La testata prende il tono della sezione che le passa sotto
  const sotto = toni.filter((s) => s.getBoundingClientRect().top < 64).at(-1);
  const tono = sotto ? tonoDi(sotto) : "chiaro";
  testata.dataset.tono = tono;
  if (tabs) {
    tabs.dataset.tono = tono;
    testata.style.setProperty("--fondo", tono === "sabbia" ? "var(--sabbia)" : "");
    const id = (sezioni.filter((s) => s.getBoundingClientRect().top < alto * 0.42).at(-1) || sezioni[0]).id;
    if (id !== attuale) {
      attuale = id;
      $$("a", tabs).forEach((a) => {
        const attivo = a.hash === `#${id}`;
        attivo ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current");
        if (attivo && tabs.scrollWidth > tabs.clientWidth) tabs.scrollTo({ left: a.offsetLeft - 20 });
      });
    }
  }
  if (fermo.matches) return;
  if (apertura && y < alto * 1.1) apertura.style.setProperty("--s", limita(y / alto).toFixed(3));
  if (dichiarazione) {
    const r = dichiarazione.getBoundingClientRect();
    const avanti = limita((alto * 0.86 - r.top) / (r.height + alto * 0.34)) * (parole.length + 4);
    parole.forEach((p, i) => p.style.setProperty("--o", limita(avanti - i, 0.2, 1).toFixed(2)));
  }
  palchi.forEach((p) => {
    const cima = p.getBoundingClientRect().top;
    if (cima < alto * 1.1 && cima > -p.offsetHeight) p.style.setProperty("--p", limita(1 - cima / (alto * 0.75)).toFixed(3));
  });
}
addEventListener("scroll", () => { if (!attesa) { attesa = true; requestAnimationFrame(aggiorna); } }, { passive: true });
addEventListener("resize", aggiorna);
addEventListener("scrollend", aggiorna);
// Safari può riportare la pagina in cima senza evento di scorrimento: all'arrivo la testata si ricontrolla da sola
let controllo;
function assesta() {
  clearInterval(controllo);
  const fine = performance.now() + 2000;
  controllo = setInterval(() => { aggiorna(); if (performance.now() > fine) clearInterval(controllo); }, 100);
}
["load", "pageshow"].forEach((e) => addEventListener(e, assesta));
// Già nella Home: il nome e la voce Home riportano in cima senza ricaricare
if (apertura) $$('a[href="index.html"]').forEach((a) => a.addEventListener("click", (e) => {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  if (indice.open) indice.close();
  if (e.detail) a.blur();
  scrollTo({ top: 0, behavior: fermo.matches ? "instant" : "smooth" });
  assesta();
}));
// Le sezioni della carta nascono da data.js: l'ancora va raggiunta dopo averle create
const arrivo = location.hash && document.getElementById(location.hash.slice(1));
if (arrivo && tabs) arrivo.scrollIntoView({ behavior: "instant" });
aggiorna();

/* ---------- La lampada nel piè di pagina ---------- */
const lampada = $(".lampada");
if (lampada) {
  const punta = (x, y) => { lampada.style.setProperty("--x", `${x}%`); lampada.style.setProperty("--y", `${(y * 0.0084).toFixed(3)}em`); };
  // Mouse: basta passarci sopra. Dito: tocco o trascinamento orizzontale (touch-action nel CSS)
  const segui = (e) => {
    const r = lampada.getBoundingClientRect();
    lampada.dataset.mano = "1";
    punta(limita((e.clientX - r.left) / r.width) * 100, limita((e.clientY - r.top) / r.height) * 100);
  };
  lampada.addEventListener("pointerdown", segui);
  lampada.addEventListener("pointermove", segui);
  new IntersectionObserver(([v], oss) => {
    if (!v.isIntersecting || fermo.matches) return;
    oss.disconnect();
    const inizio = performance.now();
    (function passa(t) {
      if (lampada.dataset.mano) return;
      const k = limita((t - inizio) / 3200), dolce = 1 - (1 - k) ** 3;
      punta(-15 + dolce * 65, 45);
      if (k < 1) requestAnimationFrame(passa);
    })(inizio);
  }, { threshold: 0.4 }).observe(lampada);
}

/* ---------- iPhone: con due dita si ingrandisce, ma non si rimpicciolisce oltre la pagina ---------- */
if ("ongesturestart" in window) {
  const ferma = (e) => { if (e.scale < 1 && e.cancelable && (window.visualViewport?.scale ?? 1) <= 1.01) e.preventDefault(); };
  document.addEventListener("touchmove", (e) => { if (e.touches.length > 1) ferma(e); }, { passive: false });
  document.addEventListener("gesturechange", ferma, { passive: false });
}
