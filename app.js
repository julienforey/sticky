"use strict";

// ---------- Configuration ----------
const LANGS = {
  zh: { label: "mandarin", tag: "中文", tts: "zh-CN" },
  hk: { label: "hakka (Singkawang)", tag: "客家", tts: null }, // pas de voix hakka dans iOS
  ind: { label: "indonésien", tag: "ID", tts: "id-ID" },
};
const CATS = {
  salut: "Salutations", pron: "Pronoms", nomb: "Nombres", fam: "Famille",
  food: "Nourriture & marché", temps: "Temps", verb: "Verbes", phr: "Phrases utiles",
};
const KEY = "sticky.v1";
const DAY = 86400000;
const INTERVALS = [0, 1, 2, 4, 8, 16]; // jours avant la prochaine révision, par boîte (1 à 5)

// ---------- Sauvegarde (dans le navigateur) ----------
const DEFAULTS = { boxes: {}, best: 0, cat: "all", qlang: "mix", qdir: "fr2l" };
const store = (() => {
  try { return Object.assign({}, DEFAULTS, JSON.parse(localStorage.getItem(KEY) || "{}")); }
  catch { return Object.assign({}, DEFAULTS); }
})();
function save() { localStorage.setItem(KEY, JSON.stringify(store)); updateStats(); }
const keyOf = c => c.cat + "|" + c.fr;

// ---------- Petits outils ----------
function el(tag, props, ...kids) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (k === "class") n.className = v;
    else if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
    else if (v !== false && v != null) n.setAttribute(k, v);
  }
  for (const k of kids.flat()) {
    if (k == null || k === false) continue;
    n.append(k.nodeType ? k : document.createTextNode(String(k)));
  }
  return n;
}
const pick = a => a[Math.floor(Math.random() * a.length)];
function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
const norm = s => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const deck = () => store.cat === "all" ? VOCAB : VOCAB.filter(c => c.cat === store.cat);
function $view() {
  const v = document.getElementById("view");
  v.replaceChildren();
  window.scrollTo(0, 0);
  return v;
}
function updateStats() {
  const n = Object.values(store.boxes).filter(s => s.b >= 4).length;
  document.getElementById("stats").textContent = `${n}/${VOCAB.length} acquis`;
}

// ---------- Voix (synthèse vocale du téléphone) ----------
const canSpeak = "speechSynthesis" in window;
function speak(text, lang) {
  if (!canSpeak || !lang) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text.replace(/[…/]/g, " "));
  u.lang = lang;
  u.rate = 0.8;
  const want = lang.toLowerCase();
  const voice = speechSynthesis.getVoices().find(v => v.lang.replace("_", "-").toLowerCase().startsWith(want));
  if (voice) u.voice = voice;
  speechSynthesis.speak(u);
}
function speakBtn(text, lang) {
  if (!canSpeak || !lang) return null;
  return el("button", { class: "say", "aria-label": "Écouter", onclick: e => { e.stopPropagation(); speak(text, lang); } }, "🔊");
}

// ---------- Affichage d'un mot ----------
function langLine(c, l) {
  if (l === "zh") {
    return el("div", { class: "line zh" },
      el("span", { class: "tag" }, LANGS.zh.tag),
      el("div", { class: "txt" }, el("span", { class: "han" }, c.zh), el("span", { class: "rom" }, c.py)),
      speakBtn(c.zh, "zh-CN"));
  }
  if (l === "hk") {
    return el("div", { class: "line hk" },
      el("span", { class: "tag" }, LANGS.hk.tag),
      el("div", { class: "txt" },
        el("span", { class: "main" }, c.hk),
        el("span", { class: "rom" }, c.hkh),
        c.ok ? null : el("span", { class: "warn", title: "Forme non vérifiée par un locuteur de Singkawang" }, "à vérifier")));
  }
  return el("div", { class: "line ind" },
    el("span", { class: "tag" }, LANGS.ind.tag),
    el("div", { class: "txt" }, el("span", { class: "main" }, c.ind)),
    speakBtn(c.ind, "id-ID"));
}
const cardView = c => el("article", { class: "card" }, el("h3", {}, c.fr), langLine(c, "zh"), langLine(c, "hk"), langLine(c, "ind"));

function catChips(onChange) {
  const wrap = el("div", { class: "chips" });
  for (const [k, label] of [["all", "Tout"], ...Object.entries(CATS)]) {
    wrap.append(el("button", {
      class: "chip" + (store.cat === k ? " on" : ""),
      onclick: () => { store.cat = k; save(); onChange(); },
    }, label));
  }
  return wrap;
}

