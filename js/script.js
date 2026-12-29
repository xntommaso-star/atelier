const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
document.documentElement.classList.add("js");

// Navigazione
const top_ = $(".top"), burger = $(".burger");
function setNav(open) {
  top_.classList.toggle("open", open);
  burger.setAttribute("aria-expanded", open);
  burger.textContent = open ? "Chiudi" : "Menu";
}
burger.addEventListener("click", () => setNav(!top_.classList.contains("open")));
$("#nav").addEventListener("click", (e) => e.target.closest("a") && setNav(false));
const onScroll = () => top_.classList.toggle("solid", scrollY > 40 || !$(".hero"));
addEventListener("scroll", onScroll, { passive: true });
onScroll();

// Menu interattivo
if ($("#dish-img")) {

const img = $("#dish-img");
function showDish(button, dish) {
  $$("#dishes button").forEach((b) => b.setAttribute("aria-pressed", b === button));
  img.src = `images/${dish[2]}.jpg`;
  img.alt = dish[0];
}
function showCourse(name) {
  $$(".tabs button").forEach((b) => b.setAttribute("aria-pressed", b.textContent === name));
  $("#dishes").replaceChildren(...DATA.menu[name].map((dish) => {
    const li = document.createElement("li"), b = document.createElement("button");
    b.type = "button";
    b.innerHTML = `<span>${dish[0]}</span><b>€ ${dish[1]}</b>`;
    b.addEventListener("click", () => showDish(b, dish));
    li.append(b);
    return li;
  }));
  showDish($("#dishes button"), DATA.menu[name][0]);
}
Object.keys(DATA.menu).forEach((name) => {
  const b = document.createElement("button");
  b.type = "button";
  b.textContent = name;
  b.addEventListener("click", () => showCourse(name));
  $(".tabs").append(b);
});
showCourse("Antipasti");
}

if ($("#info")) $("#info").innerHTML = `${DATA.indirizzo}<br><a href="tel:${DATA.telefono.replace(/ /g, "")}">${DATA.telefono}</a><br><a href="mailto:${DATA.email}">${DATA.email}</a><br><br>${DATA.orari}`;

// Gallery
if ($(".lightbox")) {

const box = $(".lightbox");
$$(".gallery button").forEach((b) => b.addEventListener("click", () => {
  const photo = b.querySelector("img");
  box.querySelector("img").src = photo.src;
  box.querySelector("img").alt = box.querySelector("p").textContent = photo.alt;
  box.showModal();
}));
box.addEventListener("click", (e) => (e.target === box || e.target.closest("button")) && box.close());
}

// Prenotazioni (demo)
if ($("#prenota form")) {

const form = $("#prenota form"), status = $(".status");
const fields = form.elements;
const now = new Date();
const today = new Date(now - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
fields.data.min = today;
form.noValidate = true;
const day = () => new Date(fields.data.value + "T12:00").getDay();
fields.data.addEventListener("change", () => {
  let slots = !fields.data.value || day() === DATA.giornoChiuso ? [] : day() === DATA.giornoPranzo ? DATA.pranzo : DATA.cena;
  if (fields.data.value === today) slots = slots.filter((t) => t > now.toTimeString().slice(0, 5));
  fields.ora.replaceChildren(new Option(slots.length ? "Scegli l’ora" : "Nessun orario disponibile", ""), ...slots.map((t) => new Option(t)));
});
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const wrong = [...fields].filter((f) => {
    if (!f.willValidate) return false;
    const bad = !f.checkValidity() || (f.required && !f.value.trim());
    f.setAttribute("aria-invalid", bad);
    return bad;
  });
  status.textContent = !wrong.length ? "I dati sono compilati correttamente. Nessuna prenotazione è stata inviata."
    : fields.data.value && day() === DATA.giornoChiuso ? "Il lunedì siamo chiusi: scegliete un’altra data."
    : "Controllate i campi evidenziati.";
  wrong[0]?.focus();
});
form.addEventListener("input", () => (status.textContent = ""));
}

// Chatbot a parole chiave
const chat = $("#chat"), log = $(".log"), opener = $(".chat-open");
function say(text, who = "bot") {
  const p = document.createElement("p");
  p.className = who;
  p.textContent = text;
  if (who === "bot" && text.includes("pagina Prenotazioni")) {
    const a = document.createElement("a");
    a.href = "prenotazioni.html";
    a.textContent = " Vai al modulo";
    p.append(a);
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
  opener.setAttribute("aria-expanded", open);
  (open ? $(".ask input") : opener).focus();
}
say("Buonasera, posso aiutarvi con menu, orari o prenotazioni.");
opener.addEventListener("click", () => setChat(chat.hidden));
$(".chat-close").addEventListener("click", () => setChat(false));
$$(".quick button").forEach((b) => b.addEventListener("click", () => ask(b.textContent)));
$(".ask").addEventListener("submit", (e) => {
  e.preventDefault();
  const input = e.target.querySelector("input");
  if (input.value.trim()) ask(input.value.trim());
  input.value = "";
});
addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  setNav(false);
  if (!chat.hidden) setChat(false);
});

// Comparsa allo scorrimento
const seen = new IntersectionObserver((list) => list.forEach((x) => x.isIntersecting && x.target.classList.add("in")), { threshold: 0.1 });
$$(".reveal").forEach((el) => seen.observe(el));
