"use strict";

// ---------- Configuration ----------
const LANGS = {
  zh: { label: "mandarin", tag: "中文", tts: "zh-CN" },
  hk: { label: "hakka (Singkawang)", tag: "客家", tts: null }, // aucune voix hakka n'existe : enregistrements
  ind: { label: "indonésien", tag: "ID", tts: "id-ID" },
};
const CATS = {
  salut: "Salutations", pron: "Pronoms", nomb: "Nombres", fam: "Famille",
  food: "Nourriture & marché", temps: "Temps", verb: "Verbes", phr: "Phrases utiles",
};
const KEY = "sticky.v1";
const DAY = 86400000;
const INTERVALS = [0, 1, 2, 4, 8, 16]; // jours avant la prochaine révision, par boîte (1 à 5)
const HKA = typeof HK_AUDIO === "object" ? HK_AUDIO : {}; // enregistrements hakka publiés (audio/hk/list.js)
const HKAI = typeof HK_AI_AUDIO === "object" ? HK_AI_AUDIO : {}; // voix IA approximative (audio/hk-ai/list.js)

// ---------- Sauvegarde (dans le navigateur) ----------
const DEFAULTS = { boxes: {}, best: 0, cat: "all", qlang: "mix", qdir: "fr2l", voice: {}, rate: 0.8, recMode: false };
const store = (() => {
  try { return Object.assign({}, DEFAULTS, JSON.parse(localStorage.getItem(KEY) || "{}")); }
  catch { return Object.assign({}, DEFAULTS); }
})();
function save() { localStorage.setItem(KEY, JSON.stringify(store)); updateStats(); }
const keyOf = c => c.cat + "|" + c.fr;
const slug = c => norm(c.cat + "-" + c.fr).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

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
function norm(s) { return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(); }
const deck = () => store.cat === "all" ? VOCAB : VOCAB.filter(c => c.cat === store.cat);
let currentTab = "learn";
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
function toast(msg) {
  document.querySelectorAll(".toast").forEach(t => t.remove());
  const t = el("div", { class: "toast", onclick: () => t.remove() }, msg);
  document.body.append(t);
  setTimeout(() => t.remove(), 6000);
}

// ---------- Voix du téléphone (mandarin, indonésien) ----------
const canSpeak = "speechSynthesis" in window;
const SAMPLES = { "zh-CN": "你好，我在学中文。", "id-ID": "Halo, saya sedang belajar bahasa Indonesia." };
const VOICE_HELP = {
  "zh-CN": "Réglages › Accessibilité › Contenu énoncé › Voix › Chinois (Chine continentale) › Tingting",
  "id-ID": "Réglages › Accessibilité › Contenu énoncé › Voix › Indonésien › Damayanti",
};
// Voix connues et fiables, dans l'ordre de préférence
const PREFERRED = {
  "zh-CN": [/ting-?ting/i, /li-?mu/i, /yu-?shu/i, /xiaoxiao|huihui|yaoyao|kangkang/i, /mei-?jia/i],
  "id-ID": [/damayanti/i, /gadis|ardi|andika/i],
};
// Voix « fantaisie » d'Apple : à éviter par défaut
const NOVELTY = /eddy|flo\b|grandma|grandpa|reed|rocko|sandy|shelley|albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|fred|junior|kathy|ralph/i;
let voices = [];
function loadVoices() {
  voices = canSpeak ? speechSynthesis.getVoices() : [];
  if (currentTab === "about") viewAbout();
}
const langOf = v => v.lang.replace("_", "-").toLowerCase();
function voicesFor(tts) {
  return voices.filter(v => {
    const l = langOf(v);
    return tts === "zh-CN"
      ? /^(zh-cn|zh-tw|cmn|zh-hans|zh-hant-tw|zh$)/.test(l) // mandarin (pas le cantonais zh-HK)
      : l === "id" || l.startsWith("id-") || l.startsWith("in-");
  });
}
function bestVoice(tts) {
  const list = voicesFor(tts);
  if (!list.length) return null;
  const saved = list.find(v => v.voiceURI === store.voice[tts]);
  if (saved) return saved;
  for (const re of PREFERRED[tts] || []) { const v = list.find(v => re.test(v.name)); if (v) return v; }
  return list.find(v => v.localService && !NOVELTY.test(v.name)) || list.find(v => !NOVELTY.test(v.name)) || list[0];
}
function speak(text, tts) {
  if (!canSpeak || !tts) return;
  if (!voices.length) voices = speechSynthesis.getVoices();
  const v = bestVoice(tts);
  if (!v && voices.length) {
    // Pas de bonne voix : on ne lit pas avec une voix d'une autre langue (mauvaise prononciation)
    toast(`Pas de voix ${tts === "zh-CN" ? "chinoise" : "indonésienne"} sur ce téléphone. Installez-la : ${VOICE_HELP[tts]}. Puis fermez et rouvrez l'app.`);
    return;
  }
  player.pause();
  if (speechSynthesis.speaking || speechSynthesis.pending) speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text.replace(/[…/]/g, " "));
  if (v) { u.voice = v; u.lang = v.lang; } else u.lang = tts;
  u.rate = Number(store.rate) || 0.8;
  window._utterance = u; // garde une référence (sinon certains navigateurs coupent le son)
  speechSynthesis.speak(u);
}