// ---------- Onglet Apprendre ----------
function viewLearn() {
  const v = $view();
  const q = el("input", { type: "search", class: "search", placeholder: "Chercher : français, 中文, pinyin, hakka, indo…" });
  const list = el("div", { class: "list" });
  const draw = () => {
    list.replaceChildren();
    const s = norm(q.value.trim());
    for (const c of deck()) {
      if (!s || norm([c.fr, c.zh, c.py, c.hk, c.hkh, c.ind].join(" ")).includes(s)) list.append(cardView(c));
    }
    if (!list.children.length) list.append(el("p", { class: "empty" }, "Aucun résultat."));
  };
  q.addEventListener("input", draw);
  v.append(catChips(viewLearn), q, list);
  draw();
}

// ---------- Onglet Quiz ----------
const quiz = { score: 0, total: 0, streak: 0 };
const resetQuiz = () => { quiz.score = quiz.total = quiz.streak = 0; };
function shownText(c, l) { return l === "zh" ? `${c.zh}  ${c.py}` : l === "hk" ? c.hk : c.ind; }

function viewQuiz() {
  const v = $view();
  const select = (key, opts) => {
    const s = el("select", { onchange: e => { store[key] = e.target.value; save(); resetQuiz(); viewQuiz(); } });
    for (const [k, label] of opts) s.append(el("option", { value: k, selected: store[key] === k ? "" : false }, label));
    return s;
  };
  v.append(
    el("div", { class: "row" },
      select("qlang", [["mix", "Les 3 langues"], ["zh", "Mandarin"], ["hk", "Hakka"], ["ind", "Indonésien"]]),
      select("qdir", [["fr2l", "FR → langue"], ["l2fr", "Langue → FR"]])),
    catChips(() => { resetQuiz(); viewQuiz(); }));

  const pool = deck();
  if (pool.length < 4) { v.append(el("p", { class: "empty" }, "Pas assez de mots dans cette catégorie.")); return; }

  const c = pick(pool);
  const l = store.qlang === "mix" ? pick(["zh", "hk", "ind"]) : store.qlang;
  const fr2l = store.qdir === "fr2l";
  const show = x => fr2l ? shownText(x, l) : x.fr;

  // 1 bonne réponse + 3 mauvaises, toutes différentes à l'écran
  const opts = [c];
  const seen = new Set([show(c)]);
  for (const x of shuffle(pool.slice())) {
    if (opts.length >= 4) break;
    const t = show(x);
    if (!seen.has(t)) { seen.add(t); opts.push(x); }
  }
  shuffle(opts);

  const word = l === "zh" ? c.zh : l === "hk" ? c.hk : c.ind;
  const prompt = fr2l
    ? el("div", { class: "prompt" }, el("small", {}, `Comment dit-on en ${LANGS[l].label} :`), el("strong", {}, c.fr))
    : el("div", { class: "prompt" },
        el("small", {}, `En ${LANGS[l].label}, que veut dire :`),
        el("strong", {}, word),
        l === "zh" ? el("span", { class: "rom" }, c.py) : null,
        speakBtn(word, LANGS[l].tts));

  const score = el("p", { class: "score" });
  const drawScore = () => { score.textContent = `Score ${quiz.score}/${quiz.total} · série ${quiz.streak} · record ${store.best}`; };
  drawScore();

  const box = el("div", { class: "opts" });
  const after = el("div", { class: "after" });
  let done = false;
  opts.forEach(o => {
    const b = el("button", {
      class: "opt",
      onclick: () => {
        if (done) return;
        done = true;
        const ok = o === c;
        quiz.total++;
        if (ok) {
          quiz.score++; quiz.streak++;
          if (quiz.streak > store.best) { store.best = quiz.streak; save(); }
        } else {
          quiz.streak = 0;
          box.children[opts.indexOf(c)].classList.add("good");
        }
        b.classList.add(ok ? "good" : "bad");
        drawScore();
        if (LANGS[l].tts) speak(word, LANGS[l].tts);
        after.append(cardView(c), el("button", { class: "primary", onclick: viewQuiz }, "Suivant →"));
      },
    }, show(o));
    box.append(b);
  });
  v.append(score, prompt, box, after);
}

// ---------- Onglet Révision (cartes, méthode Leitner) ----------
let session = null;
function startSession(force) {
  const now = Date.now();
  const pool = deck();
  const st = c => store.boxes[keyOf(c)];
  const due = pool.filter(c => st(c) && st(c).due <= now).sort((a, b) => st(a).b - st(b).b);
  const fresh = pool.filter(c => !st(c));
  let q = due.concat(fresh.slice(0, Math.max(0, 15 - due.length))).slice(0, 20);
  if (!q.length && force) q = shuffle(pool.slice()).slice(0, 10);
  session = { q, done: 0, ok: 0 };
}

