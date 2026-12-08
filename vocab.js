// Vocabulaire de Sticky. Modifiez librement ce fichier.
// Champs : cat = catégorie, fr = français,
//          zh = mandarin (caractères simplifiés), py = pinyin,
//          hk = hakka de Singkawang (romanisation simplifiée, sans tons),
//          hkh = caractères hakka (aide pour vérifier avec un locuteur),
//          ind = indonésien,
//          ok = true quand un locuteur de Singkawang a validé la forme hakka.
// IMPORTANT : les formes hakka ne sont PAS encore vérifiées (ok absent).
// Faites-les relire par un locuteur natif de Singkawang, corrigez, puis mettez ok: true.

const VOCAB = [
  // --- Salutations & politesse ---
  { cat: "salut", fr: "Bonjour / Salut", zh: "你好", py: "nǐ hǎo", hk: "ngi ho", hkh: "你好", ind: "Halo" },
  { cat: "salut", fr: "Bonjour (le matin)", zh: "早上好", py: "zǎoshang hǎo", hk: "tsau sin", hkh: "早晨", ind: "Selamat pagi" },
  { cat: "salut", fr: "Comment ça va ?", zh: "你好吗？", py: "nǐ hǎo ma?", hk: "ngi ho mo?", hkh: "你好無？", ind: "Apa kabar?" },
  { cat: "salut", fr: "Je vais bien", zh: "我很好", py: "wǒ hěn hǎo", hk: "ngai tong ho", hkh: "𠊎當好", ind: "Saya baik" },
  { cat: "salut", fr: "Tu as mangé ? (salutation)", zh: "你吃饭了吗？", py: "nǐ chī fàn le ma?", hk: "ngi sit fan mang?", hkh: "你食飯吂？", ind: "Sudah makan?" },
  { cat: "salut", fr: "Merci", zh: "谢谢", py: "xièxie", hk: "to chia", hkh: "多謝", ind: "Terima kasih" },
  { cat: "salut", fr: "De rien", zh: "不客气", py: "bú kèqi", hk: "m sii hak hi", hkh: "唔使客氣", ind: "Sama-sama" },
  { cat: "salut", fr: "Pardon / Désolé", zh: "对不起", py: "duìbuqǐ", hk: "tui m chu", hkh: "對唔住", ind: "Maaf" },
  { cat: "salut", fr: "Au revoir (prends soin de toi)", zh: "再见", py: "zàijiàn", hk: "man man hang", hkh: "慢慢行", ind: "Sampai jumpa" },
  { cat: "salut", fr: "Oui (c'est ça)", zh: "是", py: "shì", hk: "he", hkh: "係", ind: "Ya" },
  { cat: "salut", fr: "Non (ce n'est pas ça)", zh: "不是", py: "bú shì", hk: "m he", hkh: "唔係", ind: "Bukan" },
  { cat: "salut", fr: "D'accord / C'est bon", zh: "好的", py: "hǎo de", hk: "ho", hkh: "好", ind: "Baik / Oke" },
  { cat: "salut", fr: "Je t'aime", zh: "我爱你", py: "wǒ ài nǐ", hk: "ngai oi ngi", hkh: "𠊎愛你", ind: "Aku cinta kamu" },

  // --- Pronoms ---
  { cat: "pron", fr: "Je / moi", zh: "我", py: "wǒ", hk: "ngai", hkh: "𠊎", ind: "saya / aku" },
  { cat: "pron", fr: "Tu / toi", zh: "你", py: "nǐ", hk: "ngi", hkh: "你", ind: "kamu / Anda" },
  { cat: "pron", fr: "Il / elle", zh: "他 / 她", py: "tā", hk: "ki", hkh: "佢", ind: "dia" },
  { cat: "pron", fr: "Nous", zh: "我们", py: "wǒmen", hk: "ngai teu", hkh: "𠊎兜", ind: "kami / kita" },
  { cat: "pron", fr: "Vous (pluriel)", zh: "你们", py: "nǐmen", hk: "ngi teu", hkh: "你兜", ind: "kalian" },
  { cat: "pron", fr: "Ils / elles", zh: "他们", py: "tāmen", hk: "ki teu", hkh: "佢兜", ind: "mereka" },

  // --- Nombres ---
  { cat: "nomb", fr: "Un (1)", zh: "一", py: "yī", hk: "yit", hkh: "一", ind: "satu" },
  { cat: "nomb", fr: "Deux (2)", zh: "二", py: "èr", hk: "ngi", hkh: "二", ind: "dua" },
  { cat: "nomb", fr: "Trois (3)", zh: "三", py: "sān", hk: "sam", hkh: "三", ind: "tiga" },
  { cat: "nomb", fr: "Quatre (4)", zh: "四", py: "sì", hk: "si", hkh: "四", ind: "empat" },
  { cat: "nomb", fr: "Cinq (5)", zh: "五", py: "wǔ", hk: "ng", hkh: "五", ind: "lima" },
  { cat: "nomb", fr: "Six (6)", zh: "六", py: "liù", hk: "liuk", hkh: "六", ind: "enam" },
  { cat: "nomb", fr: "Sept (7)", zh: "七", py: "qī", hk: "chhit", hkh: "七", ind: "tujuh" },
  { cat: "nomb", fr: "Huit (8)", zh: "八", py: "bā", hk: "pat", hkh: "八", ind: "delapan" },
  { cat: "nomb", fr: "Neuf (9)", zh: "九", py: "jiǔ", hk: "kiu", hkh: "九", ind: "sembilan" },
  { cat: "nomb", fr: "Dix (10)", zh: "十", py: "shí", hk: "sip", hkh: "十", ind: "sepuluh" },
  { cat: "nomb", fr: "Cent (100)", zh: "一百", py: "yìbǎi", hk: "yit pak", hkh: "一百", ind: "seratus" },
  { cat: "nomb", fr: "Mille (1000)", zh: "一千", py: "yìqiān", hk: "yit chhien", hkh: "一千", ind: "seribu" },

  // --- Famille & personnes ---
  { cat: "fam", fr: "Père", zh: "爸爸", py: "bàba", hk: "a pa", hkh: "阿爸", ind: "ayah / bapak" },
  { cat: "fam", fr: "Mère", zh: "妈妈", py: "māma", hk: "a me", hkh: "阿姆", ind: "ibu" },
  { cat: "fam", fr: "Grand frère", zh: "哥哥", py: "gēge", hk: "a ko", hkh: "阿哥", ind: "kakak laki-laki / abang" },
  { cat: "fam", fr: "Grande sœur", zh: "姐姐", py: "jiějie", hk: "a chi", hkh: "阿姊", ind: "kakak perempuan" },
  { cat: "fam", fr: "Petit frère", zh: "弟弟", py: "dìdi", hk: "lo thai", hkh: "老弟", ind: "adik laki-laki" },
  { cat: "fam", fr: "Petite sœur", zh: "妹妹", py: "mèimei", hk: "lo moi", hkh: "老妹", ind: "adik perempuan" },
  { cat: "fam", fr: "Enfant", zh: "孩子", py: "háizi", hk: "se ngin chai", hkh: "細人仔", ind: "anak" },
  { cat: "fam", fr: "Ami(e)", zh: "朋友", py: "péngyou", hk: "phen yiu", hkh: "朋友", ind: "teman" },

  // --- Nourriture & marché ---
  { cat: "food", fr: "Manger", zh: "吃", py: "chī", hk: "sit", hkh: "食", ind: "makan" },
  { cat: "food", fr: "Boire", zh: "喝", py: "hē", hk: "lim", hkh: "啉", ind: "minum" },
  { cat: "food", fr: "Eau", zh: "水", py: "shuǐ", hk: "sui", hkh: "水", ind: "air" },
  { cat: "food", fr: "Riz cuit (repas)", zh: "米饭", py: "mǐfàn", hk: "fan", hkh: "飯", ind: "nasi" },
  { cat: "food", fr: "Thé", zh: "茶", py: "chá", hk: "cha", hkh: "茶", ind: "teh" },
  { cat: "food", fr: "Café", zh: "咖啡", py: "kāfēi", hk: "ka fi", hkh: "咖啡", ind: "kopi" },
  { cat: "food", fr: "Poisson", zh: "鱼", py: "yú", hk: "ng", hkh: "魚", ind: "ikan" },
  { cat: "food", fr: "Poulet (viande)", zh: "鸡肉", py: "jīròu", hk: "kai ngiuk", hkh: "雞肉", ind: "daging ayam" },
  { cat: "food", fr: "Porc (viande)", zh: "猪肉", py: "zhūròu", hk: "chu ngiuk", hkh: "豬肉", ind: "daging babi" },
  { cat: "food", fr: "Légumes", zh: "蔬菜", py: "shūcài", hk: "choi", hkh: "菜", ind: "sayur" },
  { cat: "food", fr: "Fruit", zh: "水果", py: "shuǐguǒ", hk: "sui ko", hkh: "水果", ind: "buah" },
  { cat: "food", fr: "C'est bon (délicieux)", zh: "好吃", py: "hǎochī", hk: "ho sit", hkh: "好食", ind: "enak" },
  { cat: "food", fr: "J'ai faim", zh: "我饿了", py: "wǒ è le", hk: "ngai tu ki", hkh: "𠊎肚飢", ind: "Saya lapar" },
  { cat: "food", fr: "Combien ça coûte ?", zh: "多少钱？", py: "duōshao qián?", hk: "ki to chhien?", hkh: "幾多錢？", ind: "Berapa harganya?" },
  { cat: "food", fr: "Cher", zh: "贵", py: "guì", hk: "kui", hkh: "貴", ind: "mahal" },
  { cat: "food", fr: "Pas cher", zh: "便宜", py: "piányi", hk: "phien ngi", hkh: "便宜", ind: "murah" },

  // --- Temps ---
  { cat: "temps", fr: "Aujourd'hui", zh: "今天", py: "jīntiān", hk: "kin pu ngit", hkh: "今晡日", ind: "hari ini" },
  { cat: "temps", fr: "Demain", zh: "明天", py: "míngtiān", hk: "thien kong ngit", hkh: "天光日", ind: "besok" },
  { cat: "temps", fr: "Hier", zh: "昨天", py: "zuótiān", hk: "tsho pu ngit", hkh: "昨晡日", ind: "kemarin" },
  { cat: "temps", fr: "Maintenant", zh: "现在", py: "xiànzài", hk: "kin ha", hkh: "今下", ind: "sekarang" },
  { cat: "temps", fr: "Le matin", zh: "早上", py: "zǎoshang", hk: "chau sin", hkh: "朝晨", ind: "pagi" },
  { cat: "temps", fr: "Le soir", zh: "晚上", py: "wǎnshang", hk: "am pu", hkh: "暗晡", ind: "malam" },

  // --- Verbes ---
  { cat: "verb", fr: "Aller", zh: "去", py: "qù", hk: "hi", hkh: "去", ind: "pergi" },
  { cat: "verb", fr: "Venir", zh: "来", py: "lái", hk: "loi", hkh: "來", ind: "datang" },
  { cat: "verb", fr: "Regarder / voir", zh: "看", py: "kàn", hk: "khon", hkh: "看", ind: "melihat" },
  { cat: "verb", fr: "Parler", zh: "说", py: "shuō", hk: "kong", hkh: "講", ind: "berbicara" },
  { cat: "verb", fr: "Dormir", zh: "睡觉", py: "shuìjiào", hk: "soi muk", hkh: "睡目", ind: "tidur" },
  { cat: "verb", fr: "Travailler", zh: "工作", py: "gōngzuò", hk: "tso sii", hkh: "做事", ind: "bekerja" },
  { cat: "verb", fr: "Acheter", zh: "买", py: "mǎi", hk: "mai", hkh: "買", ind: "membeli" },
  { cat: "verb", fr: "Vouloir", zh: "要", py: "yào", hk: "oi", hkh: "愛", ind: "mau" },
  { cat: "verb", fr: "Avoir / il y a", zh: "有", py: "yǒu", hk: "yiu", hkh: "有", ind: "ada / punya" },
  { cat: "verb", fr: "Ne pas avoir / il n'y a pas", zh: "没有", py: "méiyǒu", hk: "mo", hkh: "冇", ind: "tidak ada" },

  // --- Phrases utiles ---
  { cat: "phr", fr: "Je ne comprends pas", zh: "我听不懂", py: "wǒ tīng bu dǒng", hk: "ngai thang m sit", hkh: "𠊎聽唔識", ind: "Saya tidak mengerti" },
  { cat: "phr", fr: "Je ne sais pas", zh: "我不知道", py: "wǒ bù zhīdào", hk: "ngai m ti", hkh: "𠊎毋知", ind: "Saya tidak tahu" },
  { cat: "phr", fr: "Comment tu t'appelles ?", zh: "你叫什么名字？", py: "nǐ jiào shénme míngzi?", hk: "ngi ham tso mak kai miang?", hkh: "你喊做麼個名？", ind: "Siapa nama kamu?" },
  { cat: "phr", fr: "Je m'appelle …", zh: "我叫…", py: "wǒ jiào …", hk: "ngai ham tso …", hkh: "𠊎喊做…", ind: "Nama saya …" },
  { cat: "phr", fr: "Je suis français", zh: "我是法国人", py: "wǒ shì Fǎguó rén", hk: "ngai he Fap kuet ngin", hkh: "𠊎係法國人", ind: "Saya orang Prancis" },
  { cat: "phr", fr: "Je suis marié avec …", zh: "我跟…结婚了", py: "wǒ gēn … jiéhūn le", hk: "ngai thung … kiet fun", hkh: "𠊎同…結婚", ind: "Saya menikah dengan …" },
  { cat: "phr", fr: "Je travaille à la mine", zh: "我在矿山工作", py: "wǒ zài kuàngshān gōngzuò", hk: "ngai chhai khong san tso sii", hkh: "𠊎在礦山做事", ind: "Saya bekerja di tambang" },
  { cat: "phr", fr: "Parle lentement, s'il te plaît", zh: "请说慢一点", py: "qǐng shuō màn yìdiǎn", hk: "kong man teu", hkh: "講慢兜", ind: "Tolong bicara pelan-pelan" },
  { cat: "phr", fr: "Où sont les toilettes ?", zh: "厕所在哪里？", py: "cèsuǒ zài nǎlǐ?", hk: "chhii so chhai nai vi?", hkh: "廁所在奈位？", ind: "Di mana toilet?" },
  { cat: "phr", fr: "Aide-moi", zh: "帮帮我", py: "bāngbang wǒ", hk: "pong ngai", hkh: "幫𠊎", ind: "Tolong bantu saya" },
];
