// Modificate qui piatti, prezzi, foto, orari e recapiti: li usano sito e chatbot.
// Poi lanciate "node strumenti/carta.mjs": riscrive la carta che si legge senza JavaScript in menu.html.
const DATA = {
  // [nome, prezzo, codice foto, descrizione, allergeni]
  // Gli allergeni sono di esempio: prima di un uso reale vanno verificati sulle ricette.
  menu: {
    Antipasti: [
      ["Capesante, topinambur e limone", 26, "d1", "Scottate appena, su crema di topinambur, con scorza di limone", ["molluschi", "latte"]],
      ["Battuta di Fassona, nocciola e tartufo nero", 28, "d2", "Tagliata al coltello, con nocciola tostata e tartufo nero a lamelle", ["frutta a guscio"]],
      ["Carciofo, pecorino e menta", 22, "d3", "Brasato intero, con pecorino e foglie di menta fresca", ["latte"]]
    ],
    Primi: [
      ["Risotto allo zafferano e midollo", 30, "d4", "Mantecato lentamente e servito con midollo arrostito", ["latte", "solfiti"]],
      ["Ravioli di zucca, burro nocciola e salvia", 26, "d5", "Sfoglia tirata a mano, zucca al forno, burro nocciola e salvia", ["glutine", "uova", "latte"]],
      ["Spaghettoni, ricci di mare e agrumi", 34, "d6", "Ricci aggiunti a crudo, fuori dal fuoco, con scorza di agrumi", ["glutine"]]
    ],
    Secondi: [
      ["Branzino, finocchio e olive", 38, "d7", "Cotto sulla pelle, con finocchio crudo e olive nere", ["pesce"]],
      ["Guancia di vitello e sedano rapa", 36, "d8", "Brasata a lungo nel suo fondo, con crema di sedano rapa", ["latte", "sedano", "solfiti"]],
      ["Cavolfiore arrosto, mandorla e capperi", 28, "d9", "Arrostito intero, con salsa di mandorla e capperi", ["frutta a guscio"]]
    ],
    Dolci: [
      ["Tiramisù Atelier", 16, "d10", "Montato al momento, con cacao amaro", ["glutine", "uova", "latte"]],
      ["Cioccolato, sale e olio d’oliva", 18, "d11", "Fondente, con fiocchi di sale e olio d’oliva a crudo", ["uova", "soia", "latte"]],
      ["Pera, ricotta e miele", 15, "d12", "Pera cotta dolcemente, ricotta fresca e miele", ["latte"]]
    ],
    Degustazione: [["Cinque atti: capesante, risotto, ravioli, guancia e tiramisù (bevande escluse)", 110, "tavola"]]
  },
  // Ordine degli allergeni nel filtro della carta: compaiono solo quelli presenti nei piatti
  allergeni: ["glutine", "uova", "latte", "pesce", "molluschi", "frutta a guscio", "soia", "sedano", "solfiti"],
  // FOTO. Ogni immagine esiste in due misure: nome.webp (1300-2200 px) e nome-800.webp.
  // Per sostituirne una salvate i due file con lo stesso nome.
  // fuoco: il punto da tenere sempre visibile (orizzontale verticale).
  foto: {
    d1: { file: "images/luce/d1", fuoco: "50% 50%", alt: "Capesante scottate servite nella conchiglia" },
    d2: { file: "images/luce/d2", fuoco: "38% 60%", alt: "Battuta di manzo in una ciotola chiara, su fondo nero" },
    d3: { file: "images/luce/d3", fuoco: "50% 50%", alt: "Carciofi violetti su fondo scuro" },
    d4: { file: "images/luce/d4", fuoco: "50% 52%", alt: "Risotto mantecato in un piatto ovale" },
    d5: { file: "images/luce/d5", fuoco: "50% 54%", alt: "Ravioli tondi con burro e salvia" },
    d6: { file: "images/luce/d6", fuoco: "50% 60%", alt: "Ricci di mare aperti" },
    d7: { file: "images/luce/d7", fuoco: "50% 50%", alt: "Filetto di branzino con erbe fresche" },
    d8: { file: "images/luce/d8", fuoco: "50% 55%", alt: "Carne glassata nel suo fondo, su marmo nero" },
    d9: { file: "images/luce/d9", fuoco: "50% 55%", alt: "Cavolfiore intero arrostito" },
    d10: { file: "images/luce/d10", fuoco: "58% 45%", alt: "Tiramisù con cacao e scaglie di cioccolato" },
    d11: { file: "images/luce/d11", fuoco: "50% 58%", alt: "Tortino di cioccolato su un piatto bianco" },
    d12: { file: "images/luce/d12", fuoco: "35% 60%", alt: "Una pera nella luce del tardo pomeriggio" }
  },
  // Degustazione: foto di ogni atto e piatto della carta da cui prende la descrizione
  atti: [
    { file: "images/luce/atto1", fuoco: "50% 45%", piatto: "d1" },
    { file: "images/luce/atto2", fuoco: "50% 78%", piatto: "d4" },
    { file: "images/luce/atto3", fuoco: "55% 60%", piatto: "d5" },
    { file: "images/luce/atto4", fuoco: "50% 60%", piatto: "d8" },
    { file: "images/luce/atto5", fuoco: "50% 50%", piatto: "d10" }
  ],
  orari: "Martedì–sabato 19:30–23:00, domenica 12:30–15:00, lunedì chiuso.",
  giornoChiuso: 1, // 0 = domenica, 1 = lunedì
  giornoPranzo: 0,
  // Fasce prenotabili
  cena: ["19:30", "20:00", "20:30", "21:00", "21:30"],
  pranzo: ["12:30", "13:00", "13:30", "14:00"],
  indirizzo: "Via di Esempio 12, Milano",
  telefono: "+39 000 000 0000",
  email: "info@example.com"
};