function viewReview() {
  const v = $view();
  v.append(catChips(() => { session = null; viewReview(); }));
  if (!session) startSession(false);

  const boxes = [0, 0, 0, 0, 0];
  for (const c of deck()) { const s = store.boxes[keyOf(c)]; if (s) boxes[s.b - 1]++; }
  v.append(el("div", { class: "boxes" },
    boxes.map((n, i) => el("div", { class: "bx" }, el("b", {}, n), el("small", {}, `boîte ${i + 1}`)))));

  if (!session.q.length) {
    v.append(
      el("p", { class: "empty" }, session.done
        ? `Session terminée : ${session.ok} carte(s) sue(s) en ${session.done} essai(s). 👏`
        : "Rien à réviser pour l'instant. Revenez demain !"),
      el("button", { class: "primary", onclick: () => { startSession(true); viewReview(); } }, "Nouvelle session"));
    return;
  }

  const c = session.q[0];
  const card = el("article", { class: "card flash" },
    el("small", { class: "muted" }, `${session.q.length} carte(s) restante(s)`),
    el("h3", {}, c.fr));
  const grade = ok => {
    const k = keyOf(c);
    const s = store.boxes[k] || { b: 0 };
    if (ok) {
      s.b = Math.min(5, s.b + 1);
      s.due = Date.now() + INTERVALS[s.b] * DAY;
      session.ok++;
      session.q.shift();
    } else {
      s.b = 1;
      s.due = Date.now();
      session.q.push(session.q.shift()); // revient en fin de session
    }
    store.boxes[k] = s;
    session.done++;
    save();
    viewReview();
  };
  const reveal = el("button", {
    class: "primary",
    onclick: () => {
      reveal.remove();
      card.append(langLine(c, "zh"), langLine(c, "hk"), langLine(c, "ind"));
      v.append(el("div", { class: "row grade" },
        el("button", { class: "bad", onclick: () => grade(false) }, "✗ À revoir"),
        el("button", { class: "good", onclick: () => grade(true) }, "✓ Je savais")));
    },
  }, "Montrer la réponse");
  v.append(card, reveal);
}

// ---------- Onglet Infos ----------
function viewAbout() {
  const v = $view();
  let armed = false;
  const reset = el("button", {
    class: "bad",
    onclick: () => {
      if (!armed) { armed = true; reset.textContent = "Touchez encore pour confirmer"; return; }
      store.boxes = {}; store.best = 0; save(); session = null; resetQuiz();
      reset.textContent = "Progression effacée";
    },
  }, "Effacer ma progression");
  const unverified = VOCAB.filter(c => !c.ok).length;
  v.append(el("article", { class: "card prose" },
    el("h3", {}, "Comment utiliser Sticky"),
    el("p", {}, "📖 Apprendre : chaque mot en mandarin, en hakka de Singkawang et en indonésien. Touchez 🔊 pour écouter."),
    el("p", {}, "❓ Quiz : choisissez la langue et le sens. « Les 3 langues » mélange tout."),
    el("p", {}, "🔁 Révision : cartes à retourner. « Je savais » fait monter la carte de boîte (révision plus tard). « À revoir » la remet en boîte 1."),
    el("h3", {}, "Installer sur l'iPhone"),
    el("p", {}, "Ouvrez la page dans Safari, touchez Partager, puis « Sur l'écran d'accueil ». L'app marche ensuite comme une vraie app, même sans réseau."),
    el("h3", {}, "Le son"),
    el("p", {}, "La voix vient de l'iPhone. Pour une meilleure voix : Réglages › Accessibilité › Contenu énoncé › Voix, puis téléchargez une voix chinoise et une voix indonésienne. Il n'existe pas de voix hakka : pas de son pour le hakka."),
    el("h3", {}, "⚠️ Hakka de Singkawang"),
    el("p", {}, `${unverified} forme(s) hakka sur ${VOCAB.length} ne sont pas vérifiées. La romanisation est simplifiée, sans tons. Faites-les relire par un locuteur de Singkawang, puis corrigez le fichier vocab.js sur GitHub.`),
    reset));
}

// ---------- Démarrage ----------
const VIEWS = { learn: viewLearn, quiz: viewQuiz, review: viewReview, about: viewAbout };
document.querySelectorAll(".tabs button").forEach(b => b.addEventListener("click", () => {
  document.querySelectorAll(".tabs button").forEach(x => x.classList.toggle("active", x === b));
  VIEWS[b.dataset.tab]();
}));
if (canSpeak) speechSynthesis.getVoices(); // charge la liste des voix
updateStats();
viewLearn();
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