// ---------- Hakka : enregistrements (vraie voix) ----------
const player = new Audio();
const hkUrls = new Map(); // enregistrements faits sur ce téléphone
const DB = (() => {
  let p;
  return () => p || (p = new Promise((res, rej) => {
    const r = indexedDB.open("sticky-audio", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("hk");
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  }));
})();
async function idb(mode, fn) {
  const db = await DB();
  return new Promise((res, rej) => {
    const tx = db.transaction("hk", mode);
    const req = fn(tx.objectStore("hk"));
    tx.oncomplete = () => res(req && req.result);
    tx.onerror = () => rej(tx.error);
  });
}
const hkGet = k => idb("readonly", s => s.get(k));
const hkPut = (k, rec) => idb("readwrite", s => s.put(rec, k));
const hkDel = k => idb("readwrite", s => s.delete(k));
const hkKeys = () => idb("readonly", s => s.getAllKeys());
function setLocalUrl(k, blob) {
  if (hkUrls.has(k)) URL.revokeObjectURL(hkUrls.get(k));
  hkUrls.set(k, URL.createObjectURL(blob));
}
// Priorité : enregistrement du téléphone > enregistrement publié > voix IA approximative
const hkUrl = c => hkUrls.get(slug(c)) || (HKA[slug(c)] ? "audio/hk/" + HKA[slug(c)] : null);
const hkAiUrl = c => HKAI[slug(c)] ? "audio/hk-ai/" + HKAI[slug(c)] : null;
let aiWarned = false;
function playHk(c) {
  let url = hkUrl(c);
  if (!url) {
    url = hkAiUrl(c);
    if (url && !aiWarned) {
      aiWarned = true;
      toast("🤖 Voix IA approximative : hakka générique, pas de Singkawang. Les tons peuvent être faux. Une vraie voix enregistrée est meilleure.");
    }
  }
  if (!url) return;
  if (canSpeak) speechSynthesis.cancel();
  player.src = url;
  player.play().catch(() => toast("Lecture impossible. Vérifiez le volume."));
}

const canRecord = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
let rec = null;
async function toggleRec(c) {
  if (rec) { if (rec.mr.state === "recording") rec.mr.stop(); return; }
  let stream;
  try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
  catch { toast("Micro refusé. Autorisez le micro : Réglages › Safari › Micro."); return; }
  const type = ["audio/mp4", "audio/webm;codecs=opus", "audio/webm"].find(t => MediaRecorder.isTypeSupported(t));
  const mr = new MediaRecorder(stream, type ? { mimeType: type } : undefined);
  const chunks = [];
  const k = slug(c);
  mr.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
  mr.onstop = async () => {
    stream.getTracks().forEach(t => t.stop());
    if (rec) clearTimeout(rec.timer);
    rec = null;
    const blob = new Blob(chunks, { type: (mr.mimeType || type || "audio/mp4").split(";")[0] });
    if (blob.size) setLocalUrl(k, blob);
    redrawHk(c);
    if (blob.size) {
      try { await hkPut(k, { type: blob.type, data: await blob.arrayBuffer() }); }
      catch { toast("Enregistrement non sauvegardé (stockage plein ?)."); }
    }
  };
  rec = { k, mr, timer: setTimeout(() => { if (mr.state === "recording") mr.stop(); }, 6000) };
  mr.start();
  redrawHk(c);
}
function redrawHk(c) {
  document.querySelectorAll(`.line.hk[data-k="${slug(c)}"]`).forEach(n => n.replaceWith(langLine(c, "hk")));
}
function deleteBtn(c) {
  let armed = false;
  const b = el("button", {
    class: "say", "aria-label": "Supprimer l'enregistrement",
    onclick: async e => {
      e.stopPropagation();
      if (!armed) { armed = true; b.textContent = "❓"; setTimeout(() => { armed = false; b.textContent = "🗑"; }, 2500); return; }
      const k = slug(c);
      await hkDel(k);
      URL.revokeObjectURL(hkUrls.get(k));
      hkUrls.delete(k);
      redrawHk(c);
    },
  }, "🗑");
  return b;
}
async function exportHk() {
  const files = [];
  for (const k of hkUrls.keys()) {
    const r = await hkGet(k);
    if (!r) continue;
    const ext = r.type.includes("mp4") ? "m4a" : r.type.includes("webm") ? "webm" : r.type.includes("mpeg") ? "mp3" : "audio";
    files.push(new File([r.data], `${k}.${ext}`, { type: r.type }));
  }
  if (!files.length) { toast("Aucun enregistrement à exporter."); return; }
  if (navigator.canShare && navigator.canShare({ files })) {
    try { await navigator.share({ files, title: "Sticky – enregistrements hakka" }); } catch { /* annulé */ }
  } else {
    for (const f of files) {
      const a = el("a", { href: URL.createObjectURL(f), download: f.name });
      document.body.append(a); a.click(); a.remove();
    }
  }
}

// ---------- Affichage d'un mot ----------
function sayBtn(onTap) {
  return el("button", { class: "say", "aria-label": "Écouter", onclick: e => { e.stopPropagation(); onTap(); } }, "🔊");
}
function audioBtn(c, l) {
  if (l === "hk") {
    if (hkUrl(c)) return sayBtn(() => playHk(c));
    if (hkAiUrl(c)) {
      return el("button", { class: "say ai", "aria-label": "Écouter (voix IA approximative)", onclick: e => { e.stopPropagation(); playHk(c); } }, "🤖");
    }
    return null;
  }
  return canSpeak ? sayBtn(() => speak(l === "zh" ? c.zh : c.ind, LANGS[l].tts)) : null;
}
function playWord(c, l) {
  if (l === "hk") playHk(c);
  else speak(l === "zh" ? c.zh : c.ind, LANGS[l].tts);
}
function hkButtons(c) {
  const out = [audioBtn(c, "hk")];
  if (store.recMode && canRecord && currentTab === "learn") {
    const k = slug(c);
    const live = rec && rec.k === k;
    out.push(el("button", {
      class: "say mic" + (live ? " live" : ""), "aria-label": live ? "Arrêter" : "Enregistrer",
      onclick: e => { e.stopPropagation(); toggleRec(c); },
    }, live ? "⏹" : "🎙"));
    if (hkUrls.has(k) && !live) out.push(deleteBtn(c));
  }
  return out;
}
function langLine(c, l) {
  if (l === "zh") {
    return el("div", { class: "line zh" },
      el("span", { class: "tag" }, LANGS.zh.tag),
      el("div", { class: "txt" }, el("span", { class: "han" }, c.zh), el("span", { class: "rom" }, c.py)),
      audioBtn(c, "zh"));
  }
  if (l === "hk") {
    return el("div", { class: "line hk", "data-k": slug(c) },
      el("span", { class: "tag" }, LANGS.hk.tag),
      el("div", { class: "txt" },
        el("span", { class: "main" }, c.hk),
        el("span", { class: "rom" }, c.hkh),
        c.ok ? null : el("span", { class: "warn", title: "Forme non vérifiée par un locuteur de Singkawang" }, "à vérifier")),
      hkButtons(c));
  }
  return el("div", { class: "line ind" },
    el("span", { class: "tag" }, LANGS.ind.tag),
    el("div", { class: "txt" }, el("span", { class: "main" }, c.ind)),
    audioBtn(c, "ind"));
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
  v.append(catChips(viewLearn));
  if (canRecord) {
    v.append(el("button", {
      class: "rectoggle" + (store.recMode ? " on" : ""),
      onclick: () => { store.recMode = !store.recMode; save(); viewLearn(); },
    }, store.recMode ? "🎙 Mode enregistrement hakka : ACTIF (toucher pour quitter)" : "🎙 Enregistrer le hakka"));
    if (store.recMode) {
      v.append(el("p", { class: "hint" }, "Touchez 🎙, dites le mot hakka, touchez ⏹ (arrêt automatique après 6 s). 🔊 pour réécouter, 🗑 deux fois pour effacer."));
    }
  }
  v.append(q, list);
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
        audioBtn(c, l));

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
        playWord(c, l);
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
function voiceSection(tts, label) {
  const wrap = el("div", { class: "voice" }, el("h4", {}, label));
  if (!canSpeak) { wrap.append(el("p", {}, "Ce navigateur ne sait pas lire à voix haute.")); return wrap; }
  const list = voicesFor(tts);
  if (!list.length) {
    wrap.append(el("p", { class: "warnbox" },
      voices.length ? `❌ Aucune voix ${label.toLowerCase()} sur ce téléphone. ` : "Chargement des voix… ",
      `Installez-la (gratuit) : ${VOICE_HELP[tts]}. Puis fermez et rouvrez l'app.`));
    return wrap;
  }
  const cur = bestVoice(tts);
  const s = el("select", { onchange: e => { store.voice[tts] = e.target.value; save(); } });
  for (const v of list) {
    s.append(el("option", { value: v.voiceURI, selected: v === cur ? "" : false }, `${v.name} (${v.lang})`));
  }
  wrap.append(
    el("p", { class: "okbox" }, `✅ ${list.length} voix trouvée(s). Si le son est mauvais, choisissez une autre voix.`),
    el("div", { class: "row" }, s, el("button", { class: "test", onclick: () => speak(SAMPLES[tts], tts) }, "▶ Tester")));
  return wrap;
}

function viewAbout() {
  const v = $view();
  let armed = false;
  const reset = el("button", {
    class: "danger",
    onclick: () => {
      if (!armed) { armed = true; reset.textContent = "Touchez encore pour confirmer"; return; }
      store.boxes = {}; store.best = 0; save(); session = null; resetQuiz();
      reset.textContent = "Progression effacée";
    },
  }, "Effacer ma progression");
  const rate = el("select", { onchange: e => { store.rate = Number(e.target.value); save(); } });
  for (const [k, label] of [["0.6", "Vitesse : lente"], ["0.8", "Vitesse : normale"], ["1", "Vitesse : rapide"]]) {
    rate.append(el("option", { value: k, selected: String(store.rate) === k ? "" : false }, label));
  }
  const unverified = VOCAB.filter(c => !c.ok).length;
  v.append(
    el("article", { class: "card prose" },
      el("h3", {}, "🔊 Le son"),
      el("p", {}, "Le mandarin et l'indonésien sont lus par les voix de l'iPhone. Il faut la bonne voix pour chaque langue. Sans elle, l'iPhone lit avec la voix française : la prononciation est fausse, ou il n'y a pas de son."),
      voiceSection("zh-CN", "Chinois"),
      voiceSection("id-ID", "Indonésien"),
      rate),
    el("article", { class: "card prose" },
      el("h3", {}, "🎙 Le son du hakka"),
      el("p", {}, "Aucune voix de synthèse n'existe pour le hakka. Une voix d'une autre langue apprendrait une fausse prononciation. Il faut donc enregistrer une vraie voix, par exemple un locuteur de Singkawang."),
      el("p", {}, "Dans Apprendre, touchez « 🎙 Enregistrer le hakka », puis 🎙 à côté de chaque mot."),
      el("p", {}, `${hkUrls.size} enregistrement(s) sur ce téléphone · ${Object.keys(HKA).length} dans l'app · ${Object.keys(HKAI).length} son(s) 🤖 voix IA approximative.`),
      el("p", {}, "🤖 = voix IA (modèle Meta MMS « hak ») : hakka générique, pas de Singkawang, tons souvent faux. Utile pour dépanner seulement. Un vrai enregistrement la remplace."),
      el("p", {}, "Pour les garder et les entendre sur tous les appareils : exportez-les, puis ajoutez les fichiers au dossier audio/hk sur GitHub."),
      canRecord ? el("button", { class: "secondary", onclick: exportHk }, "📤 Exporter mes enregistrements") : el("p", { class: "warnbox" }, "Ce navigateur ne peut pas enregistrer.")),
    el("article", { class: "card prose" },
      el("h3", {}, "Comment utiliser Sticky"),
      el("p", {}, "📖 Apprendre : chaque mot en mandarin, en hakka de Singkawang et en indonésien."),
      el("p", {}, "❓ Quiz : choisissez la langue et le sens. « Les 3 langues » mélange tout."),
      el("p", {}, "🔁 Révision : cartes à retourner. « Je savais » fait monter la carte de boîte (révision plus tard). « À revoir » la remet en boîte 1."),
      el("h3", {}, "Installer sur l'iPhone"),
      el("p", {}, "Dans Safari, touchez Partager, puis « Sur l'écran d'accueil »."),
      el("h3", {}, "⚠️ Hakka de Singkawang"),
      el("p", {}, `${unverified} forme(s) hakka sur ${VOCAB.length} ne sont pas vérifiées. La romanisation est simplifiée, sans tons. Faites-les relire par un locuteur de Singkawang, puis corrigez le fichier vocab.js sur GitHub.`),
      reset));
}

// ---------- Démarrage ----------
const VIEWS = { learn: viewLearn, quiz: viewQuiz, review: viewReview, about: viewAbout };
document.querySelectorAll(".tabs button").forEach(b => b.addEventListener("click", () => {
  document.querySelectorAll(".tabs button").forEach(x => x.classList.toggle("active", x === b));
  currentTab = b.dataset.tab;
  VIEWS[currentTab]();
}));
if (canSpeak) {
  voices = speechSynthesis.getVoices();
  speechSynthesis.onvoiceschanged = loadVoices;
}
updateStats();
viewLearn();
// Les enregistrements hakka se chargent après l'affichage (la page ne doit jamais attendre le stockage)
(async () => {
  try {
    const keys = await hkKeys();
    for (const k of keys) {
      const r = await hkGet(k);
      if (r) setLocalUrl(k, new Blob([r.data], { type: r.type }));
    }
    if (!keys.length) return;
    const bySlug = new Map(VOCAB.map(c => [slug(c), c]));
    document.querySelectorAll(".line.hk[data-k]").forEach(n => {
      const c = bySlug.get(n.dataset.k);
      if (c) n.replaceWith(langLine(c, "hk"));
    });
  } catch { /* stockage indisponible (navigation privée) */ }
})();
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
