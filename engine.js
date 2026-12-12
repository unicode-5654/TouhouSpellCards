const I18N = new Proxy(
  {},
  { get: (t, k) => t[k] || (t[k] = { words: new Proxy({}, { get: (w, key) => key }), pats: {} }), has: () => true },
);
const PACK_ART = {};
const EARTH_LAND = [];
const ENTRY_ICONS = { home: "⌂", binder: "▦", trophy: "♛", market: "◈", gift: "✿" };
const PACK_SKIES = {};
const EXP_FILL = [
  "linear-gradient(180deg,#e6ebf3,#aab4c6)",
  "linear-gradient(180deg,#8cc0ff,#2f6fe0)",
  "linear-gradient(180deg,#c9a3ff,#7a3fe0)",
  "linear-gradient(180deg,#ffd27a,#f08a12)",
  "linear-gradient(90deg,#ff3d7f,#ff9f0a,#f5c400,#18c98f,#2f9bff,#a855f7)",
];
const TIER_COLORS = [["#9aa6ba"], ["#3f73d8"], ["#7038d0"], ["#c98a18"], ["#ff3d7f", "#ff9412", "#3f73d8"]];
const ERA_ART = {};
const MOUTH_COLORS = [["#9aa6ba"], ["#3f73d8"], ["#7038d0"], ["#c98a18"], ["#ff3d7f", "#ff9412"]];
const NOTE = {};
const HISTORICAL_OCCUPATION_NAMES = [];
const DIRECT_WISHES = {};
const SPECIAL_PEOPLE = {};
const EARLY_FIRST = [];
const CHINESE_NAME_PARTS = {};
const N_SCORE_X = [];
const NL_EARLY = [
  ["a/b", "c/d"],
  ["e/f", "g/h"],
  ["i/j", "k/l"],
  ["m/n", "o/p"],
  ["q/r", "s/t"],
  ["u/v", "w/x"],
];
const SCORE_HISTOGRAM = [];
const NL_HAN = {};
const NATION_TL = {};
const BIRTH_ANCHORS = [];
const LONGEVITY_IDS = [];
const PX_OBJ = {};
const WISH_VARIANT_GOALS = {};
const NL_LOCAL = {};
const ATTRIBUTE_QUANTILES = [];
const S2T_PHRASES = {};
const FAMOUS_OWN_WISHES = {};
const RETIRED_HISTORICAL_IDS = [];
const RARITIES = [
  { key: "N", threshold: 0, label: "N", rank: "", short: "N" },
  { key: "R", threshold: 0, label: "R", rank: "", short: "R" },
  { key: "SR", threshold: 0, label: "SR", rank: "", short: "SR" },
  { key: "SSR", threshold: 0, label: "SSR", rank: "", short: "SSR" },
  { key: "UR", threshold: 0, label: "UR", rank: "", short: "UR" },
];
const ATTRIBUTES = ["体质", "智力", "幸福", "名气", "相貌", "运气"].map((name) => ({ name, multiplier: 1n, offset: 0n }));
const TRAITS = [];
const SKILLS = [];
const EXTRA_TRAITS = [];
const CAREER_FIT = [];
const EPOCHS = [];
const REGIONAL_WEIGHTS = [];
const PROFILES = {};
const NAME_ADDITIONS = new Map();

(() => {
  // Latin spellings of ordinary people's names, shown in every language except Chinese.
  const NL_TOK = {};

  const NAME_LATIN = new Map();
  const NL_COMBO = (() => {
    const m = new Map(),
      sp = (s) => s.split("/");
    const add = (A, B) => {
      const [za, la] = A.map(sp),
        [zb, lb] = B.map(sp);
      za.forEach((a, i) =>
        zb.forEach((b, j) => {
          if (a !== b && !m.has(a + b)) m.set(a + b, la[i] + lb[j]);
        }),
      );
    };
    add(NL_EARLY[0], NL_EARLY[1]);
    add(NL_EARLY[2], NL_EARLY[3]);
    add(NL_EARLY[4], NL_EARLY[5]);
    return m;
  })();
  const nlCap = (s) => s[0].toUpperCase() + s.slice(1);
  function nlPinyin(s) {
    let out = "";
    for (const ch of s) {
      const p = NL_HAN[ch];
      if (!p) return null;
      out += (out && /^[aeo]/.test(p) ? "'" : "") + p;
    }
    return out ? nlCap(out) : null;
  }
  function nlPart(part, key) {
    const own = NL_TOK[key];
    if (own && own[part]) return own[part];
    if (NL_COMBO.has(part)) return NL_COMBO.get(part);
    if (part === "本") return "ibn";
    if (part === "宾特") return "bint";
    if (part.endsWith("娃")) {
      const base = own?.[part.slice(0, -1) + "夫"];
      if (base) return base + "a";
    }
    for (const k in NL_TOK) if (NL_TOK[k][part]) return NL_TOK[k][part];
    return nlPinyin(part);
  }
  function nlFamily(s, key) {
    let best = "";
    for (const f of NAME_POOLS[key]?.[2] ?? []) if (f.length > best.length && f.length < s.length && s.startsWith(f)) best = f;
    return best;
  }
  function latinName(zh, key, look = nlPart, join = " ") {
    if (zh.includes("·")) {
      const raw = zh.split("·"),
        own = NL_TOK[key] ?? {},
        parts = [];
      for (let i = 0; i < raw.length; i++) {
        const two = raw[i] + "·" + raw[i + 1];
        const dual = i + 1 < raw.length && own[two] ? (look === nlPart ? own[two] : (look(two, key) ?? own[two])) : null;
        if (dual) {
          parts.push(dual);
          i++;
        } else parts.push(look(raw[i], key));
      }
      return parts.every(Boolean) ? parts.join(join) : null;
    }
    if (key.startsWith("china")) {
      const f = nlFamily(zh, key) || zh[0],
        a = nlPinyin(f),
        b = nlPinyin(zh.slice(f.length));
      return a && b ? a + " " + b : nlPinyin(zh);
    }
    const f = nlFamily(zh, key);
    if (f) {
      const a = look(f, key),
        b = look(zh.slice(f.length), key);
      if (a && b) return a + join + b;
    }
    return look(zh, key);
  }
  const NAME_KEY = new Map();
  function registerLatinName(zh, key) {
    if (!NAME_LATIN.has(zh)) {
      const latin = latinName(zh, key);
      if (latin) {
        NAME_LATIN.set(zh, latin);
        NAME_KEY.set(zh, key);
      }
    }
    return zh;
  }
  // players see people from their own country in their own script: kanji in Japanese, Hangul in Korean, Cyrillic in Russian
  const NAME_LOCAL_CACHE = new Map();
  function localName(zh, lang) {
    const key = NAME_KEY.get(zh);
    if (!key) return null;
    if (lang === "ja" && /^(china|korea|japan)/.test(key)) {
      const n = toHant(zh);
      return key === "japan" ? n.replace(/阿(?!部)/g, "お").replace(/·/g, "・") : n;
    }
    const own = NL_LOCAL[lang]?.[key];
    if (!own) return null;
    const id = lang + "|" + zh;
    if (NAME_LOCAL_CACHE.has(id)) return NAME_LOCAL_CACHE.get(id);
    const look = (part, k) =>
      own[part] ?? (part.endsWith("娃") && own[part.slice(0, -1) + "夫"] ? own[part.slice(0, -1) + "夫"] + "а" : null);
    const out = latinName(zh, key, look, lang === "ko" ? "" : " ");
    NAME_LOCAL_CACHE.set(id, out);
    return out;
  }

  const __u = (i) => {
    const h = Math.floor(i / 4294967296),
      l = i % 4294967296;
    return (h ^ 21) * 4294967296 + ((l ^ 0x5a3c96e1) >>> 0);
  };
  const HISTORICAL_ROWS_ALL = [];
  for (const r of HISTORICAL_ROWS_ALL) r[0] = __u(r[0]);

  // Active cards follow the previous fame order, with new cards appended.
  const HISTORICAL_FAME_ORDER_ALL = [].map(__u);

  const HISTORICAL_OCCUPATION_CODES_ALL = [];
  const HISTORICAL_OCCUPATIONS = new Map(
    HISTORICAL_ROWS_ALL.map((row, i) => [row[0], HISTORICAL_OCCUPATION_NAMES[HISTORICAL_OCCUPATION_CODES_ALL[i]]]),
  );

  ("use strict");
  const TOTAL = 100_000_000_000;
  const TOTAL_BIG = BigInt(TOTAL);
  const number = (n) => n.toLocaleString("zh-CN");
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const tokens = (value) => value.split("/");
  const randomFor = (id, salt = 0) => {
    const mix = (seed) => {
      let x = Math.imul(seed ^ (seed >>> 16), 0x21f0aaad);
      x = Math.imul(x ^ (x >>> 15), 0x735a2d97);
      return x ^ (x >>> 15);
    };
    const high = Math.floor(id / 4294967296);
    let a = mix((id | 0) ^ salt),
      b = mix(high ^ salt ^ 0x85ebca6b);
    let c = mix((id | 0) ^ 0x9e3779b9),
      d = mix(high ^ 0x6d2b79f5);
    return () => {
      const value = (a + b + d) | 0;
      d = (d + 1) | 0;
      a = b ^ (b >>> 9);
      b = (c + (c << 3)) | 0;
      c = (((c << 21) | (c >>> 11)) + value) | 0;
      return (value >>> 0) / 4294967296;
    };
  };
  const HISTORICAL_BONUS = 99;
  const PRESENT_MONTH = 2026 * 12 + 10;

  // Only people whose whole life is known: the living are left out.
  const CHIANG_ID = 88202537867;
  const BUFFETT_ID = 100_000_000_001;
  const supportedPersonId = (id) => id === BUFFETT_ID || (id >= 1 && id <= TOTAL);
  const HISTORICAL_ROWS = HISTORICAL_ROWS_ALL.filter((row) => row[7] !== null);

  HISTORICAL_OCCUPATIONS.set(CHIANG_ID, "MILITARY PERSONNEL");

  HISTORICAL_OCCUPATIONS.set(BUFFETT_ID, "BUSINESSPERSON");

  const HISTORICAL_FAME_ORDER = HISTORICAL_FAME_ORDER_ALL.filter((id) => HISTORICAL_ROWS.some((row) => row[0] === id));
  HISTORICAL_FAME_ORDER.push(CHIANG_ID);
  const historicalById = new Map(HISTORICAL_ROWS.map((row) => [row[0], row]));
  const retiredHistoricalIds = new Set(RETIRED_HISTORICAL_IDS);
  const DRAW_WEIGHT = TOTAL + HISTORICAL_BONUS * HISTORICAL_ROWS.length;
  function idForTicket(ticket) {
    if (ticket < TOTAL) return ticket + 1;
    return HISTORICAL_ROWS[Math.floor((ticket - TOTAL) / HISTORICAL_BONUS)][0];
  }
  function drawId() {
    if (window.TH_PORT) return TH_PORT.drawId();
    const sample = new Uint32Array(2);
    const space = 2 ** 53;
    const limit = space - (space % DRAW_WEIGHT);
    let id;
    do {
      let raw;
      do {
        crypto.getRandomValues(sample);
        raw = (sample[0] & 0x1fffff) * 4294967296 + sample[1];
      } while (raw >= limit);
      id = idForTicket(raw % DRAW_WEIGHT);
    } while (retiredHistoricalIds.has(id));
    return id;
  }
  const pick = (items, rng) => items[Math.floor(rng() * items.length)];
  function weighted(items, rng) {
    let value = rng() * items.reduce((sum, item) => sum + item[0], 0);
    for (const [weight, item] of items) {
      if ((value -= weight) < 0) return item;
    }
    return items.at(-1)[1];
  }

  // Card score from X, the geometric mean of the card's ranks: six attributes, lifespan (when known) and every R-or-better talent.
  // Averaging in log space lets one outstanding rank make up for an ordinary one. Lower X is better.
  const SCORE_A = 3415230401.7532887,
    SCORE_Q = 0.632747328071192,
    SCORE_B = SCORE_A * SCORE_Q;

  const lifeRankCache = new Map();
  function lifeRank(months) {
    if (!lifeRankCache.has(months)) lifeRankCache.set(months, 1 + lifespanSurvival(months) * TOTAL);
    return lifeRankCache.get(months);
  }
  function cardX(attributes, tags, life, historical = false) {
    let sum = 0,
      count = 0;
    for (const item of attributes) {
      sum += Math.log(item.scoreRank ?? item.rank);
      count++;
    }
    if (!historical && life !== null && life !== undefined) {
      sum += Math.log(lifeRank(life));
      count++;
    } // famous people: lifespan left out
    for (const tag of tags)
      if (tag.tier >= 1) {
        sum += Math.log(tag.rank);
        count++;
      }
    return Math.exp(sum / count);
  }
  // Below the R line: share of ordinary draws whose X is larger (worse), as a percent; N_SCORE_X[s-1] is the X with s% of draws above it.

  function scoreForX(x) {
    // 10 points per order of magnitude above the R line, like the attributes: each rarity spans 20.
    if (x <= SCORE_A) return Math.floor(100 + (10 * Math.log(x / SCORE_A)) / Math.log(SCORE_Q) + 1e-9);
    let score = 0;
    while (score < 98 && score < N_SCORE_X.length && x < N_SCORE_X[score]) score++;
    return score;
  }

  // Whole-year lifetime bands, separate from the rank of an attribute or ability.
  function lifespanTier(months) {
    if (months === null) return 0;
    return [94, 115, 120, 122].filter((years) => months >= years * 12).length;
  }

  const naturalRankAt = (attribute, index) => Number((attribute.multiplier * index + attribute.offset) % TOTAL_BIG) + 1;
  /* Gifted people: fixed blocks of the population are born SR, SSR or (rarely) UR. A gifted person keeps every natural rank
   except a few standout ones, which is what lifts the whole card into that rarity. Who is gifted, and how, is fixed by the id. */
  const GIFT_MULT = 2654435761n,
    GIFT_OFFSET = 7919n;
  // tier, first slot, count. The last block puts back the UR places famous people gave up when their rarity came to follow merit.
  const GIFT_BLOCKS = [
    [4, 0, 2000],
    [3, 2000, 300000],
    [2, 302000, 20000000],
    [1, 20302000, 200000000],
    [4, 220302000, 1892],
  ];
  // a slot of the given tier, u in [0,1) spread over every block of that tier
  function giftSlotAt(tier, u) {
    const blocks = GIFT_BLOCKS.filter(([t]) => t === tier),
      total = blocks.reduce((s, b) => s + b[2], 0);
    let k = Math.floor(u * total);
    for (const [, first, count] of blocks) {
      if (k < count) return first + k;
      k -= count;
    }
    return blocks[0][1];
  }
  const giftSlot = (index) => Number((GIFT_MULT * index + GIFT_OFFSET) % TOTAL_BIG);
  function giftTierOf(index) {
    const k = giftSlot(index);
    for (const [tier, first, count] of GIFT_BLOCKS) if (k >= first && k < first + count) return tier;
    return 0;
  }
  let giftIndex = -1n,
    giftOverrides = null;
  const giftResolved = new Map();
  function giftCandidates() {
    if (!giftCandidates.list) {
      ATTRIBUTES.forEach((a, i) => {
        a._g = i;
      });
      ABILITIES.forEach((a, i) => {
        a._g = 100 + i;
      });
      giftCandidates.list = { attrs: [0, 1, 2, 4, 5].map((i) => ATTRIBUTES[i]), talents: ABILITIES.filter((a) => !a.minAge) };
    }
    return giftCandidates.list;
  }
  // One build per attempt, weakest first: either a few standout ranks (most people) or an all-rounder (some SR/SSR, every UR).
  function giftBuild(tier, attempt, id) {
    const { attrs, talents } = giftCandidates(),
      style = randomFor(id, 0x91f6)(),
      r = randomFor(id, 0x91f70000 + attempt),
      map = new Map();
    if (tier === 4 || style < 0.15) {
      const centre = 9.6 - 0.3 * attempt;
      for (const a of attrs) map.set(a._g, Math.max(1, Math.floor(10 ** (centre + (r() - 0.5) * 1.2))));
      return map;
    }
    const n = 1 + (attempt % 3),
      top = Math.log10(RARITIES[tier].threshold) + 1 - Math.floor(attempt / 3);
    const pool = attrs
      .concat(
        talents
          .slice()
          .sort(() => r() - 0.5)
          .slice(0, 6),
      )
      .sort(() => r() - 0.5);
    for (let k = 0; k < n; k++) map.set(pool[k]._g, Math.max(1, Math.floor(10 ** (top - r() * 1.5))));
    return map;
  }
  function giftFor(index) {
    const tier = giftTierOf(index);
    if (!tier) return null;
    let found = giftResolved.get(index);
    if (found === undefined) {
      const id = Number(index) + 1;
      found = null;
      let fallback = null;
      for (let attempt = 0; attempt < 18 && !found; attempt++) {
        giftIndex = index;
        giftOverrides = giftBuild(tier, attempt, id);
        const identity = identityOf(id);
        for (const f of [0.3, 0.5, 0.7, 0.9]) {
          const t = snapshot(identity, Math.floor(identity.maxAge * f)).tier;
          if (t === tier) {
            found = giftOverrides;
            break;
          }
          if (t > tier && !fallback) fallback = giftOverrides;
        }
      }
      found = found ?? fallback ?? giftOverrides;
      if (giftResolved.size > 4000) giftResolved.delete(giftResolved.keys().next().value);
      giftResolved.set(index, found);
    }
    return found;
  }
  function rankAt(attribute, index) {
    if (index !== giftIndex) {
      giftIndex = index;
      giftOverrides = null;
      const g = giftFor(index);
      giftIndex = index;
      giftOverrides = g;
    }
    if (giftOverrides) {
      const rank = giftOverrides.get(attribute._g);
      if (rank !== undefined) return rank;
    }
    return naturalRankAt(attribute, index);
  }
  function scoreForRank(rank) {
    const cutoff = RARITIES[1].threshold;
    if (rank >= cutoff) return Math.floor((TOTAL - rank) / cutoff);
    return Math.floor(99 + 10 * Math.log10(cutoff / rank) + 1e-10);
  }

  const ABILITIES = TRAITS.map(([name, description, examples], seed) => ({ seed, name, description, examples }))
    .concat(SKILLS, EXTRA_TRAITS)
    .map((ability) => {
      const rng = randomFor(7001 + ability.seed * 857, 0xbb67ae85);
      let multiplier = 2 * Math.floor(rng() * (TOTAL / 2)) + 1;
      if (multiplier % 5 === 0) multiplier += 2;
      return { ...ability, multiplier: BigInt(multiplier), offset: BigInt(Math.floor(rng() * TOTAL)) };
    });

  // Hand-authored biographies keyed by the existing person ID.
  const HISTORICAL_PROFILES = {};

  // Replacements are applied only when the original wish fails an identifiable fit check.

  // Ricardo worked as a stockbroker before writing on economics.

  // The complete list of historical talents, keyed by card identity.

  const ABILITY_ERAS = [...new Set(ABILITIES.flatMap(({ since, until }) => [since, until]).filter(Number.isFinite))].sort((a, b) => a - b);
  const ABILITY_POOLS = ABILITY_ERAS.map((year) =>
    ABILITIES.flatMap((ability, i) => (!ability.minAge || (year >= ability.since && year < ability.until) ? [i] : [])),
  );
  function abilityRanks(identity, year) {
    const index = BigInt(identity.id - 1);
    const era = ABILITY_ERAS.findLastIndex((since) => since <= year);
    return ABILITY_POOLS[Math.max(0, era)].map((i) => ({ i, rank: rankAt(ABILITIES[i], index) }));
  }

  // A few people born long before a modern craft existed still carry a rare gift for it.
  const MODERN_TALENTS = ABILITIES.flatMap((ability, i) => (ability.since >= 1850 && ability.minAge ? [i] : []));
  function earlyTalent(identity, age) {
    if (identity.historical || age < 96) return null;
    const index = BigInt(identity.id - 1),
      lucky = randomFor(identity.id, 0x7e1a0c31)() < 0.02;
    let best = null;
    for (const i of MODERN_TALENTS) {
      if (ABILITIES[i].since <= identity.birth + 110) continue;
      const rank = rankAt(ABILITIES[i], index);
      if (rank <= RARITIES[2].threshold || (lucky && rank <= RARITIES[1].threshold))
        if (!best || rank < best.rank) best = { i, rank, tier: tierForRank(rank), early: true };
    }
    return best;
  }
  // Careers that can put a rare talent to use; anyone else with that talent is working against it.

  function careerTalent(tags, year, age) {
    if (year < 1950 || age < 216) return null;
    let best = null;
    for (const fit of CAREER_FIT) {
      const tag = tags.find((tag) => tag.i === fit.i && !tag.early && tag.tier >= 2);
      if (tag && (!best || tag.rank < best.tag.rank)) best = { ...fit, tag };
    }
    return best;
  }

  const REGIONS = ["东非", "西亚", "南亚", "东亚", "欧洲", "北非", "美洲", "东南亚", "大洋洲", "西非"];

  const AGRARIAN_WORK = /农|耕|牧|采集|编篮|制绳|摘果|樵|渔民|放羊/;

  const combineNames = (first, last, join = "") =>
    tokens(first).flatMap((a) =>
      tokens(last)
        .filter((b) => a !== b)
        .map((b) => a + join + b),
    );
  const CHINESE_SURNAMES = tokens(
    "孙/胡/朱/马/罗/郑/梁/宋/谢/唐/许/韩/邓/曹/彭/曾/萧/田/董/袁/潘/于/蒋/蔡/余/杜/叶/程/魏/苏/吕/丁/任/卢/姜/崔/谭/廖/范/汪/陆/金/石/姚/邵/戴/夏/韦/贾/邱/白/方/侯/孟/龚/邢/万/尹/易/常/武/乔/贺/赖/文/施/齐/欧阳/司马",
  );

  const EARLY_BYS = combineNames(
    "赤/白/青/灰/远/冷/暖/斜/浅/深/薄/晚/晨/长/矮/静/南/北/东/西/野/初/细/旧/新",
    "石/风/雨/溪/羽/砂/雾/星/原/松/枝/崖/坡/湾/鹭/雀/浪/谷/岸/云/火/林",
  );

  const NAME_POOLS = Object.fromEntries(
    Object.entries(PROFILES).map(([key, [male, woman, family]]) => {
      const base = [male, woman, family].map(tokens);
      const additions = NAME_ADDITIONS.get(key) ?? [[], [], []];
      const expanded = base.map((list, i) => list.concat(additions[i]));
      if (key === "early") {
        expanded[0].push(...EARLY_FIRST[0]);
        expanded[1].push(...EARLY_FIRST[1]);
        expanded[2].push(...EARLY_BYS);
      }
      if (CHINESE_NAME_PARTS[key]) {
        CHINESE_NAME_PARTS[key].forEach(([single, first, last], i) => {
          if (single) expanded[i].push(...tokens(single));
          expanded[i].push(...combineNames(first, last));
        });
        expanded[2].push(...CHINESE_SURNAMES);
      }
      return [key, expanded.map((list) => [...new Set(list)])];
    }),
  );
  const SURNAME_PROFILES = new Set([
    "turkish",
    "russian",
    "british",
    "iberian",
    "italian",
    "french",
    "brazil",
    "thai",
    "filipino",
    "southasiaMuslim",
    "eastafrica",
    "europe",
    "west",
    "india",
    "africa",
    "indoModern",
    "mediterranean",
    "spanish",
    "north",
    "persian",
    "swahili",
  ]);

  // Splits the broad cultures into the peoples who live there. Uses its own draw (extra), so nothing else about a person changes.

  function profileName(profile, female, year, rng, id) {
    return registerLatinName(profileNameBase(profile, female, year, rng, id), profile.key);
  }
  function profileNameBase(profile, female, year, rng, id) {
    const key = profile.key;
    const [male, woman, family] = NAME_POOLS[key],
      givenPool = female ? woman : male;
    // Keep the same birth and lifespan random sequence as existing character IDs.
    const given = pick(givenPool, rng),
      suffix = pick(family, rng);
    const variant = randomFor(id, 0x3c3ae271);
    if (key.startsWith("china") || key === "korea" || key === "vietnam") return suffix + given;
    if (key === "russian" && female) return given + "·" + (suffix.endsWith("夫") ? suffix.slice(0, -1) + "娃" : suffix);
    if (key === "japan") return year < 1875 && rng() < 0.8 ? given + "·" + suffix : suffix + given;
    if (key === "early") {
      const informal = year >= -3199 || rng() < 0.55;
      return informal && variant() < 0.08 ? given : suffix + "·" + given;
    }
    if (key === "west" && year > 650 && year < 1860 && rng() < 0.57) return given + (female ? "·宾特·" : "·本·") + suffix.split("·").at(-1);
    const formal = SURNAME_PROFILES.has(key) && (year > 1500 || rng() < 0.37);
    if (formal && year >= 1650 && ["europe", "spanish", "north"].includes(key) && variant() < 0.42) {
      const second = pick(givenPool, variant);
      if (second !== given) return given + "·" + second + "·" + suffix;
    }
    return given + "·" + (key === "west" ? suffix.split("·").at(-1) : suffix);
  }

  // Weights follow the rough share of each kind of work in its period; farming dominates until late in the twentieth century.

  // The ordinal is the position in the cumulative birth distribution, including the birth month.
  // Cumulative birth ordinals at equally spaced calendar checkpoints.

  const BIRTH_PERIODS = EPOCHS.map(([, epoch], i) => {
    const end = epoch[1] === 2027 ? 2026 * 12 + 11 : epoch[1] * 12;
    const duration = end - epoch[0] * 12;
    return { begin: epoch[0] * 12, duration, last: BIRTH_ANCHORS[i].at(-1), epoch };
  });
  function monthOfBirth(id, epochIndex) {
    const { begin, duration } = BIRTH_PERIODS[epochIndex];
    const edges = BIRTH_ANCHORS[epochIndex];
    let lo = 0,
      hi = edges.length - 1;
    while (lo < hi) {
      const middle = (lo + hi) >> 1;
      if (edges[middle] < id) lo = middle + 1;
      else hi = middle;
    }
    const prior = lo ? edges[lo - 1] : (BIRTH_PERIODS[epochIndex - 1]?.last ?? 0);
    const firstMonth = Math.floor((duration * lo) / edges.length);
    const span = Math.floor((duration * (lo + 1)) / edges.length) - firstMonth;
    return begin + firstMonth + Math.floor(((id - prior - 1) * span) / (edges[lo] - prior));
  }
  // A post, not a description: "乾隆皇帝" is shown as 皇帝, "德国外交部长" as 外交部长, "唐朝将领" as 将领.

  // Extra talents for famous people, drawn from what their field calls for; the most famous get more, and some rank among history's top ten.

  // The first names are the person's signature talents.

  // What a few people are best known for, where the occupation on record points elsewhere.

  // Occupations that are a role rather than a craft: their pool follows the person's category (ruler, general, minister...).

  // Signature talent rank: the most famous are among history's best at it.
  // Fame is not ability. Each famous person's card rarity follows what they could actually do:
  // the all-time greats of their field are UR; most accomplished figures SSR; those famous mainly for a post, a birth or notoriety SR or R.

  // a person's two best talents sit inside their own rarity: a UR genius can be among history's top ten, an SR figure cannot

  // Adult deaths follow a Gompertz law (mortality doubling roughly every 7 years), conditioned on reaching 15.
  const GOMPERTZ_B = 0.1,
    GOMPERTZ_MODE_SHIFT = 5.5;
  function gompertzAge(mean, u) {
    const c = Math.exp(-GOMPERTZ_B * (mean + GOMPERTZ_MODE_SHIFT));
    return Math.log(Math.exp(15 * GOMPERTZ_B) - Math.log(u) / c) / GOMPERTZ_B;
  }
  function gompertzSurvival(years, mean) {
    if (years <= 15) return 1;
    const c = Math.exp(-GOMPERTZ_B * (mean + GOMPERTZ_MODE_SHIFT));
    return Math.exp(-c * (Math.exp(GOMPERTZ_B * years) - Math.exp(15 * GOMPERTZ_B)));
  }
  function baseIdentityOf(id) {
    if (window.TH_PORT) {
      const t = TH_PORT.identity(id) || TH_PORT.identity(TH_PORT.pool[0].num);
      if (t) return t;
    }
    const row = historicalById.get(id);
    if (row) return historicalIdentity(row);
    const rng = randomFor(id, 0x243f6a88);
    const i = BIRTH_PERIODS.findIndex((period) => id <= period.last);
    const { epoch } = BIRTH_PERIODS[i];
    const [, , , , , underFive, young, adultMean] = epoch;
    const birthMonth = monthOfBirth(id, i);
    const birth = Math.floor(birthMonth / 12),
      month = birthMonth - birth * 12;
    const region = weighted(
      REGIONAL_WEIGHTS[i].map((weight, index) => [weight, REGIONS[index]]),
      rng,
    );
    const profile = nationalProfile(culturalProfile(region, birth, rng), region, birth, randomFor(id, 0x6e47a1c3));
    const female = rng() < 0.491;
    const name = profileName(profile, female, birth, rng, id);
    const roll = rng();
    let life;
    if (roll < underFive) life = 1 + Math.floor(59 * rng() ** 2);
    else if (roll < underFive + young) life = 60 + Math.floor(120 * rng() * (0.8 + 0.2 * rng()));
    else life = clamp(Math.round(12 * gompertzAge(adultMean + (female ? 1.8 : -1.8), Math.max(1e-12, rng()))), 180, 122 * 12);
    const maxAge = Math.min(life - 1, PRESENT_MONTH - birthMonth);
    return { id, name, birth, month, birthMonth, maxAge, life, region, place: profile.place, female, profile: profile.key, birthPeriod: i };
  }

  function snapshot(identity, age) {
    if (window.TH_PORT && identity && identity.th) return TH_PORT.card(identity, age);
    const a = Math.max(0, age | 0);
    return {
      id: identity.id,
      name: identity.name,
      age: a,
      tier: 0,
      attributes: [],
      talents: [],
      wishId: 0,
      historical: false,
      place: "",
      birth: identity.birth || 0,
      life: 0,
      role: "",
      maxAge: identity.maxAge || 0,
      region: "东亚",
      female: true,
    };
  }
  // A few hand-made cards: fixed age, rarity UR, chosen talents. Two of them are prehistoric people with oddly familiar names.

  for (const sp of Object.values(SPECIAL_PEOPLE)) if (sp.latin) NAME_LATIN.set(sp.name, sp.latin);
  function identityOf(id) {
    const base = baseIdentityOf(id),
      sp = SPECIAL_PEOPLE[id];
    return sp
      ? {
          ...base,
          ...(sp.name ? { name: sp.name } : {}),
          ...(sp.female !== undefined ? { female: sp.female } : {}),
          life: sp.life,
          maxAge: sp.life,
        }
      : base;
  }

  function drawSnapshot(identity) {
    const value = crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296;
    const fixed = SPECIAL_PEOPLE[identity.id]?.age;
    return snapshot(identity, fixed ?? Math.floor(value * (identity.maxAge + 1)));
  }
  function drawPerson(id = drawId()) {
    return drawSnapshot(identityOf(id));
  }
  const personKey = (p) => p.id + ":" + p.age;
  function loadPerson(key) {
    const [id, age] = key.split(":").map(Number);
    const identity = identityOf(id);
    return snapshot(identity, clamp(age, 0, identity.maxAge));
  }

  const PHYSICAL_TRAITS = new Set(["耐力", "爆发力", "身体协调", "反应速度", "运动模仿"]);
  const COGNITIVE_TRAITS = new Set(["空间推理", "数量直觉", "情景记忆", "语言习得", "图案辨识", "创意联想", "专注力"]);

  const PHYSICAL_INNATE = ABILITIES.filter((ability) => PHYSICAL_TRAITS.has(ability.name));
  const COGNITIVE_INNATE = ABILITIES.filter((ability) => COGNITIVE_TRAITS.has(ability.name));

  const HISTORICAL_FAME_UR = 900;

  const historicalFame = new Map(
    HISTORICAL_FAME_ORDER.map((id, i) => [id, i < HISTORICAL_FAME_UR ? i + 1 : RARITIES[4].threshold + i - HISTORICAL_FAME_UR + 1]),
  );
  historicalFame.set(BUFFETT_ID, 937);
  const percentileOfRank = (rank) => ((TOTAL - rank) * 100) / TOTAL;
  const rankForPercentile = (pct) => clamp(Math.round(TOTAL * (1 - pct / 100)), 1, TOTAL);
  const tierForRank = (rank) => RARITIES.findLastIndex((rarity) => rank <= rarity.threshold);
  function rankForScore(score) {
    if (score < 99) return rankForPercentile(score + 0.25);
    return Math.max(1, Math.floor(RARITIES[1].threshold * 10 ** ((99 - score) / 10)));
  }
  function aptitudeInputs(identity) {
    const index = BigInt(identity.id - 1);
    const ranks = ATTRIBUTES.map((attribute) => rankAt(attribute, index));
    const means = [PHYSICAL_INNATE, COGNITIVE_INNATE].map(
      (group) => group.reduce((sum, ability) => sum + percentileOfRank(rankAt(ability, index)), 0) / group.length,
    );
    const lifeYears = identity.life === null ? null : identity.life / 12;
    const adultMean = identity.birthPeriod === undefined ? 63 : BIRTH_PERIODS[identity.birthPeriod].epoch[7];
    const physicalLife = lifeYears === null ? 0 : lifeYears < 15 ? -7 : clamp((lifeYears - adultMean) * 0.62, -12, 19);
    const longevityFloor =
      lifeYears === null
        ? 0
        : lifeYears >= 120
          ? 92
          : lifeYears >= 110
            ? 79
            : lifeYears >= 100
              ? 60
              : lifeYears >= 90
                ? 43
                : lifeYears >= 80
                  ? 23
                  : 0;
    return {
      ranks,
      longevityFloor,
      physical: percentileOfRank(ranks[0]) + physicalLife + (means[0] - 50) * 0.38,
      cognitive: percentileOfRank(ranks[1]) + (means[1] - 50) * 0.62,
    };
  }

  function traitFloor(tags, traits, skills, physical, seedRank = TOTAL / 2) {
    let pct = 0;
    for (const tag of tags) {
      const { name } = ABILITIES[tag.i],
        innate = traits.has(name);
      if (!innate && !skills.has(name)) continue;
      const direct = physical && ["耐力", "爆发力", "身体协调"].includes(name);
      const floor = (direct ? [0, 76, 90, 97, 99.2] : innate ? [0, 69, 84, 94, 97.5] : [0, 62, 77, 88, 95])[tag.tier];
      const variation = Math.min(98.8, Math.max(0, 99.6 - floor)) * percentileOfRank(seedRank) * 0.003;
      pct = Math.max(pct, floor + variation);
    }
    return pct;
  }

  const AGRARIAN = AGRARIAN_WORK;
  const PUBLIC_ROLE = /作者|学者|官员|说书|艺人|演员|歌手|音乐|记者|编辑|运动员|创作者|教师|研究|医者|商人|商贩|行商|掌柜|店主|书吏|抄写/;
  const LARGE_AUDIENCE = /作者|记者|艺人|演员|歌手|音乐|运动员|创作者|官员/;

  function fameExposure(year, age, { role, urban }, rank, looks = 50) {
    const time =
      year >= 2005
        ? 40
        : year >= 1995
          ? 33
          : year >= 1950
            ? 23 + (year - 1950) * 0.19
            : year >= 1800
              ? 10 + (year - 1800) * 0.08
              : year >= 1450
                ? 6 + (year - 1450) * 0.01
                : year >= 0
                  ? 2 + (year / 1450) * 4
                  : year >= -3500
                    ? 1
                    : 0;
    const publicRole = PUBLIC_ROLE.test(role),
      largeAudience = LARGE_AUDIENCE.test(role);
    const isolated = !urban && AGRARIAN.test(role);
    const career = age < 72 ? -11 : age < 216 ? -6 : Math.min(9, (age - 216) / 75);
    const reach = urban ? 9 : isolated ? -9 : 0;
    const imageReach = year >= 1920 && /演员|歌手|创作者/.test(role) ? (looks - 50) * 0.11 : 0;
    const occupation = (largeAudience ? 19 : publicRole ? 12 : 0) + imageReach;
    return { score: percentileOfRank(rank) * 0.72 + time + career + reach + occupation, publicRole, largeAudience, isolated };
  }
  function ordinaryFameRank(rank, year, age, exposure) {
    const historicalSSR = HISTORICAL_FAME_ORDER.length - HISTORICAL_FAME_UR;
    const urbanCareer = exposure.publicRole || exposure.score >= 92;
    if (age >= 180 && !(year < 1450 && exposure.isolated)) {
      const penalty = year >= 1995 ? (urbanCareer ? 1 : 4) : year >= 1800 ? (urbanCareer ? 2 : 12) : urbanCareer ? 3 : 35;
      const tail = rank * penalty;
      if (tail <= RARITIES[1].threshold) {
        return tail + HISTORICAL_FAME_UR + (tail > RARITIES[4].threshold - HISTORICAL_FAME_UR ? historicalSSR : 0);
      }
    }
    return rankForPercentile(Math.min(98.95, attributePercentile(2, exposure.score)));
  }

  // Luck has to fit the whole life: above 50 nobody dies before 3, above 90 everyone passes 10, above 99 everyone passes 20.

  // Breakpoints are estimated from the same simulated population used to generate cards.

  function attributePercentile(axis, score) {
    const quantiles = ATTRIBUTE_QUANTILES[axis];
    if (!quantiles.length) return clamp(score, 0, 98.9);
    let low = 0,
      high = quantiles.length - 1;
    if (score <= quantiles[low]) return 0;
    if (score >= quantiles[high]) return 100;
    while (high - low > 1) {
      const middle = (low + high) >> 1;
      if (quantiles[middle] <= score) low = middle;
      else high = middle;
    }
    const start = quantiles[low],
      end = quantiles[high];
    return (100 * (low + (score - start) / Math.max(0.000001, end - start))) / (quantiles.length - 1);
  }

  const WISH_CATALOG = new Map();
  function catalogWish(text, kind) {
    let item = WISH_CATALOG.get(text);
    if (!item) {
      const goal = text.replace(/^(?:希望自己能|但愿能|希望能|盼着|只想|就想|愿能|希望|想)/, "");
      item = { text, kind, goal, id: WISH_CATALOG.size + 1 };
      WISH_CATALOG.set(text, item);
    }
    return item;
  }

  const family = "母亲/父亲/父母/爱人/家里老人/几个孩子/一路陪我的人/最小的孩子/从小照顾我的人/在外的亲人";

  const places =
    "小时候住过的地方/家人离开的那个路口/以前一起干活的地方/第一次离家时走过的路/家里老人常提起的地方/很多年没回去的老家/以前能碰到老朋友的地方/从前一家人吃饭的地方/我最熟悉的那段路/那些人曾经聚在一起的地方/离开时说过还会回去的地方/离家最近的河湾/自己第一次能走到的远处";

  for (const [kind, choices] of Object.entries(DIRECT_WISHES)) wishLines("direct-" + kind, kind, "{}", choices);

  for (const [kind, goals] of Object.entries(WISH_VARIANT_GOALS)) {
  }
  // Famous people's wishes: everyday, fitting their role and stage of life, never naming a rival.
  // the best-known people each have wishes of their own, one for each stage of life (added after every other wish, so saved wish numbers keep their meaning)

  for (const [id, list] of Object.entries(FAMOUS_OWN_WISHES))
    list.forEach((text, stage) => {
      if (text) wishLines(`own-${id}-${stage}`, "famous", "{}", text);
    });
  // a few lives took a turn: [from month, to month, wish group]

  // Append this wish after the existing entries to keep old save and gift IDs stable.

  const WISH_BY_ID = [null, ...WISH_CATALOG.values()];
  const RECENT_WISH_LIMIT = 99;
  function rememberWish(history, id) {
    return [...history.slice(-(RECENT_WISH_LIMIT - 1)), id || 0];
  }
  function applyWish(person, id) {
    return person;
  }
  function availableWish(person, seen) {
    return person;
  }

  /* ===================== presentation layer: art ===================== */
  const byId = (id) => document.getElementById(id);
  const TAU = Math.PI * 2;
  const hexRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const mixHex = (a, b, t) => {
    const x = hexRgb(a),
      y = hexRgb(b);
    return (
      "#" +
      x
        .map((v, i) =>
          Math.round(v + (y[i] - v) * t)
            .toString(16)
            .padStart(2, "0"),
        )
        .join("")
    );
  };
  const rgba = (h, a) => {
    const [r, g, b] = hexRgb(h);
    return `rgba(${r},${g},${b},${a})`;
  };

  function paperTexture(strength) {
    const c = document.createElement("canvas");
    c.width = c.height = 180;
    const ctx = c.getContext("2d"),
      img = ctx.createImageData(180, 180),
      rng = randomFor(20261112, 0x5eed);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = rng();
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v < 0.5 ? 70 : 255;
      img.data[i + 3] = Math.floor(rng() * 22 * strength);
    }
    ctx.putImageData(img, 0, 0);
    ctx.lineCap = "round";
    for (let i = 0; i < 220; i++) {
      const x = rng() * 180,
        y = rng() * 180,
        a = rng() * TAU,
        l = 3 + rng() * 9;
      ctx.strokeStyle = rng() < 0.5 ? `rgba(90,70,40,${0.1 * strength})` : `rgba(255,255,255,${0.3 * strength})`;
      ctx.lineWidth = 0.4 + rng() * 0.5;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(
        x + Math.cos(a) * l * 0.5 + rng() * 2,
        y + Math.sin(a) * l * 0.5 + rng() * 2,
        x + Math.cos(a) * l,
        y + Math.sin(a) * l,
      );
      ctx.stroke();
    }
    return c.toDataURL();
  }
  function drawCardBack(canvas) {
    if (window.TH_CARD_BACK && window.TH_CARD_BACK(canvas)) return;
    const ctx = canvas.getContext("2d"),
      w = canvas.width,
      h = canvas.height,
      u = w / 100;
    paintSpace(ctx, w, h, 13);
    ctx.strokeStyle = "rgba(225,232,255,.85)";
    ctx.lineWidth = 1.1 * u;
    ctx.strokeRect(5 * u, 5 * u, w - 10 * u, h - 10 * u);
    ctx.strokeStyle = "rgba(205,215,255,.35)";
    ctx.lineWidth = 0.35 * u;
    ctx.strokeRect(7.4 * u, 7.4 * u, w - 14.8 * u, h - 14.8 * u);
    const g = ctx.createRadialGradient(w / 2, h / 2, w * 0.2, w / 2, h / 2, w * 0.38);
    g.addColorStop(0, "rgba(120,190,255,.6)");
    g.addColorStop(1, "rgba(120,190,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    drawGlobe2D(ctx, w / 2, h / 2, w * 0.26);
  }

  /* ---------- portraits ---------- */

  // Pixel portraits: a tiny figure standing in a small isometric diorama of the place and time they lived. Every card is alive.
  const PX_W = 84,
    PX_H = 44,
    ISO_OX = 42,
    ISO_OY = -8;
  const pxRgbCache = new Map();
  const pxRgb = (h) => {
    let v = pxRgbCache.get(h);
    if (!v) {
      v = [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
      pxRgbCache.set(h, v);
    }
    return v;
  };
  const pxMix = (a, b, t) => {
    const x = pxRgb(a),
      y = pxRgb(b);
    return (
      "#" +
      x
        .map((v, i) =>
          Math.round(v + (y[i] - v) * t)
            .toString(16)
            .padStart(2, "0"),
        )
        .join("")
    );
  };

  const isoX = (gx, gy) => ISO_OX + (gx - gy) * 4,
    isoY = (gx, gy, z = 0) => ISO_OY + (gx + gy) * 2 - z;
  function pxBuffer(d, tint) {
    const col = tint ? (c) => tint(c) : (c) => c;
    const B = {
      d,
      raw(x, y, c) {
        x = Math.round(x);
        y = Math.round(y);
        if (x < 0 || y < 0 || x >= PX_W || y >= PX_H) return;
        const v = pxRgb(c),
          i = (y * PX_W + x) * 4;
        d[i] = v[0];
        d[i + 1] = v[1];
        d[i + 2] = v[2];
        d[i + 3] = 255;
      },
      set(x, y, c) {
        B.raw(x, y, col(c));
      },
      rect(x, y, w, h, c) {
        for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) B.set(x + i, y + j, c);
      },
      oval(cx, cy, rx, ry, c, c2) {
        for (let y = -ry; y <= ry; y++)
          for (let x = -rx; x <= rx; x++)
            if ((x / rx) ** 2 + (y / ry) ** 2 <= 1.08) B.set(cx + x, cy + y, c2 && (x > rx * 0.25 || y > ry * 0.45) ? c2 : c);
      },
      stamp(rows, x, y, pal) {
        rows.forEach((row, j) => {
          for (let i = 0; i < row.length; i++) {
            const ch = row[i];
            if (ch !== "." && pal[ch]) B.set(x + i, y + j, pal[ch]);
          }
        });
      },
      shade(x, y, f) {
        x = Math.round(x);
        y = Math.round(y);
        if (x < 0 || y < 0 || x >= PX_W || y >= PX_H) return;
        const i = (y * PX_W + x) * 4;
        d[i] *= f;
        d[i + 1] *= f;
        d[i + 2] *= f;
      },
      shadow(cx, cy, rx) {
        for (let x = -rx; x <= rx; x++) {
          B.shade(cx + x, cy, 0.8);
          if (Math.abs(x) < rx - 1) B.shade(cx + x, cy + 1, 0.8);
        }
      },
      // A box standing on the grid: its top and the two faces turned to the viewer.
      box(gx, gy, w, d2, h, [top, left, right], z0 = 0, opt = {}) {
        const Lx = isoX(gx, gy + d2),
          Ly = isoY(gx, gy + d2),
          Bx = isoX(gx, gy),
          By = isoY(gx, gy),
          Rx = isoX(gx + w, gy),
          Fx = isoX(gx + w, gy + d2),
          Fy = isoY(gx + w, gy + d2);
        const lo = (x) => Math.floor(x < Fx ? Ly + (x - Lx + 1) / 2 : Fy - (x - Fx) / 2) - z0,
          up = (x) => Math.floor(x < Bx ? Ly - (x - Lx + 1) / 2 : By + (x - Bx) / 2) - z0;
        const x0 = Math.round(Lx),
          x1 = Math.round(Rx),
          rim = pxMix(top, "#ffffff", 0.22);
        for (let x = x0; x < x1; x++) {
          const yb = lo(x) - h,
            yt = up(x) - h;
          for (let y = yt; y < yb; y++) B.set(x, y, y === yb - 1 && h > 0 ? rim : top);
          for (let y = yb; y < yb + h; y++) B.set(x, y, x < Fx ? left : right);
          if (opt.crenel && (x - x0) % 2 === 0) B.set(x, yb - 1, x < Fx ? left : right);
        }
        if (h > 1) for (let y = 0; y < h; y++) B.set(Math.round(Fx) - 1, lo(Math.round(Fx) - 1) - 1 - y, pxMix(left, "#ffffff", 0.14));
        const fw = Math.round(Fx) - x0,
          rw = x1 - Math.round(Fx);
        return {
          fw,
          rw,
          h,
          lf: (i, k, c, rawc) => {
            const x = x0 + i;
            (rawc ? B.raw : B.set)(x, lo(x) - 1 - k, c);
          },
          rf: (i, k, c, rawc) => {
            const x = Math.round(Fx) + i;
            (rawc ? B.raw : B.set)(x, lo(x) - 1 - k, c);
          },
          topX: (Lx + Rx) / 2,
          topY: (By + Fy) / 2 - z0 - h,
        };
      },
      // A hipped roof, cone or pyramid over a footprint: two visible slopes meeting at the apex.
      roof(gx, gy, w, d2, hh, [left, right], z0 = 0) {
        const Lx = isoX(gx, gy + d2),
          Ly = isoY(gx, gy + d2) - z0,
          Rx = isoX(gx + w, gy),
          Ry = isoY(gx + w, gy) - z0,
          Fx = isoX(gx + w, gy + d2),
          Fy = isoY(gx + w, gy + d2) - z0;
        const Ax = isoX(gx + w / 2, gy + d2 / 2),
          Ay = isoY(gx + w / 2, gy + d2 / 2) - z0 - hh;
        for (let x = Math.round(Lx); x < Math.round(Rx); x++) {
          const yb = Math.floor(x < Fx ? Ly + (x - Lx + 1) / 2 : Fy - (x - Fx) / 2);
          const yt = Math.round(x < Ax ? Ly + ((Ay - Ly) * (x - Lx)) / (Ax - Lx || 1) : Ay + ((Ry - Ay) * (x - Ax)) / (Rx - Ax || 1));
          for (let y = yt; y < yb; y++) B.set(x, y, x < Ax ? (y === yt ? pxMix(left, "#ffffff", 0.25) : left) : right);
        }
        return { x: Math.round(Ax), y: Math.round(Ay) };
      },
    };
    return B;
  }

  // ground kinds: [tile, alternate tile, seam]

  // Scenery pieces. C: {T tinted buffer, r rng, anim, lit, dark}; gx,gy: back corner of a 3x3 plot (or the cell, for small pieces).

  for (const name of [
    "tree",
    "pine",
    "cypress",
    "palm",
    "bamboo",
    "acacia",
    "baobab",
    "cactus",
    "bush",
    "rock",
    "lamp",
    "pole",
    "llama",
    "lantern",
    "column",
    "cow",
  ])
    PX_OBJ[name] = (C, gx, gy) => PX_OBJ.sprite(C, gx, gy, name);
  PX_OBJ.blossom = (C, gx, gy) => PX_OBJ.sprite(C, gx, gy, "tree", "blossom");
  PX_OBJ.autumn = (C, gx, gy) => PX_OBJ.sprite(C, gx, gy, "tree", "autumn");

  // ---- figures: half templates, mirrored. k outline, h/H hair, s skin, e eye, p cheek, a/A headwear, c/C cloth, d trim, t legs, o shoes ----

  // per culture: [male heads, female heads, male bodies, female bodies, cloth groups, hat chance list]

  // culture -> diorama. g: ground kind; mods: ground features; M/L/R: landmark choices for the back, left and right plots; props: small pieces.

  function pxBuild(p) {
    if (window.TH_PORT && p && p.th) return { th: p.th };
    return { th: null };
  }
  // ---- drawing and the shared clock ----
  // Each card canvas is the scene's own 84x44 bitmap, scaled up by CSS. Nothing is shared between cards,
  // so one card can never show another card's frame.
  const pxFrameData = new Uint8ClampedArray(PX_W * PX_H * 4),
    pxFrameBuffer = pxBuffer(pxFrameData);
  function pxPaint(canvas, scene, t) {
    if (window.TH_PORT && scene && scene.th) {
      TH_PORT.art(canvas, scene);
      return;
    }
    if (canvas.width !== PX_W || canvas.height !== PX_H) {
      canvas.width = PX_W;
      canvas.height = PX_H;
    }
    pxFrameData.set(scene.base);
    for (const step of scene.anim) step(pxFrameBuffer, t + scene.phase);
    const ctx = canvas.getContext("2d");
    canvas._pxImage ??= ctx.createImageData(PX_W, PX_H);
    canvas._pxImage.data.set(pxFrameData);
    ctx.putImageData(canvas._pxImage, 0, 0);
  }
  const portraitCache = new Map(),
    pxLive = new Map();
  let pxTimer = 0;
  const pxSeen =
    typeof IntersectionObserver === "function"
      ? new IntersectionObserver((entries) => {
          for (const e of entries) {
            const live = pxLive.get(e.target);
            if (live) live.visible = e.isIntersecting;
          }
        })
      : null;
  function pxTick() {
    const t = performance.now() / 1000;
    for (const [canvas, live] of pxLive) {
      if (!canvas.isConnected) {
        pxLive.delete(canvas);
        pxSeen?.unobserve(canvas);
        continue;
      }
      live.gone = 0;
      if (live.visible && !document.hidden) pxPaint(canvas, live.scene, t);
    }
    if (!pxLive.size) {
      clearInterval(pxTimer);
      pxTimer = 0;
    }
  }
  function portrait(canvas, p) {
    if (window.TH_PORT && p && p.th) {
      TH_PORT.art(canvas, p);
      return;
    }
    const key = `${p.id}:${p.age}`;
    let scene = portraitCache.get(key);
    if (!scene) {
      scene = pxBuild(p);
      cachePut(portraitCache, key, scene, mobileRender ? 48 : 120);
    }
    pxPaint(canvas, scene, performance.now() / 1000);
    if (motion.matches) return;
    pxLive.set(canvas, { scene, visible: true, gone: 0 });
    pxSeen?.observe(canvas);
    if (!pxTimer) pxTimer = setInterval(pxTick, 110);
  }

  /* ===================== presentation layer: 3D foil pack (WebGL, no assets) ===================== */

  let earthCanvas = null;
  function paintEarth() {
    if (window.TH_PAINT_EARTH) return TH_PAINT_EARTH();
    if (earthCanvas) return earthCanvas;
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 512;
    const ctx = c.getContext("2d"),
      X = (lon) => ((lon + 180) / 360) * 1024,
      Y = (lat) => ((90 - lat) / 180) * 512,
      rng = randomFor(4543, 0xea27);
    let g = ctx.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, "#0c3f8f");
    g.addColorStop(0.3, "#0f58b8");
    g.addColorStop(0.5, "#1668c9");
    g.addColorStop(0.7, "#0f58b8");
    g.addColorStop(1, "#0c3f8f");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1024, 512);
    const land = () => {
      ctx.beginPath();
      for (const poly of EARTH_LAND) {
        poly.forEach(([lon, lat], i) => (i ? ctx.lineTo(X(lon), Y(lat)) : ctx.moveTo(X(lon), Y(lat))));
        ctx.closePath();
      }
      ctx.rect(0, Y(-70), 1024, 60);
    };
    ctx.save();
    ctx.shadowColor = "#4fb3f0";
    ctx.shadowBlur = 9;
    ctx.fillStyle = "#2f8fd8";
    land();
    ctx.fill();
    ctx.restore();
    ctx.save();
    land();
    ctx.clip();
    g = ctx.createLinearGradient(0, 0, 0, 512);
    for (const [lat, color] of [
      [90, "#f4f8fb"],
      [74, "#e3ecec"],
      [66, "#7f9a78"],
      [56, "#3f7d46"],
      [42, "#5f9650"],
      [33, "#a9a866"],
      [25, "#d1b77b"],
      [17, "#b3a862"],
      [10, "#4f9648"],
      [0, "#2a7a3c"],
      [-12, "#4f9648"],
      [-22, "#b9a765"],
      [-30, "#c5ad72"],
      [-38, "#5c9450"],
      [-55, "#6f8f6a"],
      [-66, "#e9f0f2"],
      [-90, "#ffffff"],
    ])
      g.addColorStop((90 - lat) / 180, color);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 2600; i++) {
      ctx.fillStyle = rng() < 0.5 ? "rgba(20,60,25,.16)" : "rgba(240,230,170,.12)";
      ctx.beginPath();
      ctx.ellipse(rng() * 1024, rng() * 512, 1 + rng() * 5, 1 + rng() * 3, rng() * 3, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
    ctx.fillStyle = "#f6fafc";
    ctx.fillRect(0, 0, 1024, Y(82));
    ctx.save();
    ctx.filter = "blur(3px)";
    for (let i = 0; i < 150; i++) {
      const lat = (rng() * 2 - 1) * 72,
        x = rng() * 1024,
        w = 14 + rng() * 46,
        h = 2 + rng() * 7;
      ctx.fillStyle = `rgba(255,255,255,${0.16 + rng() * 0.42})`;
      for (const dx of [-1024, 0, 1024]) {
        ctx.beginPath();
        ctx.ellipse(x + dx, Y(lat), w, h, (rng() - 0.5) * 0.5, 0, TAU);
        ctx.fill();
      }
    }
    ctx.restore();
    return (earthCanvas = c);
  }
  function drawGlobe2D(ctx, cx, cy, R, spin = 1.9) {
    const src = paintEarth().getContext("2d").getImageData(0, 0, 1024, 512).data,
      size = Math.ceil(R * 2),
      img = ctx.createImageData(size, size);
    const L = [-0.5, -0.62, 0.6],
      ct = Math.cos(0.41),
      st = Math.sin(0.41),
      ca = Math.cos(spin),
      sa = Math.sin(spin);
    for (let py = 0; py < size; py++)
      for (let px = 0; px < size; px++) {
        const x = (px + 0.5 - R) / R,
          y = -(py + 0.5 - R) / R,
          r2 = x * x + y * y;
        if (r2 > 1) continue;
        const z = Math.sqrt(1 - r2),
          tx = x * ct - y * st,
          ty = x * st + y * ct,
          qx = tx * ca + z * sa,
          qz = -tx * sa + z * ca;
        const u = (((Math.atan2(qx, qz) / TAU + 0.5) * 1024) | 0) & 1023,
          v = Math.min(511, ((0.5 - Math.asin(ty) / Math.PI) * 512) | 0),
          k = (v * 1024 + u) * 4,
          o = (py * size + px) * 4;
        const day = 0.3 + 0.85 * Math.max(0, Math.min(1, (x * L[0] - y * L[1] + z * L[2] + 0.25) / 0.8)),
          rim = Math.pow(1 - z, 2.4) * 0.7;
        img.data[o] = Math.min(255, src[k] * day * (1 - rim) + 128 * rim);
        img.data[o + 1] = Math.min(255, src[k + 1] * day * (1 - rim) + 190 * rim);
        img.data[o + 2] = Math.min(255, src[k + 2] * day * (1 - rim) + 255 * rim);
        img.data[o + 3] = 255 * Math.min(1, (1 - Math.sqrt(r2)) * R);
      }
    const tmp = document.createElement("canvas");
    tmp.width = tmp.height = size;
    tmp.getContext("2d").putImageData(img, 0, 0);
    ctx.drawImage(tmp, cx - R, cy - R);
  }
  // Each pack kind has its own night-sky palette: base gradient stops, then five nebula colours.

  function paintSpace(ctx, w, h, seed, kind = "base") {
    const u = w / 104,
      r = randomFor(seed, 0x57a2c3),
      [base, neb] = PACK_SKIES[kind] ?? PACK_SKIES.base;
    let g = ctx.createLinearGradient(0, 0, w * 0.6, h);
    g.addColorStop(0, base[0]);
    g.addColorStop(0.5, base[1]);
    g.addColorStop(1, base[2]);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    for (const [x, y, rad, c, a] of [
      [0.18, 0.22, 0.6, neb[0], 0.45],
      [0.88, 0.72, 0.62, neb[1], 0.38],
      [0.62, 0.12, 0.42, neb[2], 0.24],
      [0.22, 0.88, 0.5, neb[3], 0.32],
      [0.8, 0.35, 0.3, neb[4], 0.14],
    ]) {
      const n = ctx.createRadialGradient(x * w, y * h, 0, x * w, y * h, rad * w);
      n.addColorStop(0, rgba(c, a));
      n.addColorStop(1, rgba(c, 0));
      ctx.fillStyle = n;
      ctx.fillRect(0, 0, w, h);
    }
    const count = Math.round((w / u) * (h / u) * 0.034);
    for (let i = 0; i < count; i++) {
      const big = r() > 0.92;
      ctx.fillStyle = `rgba(255,255,255,${0.25 + r() * 0.75})`;
      ctx.beginPath();
      ctx.arc(r() * w, r() * h, (big ? 0.32 + r() * 0.3 : 0.1 + r() * 0.2) * u, 0, TAU);
      ctx.fill();
    }
    for (let i = 0; i < 7; i++) {
      const x = r() * w,
        y = r() * h,
        k = (0.7 + r() * 1.3) * u;
      const glow = ctx.createRadialGradient(x, y, 0, x, y, k * 3);
      glow.addColorStop(0, "rgba(200,215,255,.5)");
      glow.addColorStop(1, "rgba(200,215,255,0)");
      ctx.fillStyle = glow;
      ctx.fillRect(x - k * 3, y - k * 3, k * 6, k * 6);
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.moveTo(x, y - k * 2);
      ctx.quadraticCurveTo(x, y, x + k * 2, y);
      ctx.quadraticCurveTo(x, y, x, y + k * 2);
      ctx.quadraticCurveTo(x, y, x - k * 2, y);
      ctx.quadraticCurveTo(x, y, x, y - k * 2);
      ctx.fill();
    }
  }

  // Packs drawn with a symbol instead of the globe, on a patterned ground instead of the night sky.
  const SYMBOL_PACKS = new Set(["past", "namesake"]);

  // ---- pack faces: every family of pack has its own look, and foil packs never look like plain ones ----

  const JEWEL_PACKS = new Set(["superRare", "mega", "gold"]);
  function packLook(key) {
    const name = String(key).split(":")[0],
      kind = packKind(key),
      base = name !== "superRare" && name.endsWith("Rare") ? name.slice(0, -4) : name;
    const family = kind.famous
      ? "famous"
      : SYMBOL_PACKS.has(name)
        ? "symbol"
        : PACK_ART[base]
          ? "nation"
          : ERA_ART[base]
            ? "era"
            : JEWEL_PACKS.has(name)
              ? "jewel"
              : "globe";
    const foil = kind.famous
      ? kind.shelf
      : name === "gold"
        ? "gold"
        : name === "superRare" || name === "mega"
          ? "purple"
          : kind.shelf === "blue"
            ? "blue"
            : null;
    const thFam = window.TH_PORT && TH_PORT.packFamily ? TH_PORT.packFamily(name, family) : family;
    return { name, base, kind, family: thFam, foil };
  }
  const packSpin = (key) => {
    const look = packLook(key);
    return -9999 || look.family === "symbol"
      ? -999
      : look.family !== "globe"
        ? -2000
        : look.kind.lon === null
          ? -99
          : (look.kind.lon * Math.PI) / 180;
  };

  const shade = (hex, k) => {
    const [r, g, b] = hexRgb(hex).map((v) => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k));
    return `rgb(${r},${g},${b})`;
  };
  // One picture per country or continent, drawn around (0,0) inside ±30. c: main colour, a: accent.

  function paintLabel(canvas, back, flatGlobe, packKey = pack3d.packKey) {
    if (window.TH_PORT && TH_PORT.packLabel) TH_PORT.packLabel(canvas, back, flatGlobe, packKey);
  }
  const PACK_VS = `
attribute vec3 aP;
uniform mat3 uM;uniform float uTear,uPass,uFly,uAspect,uKappa,uScale;
varying vec2 vUV;varying float vSide,vTheta;
const float HH=1.4423;const float V0=.118;
float pillow(vec2 uv){float x=abs(uv.x*2.-1.);float fu=pow(max(1.-x*x*x,0.),.7);float gv=smoothstep(.085,.22,uv.y)*smoothstep(.915,.78,uv.y);return .17*fu*gv+.004;}
void main(){
  vec2 uv=aP.xy;
  vec3 p=vec3(uv.x*2.-1.,(1.-2.*uv.y)*HH,aP.z*pillow(uv));
  float th=0.;
  if(uPass>.5){
    float px=uTear*2.-1.,yl=(1.-2.*V0)*HH,d=max(0.,px-p.x),k=max(uKappa,.001),h=p.y-yl;
    th=k*d;
    if(d>0.){p.xy=vec2(px,yl)+vec2(-sin(th)/k,(1.-cos(th))/k)+h*vec2(sin(th),cos(th));p.z+=d*.24;}
    p.xy+=uFly*vec2(1.5,2.4);p.z+=uFly*.9;
  }
  vTheta=th;vUV=uv;vSide=aP.z;
  vec3 q=uM*(p*uScale);
  float w=9.-q.z;
  gl_Position=vec4(q.x*4.333/uAspect,q.y*4.333,-q.z*.3,w);
}`;
  const PACK_FS = `
precision highp float;
uniform sampler2D uTex,uTexB,uTexE;uniform mat3 uM;uniform float uTear,uPass,uTime,uAlpha,uSpin;uniform vec3 uGlow;
varying vec2 vUV;varying float vSide,vTheta;
const float HH=1.4423;const float V0=.118;
float tri(float x){return abs(fract(x)-.5)*2.;}
float pillow(vec2 uv){float x=abs(uv.x*2.-1.);float fu=pow(max(1.-x*x*x,0.),.7);float gv=smoothstep(.085,.22,uv.y)*smoothstep(.915,.78,uv.y);return .17*fu*gv+.004;}
vec2 globe(vec2 uv){return (vec2(uv.x*2.-1.,(1.-2.*uv.y)*HH)-vec2(0.,.2))/.46;}
float height(vec2 uv,float side){
  float h=pillow(uv);
  float seal=1.-smoothstep(.083,.092,uv.y)*smoothstep(.917,.908,uv.y);
  h+=seal*.0055*sin(uv.x*276.46);
  float dS=min(abs(uv.y-.09),abs(uv.y-.91));
  h+=(1.-seal)*.0024*sin(uv.x*58.+sin(uv.y*9.)*1.6)*exp(-dS*11.);
  h+=.0035*sin(uv.x*7.+uv.y*5.+sin(uv.y*11.)*2.);
  if(false&&side>0.&&uSpin>-1500.){float r2=dot(globe(uv),globe(uv));if(r2<1.)h+=.21*sqrt(1.-r2);}
  return h;
}
void main(){
  vec2 uv=vUV;
  float zz=.011*tri(uv.x*26.);
  if(uv.y<zz||uv.y>1.-zz)discard;
  float jag=V0+.008*(tri(uv.x*23.7)-.5)+.005*(tri(uv.x*61.3+.3)-.5);
  bool strip=uv.y<jag;
  if(uPass<.5){if(strip&&uv.x<uTear)discard;}else{if(!strip||uv.x>uTear)discard;}
  float e=.0022;
  float hx=(height(uv+vec2(e,0.),vSide)-height(uv-vec2(e,0.),vSide))/(4.*e);
  float hy=-(height(uv+vec2(0.,e),vSide)-height(uv-vec2(0.,e),vSide))/(4.*e*HH);
  vec3 N=normalize(vec3(-hx,-hy,1.));
  if(uPass>.5){float c=cos(vTheta),s=sin(vTheta);N.xy=vec2(N.x*c+N.y*s,-N.x*s+N.y*c);}
  if(vSide<0.)N=-N;
  vec3 Nw=normalize(uM*N);
  bool inner=Nw.z<0.;
  if(inner)Nw=-Nw;
  vec3 alb=vSide>0.?texture2D(uTex,uv).rgb:texture2D(uTexB,vec2(1.-uv.x,uv.y)).rgb;
  vec3 L1=normalize(vec3(-.5,.75,.8)),L2=normalize(vec3(.75,.15,.5)),V=vec3(0.,0.,1.);
  float diff=.5+.5*max(dot(Nw,L1),0.)+.12*max(dot(Nw,L2),0.);
  float sp=pow(max(dot(Nw,normalize(L1+V)),0.),70.)*1.1+pow(max(dot(Nw,normalize(L2+V)),0.),22.)*.22;
  vec3 R=reflect(-V,Nw);
  float env=pow(.5+.5*sin(R.y*7.+R.x*3.5+1.2),7.)*.27+pow(.5+.5*sin(R.x*5.-R.y*2.+3.),10.)*.12;
  float fres=pow(1.-Nw.z,3.);
  vec3 col=alb*diff+(sp+env)*vec3(1.,.97,.92)+fres*vec3(.62,.68,1.)*.38;
  if(vSide>0.){
    vec2 e=globe(uv);float r=length(e);
    if(r<1.&&uSpin>-500.){
      vec3 n=vec3(e,sqrt(1.-r*r));
      vec3 t=vec3(n.x*.917-n.y*.399,n.x*.399+n.y*.917,n.z);
      float a=uSpin<-9.?uTime*.2+1.9:uSpin+.32*sin(uTime*.35);
      vec3 q=vec3(t.x*cos(a)+t.z*sin(a),t.y,-t.x*sin(a)+t.z*cos(a));
      vec3 tex=texture2D(uTexE,vec2(atan(q.x,q.z)/6.2832+.5,.5-asin(clamp(q.y,-1.,1.))/3.1416)).rgb;
      vec3 Ns=normalize(uM*n);if(Ns.z<0.)Ns=-Ns;
      float day=smoothstep(-.3,.55,dot(Ns,L1));
      float sea=step(tex.r*1.45,tex.b)*step(tex.g,tex.b);
      vec3 ec=tex*(.26+.9*day)+sea*pow(max(dot(Ns,normalize(L1+V)),0.),34.)*.7+pow(max(dot(Ns,normalize(L1+V)),0.),120.)*.5;
      ec=mix(ec,vec3(.5,.76,1.),pow(1.-Ns.z,2.3)*.8);
      col=mix(col,ec,smoothstep(1.,.965,r));
    }
  }
  if(inner)col=vec3(.74,.76,.9)*(.3+.45*diff)+uGlow*.75+sp*.3;
  float edge=smoothstep(.0055,.0,abs(uv.y-jag))*step(uv.x,uTear+.004);
  col=mix(col,vec3(.96,.95,1.),edge*.85);
  gl_FragColor=vec4(col*uAlpha,uAlpha);
}`;
  // Bounded rendering caches and mobile GPU budget; no changes to card or reward generation.
  const mobileRender =
    matchMedia("(pointer:coarse)").matches ||
    /iPhone|iPad|iPod|Android/i.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const renderDpr = () =>
    Math.min(
      devicePixelRatio || 1,
      mobileRender ? 1.25 : 2,
      Math.sqrt((mobileRender ? 1100000 : 3500000) / Math.max(1, innerWidth * innerHeight)),
    );
  function cachePut(map, key, value, limit, dispose) {
    if (map.has(key)) map.delete(key);
    map.set(key, value);
    while (map.size > limit) {
      const k = map.keys().next().value;
      const old = map.get(k);
      map.delete(k);
      if (dispose) dispose(old);
    }
    return value;
  }
  function cacheGet(map, key) {
    if (!map.has(key)) return undefined;
    const v = map.get(key);
    map.delete(key);
    map.set(key, v);
    return v;
  }
  const pack3d = {
    packKey: "base:1",
    ok: false,
    gl: null,
    face: 0,
    spin: 1,
    fly: 0,
    flyStart: 0,
    glow: [0.5, 0.55, 0.8],
    last: 0,
    raf: 0,
    count: 0,
  };
  function initPack3d() {
    const canvas = byId("pack3d");
    try {
      const gl = canvas.getContext("webgl", { alpha: true, antialias: true, premultipliedAlpha: true });
      if (!gl) return false;
      const compile = (type, src) => {
        const sh = gl.createShader(type);
        gl.shaderSource(sh, src);
        gl.compileShader(sh);
        if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh));
        return sh;
      };
      const prog = gl.createProgram();
      gl.attachShader(prog, compile(gl.VERTEX_SHADER, PACK_VS));
      gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, PACK_FS));
      gl.bindAttribLocation(prog, 0, "aP");
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
      gl.useProgram(prog);
      const NU = 44,
        NV = 72,
        verts = [];
      for (const side of [1, -1])
        for (let j = 0; j < NV; j++)
          for (let i = 0; i < NU; i++) {
            const u0 = i / NU,
              u1 = (i + 1) / NU,
              v0 = j / NV,
              v1 = (j + 1) / NV;
            verts.push(u0, v0, side, u1, v0, side, u1, v1, side, u0, v0, side, u1, v1, side, u0, v1, side);
          }
      pack3d.count = verts.length / 3;
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
      pack3d.u = {};
      for (const name of [
        "uM",
        "uTear",
        "uPass",
        "uFly",
        "uAspect",
        "uKappa",
        "uScale",
        "uTime",
        "uAlpha",
        "uGlow",
        "uTex",
        "uTexB",
        "uTexE",
        "uSpin",
      ])
        pack3d.u[name] = gl.getUniformLocation(prog, name);
      pack3d.tex = [gl.createTexture(), gl.createTexture(), gl.createTexture()];
      gl.uniform1i(pack3d.u.uTex, 0);
      gl.uniform1i(pack3d.u.uTexB, 1);
      gl.uniform1i(pack3d.u.uTexE, 2);
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, pack3d.tex[2]);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, paintEarth());
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.enable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.clearColor(0, 0, 0, 0);
      pack3d.gl = gl;
      pack3d.canvas = canvas;
      pack3d.ok = true;
      paintPackTextures();
      if (!canvas._recoverBound) {
        canvas._recoverBound = true;
        canvas.addEventListener("webglcontextlost", (event) => {
          event.preventDefault();
          pack3d.ok = false;
          showPackFallback();
        });
        canvas.addEventListener("webglcontextrestored", () => {
          if (initPack3d()) {
            hidePackFallback();
            wakePack();
          }
        });
      }
      return true;
    } catch (error) {
      pack3d.ok = false;
      return false;
    }
  }
  // Painted pack labels (front, back), kept for the packs the player owns so a swap never has to paint mid-animation.
  const packLabels = new Map();
  function packLabelPair(key) {
    let pair = cacheGet(packLabels, key);
    if (!pair) {
      pair = [false, true].map((back) => {
        const c = document.createElement("canvas");
        c.width = c.height = 1024;
        paintLabelSquare(c, back, key);
        return c;
      });
      cachePut(packLabels, key, pair, mobileRender ? 4 : 6);
    }
    return pair;
  }
  let labelWarmTimer = 0;
  function warmPackLabels(keys) {
    clearTimeout(labelWarmTimer);
    if (document.hidden) return;
    const warm = [pack3d.packKey, ...keys.filter((k) => k !== pack3d.packKey)].slice(0, 4);
    const next = () => {
      if (document.hidden || screen !== "home") return;
      if (opening || grip || swapping || chestBusy || dialog.open || performance.now() < miniInputUntil) {
        labelWarmTimer = setTimeout(next, 300);
        return;
      }
      const key = warm.find((k) => !packLabels.has(k));
      if (key) {
        packLabelPair(key);
        labelWarmTimer = setTimeout(next, 220);
        return;
      }
    };
    labelWarmTimer = setTimeout(next, 1000);
  }
  function uploadPackTexture(gl, tex, source) {
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }
  window.__repaintPacks = paintPackTextures;
  function paintPackTextures() {
    if (!pack3d.ok) {
      if (pack3d.fallback) showPackFallback();
      return;
    }
    const gl = pack3d.gl,
      pair = packLabelPair(pack3d.packKey);
    [false, true].forEach((back, i) => {
      const c = pair[i];
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, pack3d.tex[i]);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    });
  }
  function paintLabelSquare(square, back, key = pack3d.packKey) {
    const label = document.createElement("canvas");
    label.width = Math.round(square.width * 0.8125);
    label.height = Math.round(square.width * 1.171875);
    paintLabel(label, back, false, key);
    square.getContext("2d").drawImage(label, 0, 0, square.width, square.height);
  }
  function showPackFallback() {
    const c = byId("pack3d");
    if (!pack3d.fallback) {
      const img = document.createElement("img");
      img.className = "pack-fallback";
      img.alt = "";
      c.insertAdjacentElement("afterend", img);
      pack3d.fallback = img;
    }
    pack3d.canvas = c;
    pack3d.fallback.src = packThumb(pack3d.packKey);
    pack3d.fallback.hidden = false;
    c.style.visibility = "hidden";
  }
  function hidePackFallback() {
    if (pack3d.fallback) {
      pack3d.fallback.remove();
      pack3d.fallback = null;
    }
    byId("pack3d").style.visibility = "";
  }
  function sizePack3d() {
    if (!pack3d.ok) return;
    const c = pack3d.canvas,
      dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.round(c.clientWidth * dpr),
      h = Math.round(c.clientHeight * dpr);
    if (w && h && (c.width !== w || c.height !== h)) {
      c.width = w;
      c.height = h;
    }
  }
  function drawPack3d(now) {
    const gl = pack3d.gl,
      u = pack3d.u,
      c = pack3d.canvas;
    sizePack3d();
    if (!c.width || !c.height) return;
    const t = now / 1000,
      dt = Math.min(0.05, Math.max(0, (now - pack3d.last) / 1000));
    pack3d.last = now;
    const still = motion.matches;
    const target = grip || progress > 0 || opening ? 1 : 0;
    pack3d.face += (target - pack3d.face) * (still ? 1 : 1 - Math.exp(-dt * 11));
    pack3d.spin *= still ? 0 : Math.exp(-dt * 3.4);
    if (pack3d.spin < 0.001) pack3d.spin = 0;
    const loose = 1 - pack3d.face;
    const yaw = (still ? 0 : 0.44 * Math.sin(t * 0.85)) * loose - 6.2 * pack3d.spin * pack3d.spin;
    const pitch = (still ? 0 : 0.09 * Math.sin(t * 0.6 + 1) - 0.05) * loose,
      roll = -0.07 * loose;
    const cy = Math.cos(yaw),
      sy = Math.sin(yaw),
      cx = Math.cos(pitch),
      sx = Math.sin(pitch),
      cz = Math.cos(roll),
      sz = Math.sin(roll);
    // M = Ry * Rx * Rz, column-major
    const m = [
      cy * cz + sy * sx * sz,
      cx * sz,
      -sy * cz + cy * sx * sz,
      -cy * sz + sy * sx * cz,
      cx * cz,
      sy * sz + cy * sx * cz,
      sy * cx,
      -sx,
      cy * cx,
    ];
    pack3d.fly = pack3d.flyStart ? Math.min(1, Math.pow((now - pack3d.flyStart) / 430, 1.4)) : 0;
    gl.viewport(0, 0, c.width, c.height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniformMatrix3fv(u.uM, false, m);
    gl.uniform1f(u.uAspect, c.width / c.height);
    gl.uniform1f(u.uTear, progress);
    gl.uniform1f(u.uKappa, 0.55 + 1.25 * progress);
    gl.uniform1f(u.uScale, 1 - 0.45 * pack3d.spin);
    gl.uniform1f(u.uTime, t);
    gl.uniform1f(u.uSpin, packSpin(pack3d.packKey));
    const shine = Math.min(1, progress * 3);
    gl.uniform3f(u.uGlow, pack3d.glow[0] * shine, pack3d.glow[1] * shine, pack3d.glow[2] * shine);
    gl.uniform1f(u.uPass, 0);
    gl.uniform1f(u.uFly, 0);
    gl.uniform1f(u.uAlpha, 1);
    gl.drawArrays(gl.TRIANGLES, 0, pack3d.count);
    if (progress > 0 && pack3d.fly < 1) {
      gl.uniform1f(u.uPass, 1);
      gl.uniform1f(u.uFly, pack3d.fly);
      gl.uniform1f(u.uAlpha, 1 - pack3d.fly);
      gl.drawArrays(gl.TRIANGLES, 0, pack3d.count);
    }
  }
  /* light and motes pouring out of the torn mouth, drawn behind the pack */

  let motes = [],
    moteLast = 0,
    moteBurst = 0;
  function drawMouthLight(now) {
    const c = byId("ribbons"),
      ctx = c.getContext("2d"),
      dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.round(c.clientWidth * dpr),
      h = Math.round(c.clientHeight * dpr);
    if (c.width !== w || c.height !== h) {
      c.width = w;
      c.height = h;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, c.clientWidth, c.clientHeight);
    const dt = Math.min(0.05, Math.max(0, (now - moteLast) / 1000));
    moteLast = now;
    if (motion.matches || (progress <= 0 && !motes.length)) return;
    const box = c.getBoundingClientRect(),
      pr = pouch.getBoundingClientRect();
    const colors = MOUTH_COLORS[glowTier()],
      burst = pack3d.flyStart ? Math.min(1, (now - pack3d.flyStart) / 420) : 0,
      eb = 1 - Math.pow(1 - burst, 3);
    const x0 = pr.x - box.x + pr.width * 0.04,
      x1 = pr.x - box.x + pr.width * Math.max(0.1, progress * 0.97),
      y = pr.y - box.y + pr.height * 0.135;
    if (progress > 0) {
      const shine = Math.min(1, progress * 3) * (1 - burst * 0.5),
        rays = 11,
        span = x1 - x0;
      for (let i = 0; i < rays; i++) {
        const f = (i + 0.5) / rays,
          bx = x0 + span * f,
          color = colors[i % colors.length];
        const angle = -Math.PI / 2 + (f - 0.5) * (0.55 + eb * 1.5) + Math.sin(now * 0.0014 + i * 2.1) * 0.07;
        const length = pr.height * (0.3 + 0.55 * progress) * (1 + 0.25 * Math.sin(now * 0.003 + i * 1.7)) + eb * innerHeight * 0.9;
        const dx = Math.cos(angle),
          dy = Math.sin(angle),
          near = (span / rays) * 0.6,
          far = near + length * (0.07 + eb * 0.05);
        const g = ctx.createLinearGradient(bx, y, bx + dx * length, y + dy * length);
        g.addColorStop(0, rgba(color, 0.62 * shine));
        g.addColorStop(0.35, rgba(color, 0.3 * shine));
        g.addColorStop(1, rgba(color, 0));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(bx + dy * near, y - dx * near);
        ctx.lineTo(bx + dx * length + dy * far, y + dy * length - dx * far);
        ctx.lineTo(bx + dx * length - dy * far, y + dy * length + dx * far);
        ctx.lineTo(bx - dy * near, y + dx * near);
        ctx.closePath();
        ctx.fill();
      }
      const cxm = (x0 + x1) / 2,
        glow = ctx.createRadialGradient(cxm, y, 0, cxm, y, span * 0.7 + 20);
      glow.addColorStop(0, `rgba(255,255,255,${0.9 * shine})`);
      glow.addColorStop(0.3, rgba(colors[0], 0.5 * shine));
      glow.addColorStop(1, rgba(colors[0], 0));
      ctx.fillStyle = glow;
      ctx.fillRect(x0 - 60, y - 70, span + 120, 110);
      let spawn = dt * (30 + 90 * progress) * (grip || opening ? 1 : 0.4);
      if (pack3d.flyStart && moteBurst !== pack3d.flyStart) {
        moteBurst = pack3d.flyStart;
        spawn += 110;
      }
      for (let n = Math.floor(spawn) + (Math.random() < spawn % 1 ? 1 : 0); n > 0; n--) {
        const fast = !!pack3d.flyStart,
          a = -Math.PI / 2 + (Math.random() - 0.5) * (fast ? 2.2 : 1),
          v = (fast ? 260 : 70) + Math.random() * (fast ? 620 : 170);
        motes.push({
          x: x0 + Math.random() * span,
          y,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v,
          age: 0,
          life: 0.5 + Math.random() * 0.9,
          size: 1.2 + Math.random() * 3.4,
          color: colors[Math.floor(Math.random() * colors.length)],
          star: Math.random() < 0.22,
        });
      }
    }
    motes = motes.filter((m) => (m.age += dt) < m.life);
    if (motes.length > (mobileRender ? 110 : 230)) motes.splice(0, motes.length - (mobileRender ? 110 : 230));
    for (const m of motes) {
      m.vx *= Math.exp(-1.6 * dt);
      m.vy = m.vy * Math.exp(-1.6 * dt) + 60 * dt;
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      const t = m.age / m.life,
        alpha = t < 0.15 ? t / 0.15 : 1 - (t - 0.15) / 0.85,
        r = m.size * (1.2 - 0.5 * t);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = m.color;
      ctx.beginPath();
      if (m.star) {
        const k = r * 2.4;
        ctx.moveTo(m.x, m.y - k);
        ctx.quadraticCurveTo(m.x, m.y, m.x + k, m.y);
        ctx.quadraticCurveTo(m.x, m.y, m.x, m.y + k);
        ctx.quadraticCurveTo(m.x, m.y, m.x - k, m.y);
        ctx.quadraticCurveTo(m.x, m.y, m.x, m.y - k);
      } else ctx.arc(m.x, m.y, r, 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  function packFrame(now) {
    pack3d.raf = 0;
    if (screen !== "home" || document.hidden) return;
    // while nobody touches the pack it only sways, so it is drawn at 30 frames a second to keep the phone cool
    const idle = progress <= 0 && !grip && !motes.length && !stage.classList.contains("opening") && !stage.classList.contains("swapping");
    if (!idle || !pack3d.active) pack3d.active = now;
    if (idle && now - (pack3d.drawn ?? 0) < 40) {
      pack3d.raf = requestAnimationFrame(packFrame);
      return;
    }
    pack3d.drawn = now;
    if (pack3d.ok && !stage.classList.contains("swapping")) drawPack3d(now);
    if (progress > 0 || motes.length || pack3d.mouthDirty) {
      drawMouthLight(now);
      pack3d.mouthDirty = progress > 0 || motes.length > 0;
    }
    if (!motion.matches || progress > 0 || motes.length || (pack3d.face > 0.01 && pack3d.face < 0.99))
      pack3d.raf = requestAnimationFrame(packFrame);
  }
  function wakePack() {
    pack3d.active = performance.now();
    stage?.classList.remove("resting");
    if (!pack3d.raf) pack3d.raf = requestAnimationFrame(packFrame);
  }

  // Flat pictures of a pack's front, for the tray and the market shelf.
  const packThumbs = new Map();
  function packThumb(key) {
    if (!packThumbs.has(key)) {
      const c = document.createElement("canvas");
      c.width = 312;
      c.height = 450;
      paintLabel(c, false, true, key);
      cachePut(packThumbs, key, c.toDataURL(), mobileRender ? 18 : 36);
    }
    return packThumbs.get(key);
  }

  /* Small packs (tray, market) use the same foil shader: one hidden WebGL canvas draws each of them in turn. */
  const miniPack = { ok: false, items: new Set(), tex: new Map(), raf: 0, W: 300, H: 400 };
  function initMiniPack() {
    if (miniPack.tried) return miniPack.ok;
    miniPack.tried = true;
    try {
      const canvas = miniPack.canvas || document.createElement("canvas");
      canvas.width = miniPack.W;
      canvas.height = miniPack.H;
      const gl = canvas.getContext("webgl", { alpha: true, antialias: true, premultipliedAlpha: true, preserveDrawingBuffer: true });
      if (!gl) return false;
      const compile = (type, src) => {
        const sh = gl.createShader(type);
        gl.shaderSource(sh, src);
        gl.compileShader(sh);
        if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh));
        return sh;
      };
      const prog = gl.createProgram();
      gl.attachShader(prog, compile(gl.VERTEX_SHADER, PACK_VS));
      gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, PACK_FS));
      gl.bindAttribLocation(prog, 0, "aP");
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
      gl.useProgram(prog);
      const NU = 30,
        NV = 48,
        verts = [];
      for (const side of [1, -1])
        for (let j = 0; j < NV; j++)
          for (let i = 0; i < NU; i++) {
            const u0 = i / NU,
              u1 = (i + 1) / NU,
              v0 = j / NV,
              v1 = (j + 1) / NV;
            verts.push(u0, v0, side, u1, v0, side, u1, v1, side, u0, v0, side, u1, v1, side, u0, v1, side);
          }
      miniPack.count = verts.length / 3;
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
      miniPack.u = {};
      for (const name of [
        "uM",
        "uTear",
        "uPass",
        "uFly",
        "uAspect",
        "uKappa",
        "uScale",
        "uTime",
        "uAlpha",
        "uGlow",
        "uTex",
        "uTexB",
        "uTexE",
        "uSpin",
      ])
        miniPack.u[name] = gl.getUniformLocation(prog, name);
      gl.uniform1i(miniPack.u.uTex, 0);
      gl.uniform1i(miniPack.u.uTexB, 1);
      gl.uniform1i(miniPack.u.uTexE, 2);
      const earth = gl.createTexture();
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, earth);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, paintEarth());
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.enable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.clearColor(0, 0, 0, 0);
      Object.assign(miniPack, { ok: true, gl, canvas });
      if (!canvas._recoverBound) {
        canvas._recoverBound = true;
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
          miniPack.ok = false;
          miniPack.tex.clear();
        });
        canvas.addEventListener("webglcontextrestored", () => {
          miniPack.tried = false;
          miniPack.ok = false;
          miniPack.tex.clear();
          if (initMiniPack()) {
            for (const item of miniPack.items) if (item.fallback || !item.drawnAt) item.drawnAt = 0;
            kickMini();
          }
        });
      }
      return true;
    } catch (error) {
      miniPack.ok = false;
      return false;
    }
  }
  window.__refreshMiniPacks = () => {
    miniPack.tex.clear();
    for (const it of miniPack.items) it.drawnAt = null;
    kickMini();
  };
  function miniTextures(key) {
    if (miniPack.tex.has(key)) return cacheGet(miniPack.tex, key);
    const gl = miniPack.gl,
      pair = [false, true].map((back) => {
        const c = document.createElement("canvas");
        c.width = c.height = 512;
        paintLabelSquare(c, back, key);
        const t = gl.createTexture();
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, t);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        return t;
      });
    cachePut(miniPack.tex, key, pair, mobileRender ? 8 : 16, (old) => old.forEach((t) => gl.deleteTexture(t)));
    return pair;
  }
  function drawMini(item, now) {
    const gl = miniPack.gl,
      u = miniPack.u,
      t = now / 1000,
      ph = item.phase,
      still = motion.matches;
    const [front, back] = miniTextures(item.key);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, front);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, back);
    const lift = item.canvas.matches?.(":hover") ? 1 : 0;
    const yaw = still ? 0 : 0.38 * Math.sin(t * 0.8 + ph),
      pitch = still ? 0 : 0.08 * Math.sin(t * 0.55 + ph * 1.7) - 0.05,
      roll = item.roll;
    const cy = Math.cos(yaw),
      sy = Math.sin(yaw),
      cx = Math.cos(pitch),
      sx = Math.sin(pitch),
      cz = Math.cos(roll),
      sz = Math.sin(roll);
    gl.viewport(0, 0, miniPack.W, miniPack.H);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniformMatrix3fv(u.uM, false, [
      cy * cz + sy * sx * sz,
      cx * sz,
      -sy * cz + cy * sx * sz,
      -cy * sz + sy * sx * cz,
      cx * cz,
      sy * sz + cy * sx * cz,
      sy * cx,
      -sx,
      cy * cx,
    ]);
    gl.uniform1f(u.uAspect, miniPack.W / miniPack.H);
    gl.uniform1f(u.uTear, 0);
    gl.uniform1f(u.uKappa, 0.55);
    gl.uniform1f(u.uScale, 1.32 + lift * 0.05);
    gl.uniform1f(u.uTime, t + ph * 3);
    gl.uniform3f(u.uGlow, 0, 0, 0);
    gl.uniform1f(u.uPass, 0);
    gl.uniform1f(u.uFly, 0);
    gl.uniform1f(u.uAlpha, 1);
    gl.uniform1f(u.uSpin, packSpin(item.key));
    gl.drawArrays(gl.TRIANGLES, 0, miniPack.count);
    const c = item.canvas,
      ctx = item.ctx;
    if (c.width !== Math.round(c.clientWidth * 2)) {
      c.width = Math.round(c.clientWidth * 2);
      c.height = Math.round(c.clientHeight * 2);
    }
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.drawImage(miniPack.canvas, 0, 0, c.width, c.height);
    // keep the finished picture, so the tray can be rebuilt without reading the GPU again
    const keep = document.createElement("canvas");
    keep.width = c.width;
    keep.height = c.height;
    keep.getContext("2d").drawImage(c, 0, 0);
    cachePut(miniCache, item.key + "|" + item.phase + "|" + c.width, keep, mobileRender ? 24 : 48);
  }
  // Small packs are rendered once each (a 3D render copied off the GPU every frame was what made phones hot);
  // their gentle sway is a CSS animation on the finished picture. A pack is redrawn only when it first shows or changes size.
  const miniSeen = new WeakMap(),
    miniWatch =
      "IntersectionObserver" in window
        ? new IntersectionObserver((entries) => {
            for (const e of entries) miniSeen.set(e.target, e.isIntersecting);
            kickMini();
          })
        : null;
  const miniCache = new Map();
  // Let touch/click processing run before optional thumbnail work. This is independent of the chest lock.
  let miniInputUntil = 0,
    miniInputTimer = 0;
  for (const event of ["touchstart", "touchend", "pointerdown", "pointerup"])
    document.addEventListener(
      event,
      () => {
        miniInputUntil = performance.now() + 160;
      },
      { capture: true, passive: true },
    );
  function kickMini() {
    if (!miniPack.raf && miniPack.items.size && !document.hidden) miniPack.raf = requestAnimationFrame(miniLoop);
  }
  function miniLoop(now) {
    miniPack.raf = 0;
    let left = false,
      rendered = 0,
      more = false;
    for (const item of [...miniPack.items]) {
      if (!item.canvas.isConnected) {
        miniPack.items.delete(item);
        miniWatch?.unobserve(item.canvas);
        continue;
      }
      const c = item.canvas;
      // Hidden views are not measured, painted, or used to invalidate a previously drawn canvas.
      if (c.closest("[hidden]")) continue;
      if (miniSeen.get(c) === false) {
        left = true;
        continue;
      }
      const w = Math.round(c.clientWidth * 2);
      if (item.drawnAt === w && w) continue;
      if (c.offsetParent === null || !w) {
        left = true;
        continue;
      }
      if (performance.now() < miniInputUntil) {
        clearTimeout(miniInputTimer);
        miniInputTimer = setTimeout(kickMini, Math.ceil(miniInputUntil - performance.now()) + 1);
        continue;
      }
      const kept = cacheGet(miniCache, item.key + "|" + item.phase + "|" + w);
      if (kept) {
        if (c.width !== w) {
          c.width = w;
          c.height = Math.round(c.clientHeight * 2);
        }
        item.ctx.clearRect(0, 0, c.width, c.height);
        item.ctx.drawImage(kept, 0, 0);
        item.fallback = false;
      } else if (rendered >= (mobileRender ? 1 : 2)) {
        more = true;
        continue;
      } else {
        rendered++;
        if (!miniPack.tried) initMiniPack();
        if (miniPack.ok && !miniPack.gl.isContextLost()) {
          drawMini(item, (item.phase * 1.3 + 0.6) * 1000);
          item.fallback = false;
        } else {
          const img = new Image(),
            key = item.key,
            h = Math.round(c.clientHeight * 2);
          item.fallback = true;
          img.onload = () => {
            if (c.isConnected && item.key === key && key === c.dataset.mini && item.fallback) {
              if (c.width !== w) {
                c.width = w;
                c.height = h;
              }
              item.ctx.clearRect(0, 0, c.width, c.height);
              item.ctx.drawImage(img, c.width * 0.1, c.height * 0.05, c.width * 0.8, c.height * 0.9);
            }
          };
          img.src = packThumb(key);
        }
      }
      item.drawnAt = w;
    }
    if (more) kickMini();
    if (left && !miniWatch && !document.hidden) {
      clearTimeout(miniPack.retry);
      miniPack.retry = setTimeout(kickMini, 400);
    } // IntersectionObserver wakes visible items
  }
  document.addEventListener("visibilitychange", kickMini);
  addEventListener("resize", kickMini);
  function unmountMiniPack(canvas) {
    if (!canvas) return;
    for (const item of miniPack.items)
      if (item.canvas === canvas) {
        miniPack.items.delete(item);
        miniWatch?.unobserve(canvas);
        break;
      }
  }
  window.__mountMiniPack = mountMiniPack;
  function mountMiniPack(canvas, key, phase = 0, roll = 0) {
    miniPack.items.add({ canvas, ctx: canvas.getContext("2d"), key, phase, roll });
    miniWatch?.observe(canvas);
    canvas.classList.add("mini-sway");
    canvas.style.setProperty("--ph", ((-phase * 1.7) % 5).toFixed(2) + "s");
    if (!miniPack.raf) miniPack.raf = requestAnimationFrame(miniLoop);
  }
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && miniPack.items.size && !miniPack.raf) miniPack.raf = requestAnimationFrame(miniLoop);
  });

  /* Pack swap: both packs stay real 3D the whole way. Each flies on its own full-screen layer with the same shader,
   starting from exactly the pose it had and ending on exactly the pose it will have, so the hand-off is invisible. */
  const swap3d = { layers: null, busy: false };
  function swapLayer(forChest = false) {
    const canvas = document.createElement("canvas");
    canvas.className = "swap-layer";
    canvas.hidden = true;
    document.body.appendChild(canvas);
    const gl = canvas.getContext("webgl", { alpha: true, antialias: true, premultipliedAlpha: true });
    if (!gl) {
      canvas.remove();
      return null;
    }
    try {
      const compile = (type, src) => {
        const sh = gl.createShader(type);
        gl.shaderSource(sh, src);
        gl.compileShader(sh);
        if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh));
        return sh;
      };
      const prog = gl.createProgram();
      gl.attachShader(prog, compile(gl.VERTEX_SHADER, PACK_VS));
      gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, PACK_FS));
      gl.bindAttribLocation(prog, 0, "aP");
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
      gl.useProgram(prog);
      const NU = 44,
        NV = 72,
        verts = [];
      for (const side of [1, -1])
        for (let j = 0; j < NV; j++)
          for (let i = 0; i < NU; i++) {
            const u0 = i / NU,
              u1 = (i + 1) / NU,
              v0 = j / NV,
              v1 = (j + 1) / NV;
            verts.push(u0, v0, side, u1, v0, side, u1, v1, side, u0, v0, side, u1, v1, side, u0, v1, side);
          }
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
      const u = {};
      for (const name of [
        "uM",
        "uTear",
        "uPass",
        "uFly",
        "uAspect",
        "uKappa",
        "uScale",
        "uTime",
        "uAlpha",
        "uGlow",
        "uTex",
        "uTexB",
        "uTexE",
        "uSpin",
      ])
        u[name] = gl.getUniformLocation(prog, name);
      gl.uniform1i(u.uTex, 0);
      gl.uniform1i(u.uTexB, 1);
      gl.uniform1i(u.uTexE, 2);
      const tex = [gl.createTexture(), gl.createTexture()],
        earth = gl.createTexture();
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, earth);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, paintEarth());
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.enable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.clearColor(0, 0, 0, 0);
      canvas.addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
        if (forChest) {
          cancelChestFlights();
          canvas.remove();
          chestFx.layer = null;
        } else {
          const old = swap3d.layers;
          if (!Array.isArray(old) || !old.some((L) => L.canvas === canvas)) return;
          swap3d.finish?.();
          swap3d.layers = null;
          for (const L of old) L.canvas.remove();
        }
      });
      return { canvas, gl, u, tex, key: null };
    } catch (error) {
      canvas.remove();
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      throw error;
    }
  }
  function initSwap3d() {
    if (swap3d.layers === null) {
      let a = null,
        b = null;
      try {
        a = swapLayer();
        b = a && swapLayer();
        swap3d.layers = a && b ? [a, b] : false;
      } catch (e) {
        swap3d.layers = false;
      }
      if (!swap3d.layers) {
        a?.canvas.remove();
        b?.canvas.remove();
      }
    }
    return swap3d.layers || null;
  }
  function swapLayerKey(layer, key) {
    if (layer.key === key) return;
    const gl = layer.gl,
      pair = packLabelPair(key);
    pair.forEach((c, i) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      uploadPackTexture(gl, layer.tex[i], c);
    });
    layer.key = key;
  }
  // Poses, matching drawPack3d (big) and drawMini (tray) exactly.
  const bigPose = (t) => ({ yaw: 0.44 * Math.sin(t * 0.85), pitch: 0.09 * Math.sin(t * 0.6 + 1) - 0.05, roll: -0.07, scale: 1, time: t });
  const miniPose = (t, mini, lift) => ({
    yaw: 0.38 * Math.sin(t * 0.8 + mini.phase),
    pitch: 0.08 * Math.sin(t * 0.55 + mini.phase * 1.7) - 0.05,
    roll: mini.roll,
    scale: 1.32 + lift * 0.05,
    time: t + mini.phase * 3,
  });
  function drawSwapLayer(layer, rect, aspect, pose, key) {
    const { gl, u, canvas } = layer,
      dpr = canvas.width / innerWidth;
    const { yaw, pitch, roll } = pose,
      cy = Math.cos(yaw),
      sy = Math.sin(yaw),
      cx = Math.cos(pitch),
      sx = Math.sin(pitch),
      cz = Math.cos(roll),
      sz = Math.sin(roll);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.viewport(
      Math.round(rect.x * dpr),
      Math.round(canvas.height - (rect.y + rect.h) * dpr),
      Math.max(1, Math.round(rect.w * dpr)),
      Math.max(1, Math.round(rect.h * dpr)),
    );
    gl.uniformMatrix3fv(u.uM, false, [
      cy * cz + sy * sx * sz,
      cx * sz,
      -sy * cz + cy * sx * sz,
      -cy * sz + sy * sx * cz,
      cx * cz,
      sy * sz + cy * sx * cz,
      sy * cx,
      -sx,
      cy * cx,
    ]);
    gl.uniform1f(u.uAspect, aspect);
    gl.uniform1f(u.uTear, 0);
    gl.uniform1f(u.uKappa, 0.55);
    gl.uniform1f(u.uScale, pose.scale);
    gl.uniform1f(u.uTime, pose.time);
    gl.uniform3f(u.uGlow, 0, 0, 0);
    gl.uniform1f(u.uPass, 0);
    gl.uniform1f(u.uFly, 0);
    gl.uniform1f(u.uAlpha, 1);
    gl.uniform1f(u.uSpin, packSpin(key));
    gl.drawArrays(gl.TRIANGLES, 0, 6 * 44 * 72 * 2);
  }
  const SWAP_SHADOW_BIG = [0, 16, 14, 0.24, "58,42,26"],
    SWAP_SHADOW_TRAY = [0, 6, 5, 0.33, "42,26,58"];
  function swapShadow(k) {
    const a = SWAP_SHADOW_BIG,
      b = SWAP_SHADOW_TRAY,
      l = (i) => a[i] + (b[i] - a[i]) * k,
      rgb = a[4].split(",").map((v, i) => Math.round(+v + (+b[4].split(",")[i] - v) * k));
    return `drop-shadow(0 ${l(1).toFixed(1)}px ${l(2).toFixed(1)}px rgba(${rgb},${l(3).toFixed(3)}))`;
  }
  /* outKey leaves the big spot for trayCanvas; inKey leaves trayRect for the big spot. bigCanvas is #pack3d. */
  function runPackSwap({ outKey, inKey, bigCanvas, trayCanvas, trayRect, fromMini, toMini, onStart, onEnd }) {
    const layers = initSwap3d();
    if (!layers) return false;
    const [outL, inL] = layers;
    swap3d.busy = true;
    const finish = () => {
      if (!swap3d.busy) return;
      swap3d.busy = false;
      swap3d.finish = null;
      for (const L of layers) {
        L.canvas.hidden = true;
        L.canvas.style.filter = "";
        L.canvas.width = L.canvas.height = 1;
      }
      onEnd();
    };
    swap3d.finish = finish;
    try {
      swapLayerKey(outL, outKey);
      swapLayerKey(inL, inKey);
    } catch (e) {
      finish();
      return false;
    }
    const dpr = Math.min(2, devicePixelRatio || 1);
    for (const L of layers) {
      const w = Math.round(innerWidth * dpr),
        h = Math.round(innerHeight * dpr);
      if (L.canvas.width !== w || L.canvas.height !== h) {
        L.canvas.width = w;
        L.canvas.height = h;
      }
    }
    const start = performance.now(),
      total = swap3d.total || 760;
    const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
    const box = (r) => ({ x: r.x, y: r.y, w: r.width, h: r.height });
    const lerpRect = (a, b, e, side) => {
      const x = a.x + (b.x - a.x) * e,
        y = a.y + (b.y - a.y) * e,
        w = a.w + (b.w - a.w) * e,
        h = a.h + (b.h - a.h) * e,
        arc = Math.sin(Math.PI * e) * side;
      return { x: x + arc, y, w, h };
    };
    const lerpPose = (a, b, e, turn) => ({
      yaw: a.yaw + (b.yaw - a.yaw) * e + turn * Math.PI * 2 * e,
      pitch: a.pitch + (b.pitch - a.pitch) * e,
      roll: a.roll + (b.roll - a.roll) * e,
      scale: a.scale + (b.scale - a.scale) * e,
      time: a.time + (b.time - a.time) * e,
    });
    let started = false;
    const frame = (now) => {
      if (swap3d.finish !== finish) return;
      if (screen !== "home" || document.hidden || layers.some((L) => L.gl.isContextLost())) {
        finish();
        return;
      }
      try {
        const T = swap3d.forceT ?? Math.min(1, (performance.now() - start) / total),
          e = ease(T),
          t = now / 1000;
        const big = box(bigCanvas.getBoundingClientRect()),
          bigAspect = big.w / big.h,
          tray = box(trayCanvas.getBoundingClientRect()),
          lift = trayCanvas.matches(":hover") ? 1 : 0;
        const side = Math.min(90, innerWidth * 0.18);
        // outgoing: big -> tray
        drawSwapLayer(
          outL,
          lerpRect(big, tray, e, -side),
          bigAspect + (0.75 - bigAspect) * e,
          lerpPose(bigPose(t), miniPose(t, toMini, lift), e, -1),
          outKey,
        );
        outL.canvas.style.filter = swapShadow(e);
        // incoming: tray slot -> big
        drawSwapLayer(
          inL,
          lerpRect(box(trayRect), big, e, side),
          0.75 + (bigAspect - 0.75) * e,
          lerpPose(miniPose(t, fromMini, 0), bigPose(t), e, 1),
          inKey,
        );
        inL.canvas.style.filter = swapShadow(1 - e);
        if (!started) {
          started = true;
          for (const L of layers) L.canvas.hidden = false;
          onStart();
        }
        if (T < 1) {
          requestAnimationFrame(frame);
          return;
        }
        // the real packs take over on this same frame
        finish();
      } catch (e) {
        console.warn("Pack swap interrupted", e);
        finish();
      }
    };
    requestAnimationFrame(frame);
    return true;
  }

  /* ---------- where and when: every card names a present-day country and that country's own period, like 「中国 · 唐代」 ---------- */
  // code: [name, timeline key, (later name, from year)]

  // each place: [code, weight, from year, to year, name culture]; the culture of the person's name settles it where it can

  // famous people from these places share a timeline (their own country name is kept)

  Object.assign(NATION_TL, {
    SE: [
      [793, "维京时代"],
      [1050, "瑞典王国早期"],
      [1397, "卡尔马联合"],
      [1523, "瓦萨王朝"],
      [1611, "瑞典帝国时期"],
      [1721, "自由时代"],
      [1772, "古斯塔夫时代"],
      [1809, "近代"],
      [1945, "现代"],
    ],
    NO: [
      [793, "维京时代"],
      [1050, "挪威王国"],
      [1397, "卡尔马联合"],
      [1536, "丹麦-挪威时期"],
      [1814, "瑞典-挪威联合"],
      [1905, "现代"],
    ],
    DK: [
      [793, "维京时代"],
      [1050, "丹麦王国"],
      [1397, "卡尔马联合"],
      [1536, "丹麦-挪威时期"],
      [1849, "君主立宪时期"],
      [1945, "现代"],
    ],
    FI: [
      [1150, "瑞典统治时期"],
      [1809, "芬兰大公国"],
      [1917, "现代"],
    ],
    BE: [
      [-50, "罗马高卢"],
      [481, "法兰克王国"],
      [1384, "勃艮第尼德兰"],
      [1482, "哈布斯堡尼德兰"],
      [1795, "法国统治时期"],
      [1815, "荷兰联合王国"],
      [1830, "比利时王国"],
      [1945, "现代"],
    ],
    AR: [
      [1536, "西班牙殖民时期"],
      [1816, "独立初期"],
      [1880, "寡头共和国"],
      [1946, "庇隆时期"],
      [1955, "现代"],
    ],
    UY: [
      [1726, "西班牙殖民时期"],
      [1828, "共和国时期"],
      [1950, "现代"],
    ],
    PY: [
      [1537, "西班牙殖民时期"],
      [1811, "共和国时期"],
      [1950, "现代"],
    ],
    VE: [
      [1522, "西班牙殖民时期"],
      [1811, "独立时期"],
      [1950, "现代"],
    ],
    ZA: [
      [1652, "荷兰开普殖民地"],
      [1806, "英国殖民时期"],
      [1910, "南非联邦"],
      [1948, "种族隔离时期"],
      [1994, "现代"],
    ],
    GE: [
      [-550, "科尔基斯与伊比利亚"],
      [337, "基督教王国时期"],
      [1008, "格鲁吉亚王国"],
      [1490, "诸王国时期"],
      [1801, "俄罗斯帝国时期"],
      [1921, "苏联时期"],
      [1991, "现代"],
    ],
    AM: [
      [-860, "乌拉尔图"],
      [-331, "亚美尼亚王国"],
      [428, "诸国统治时期"],
      [1828, "俄罗斯帝国时期"],
      [1920, "苏联时期"],
      [1991, "现代"],
    ],
    AZ: [
      [651, "早期伊斯兰时期"],
      [1501, "萨非王朝"],
      [1828, "俄罗斯帝国时期"],
      [1920, "苏联时期"],
      [1991, "现代"],
    ],
    UZ: [
      [-550, "粟特与花剌子模时期"],
      [651, "早期伊斯兰时期"],
      [1220, "蒙古统治时期"],
      [1370, "帖木儿帝国"],
      [1500, "诸汗国时期"],
      [1865, "俄罗斯帝国时期"],
      [1924, "苏联时期"],
      [1991, "现代"],
    ],
    TM: [
      [-247, "安息帝国"],
      [651, "早期伊斯兰时期"],
      [1037, "塞尔柱帝国"],
      [1220, "蒙古统治时期"],
      [1881, "俄罗斯帝国时期"],
      [1924, "苏联时期"],
      [1991, "现代"],
    ],
    KZ: [
      [552, "突厥汗国时期"],
      [1220, "蒙古统治时期"],
      [1465, "哈萨克汗国"],
      [1847, "俄罗斯帝国时期"],
      [1920, "苏联时期"],
      [1991, "现代"],
    ],
    KG: [
      [552, "突厥汗国时期"],
      [1220, "蒙古统治时期"],
      [1876, "俄罗斯帝国时期"],
      [1924, "苏联时期"],
      [1991, "现代"],
    ],
    MN: [
      [-209, "匈奴时期"],
      [552, "突厥汗国时期"],
      [1206, "蒙古帝国"],
      [1368, "北元时期"],
      [1691, "清朝统治时期"],
      [1911, "博格多汗国"],
      [1924, "现代"],
    ],
    HR: [
      [925, "克罗地亚王国"],
      [1102, "匈牙利联合时期"],
      [1527, "哈布斯堡时期"],
      [1918, "南斯拉夫时期"],
      [1991, "现代"],
    ],
    SI: [
      [1335, "哈布斯堡时期"],
      [1918, "南斯拉夫时期"],
      [1991, "现代"],
    ],
    MK: [
      [-808, "马其顿王国"],
      [-146, "罗马统治时期"],
      [395, "拜占庭时期"],
      [1395, "奥斯曼统治时期"],
      [1912, "南斯拉夫时期"],
      [1991, "现代"],
    ],
    LT: [
      [1236, "立陶宛大公国"],
      [1569, "波兰-立陶宛联邦"],
      [1795, "俄罗斯帝国时期"],
      [1918, "第一共和国"],
      [1940, "苏联时期"],
      [1990, "现代"],
    ],
    LV: [
      [1201, "利沃尼亚时期"],
      [1561, "波兰与瑞典统治时期"],
      [1721, "俄罗斯帝国时期"],
      [1918, "第一共和国"],
      [1940, "苏联时期"],
      [1991, "现代"],
    ],
    EE: [
      [1219, "丹麦与利沃尼亚时期"],
      [1561, "瑞典统治时期"],
      [1721, "俄罗斯帝国时期"],
      [1918, "第一共和国"],
      [1940, "苏联时期"],
      [1991, "现代"],
    ],
    CY: [
      [-1200, "希腊化城邦时期"],
      [-58, "罗马统治时期"],
      [395, "拜占庭时期"],
      [1192, "吕西尼昂王国"],
      [1571, "奥斯曼统治时期"],
      [1878, "英国统治时期"],
      [1960, "现代"],
    ],
    SG: [
      [1819, "英国殖民时期"],
      [1965, "现代"],
    ],
  });

  // which present-day country an ordinary person comes from: fixed for the person, settled by place, year and name culture

  // the label pair shown on a card: [country, period]

  // Population: HYDE 3.3 (2023), Gapminder Population v7, and UN WPP 2024, via Our World in Data.
  // https://ourworldindata.org/population-sources
  // https://ourworldindata.org/grapher/number-of-births-per-year
  // Before 1950, period birth mass is allocated by estimated population share; from 1950, by annual live births.
  // Before 10,000 BCE the game retains its migration model. Birthplaces are represented by broad geographic groups.

  const BASE_CARD_WEIGHTS = [1000, 500, 100, 10, 1];
  // Pack kinds: continent packs only hold people born there; the rare pack never holds N.
  // two thirds N; the rest keep their usual proportions
  const NAME_PACK_WEIGHTS = [2 * BASE_CARD_WEIGHTS.slice(1).reduce((a, b) => a + b, 0), ...BASE_CARD_WEIGHTS.slice(1)];
  const PACK_KINDS = {
    base: { name: "基础包", groups: null, weights: BASE_CARD_WEIGHTS, lon: null },
    africa: { name: "非洲包", groups: [0, 6, 10], weights: BASE_CARD_WEIGHTS, lon: 20 },
    asia: { name: "亚洲包", groups: [1, 2, 3, 4, 8], weights: BASE_CARD_WEIGHTS, lon: 95 },
    europe: { name: "欧洲包", groups: [5], weights: BASE_CARD_WEIGHTS, lon: 15 },
    americas: { name: "美洲包", groups: [7], weights: BASE_CARD_WEIGHTS, lon: -75 },
    oceania: { name: "大洋洲包", groups: [9], weights: BASE_CARD_WEIGHTS, lon: 145 },
    rare: { name: "稀有包", groups: null, weights: [0, 500, 100, 10, 1], lon: null },
    gold: { name: "黄金包", groups: null, weights: [0, 0, 0, 1, 0], lon: null },
    past: { name: "前世回忆包", groups: null, weights: NAME_PACK_WEIGHTS, lon: null },
    namesake: { name: "同名之缘包", groups: null, weights: NAME_PACK_WEIGHTS, lon: null },
  };
  // Country and era packs: a filter on who can be inside, and a rare twin for each country.
  PACK_KINDS.cn = {
    name: "中国包",
    groups: null,
    weights: BASE_CARD_WEIGHTS,
    lon: 105,
    sky: "asia",
    filter: { profiles: ["chinaEarly", "chinaImperial", "chinaModern"], places: null, countries: ["CN", "TW", "HK", "MO"] },
    shelf: "normal",
  };
  PACK_KINDS.cnRare = {
    name: "稀有中国包",
    groups: null,
    weights: [0, 500, 100, 10, 1],
    lon: 105,
    sky: "rare",
    filter: { profiles: ["chinaEarly", "chinaImperial", "chinaModern"], places: null, countries: ["CN", "TW", "HK", "MO"] },
    shelf: "blue",
  };
  PACK_KINDS.jp = {
    name: "日本包",
    groups: null,
    weights: BASE_CARD_WEIGHTS,
    lon: 138,
    sky: "asia",
    filter: { profiles: ["japan"], places: null, countries: ["JP"] },
    shelf: "normal",
  };
  PACK_KINDS.jpRare = {
    name: "稀有日本包",
    groups: null,
    weights: [0, 500, 100, 10, 1],
    lon: 138,
    sky: "rare",
    filter: { profiles: ["japan"], places: null, countries: ["JP"] },
    shelf: "blue",
  };
  PACK_KINDS.kr = {
    name: "韩国包",
    groups: null,
    weights: BASE_CARD_WEIGHTS,
    lon: 127,
    sky: "asia",
    filter: { profiles: ["korea"], places: null, countries: ["KR"] },
    shelf: "normal",
  };
  PACK_KINDS.krRare = {
    name: "稀有韩国包",
    groups: null,
    weights: [0, 500, 100, 10, 1],
    lon: 127,
    sky: "rare",
    filter: { profiles: ["korea"], places: null, countries: ["KR"] },
    shelf: "blue",
  };
  PACK_KINDS.in = {
    name: "印度包",
    groups: null,
    weights: BASE_CARD_WEIGHTS,
    lon: 78,
    sky: "asia",
    filter: { profiles: ["india", "tamil"], places: null, countries: ["IN"] },
    shelf: "normal",
  };
  PACK_KINDS.inRare = {
    name: "稀有印度包",
    groups: null,
    weights: [0, 500, 100, 10, 1],
    lon: 78,
    sky: "rare",
    filter: { profiles: ["india", "tamil"], places: null, countries: ["IN"] },
    shelf: "blue",
  };
  PACK_KINDS.pk = {
    name: "巴基斯坦包",
    groups: null,
    weights: BASE_CARD_WEIGHTS,
    lon: 70,
    sky: "asia",
    filter: { profiles: ["southasiaMuslim"], places: null, countries: ["PK"] },
    shelf: "normal",
  };
  PACK_KINDS.pkRare = {
    name: "稀有巴基斯坦包",
    groups: null,
    weights: [0, 500, 100, 10, 1],
    lon: 70,
    sky: "rare",
    filter: { profiles: ["southasiaMuslim"], places: null, countries: ["PK"] },
    shelf: "blue",
  };
  PACK_KINDS.vn = {
    name: "越南包",
    groups: null,
    weights: BASE_CARD_WEIGHTS,
    lon: 106,
    sky: "oceania",
    filter: { profiles: ["vietnam"], places: null, countries: ["VN"] },
    shelf: "normal",
  };
  PACK_KINDS.vnRare = {
    name: "稀有越南包",
    groups: null,
    weights: [0, 500, 100, 10, 1],
    lon: 106,
    sky: "rare",
    filter: { profiles: ["vietnam"], places: null, countries: ["VN"] },
    shelf: "blue",
  };
  PACK_KINDS.th = {
    name: "泰国包",
    groups: null,
    weights: BASE_CARD_WEIGHTS,
    lon: 101,
    sky: "oceania",
    filter: { profiles: ["thai"], places: null, countries: ["TH"] },
    shelf: "normal",
  };
  PACK_KINDS.thRare = {
    name: "稀有泰国包",
    groups: null,
    weights: [0, 500, 100, 10, 1],
    lon: 101,
    sky: "rare",
    filter: { profiles: ["thai"], places: null, countries: ["TH"] },
    shelf: "blue",
  };
  PACK_KINDS.ph = {
    name: "菲律宾包",
    groups: null,
    weights: BASE_CARD_WEIGHTS,
    lon: 122,
    sky: "oceania",
    filter: { profiles: ["filipino"], places: null, countries: ["PH"] },
    shelf: "normal",
  };
  PACK_KINDS.phRare = {
    name: "稀有菲律宾包",
    groups: null,
    weights: [0, 500, 100, 10, 1],
    lon: 122,
    sky: "rare",
    filter: { profiles: ["filipino"], places: null, countries: ["PH"] },
    shelf: "blue",
  };
  PACK_KINDS.id = {
    name: "印尼包",
    groups: null,
    weights: BASE_CARD_WEIGHTS,
    lon: 113,
    sky: "oceania",
    filter: { profiles: ["indoModern", "southeast"], places: ["马来群岛"], countries: ["ID"] },
    shelf: "normal",
  };
  PACK_KINDS.idRare = {
    name: "稀有印尼包",
    groups: null,
    weights: [0, 500, 100, 10, 1],
    lon: 113,
    sky: "rare",
    filter: { profiles: ["indoModern", "southeast"], places: ["马来群岛"], countries: ["ID"] },
    shelf: "blue",
  };
  PACK_KINDS.tr = {
    name: "土耳其包",
    groups: null,
    weights: BASE_CARD_WEIGHTS,
    lon: 35,
    sky: "africa",
    filter: { profiles: ["turkish"], places: null, countries: ["TR"] },
    shelf: "normal",
  };
  PACK_KINDS.trRare = {
    name: "稀有土耳其包",
    groups: null,
    weights: [0, 500, 100, 10, 1],
    lon: 35,
    sky: "rare",
    filter: { profiles: ["turkish"], places: null, countries: ["TR"] },
    shelf: "blue",
  };
  PACK_KINDS.ir = {
    name: "伊朗包",
    groups: null,
    weights: BASE_CARD_WEIGHTS,
    lon: 53,
    sky: "africa",
    filter: { profiles: ["iran", "persian"], places: null, countries: ["IR"] },
    shelf: "normal",
  };
  PACK_KINDS.irRare = {
    name: "稀有伊朗包",
    groups: null,
    weights: [0, 500, 100, 10, 1],
    lon: 53,
    sky: "rare",
    filter: { profiles: ["iran", "persian"], places: null, countries: ["IR"] },
    shelf: "blue",
  };
  PACK_KINDS.ar = {
    name: "阿拉伯包",
    groups: null,
    weights: BASE_CARD_WEIGHTS,
    lon: 45,
    sky: "africa",
    filter: {
      profiles: ["west"],
      places: ["阿拉伯半岛", "两河流域", "黎凡特", "马格里布"],
      countries: ["SA", "IQ", "SY", "LB", "PS", "JO", "DZ", "TN", "MA", "LY"],
    },
    shelf: "normal",
  };
  PACK_KINDS.arRare = {
    name: "稀有阿拉伯包",
    groups: null,
    weights: [0, 500, 100, 10, 1],
    lon: 45,
    sky: "rare",
    filter: {
      profiles: ["west"],
      places: ["阿拉伯半岛", "两河流域", "黎凡特", "马格里布"],
      countries: ["SA", "IQ", "SY", "LB", "PS", "JO", "DZ", "TN", "MA", "LY"],
    },
    shelf: "blue",
  };
  PACK_KINDS.eg = {
    name: "埃及包",
    groups: null,
    weights: BASE_CARD_WEIGHTS,
    lon: 31,
    sky: "africa",
    filter: { profiles: ["egypt", "nileLate", "west"], places: ["尼罗河流域"], countries: ["EG"] },
    shelf: "normal",
  };
  PACK_KINDS.egRare = {
    name: "稀有埃及包",
    groups: null,
    weights: [0, 500, 100, 10, 1],
    lon: 31,
    sky: "rare",
    filter: { profiles: ["egypt", "nileLate", "west"], places: ["尼罗河流域"], countries: ["EG"] },
    shelf: "blue",
  };
  PACK_KINDS.ng = {
    name: "尼日利亚包",
    groups: null,
    weights: BASE_CARD_WEIGHTS,
    lon: 8,
    sky: "africa",
    filter: { profiles: ["africa"], places: ["尼日尔河流域", "几内亚湾沿岸"], countries: ["NG"] },
    shelf: "normal",
  };
  PACK_KINDS.ngRare = {
    name: "稀有尼日利亚包",
    groups: null,
    weights: [0, 500, 100, 10, 1],
    lon: 8,
    sky: "rare",
    filter: { profiles: ["africa"], places: ["尼日尔河流域", "几内亚湾沿岸"], countries: ["NG"] },
    shelf: "blue",
  };
  PACK_KINDS.et = {
    name: "埃塞俄比亚包",
    groups: null,
    weights: BASE_CARD_WEIGHTS,
    lon: 39,
    sky: "africa",
    filter: { profiles: ["eastafrica"], places: ["东非高原"], countries: ["ET"] },
    shelf: "normal",
  };
  PACK_KINDS.etRare = {
    name: "稀有埃塞俄比亚包",
    groups: null,
    weights: [0, 500, 100, 10, 1],
    lon: 39,
    sky: "rare",
    filter: { profiles: ["eastafrica"], places: ["东非高原"], countries: ["ET"] },
    shelf: "blue",
  };
  PACK_KINDS.ke = {
    name: "肯尼亚包",
    groups: null,
    weights: BASE_CARD_WEIGHTS,
    lon: 37,
    sky: "africa",
    filter: { profiles: ["eastafrica", "swahili"], places: ["东非大湖区", "东非沿岸"], countries: ["KE"] },
    shelf: "normal",
  };
  PACK_KINDS.keRare = {
    name: "稀有肯尼亚包",
    groups: null,
    weights: [0, 500, 100, 10, 1],
    lon: 37,
    sky: "rare",
    filter: { profiles: ["eastafrica", "swahili"], places: ["东非大湖区", "东非沿岸"], countries: ["KE"] },
    shelf: "blue",
  };
  PACK_KINDS.gb = {
    name: "英国包",
    groups: null,
    weights: BASE_CARD_WEIGHTS,
    lon: -2,
    sky: "europe",
    filter: { profiles: ["british"], places: null, countries: ["GB"] },
    shelf: "normal",
  };
  PACK_KINDS.gbRare = {
    name: "稀有英国包",
    groups: null,
    weights: [0, 500, 100, 10, 1],
    lon: -2,
    sky: "rare",
    filter: { profiles: ["british"], places: null, countries: ["GB"] },
    shelf: "blue",
  };
  PACK_KINDS.fr = {
    name: "法国包",
    groups: null,
    weights: BASE_CARD_WEIGHTS,
    lon: 2,
    sky: "europe",
    filter: { profiles: ["french"], places: null, countries: ["FR"] },
    shelf: "normal",
  };
  PACK_KINDS.frRare = {
    name: "稀有法国包",
    groups: null,
    weights: [0, 500, 100, 10, 1],
    lon: 2,
    sky: "rare",
    filter: { profiles: ["french"], places: null, countries: ["FR"] },
    shelf: "blue",
  };
  PACK_KINDS.de = {
    name: "德国包",
    groups: null,
    weights: BASE_CARD_WEIGHTS,
    lon: 10,
    sky: "europe",
    filter: { profiles: ["europe"], places: ["莱茵河流域", "中欧平原", "多瑙河流域"], countries: ["DE"] },
    shelf: "normal",
  };
  PACK_KINDS.deRare = {
    name: "稀有德国包",
    groups: null,
    weights: [0, 500, 100, 10, 1],
    lon: 10,
    sky: "rare",
    filter: { profiles: ["europe"], places: ["莱茵河流域", "中欧平原", "多瑙河流域"], countries: ["DE"] },
    shelf: "blue",
  };
  PACK_KINDS.it = {
    name: "意大利包",
    groups: null,
    weights: BASE_CARD_WEIGHTS,
    lon: 12,
    sky: "europe",
    filter: { profiles: ["italian", "mediterranean"], places: ["意大利半岛"], countries: ["IT"] },
    shelf: "normal",
  };
  PACK_KINDS.itRare = {
    name: "稀有意大利包",
    groups: null,
    weights: [0, 500, 100, 10, 1],
    lon: 12,
    sky: "rare",
    filter: { profiles: ["italian", "mediterranean"], places: ["意大利半岛"], countries: ["IT"] },
    shelf: "blue",
  };
  PACK_KINDS.es = {
    name: "西班牙包",
    groups: null,
    weights: BASE_CARD_WEIGHTS,
    lon: -4,
    sky: "europe",
    filter: { profiles: ["iberian"], places: null, countries: ["ES"] },
    shelf: "normal",
  };
  PACK_KINDS.esRare = {
    name: "稀有西班牙包",
    groups: null,
    weights: [0, 500, 100, 10, 1],
    lon: -4,
    sky: "rare",
    filter: { profiles: ["iberian"], places: null, countries: ["ES"] },
    shelf: "blue",
  };
  PACK_KINDS.gr = {
    name: "希腊包",
    groups: null,
    weights: BASE_CARD_WEIGHTS,
    lon: 22,
    sky: "europe",
    filter: { profiles: ["mediterranean"], places: ["地中海北岸", "巴尔干半岛"], countries: ["GR"] },
    shelf: "normal",
  };
  PACK_KINDS.grRare = {
    name: "稀有希腊包",
    groups: null,
    weights: [0, 500, 100, 10, 1],
    lon: 22,
    sky: "rare",
    filter: { profiles: ["mediterranean"], places: ["地中海北岸", "巴尔干半岛"], countries: ["GR"] },
    shelf: "blue",
  };
  PACK_KINDS.ru = {
    name: "俄罗斯包",
    groups: null,
    weights: BASE_CARD_WEIGHTS,
    lon: 60,
    sky: "europe",
    filter: { profiles: ["russian"], places: null, countries: ["RU"] },
    shelf: "normal",
  };
  PACK_KINDS.ruRare = {
    name: "稀有俄罗斯包",
    groups: null,
    weights: [0, 500, 100, 10, 1],
    lon: 60,
    sky: "rare",
    filter: { profiles: ["russian"], places: null, countries: ["RU"] },
    shelf: "blue",
  };
  PACK_KINDS.us = {
    name: "美国包",
    groups: null,
    weights: BASE_CARD_WEIGHTS,
    lon: -98,
    sky: "americas",
    filter: { profiles: ["north"], places: ["北美东岸", "北美内陆", "北美西岸"], countries: ["US"] },
    shelf: "normal",
  };
  PACK_KINDS.usRare = {
    name: "稀有美国包",
    groups: null,
    weights: [0, 500, 100, 10, 1],
    lon: -98,
    sky: "rare",
    filter: { profiles: ["north"], places: ["北美东岸", "北美内陆", "北美西岸"], countries: ["US"] },
    shelf: "blue",
  };
  PACK_KINDS.mx = {
    name: "墨西哥包",
    groups: null,
    weights: BASE_CARD_WEIGHTS,
    lon: -102,
    sky: "americas",
    filter: { profiles: ["spanish", "americaEarly"], places: ["墨西哥高原", "中美洲", "加勒比海沿岸"], countries: ["MX"] },
    shelf: "normal",
  };
  PACK_KINDS.mxRare = {
    name: "稀有墨西哥包",
    groups: null,
    weights: [0, 500, 100, 10, 1],
    lon: -102,
    sky: "rare",
    filter: { profiles: ["spanish", "americaEarly"], places: ["墨西哥高原", "中美洲", "加勒比海沿岸"], countries: ["MX"] },
    shelf: "blue",
  };
  PACK_KINDS.br = {
    name: "巴西包",
    groups: null,
    weights: BASE_CARD_WEIGHTS,
    lon: -50,
    sky: "americas",
    filter: { profiles: ["brazil"], places: null, countries: ["BR"] },
    shelf: "normal",
  };
  PACK_KINDS.brRare = {
    name: "稀有巴西包",
    groups: null,
    weights: [0, 500, 100, 10, 1],
    lon: -50,
    sky: "rare",
    filter: { profiles: ["brazil"], places: null, countries: ["BR"] },
    shelf: "blue",
  };
  PACK_KINDS.pe = {
    name: "秘鲁包",
    groups: null,
    weights: BASE_CARD_WEIGHTS,
    lon: -75,
    sky: "americas",
    filter: { profiles: ["andes", "spanish"], places: ["安第斯山地"], countries: ["PE"] },
    shelf: "normal",
  };
  PACK_KINDS.peRare = {
    name: "稀有秘鲁包",
    groups: null,
    weights: [0, 500, 100, 10, 1],
    lon: -75,
    sky: "rare",
    filter: { profiles: ["andes", "spanish"], places: ["安第斯山地"], countries: ["PE"] },
    shelf: "blue",
  };
  PACK_KINDS.au = {
    name: "澳大利亚包",
    groups: null,
    weights: BASE_CARD_WEIGHTS,
    lon: 135,
    sky: "oceania",
    filter: { profiles: ["north", "ocean"], places: ["澳洲东岸", "波利尼西亚群岛", "南太平洋沿岸"], countries: ["AU"] },
    shelf: "normal",
  };
  PACK_KINDS.auRare = {
    name: "稀有澳大利亚包",
    groups: null,
    weights: [0, 500, 100, 10, 1],
    lon: 135,
    sky: "rare",
    filter: { profiles: ["north", "ocean"], places: ["澳洲东岸", "波利尼西亚群岛", "南太平洋沿岸"], countries: ["AU"] },
    shelf: "blue",
  };
  PACK_KINDS.ancient = {
    name: "远古包",
    groups: null,
    weights: BASE_CARD_WEIGHTS,
    lon: null,
    sky: "africa",
    filter: { from: null, to: -1000 },
    shelf: "normal",
  };
  PACK_KINDS.antiquity = {
    name: "古代包",
    groups: null,
    weights: BASE_CARD_WEIGHTS,
    lon: null,
    sky: "asia",
    filter: { from: -1000, to: 500 },
    shelf: "normal",
  };
  PACK_KINDS.medieval = {
    name: "中世纪包",
    groups: null,
    weights: BASE_CARD_WEIGHTS,
    lon: null,
    sky: "europe",
    filter: { from: 500, to: 1500 },
    shelf: "normal",
  };
  PACK_KINDS.earlymodern = {
    name: "近代包",
    groups: null,
    weights: BASE_CARD_WEIGHTS,
    lon: null,
    sky: "americas",
    filter: { from: 1500, to: 1900 },
    shelf: "normal",
  };
  PACK_KINDS.modern = {
    name: "现代包",
    groups: null,
    weights: BASE_CARD_WEIGHTS,
    lon: null,
    sky: "oceania",
    filter: { from: 1900, to: null },
    shelf: "normal",
  };
  PACK_KINDS.superRare = { name: "超稀有包", groups: null, weights: [0, 0, 100, 10, 1], lon: null, sky: "rare", shelf: "purple" };
  PACK_KINDS.mega = { name: "超大稀有包", groups: null, weights: [0, 500, 100, 10, 1], lon: null, sky: "rare", shelf: "purple" };
  // Themed packs: a filter on the person as they are on the card (age, sex, an attribute, a trade).
  {
    const themed = (key, name, filter) => {
        PACK_KINDS[key] = { name, groups: null, weights: BASE_CARD_WEIGHTS, lon: null, sky: "base", filter, shelf: "normal" };
      },
      attr = (i) => (p) => p.attributes[i].score >= 85;
    themed("kid", "儿童包", { age: [36, 143] });
    themed("youth", "青年包", { age: [216, 419] });
    themed("elder", "老人包", { age: [780, 1500] });
    themed("women", "女性包", { female: true });
    themed("men", "男性包", { female: false });
    themed("genius", "天才包", { test: attr(1) });
    themed("beauty", "美人包", { test: attr(4) });
    themed("lucky", "幸运包", { test: attr(5) });
    themed("strong", "强壮包", { test: attr(0) });
    themed("happy", "幸福包", { test: attr(2) });
    themed("warrior", "战士包", { age: [192, 1500], test: (p) => /兵|武士|战士|骑士|卫士|弓手|军/.test(p.role) });
  }
  // country packs: India and the US include their earlier codes, the Arab pack its whole region
  {
    const extra = { in: ["INS", "IND"], ar: ["YE", "OM"], us: ["USN"] }; // a country pack only holds its own country (older names of it included)
    for (const [k, codes] of Object.entries(extra)) for (const key of [k, k + "Rare"]) PACK_KINDS[key].filter.countries.push(...codes);
  }
  for (const k of ["africa", "asia", "europe", "americas", "oceania"]) PACK_KINDS[k].shelf = "normal";
  PACK_KINDS.rare.shelf = "blue";
  PACK_KINDS.gold.shelf = "gold";
  PACK_KINDS.past.shelf = "purple";
  PACK_KINDS.namesake.shelf = "purple";
  const FAMOUS_PACK_ODDS = { regularTiers: [1, 2, 3], urChance: 0.01 };
  for (const [key, name, region] of [
    ["goldFamous", "黄金名人包", null],
    ["europeFamous", "欧洲名人包", "europe"],
    ["asiaFamous", "亚洲名人包", "asia"],
    ["americasFamous", "美洲名人包", "americas"],
    ["famous", "名人包", null],
  ]) {
    const gold = key === "goldFamous";
    PACK_KINDS[key] = {
      name,
      region,
      groups: region ? PACK_KINDS[region].groups : null,
      shelf: gold ? "gold" : "purple",
      famous: gold ? { regularTiers: [3], urChance: 0.05 } : FAMOUS_PACK_ODDS,
    };
  }
  const packKind = (key) => PACK_KINDS[String(key).split(":")[0]] ?? PACK_KINDS.base;
  if (window.TH_PORT && TH_PORT.definePacks) TH_PORT.definePacks(PACK_KINDS);
  const packCards = (key) => Number(String(key).split(":")[1]) || 1;

  function rollCardTier(weights = BASE_CARD_WEIGHTS, rng = Math.random) {
    return weighted(
      weights.map((weight, tier) => [weight, tier]),
      rng,
    );
  }
  function inverseRankMultiplier(value) {
    let coefficient = 0n,
      nextCoefficient = 1n,
      divisor = TOTAL_BIG,
      nextDivisor = value;
    while (nextDivisor) {
      const quotient = divisor / nextDivisor;
      [divisor, nextDivisor] = [nextDivisor, divisor - quotient * nextDivisor];
      [coefficient, nextCoefficient] = [nextCoefficient, coefficient - quotient * nextCoefficient];
    }
    return (coefficient + TOTAL_BIG) % TOTAL_BIG;
  }
  const RANK_SOURCES = ABILITIES.concat(ATTRIBUTES).map((entry) => ({
    offset: entry.offset,
    inverse: inverseRankMultiplier(entry.multiplier),
  }));
  const INNATE_RANK_SOURCES = RANK_SOURCES.slice(0, TRAITS.length);
  const HISTORICAL_TIERS = Array.from({ length: RARITIES.length }, () => []);
  for (const [id] of HISTORICAL_ROWS) {
    const identity = identityOf(id),
      ages = historicalAgeBoundaries(identity);
    for (let i = 1; i < ages.length; i++) {
      const start = ages[i - 1],
        span = ages[i] - start;
      const { tier, score } = snapshot(identity, start);
      HISTORICAL_TIERS[tier].push([span / (identity.maxAge + 1), { identity, start, span, score }]);
    }
  }
  function famousPackPool(tiers, groups) {
    const people = new Map();
    for (const tier of tiers)
      for (const [, { identity, start, span }] of HISTORICAL_TIERS[tier]) {
        if (retiredHistoricalIds.has(identity.id) || (groups && !groups.includes(birthGroup(identity)))) continue;
        if (!people.has(identity.id)) people.set(identity.id, { identity, ages: [], months: 0 });
        const entry = people.get(identity.id);
        entry.ages.push({ start, span });
        entry.months += span;
      }
    return [...people.values()];
  }
  const FAMOUS_PACK_POOLS = new Map();
  function drawFamousPack(kind, rng = Math.random) {
    if (!FAMOUS_PACK_POOLS.has(kind)) {
      FAMOUS_PACK_POOLS.set(kind, {
        ur: famousPackPool([4], kind.groups),
        regular: famousPackPool(kind.famous.regularTiers, kind.groups),
      });
    }
    const { ur, regular } = FAMOUS_PACK_POOLS.get(kind);
    const pool = rng() < kind.famous.urChance ? ur : regular;
    // Choose a person first, then an age from that person's eligible age ranges.
    const { identity, ages, months } = pool[Math.floor(rng() * pool.length)];
    let offset = Math.floor(rng() * months);
    const stage = ages.find(({ span }) => {
      if (offset < span) return true;
      offset -= span;
      return false;
    });
    return snapshot(identity, stage.start + offset);
  }
  const HISTORICAL_TIER_MASS = HISTORICAL_TIERS.map((pool) => pool.reduce((sum, [weight]) => sum + weight, 0));

  // Collection rules: the exact same person at the exact same age counts as a duplicate.
  // The same person at a different age is a different card and can be collected again.
  function ownedHistoricalStages(keys) {
    return new Set(Array.isArray(keys) ? keys.filter(validKey) : []);
  }
  const FAMOUS_UR_SHARE = (() => {
    const famous = new Set(HISTORICAL_TIERS[4].map(([, e]) => e.identity.id)).size,
      ordinary = GIFT_BLOCKS.filter(([t]) => t === 4).reduce((s, b) => s + b[2], 0);
    return famous / (famous + ordinary);
  })();
  function drawNamedCandidate(tier, weights, owned = new Set(), groups = null) {
    if (!weights[tier] || !HISTORICAL_TIER_MASS[tier]) return null;
    const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);
    // Adjust the conditional chance so each historical ID keeps its absolute ticket weight.
    const chance =
      (HISTORICAL_TIER_MASS[tier] * (HISTORICAL_BONUS + 1) * totalWeight) / ((DRAW_WEIGHT - retiredHistoricalIds.size) * weights[tier]);
    // A UR draw is famous in proportion to how many of all UR people are famous.
    // Famous people of lesser merit turn up in the lower rarities too: 5% of SSR, 0.2% of SR, 0.002% of R.
    if (Math.random() >= (tier < 4 ? [0, 0.00002, 0.002, 0.05][tier] : Math.min(1, FAMOUS_UR_SHARE * 10))) return null;
    const pool = HISTORICAL_TIERS[tier].filter(([, entry]) => !groups || groups.includes(birthGroup(entry.identity)));
    if (!pool.length) return null;
    for (let n = 0; n < 60; n++) {
      const { identity, start, span } = weighted(pool, Math.random);
      const person = snapshot(identity, start + Math.floor(Math.random() * span));
      if (!owned.has(personKey(person))) return person;
    }
    return null;
  }

  function drawTierId(tier) {
    if (tier < 2 || Math.random() < 0.18) return 1 + Math.floor(Math.random() * TOTAL);
    const longLife = LONGEVITY_IDS[tier];
    if (longLife.length && Math.random() < 0.17) return pick(longLife, Math.random);
    const source = pick(Math.random() < 0.64 ? INNATE_RANK_SOURCES : RANK_SOURCES, Math.random);
    const minimum = RARITIES[tier + 1]?.threshold ?? 0;
    const rank = minimum + 1 + Math.floor(Math.random() * (RARITIES[tier].threshold - minimum));
    const rankIndex = (BigInt(rank - 1) - source.offset + TOTAL_BIG) % TOTAL_BIG;
    return Number((rankIndex * source.inverse) % TOTAL_BIG) + 1;
  }
  // SR and above come from the gifted blocks: hundreds of thousands of SSR, tens of millions of SR, each a fixed person.
  const GIFT_INVERSE = inverseRankMultiplier(GIFT_MULT);
  const giftId = (slot) => Number((((BigInt(slot) - GIFT_OFFSET + TOTAL_BIG) % TOTAL_BIG) * GIFT_INVERSE) % TOTAL_BIG) + 1;

  function drawTierCandidate(tier, group, owned) {
    if (tier >= 2 || (tier === 1 && group !== undefined && Math.random() < 0.7)) return drawGifted(tier, group, owned);
    const id = drawTierId(tier);
    if (retiredHistoricalIds.has(id)) return null;
    const identity = identityOf(id);
    if (group !== undefined && (identity.historical || birthGroup(identity) !== group || !acceptsBirthDate(identity, group))) return null;
    const person = drawSnapshot(identity);
    return owned?.has(personKey(person)) ? null : person;
  }

  // Weighted simulated population score frequencies, excluding named records.

  const ORDINARY_POPULATION = TOTAL - HISTORICAL_FAME_ORDER.length;
  const HISTORICAL_LIFETIMES = HISTORICAL_ROWS.flatMap((row) => (row[7] === null ? [] : [Math.max(1, row[7] - row[4])]));
  const HISTORICAL_SCORE_HISTOGRAM = [];
  for (const [weight, { score }] of HISTORICAL_TIERS.flat()) {
    HISTORICAL_SCORE_HISTOGRAM[score] = (HISTORICAL_SCORE_HISTOGRAM[score] ?? 0) + weight;
  }

  function scorePlacement(score) {
    let above = 0,
      below = 0,
      tied = 0;
    const length = Math.max(SCORE_HISTOGRAM.length, HISTORICAL_SCORE_HISTOGRAM.length);
    for (let i = 0; i < length; i++) {
      const people = (SCORE_HISTOGRAM[i] ?? 0) * ORDINARY_POPULATION + (HISTORICAL_SCORE_HISTOGRAM[i] ?? 0);
      if (i > score) above += people;
      else if (i < score) below += people;
      else tied = people;
    }
    return { above, below, tied, total: TOTAL };
  }

  // Distribution of the sum of the twelve uniform draws in the lifespan model.
  const UNIFORM_12_COEFFICIENTS = [1, -12, 66, -220, 495, -792, 924];
  function uniformSumCdf(x) {
    if (x <= 0) return 0;
    if (x >= 12) return 1;
    if (x > 6) return 1 - uniformSumCdf(12 - x);
    let sum = 0;
    for (let k = 0; k <= Math.floor(x); k++) sum += UNIFORM_12_COEFFICIENTS[k] * (x - k) ** 12;
    return clamp(sum / 479001600, 0, 1);
  }
  function lifespanSurvival(months) {
    if (months < 1) return 1;
    if (months >= 122 * 12) return 0;
    const underFive = 1 - Math.sqrt(Math.min(1, months / 59));
    const youth = clamp((months - 59) / 120, 0, 1);
    const young = 1 - (Math.sqrt(0.64 + 0.8 * youth) - 0.8) / 0.4;
    const years = (months + 0.5) / 12;
    let last = 0,
      survival = 0;
    for (const { epoch, last: end } of BIRTH_PERIODS) {
      const [start, , , , , infantRate, youngRate, mean] = epoch;
      const spread = start >= 1951 ? 13 : 16;
      const adult = months < 180 ? 1 : 0.491 * gompertzSurvival(years, mean + 1.8) + 0.509 * gompertzSurvival(years, mean - 1.8);
      survival += ((end - last) / TOTAL) * (infantRate * underFive + youngRate * young + (1 - infantRate - youngRate) * adult);
      last = end;
    }
    return clamp(survival, 0, 1);
  }
  function lifespanPlacement(months) {
    const longer = lifespanSurvival(months);
    const asLong = lifespanSurvival(months - 1);
    let above = longer * ORDINARY_POPULATION;
    let below = (1 - asLong) * ORDINARY_POPULATION;
    let tied = (asLong - longer) * ORDINARY_POPULATION;
    for (const life of HISTORICAL_LIFETIMES) {
      if (life > months) above++;
      else if (life < months) below++;
      else tied++;
    }
    return { above, below: TOTAL - above - tied, tied, total: TOTAL };
  }

  // Verified fallback snapshots grouped by tier, birthplace, and drama requirement.
  const REGIONAL_RESERVES = [];

  // At least one card of drama 6+ every 3-6 packs, and one of 9+ every 9-12 packs.
  const DRAMA_WINDOWS = [
    { low: 6, high: 7, minimum: 3, maximum: 6 },
    { low: 9, high: 9, minimum: 9, maximum: 12 },
  ];
  const DRAMA_RESERVE_LEVELS = [0, 2, 4, 6, 7, 9];
  const reserveLevel = (drama) =>
    Math.max(
      0,
      DRAMA_RESERVE_LEVELS.findIndex((level) => level >= drama),
    );
  const normalizeName = (name) =>
    name
      .normalize("NFKC")
      .replace(/[\s·・.'’\-]/g, "")
      .toLowerCase();
  const famousNames = new Set(HISTORICAL_ROWS.map((row) => normalizeName(row[1])));
  const vividBynames = new Set([
    "岩雀",
    "赤石",
    "小鹿",
    "北风",
    "芦苇",
    "细雨",
    "白羽",
    "星火",
    "稻香",
    "雨季",
    "白鹭",
    "河湾",
    "木棉",
    "玉米",
    "雨水",
    "白云",
    "山谷",
    "白石",
  ]);
  function nameDrama(person) {
    if (person.historical) return 0;
    const full = normalizeName(person.name);
    if (famousNames.has(full)) return 3;
    const parts = person.name.split("·");
    if (new Set(parts).size < parts.length) return 3;
    if (/(.{2,})\1/u.test(full)) return 2;
    if (parts.length > 1 && parts.some((part) => vividBynames.has(part))) return 1;
    return 0;
  }
  function serialDrama(id) {
    const digits = String(id);
    let score = 0;
    for (const match of digits.matchAll(/(\d)\1{3,}/g)) score = Math.max(score, Math.min(3, match[0].length - 3));
    for (let i = 0; i < digits.length - 3; i++) {
      for (let length = 4; length <= 7 && i + length <= digits.length; length++) {
        const run = digits.slice(i, i + length);
        if ("0123456789".includes(run) || "9876543210".includes(run)) score = Math.max(score, Math.min(3, length - 3));
        if (length >= 5 && run === [...run].reverse().join("")) score = Math.max(score, length >= 7 ? 2 : 1);
      }
    }
    if (/(\d{2})\1\1\1|(\d{3})\2\2|123321|314159|5201314/.test(digits)) score = Math.max(score, 3);
    else if (/(\d{2})\1\1|(\d{3})\2|12121|89898|24680|13579|8888|6666/.test(digits)) score = Math.max(score, 2);
    else if (/(\d{2})\1|1314|520520|250250|6767/.test(digits)) score = Math.max(score, 1);
    return score;
  }
  function wishDrama(person) {
    const [body, intellect, happiness, fame] = person.attributes.map((item) => item.score);
    const { remaining, life, wishKind, age } = person;
    if (!wishKind) return 0;
    const future = ["longLife", "familyLives", "stayTogether", "seeFuture", "returnHome", "growUp"].includes(wishKind);
    if (remaining !== null) {
      if (remaining <= 12 && future) return remaining <= 1 ? 9 : remaining <= 3 ? 8 : 5;
      if (remaining <= 36 && ["longLife", "growUp", "stayTogether"].includes(wishKind)) return 3;
      if (remaining <= 6 && ["heal", "care"].includes(wishKind)) return body <= 20 ? 5 : 3;
      if (remaining <= 6 && ["money", "recognition"].includes(wishKind)) return 3;
      if (life >= 1128 && age >= 1080 && wishKind === "longLife") return 2;
    }
    if (wishKind === "quiet" && fame >= 95) return fame >= 119 ? 4 : 3;
    if (wishKind === "strength" && body <= 12) return body <= 4 ? 3 : 2;
    if (wishKind === "recognition" && fame <= 12 && intellect >= 80) return 3;
    if (wishKind === "learn" && intellect <= 9) return 2;
    if (wishKind === "food" && happiness <= 20) return 1;
    return 0;
  }
  function talentDrama(person) {
    if (person.historical) return 0;
    let score = 0;
    for (const tag of person.tags) if (tag.early) score = Math.max(score, Math.min(6, 3 + tag.tier));
    const talent = careerTalent(person.tags, person.year, person.age);
    if (talent && !talent.fits.test(person.role)) score = Math.max(score, Math.min(6, 2 + talent.tag.tier));
    return score;
  }
  function dramaScore(person) {
    const [body, intellect, happiness, fame, looks, luck] = person.attributes.map((attribute) => attribute.score);
    const high = Math.max(body, intellect, happiness, fame, looks, luck),
      low = Math.min(body, intellect, happiness, fame, looks, luck);
    const { life, remaining, age, wishKind, tags } = person;
    let score = nameDrama(person) + serialDrama(person.id) + wishDrama(person) + talentDrama(person);
    if (high >= 99 && low <= 4) score += 3;
    else if (high >= 95 && low <= 8) score += 2;
    else if ((high >= 88 && low <= 14) || (happiness >= 78 && body <= 28) || (intellect >= 84 && fame <= 22)) score += 1;
    else if ((looks >= 93 && luck <= 10) || (luck >= 96 && happiness <= 8)) score += 1;

    if (life !== null) {
      if (life <= 24 && age < 12 && tags.length >= 2) {
        score += 3 + Math.min(2, tags.length - 2);
      }
      if (happiness >= 99 && remaining <= 12) {
        score += remaining <= 3 ? (age < 360 ? 5 : 4) : 3;
      }
      if (life >= 984 && body <= 38) score += body <= 10 ? 3 : body <= 23 ? 2 : 1;
      if (life >= 72 && life <= 360 && body >= 70) score += body >= 91 ? 2 : 1;
      if (remaining <= 3 && age >= 72) score++;
    }
    if (happiness <= 26 && ["stayTogether", "familyLives", "returnHome", "quiet", "play"].includes(wishKind)) score++;
    if (age >= 768 && happiness >= 78) score += 1;
    return Math.min(score, 10);
  }
  function dramaRoll(low, high) {
    return low + Math.floor(Math.random() * (high - low + 1));
  }
  function dramaState(raw) {
    const left = DRAMA_WINDOWS.map((window, i) => {
      const value = raw?.left?.[i];
      return Number.isInteger(value) && value > 0 && value <= window.maximum ? value : dramaRoll(window.minimum, window.maximum);
    });
    const targets = DRAMA_WINDOWS.map(({ low, high }, i) => {
      const value = raw?.targets?.[i];
      return Number.isInteger(value) && value >= low && value <= high ? value : dramaRoll(low, high);
    });
    return { left, targets, queue: validDramaQueue(raw?.queue) };
  }
  function validDramaQueue(keys) {
    return Array.isArray(keys) ? keys.filter((key) => validKey(key) && historicalById.has(Number(key.split(":")[0]))) : [];
  }
  function requiredDrama(state) {
    return Math.max(0, ...state.targets.map((target, i) => (state.left[i] === 1 ? target : 0)));
  }
  function drawDramaticPack(
    state,
    seenWishes,
    weights = BASE_CARD_WEIGHTS,
    recentNames = new Set(),
    owned = new Set(),
    groups = null,
    keepUR = false,
  ) {
    if (!weights.some((w) => w > 0)) weights = [1, 0, 0, 0, 0];
    const tier = rollCardTier(weights);
    const minimum = requiredDrama(state);
    const group = groups
      ? weighted(
          BIRTH_GROUP_WEIGHTS.filter(([, g]) => groups.includes(g)),
          Math.random,
        )
      : rollBirthGroup();
    const named = drawNamedCandidate(tier, weights, owned, groups);
    const queue = state.queue.slice();
    if (named) queue.push(personKey(named));
    for (const [i, key] of queue.entries()) {
      const person = loadPerson(key);
      if (person.tier !== tier || owned.has(personKey(person)) || (groups && !groups.includes(birthGroup(person)))) continue;
      if (dramaScore(person) < minimum) {
        const nearEnd = snapshot(person, person.maxAge);
        if (nearEnd.tier !== tier || dramaScore(nearEnd) < minimum) continue;
        queue.splice(i, 1);
        return { person: nearEnd, queue };
      }
      queue.splice(i, 1);
      return { person, queue };
    }
    if (named && tier === 4) {
      queue.splice(queue.indexOf(personKey(named)), 1);
      return { person: named, queue };
    }
    const seen = new Set(seenWishes.slice(-RECENT_WISH_LIMIT));
    const preferred = minimum || (Math.random() < 0.48 ? 2 : 0);
    // candidates from another birthplace are rejected cheaply, so a small region gets many more of them
    for (let i = 0, tried = 0; i < 8000 && tried < 480; i++) {
      const person = drawTierCandidate(tier, group, owned);
      if (person) tried++;
      if (!person || person.tier !== tier || recentNames.has(person.name) || owned.has(personKey(person))) continue;
      if (dramaScore(person) < preferred) {
        if (preferred < 6 || person.life === null) continue;
        const late = snapshot(person, person.maxAge);
        if (late.tier !== tier || dramaScore(late) < preferred) continue;
        return { person: availableWish(late, seen), queue };
      }
      return { person: availableWish(person, seen), queue };
    }
    const fresh = (list) => list.filter((key) => !owned.has(key));
    let reserve = fresh(REGIONAL_RESERVES[tier][group][reserveLevel(preferred)]);
    if (!reserve.length) reserve = REGIONAL_RESERVES[tier][group].map(fresh).find((list) => list.length) ?? [];
    // Thin pools: any allowed birthplace, then any famous person of the tier, then the tier below.
    if (!reserve.length)
      reserve = fresh(REGIONAL_RESERVES[tier].flatMap((lists, g) => (!groups || groups.includes(g) ? lists.flat() : [])));
    if (!reserve.length && HISTORICAL_TIERS[tier].length) {
      const pool = HISTORICAL_TIERS[tier].filter(([, e]) => !groups || groups.includes(birthGroup(e.identity)));
      if (pool.length) {
        for (let n = 0; n < 80; n++) {
          const { identity, start, span } = weighted(pool, Math.random);
          const person = snapshot(identity, start + Math.floor(Math.random() * span));
          if (!owned.has(personKey(person))) return { person, queue };
        }
      }
    }
    if (!reserve.length) {
      if (tier === 4 && keepUR) return { person: drawPityUR(owned, groups), queue };
      return drawDramaticPack(
        state,
        seenWishes,
        weights.map((w, i) => (i < tier ? w : 0)),
        recentNames,
        owned,
        groups,
      );
    }
    if (minimum > 0) {
      // rare tiers have few people: look through every allowed birthplace, also near the end of each life
      const pool = fresh(REGIONAL_RESERVES[tier].flatMap((lists, g) => (!groups || groups.includes(g) ? lists.flat() : [])));
      const offset = Math.floor(Math.random() * pool.length);
      for (let n = 0; n < Math.min(pool.length, 240); n++) {
        const p = loadPerson(pool[(offset + n) % pool.length]);
        if (recentNames.has(p.name)) continue;
        if (dramaScore(p) >= minimum) return { person: availableWish(p, seen), queue };
        if (p.life !== null) {
          const late = snapshot(p, p.maxAge);
          if (late.tier === tier && dramaScore(late) >= minimum && !owned.has(personKey(late)))
            return { person: availableWish(late, seen), queue };
        }
      }
      // A small region may hold no such card at this tier; the promised drama comes first, from the tier below.
      if (tier > 1 && !(tier === 4 && keepUR))
        return drawDramaticPack(
          state,
          seenWishes,
          weights.map((w, i) => (i < tier ? w : 0)),
          recentNames,
          owned,
          groups,
        );
    }
    const start = Math.floor(Math.random() * reserve.length);
    const first = loadPerson(reserve[start]);
    if (!recentNames.has(first.name)) return { person: availableWish(first, seen), queue };
    for (let i = 1; i < reserve.length; i++) {
      const person = loadPerson(reserve[(start + i) % reserve.length]);
      if (!recentNames.has(person.name)) return { person: availableWish(person, seen), queue };
    }
    return { person: availableWish(first, seen), queue };
  }
  function advanceDrama(state, person, queue) {
    const score = dramaScore(person);
    const completed = state.left.map((left, i) => score >= (left === 1 ? state.targets[i] : DRAMA_WINDOWS[i].low));
    const left = DRAMA_WINDOWS.map((window, i) =>
      completed[i] ? dramaRoll(window.minimum, window.maximum) : Math.max(1, state.left[i] - 1),
    );
    const targets = DRAMA_WINDOWS.map(({ low, high }, i) => (completed[i] ? dramaRoll(low, high) : state.targets[i]));
    return { left, targets, queue };
  }

  const STORE = "touhou-spell-archive-v1";
  let storageIssue = false;
  function validKey(key) {
    if (typeof key !== "string" || !/^\d{1,12}:\d{1,4}$/.test(key)) return false;
    const [id, age] = key.split(":").map(Number);
    return supportedPersonId(id) && age < 122 * 12 && !retiredHistoricalIds.has(id);
  }
  function validPackKey(key) {
    if (typeof key !== "string") return false;
    const [kind, cards, extra] = key.split(":");
    if (!Object.hasOwn(PACK_KINDS, kind)) return false;
    return PACK_KINDS[kind].famous ? cards === "1" && extra === undefined : [1, 3, 5, 10].includes(Number(cards));
  }
  function validPack(keys) {
    return Array.isArray(keys) && [1, 5].includes(keys.length) && keys.every(validKey);
  }
  const BASE_START = 10;
  // a pity that was never saved belongs to a player who started before it existed: off
  const readPity = (p, cap, keys) =>
    p && typeof p === "object" && !p.off
      ? { off: false, boost: Math.max(0, Math.min(cap, Number(p.boost) || 0)) }
      : { off: p ? true : keys.length > 0, boost: 0 };
  function readUrPity(value, keys, gifted) {
    if (value === -1 || (Number.isInteger(value) && value >= 0 && value <= 500)) return value;
    const gifts = new Set(gifted);
    return keys.some((key) => !gifts.has(key) && loadPerson(key).tier === 4) ? -1 : 0;
  }
  function load() {
    const fresh = {
      keys: [],
      favorites: [],
      pending: null,
      draws: 0,
      sound: true,
      guideSeen: false,
      wishHistory: [],
      cardWishes: {},
      drama: dramaState(),
      packs: { "base:1": BASE_START },
      baseLimited: true,
      chests: 0,
      pity: { off: false, boost: 0 },
      pitySR: { off: false, boost: 0 },
      urPity: 0,
      currentPack: "base:1",
      market: null,
      gifted: [],
      pastLives: {},
      nameOverrides: {},
      freeUsed: [],
      giftDay: null,
      trophy: null,
      level: { lv: 1, charge: 0 },
      parked: {},
    };
    try {
      const raw = JSON.parse(localStorage.getItem(STORE));
      if (!raw) return fresh;
      const keys = Array.isArray(raw.keys) ? [...new Set(raw.keys.filter(validKey))] : [];
      const present = new Set(keys);
      const favorites = Array.isArray(raw.favorites) ? [...new Set(raw.favorites.filter((key) => present.has(key)))] : [];
      const validWish = (id) => Number.isInteger(id) && id >= 0 && id < WISH_BY_ID.length;
      const cardWishes = Object.fromEntries(
        Object.entries(raw.cardWishes ?? {}).filter(([key, id]) => present.has(key) && validWish(id) && id > 0),
      );
      const wishHistory = Array.isArray(raw.wishHistory)
        ? raw.wishHistory.slice(-RECENT_WISH_LIMIT).map((id) => (validWish(id) ? id : 0))
        : keys.slice(-RECENT_WISH_LIMIT).map((key) => applyWish(loadPerson(key), cardWishes[key]).wishId);
      const drama = dramaState(raw.drama);
      const packs = Object.fromEntries(
        Object.entries(raw.packs ?? {}).filter(([key, count]) => validPackKey(key) && Number.isInteger(count) && count > 0),
      );
      if (raw.baseLimited !== true) packs["base:1"] = BASE_START; // the basic pack used to be endless: every player starts the limited version with ten
      const currentPack = validPackKey(raw.currentPack) && packs[raw.currentPack] ? raw.currentPack : (Object.keys(packs)[0] ?? "base:1");
      const rm = raw.market,
        str = (v) => (typeof v === "string" ? v.slice(0, 24) : "");
      const market =
        rm && Array.isArray(rm.offers) && rm.offers.length === 6 && rm.offers.every(validPackKey)
          ? {
              slot: str(rm.slot),
              offers: rm.offers.slice(),
              claimed: Array.isArray(rm.claimed) ? rm.claimed.filter((i) => Number.isInteger(i) && i >= 0 && i < 6) : [],
              goldClaimLevel: readGoldClaimLevel(rm),
              baseAt: Number.isFinite(rm.baseAt) ? rm.baseAt : 0,
            }
          : null;
      const rt = raw.trophy,
        cnt = (v) => (Number.isSafeInteger(v) && v >= 0 ? v : 0),
        cmap = (o, max) =>
          Object.fromEntries(
            Object.entries(o && typeof o === "object" ? o : {})
              .filter(([k, v]) => k.length < 12 && Number.isSafeInteger(v) && v >= 0 && v < max)
              .slice(0, 80),
          );
      const trophy =
        rt && typeof rt === "object"
          ? {
              seen: cmap(rt.seen, 20),
              n: rt.n && typeof rt.n === "object" ? cmap(rt.n, 1e9) : null,
              legacy: rt.n ? undefined : { market: cnt(rt.market), gifts: cnt(rt.gifts), ads: cnt(rt.ads), streak: cnt(rt.streak) },
              kinds: Array.isArray(rt.kinds) ? rt.kinds.filter((k) => typeof k === "string" && !!PACK_KINDS[k]).slice(0, 200) : [],
              day: typeof rt.day === "string" ? rt.day.slice(0, 12) : "",
            }
          : null;
      const level =
        raw.level &&
        Number.isSafeInteger(raw.level.lv) &&
        raw.level.lv >= 1 &&
        Number.isInteger(raw.level.charge) &&
        raw.level.charge >= 0 &&
        raw.level.charge < 10
          ? {
              lv: raw.level.lv,
              charge: raw.level.charge,
              tints: Array.isArray(raw.level.tints)
                ? raw.level.tints.slice(0, raw.level.charge).map((t) => Math.max(0, Math.min(4, t | 0)))
                : [],
            }
          : { lv: 1, charge: 0, tints: [] };
      const freeUsed = Array.isArray(raw.freeUsed) ? raw.freeUsed.filter((k) => typeof k === "string" && k.length < 20).slice(0, 20) : [];
      const giftDay =
        raw.giftDay && typeof raw.giftDay.day === "string" && Number.isInteger(raw.giftDay.count)
          ? { day: raw.giftDay.day.slice(0, 12), count: Math.max(0, raw.giftDay.count) }
          : null;
      const pastLives = Object.fromEntries(
        Object.entries(raw.pastLives ?? {})
          .filter(([key, name]) => present.has(key) && typeof name === "string")
          .map(([key, name]) => [key, name.slice(0, 20)]),
      );
      const nameOverrides = Object.fromEntries(
        Object.entries(raw.nameOverrides ?? {})
          .filter(([key, name]) => present.has(key) && typeof name === "string")
          .map(([key, name]) => [key, name.slice(0, 20)]),
      );
      const gifted = Array.isArray(raw.gifted) ? raw.gifted.filter((key) => present.has(key)) : [];
      const urPity = readUrPity(raw.urPity, keys, gifted);
      // a pre-drawn pack keeps all of its cards, so neither a reload nor a detour can redraw it
      const readPending = (p) =>
        validPack(p?.cards)
          ? {
              cards: p.cards.slice(0, 1),
              queue: validDramaQueue(p.queue),
              name: typeof p.name === "string" ? p.name.slice(0, 20) : undefined,
              wishId: p.wishId,
              pack: validPackKey(p.pack) ? p.pack : "base:1",
              rest:
                Array.isArray(p.rest) && p.rest.length < 10 && p.rest.every((c) => c && validPack([c.key]) && Number.isInteger(c.tier))
                  ? p.rest.map((c) => ({ key: c.key, wishId: c.wishId, queue: validDramaQueue(c.queue), tier: c.tier }))
                  : undefined,
            }
          : null;
      let pending = readPending(raw.pending);
      const parked = Object.fromEntries(
        Object.entries(raw.parked && typeof raw.parked === "object" ? raw.parked : {})
          .filter(([k]) => validPackKey(k))
          .map(([k, p]) => [k, readPending(p)])
          .filter(([, p]) => p)
          .slice(0, 80),
      );
      if (pending) {
        const person = availableWish(applyWish(loadPerson(pending.cards[0]), pending.wishId), new Set(wishHistory));
        pending.wishId = person.wishId;
        if (!pending.rest && packCards(pending.pack) <= 1) pending.rest = [];
        if (!packKind(pending.pack).famous && dramaScore(person) < requiredDrama(drama) && !pending.rest?.length) {
          const carried = pending.queue.concat(person.historical ? pending.cards : []);
          drama.queue = [...new Set([...drama.queue, ...carried])];
          pending = null;
        }
      }
      return {
        keys,
        favorites,
        wishHistory,
        cardWishes,
        pending,
        draws: Number.isSafeInteger(raw.draws) && raw.draws >= 0 ? raw.draws : 0,
        sound: raw.sound !== false,
        guideSeen: raw.guideSeen === true,
        drama,
        packs,
        currentPack,
        market,
        gifted,
        pastLives,
        nameOverrides,
        freeUsed,
        giftDay,
        trophy,
        level,
        parked,
        baseLimited: true,
        chests: Number.isSafeInteger(raw.chests) && raw.chests >= 0 ? raw.chests : 0,
        pity: readPity(raw.pity, 0.8, keys),
        pitySR: readPity(raw.pitySR, 0.5, keys),
        urPity,
      };
    } catch {
      storageIssue = true;
      return fresh;
    }
  }
  let save = load();
  const isNamesakeCard = (key) => Object.hasOwn(save.nameOverrides, key);
  const loadCollectedPerson = (key) => {
    const person = applyWish(loadPerson(key), save.cardWishes[key]),
      name = save.nameOverrides?.[key];
    return name ? { ...person, name } : person;
  };
  function storeSave() {
    try {
      localStorage.setItem(STORE, JSON.stringify(save));
      storageIssue = false;
    } catch {
      storageIssue = true;
    }
  }
  const LEVEL_START = [40000, 10000, 400, 20, 1],
    LEVEL_FULL = BASE_CARD_WEIGHTS.slice(),
    LEVEL_REFERENCE = 100,
    LEVEL_CELLS = 10,
    LEVEL_CHARGE = [1, 2, 5, 10, 50];
  function originalLevelWeights(lv) {
    const k = 0.045,
      t = (1 - Math.exp(-k * (lv - 1))) / (1 - Math.exp(-k * (LEVEL_REFERENCE - 1)));
    return LEVEL_START.map((a, i) => a ** (1 - t) * LEVEL_FULL[i] ** t);
  }
  function weightShares(weights) {
    const total = weights.reduce((sum, w) => sum + w, 0);
    return weights.map((w) => w / total);
  }
  const LEVEL_REFERENCE_SHARES = weightShares(LEVEL_FULL);
  const LEVEL_NEXT_SHARES = weightShares(originalLevelWeights(LEVEL_REFERENCE + 1));
  // Keep the original first step past 100, then taper toward each target.
  const HIGH_LEVEL_CURVES = [0.1, 0.01, 0.001].map((target, i) => {
    const tier = i + 2,
      start = LEVEL_REFERENCE_SHARES[tier],
      gap = target - start;
    const rate = Math.log1p(-(LEVEL_NEXT_SHARES[tier] - start) / gap);
    return { start, gap, rate };
  });
  function levelWeights(lv) {
    const weights = originalLevelWeights(lv),
      extra = lv - LEVEL_REFERENCE;
    if (extra <= 0) return weights;
    const rare = weightShares(weights)[1];
    const high = HIGH_LEVEL_CURVES.map(({ start, gap, rate }) => start - gap * Math.expm1(rate * extra));
    return [1 - rare - high.reduce((sum, p) => sum + p, 0), rare, ...high];
  }
  function applyLevel() {
    BASE_CARD_WEIGHTS.splice(0, 5, ...levelWeights(save.level.lv));
  }
  save.level ??= { lv: 1, charge: 0 };
  applyLevel();

  // Romanized given and family names by language, for guessing where a typed Latin-letter name comes from.

  // Scores every language by how likely its people are to carry this Latin-letter name; the phone language only tips close calls.

  /* ---------- languages: the game is written in Chinese and translated where it is shown ----------
   Every text node and label is passed through tr() as it appears: exact phrases first, then patterns
   (numbers, 「国家 · 时期」 lines, trophy goals), each captured piece translated in turn. */
  // lang -> {words:{zh:text}, pats:{id:template}}
  // wishes are built from templates: fill a language's templates with the same picks as the Chinese

  // patterns: id, regex over the Chinese text. $1.. in a language's template are filled with the (translated) captures.

  let LANG = "zh";
  try {
    localStorage.removeItem("archive-lang");
  } catch {}

  const HAN = /[一-鿿]/;
  function trIn(lang, s) {
    return s;
  }
  // translate one piece of Chinese text into the current language (English, then the original, when a phrase is missing)
  function tr(s, lang = LANG) {
    if (lang === "zh" || !s || !HAN.test(s)) return s;
    if (lang === "zh-Hant") return I18N[lang].words[s] ?? toHant(s);
    const t = s.trim();
    if (!t) return s;
    if (lang !== "zh-Hant") {
      const latin = NAME_LATIN.get(t);
      if (latin) {
        const n = localName(t, lang) ?? latin;
        return t === s ? n : s.replace(t, n);
      }
    }
    let out = trIn(lang, t) ?? (lang !== "en" ? trIn("en", t) : null);
    if (out === null) return s;
    const post = I18N[lang]?.post;
    if (post) out = post(out);
    return t === s ? out : s.replace(t, out);
  }
  // ---- the page: every text node and label goes through tr() as it appears ----
  const I18N_ATTRS = ["aria-label", "title", "placeholder", "alt"];
  const i18nSrc = new WeakMap();
  function trNode(node) {
    if (node.nodeType === 3) {
      const v = node.nodeValue,
        known = i18nSrc.get(node);
      if (known && v === known.out) return;
      const src = known && v === known.out ? known.src : v;
      if (!HAN.test(src) && !known) {
        return;
      }
      const out = tr(src);
      i18nSrc.set(node, { src, out });
      if (out !== v) node.nodeValue = out;
    } else if (node.nodeType === 1) {
      if (node.closest("script,style")) return;
      for (const a of I18N_ATTRS) {
        const v = node.getAttribute(a);
        if (!v) continue;
        const key = "__i18n_" + a,
          known = node[key];
        if (known && v === known.out) continue;
        if (!HAN.test(v)) continue;
        const out = tr(v);
        node[key] = { src: v, out };
        if (out !== v) node.setAttribute(a, out);
      }
      const w = document.createTreeWalker(node, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, I18N_SKIP);
      let n = w.nextNode();
      while (n) {
        if (n.nodeType === 3) trNode(n);
        else if (n !== node) for (const a of I18N_ATTRS) if (n.hasAttribute(a)) trAttrs(n);
        n = w.nextNode();
      }
    }
  }
  function trAttrs(el) {
    for (const a of I18N_ATTRS) {
      const v = el.getAttribute(a);
      if (!v) continue;
      const key = "__i18n_" + a,
        known = el[key];
      if (known && v === known.out) continue;
      if (!HAN.test(v)) continue;
      const out = tr(v);
      el[key] = { src: v, out };
      if (out !== v) el.setAttribute(a, out);
    }
  }
  // the game's own <script> text is never page text: skipping it saves converting megabytes on a language change
  const I18N_SKIP = {
    acceptNode: (n) => (n.nodeName === "SCRIPT" || n.nodeName === "STYLE" ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
  };

  // put every node back to its Chinese source, then translate again (used when the language changes)

  // singular after a lone 1: "1 card", "1 pack"

  // wishes

  // Traditional Chinese: converted from the Simplified text as it is shown.
  const S2T = {};

  const S2T_NAME = {
    于: "于",
    后: "后",
    范: "范",
    余: "余",
    谷: "谷",
    钟: "鍾",
    游: "游",
    台: "台",
    干: "干",
    里: "里",
    斗: "斗",
    复: "复",
    几: "几",
    云: "雲",
    丰: "豐",
    庄: "莊",
  };
  const S2T_RE = new RegExp(
    Object.keys(S2T_PHRASES)
      .sort((a, b) => b.length - a.length)
      .join("|") +
      "|(?<=[这那哪家心村城夜屋手梦眼地田水山林河院锅嘴怀肚脑队店厂园营库包箱袋镇宫寺庙子窑洞壶碗杯桶车船海湖池井泉巷街路房楼厅床柜窗门坑圈群这])里",
    "g",
  );
  const s2tChars = (s) => {
    let o = "";
    for (const ch of s) o += S2T[ch] ?? ch;
    return o;
  };
  const S2T_CACHE = new Map();
  let S2T_FAMOUS = null;
  function toHant(s) {
    let out = S2T_CACHE.get(s);
    if (out !== undefined) return out;
    S2T_FAMOUS ??= new Set(typeof HISTORICAL_ROWS !== "undefined" ? HISTORICAL_ROWS.map((r) => r[1]) : []);
    if (NAME_LATIN.has(s) || S2T_FAMOUS.has(s)) {
      out = "";
      for (const ch of s) out += S2T_NAME[ch] ?? S2T[ch] ?? ch;
    } else {
      out = "";
      let last = 0;
      for (const m of s.matchAll(S2T_RE)) {
        out += s2tChars(s.slice(last, m.index)) + (m[0] === "里" ? "裡" : S2T_PHRASES[m[0]]);
        last = m.index + m[0].length;
      }
      out += s2tChars(s.slice(last));
    }
    if (S2T_CACHE.size > 20000) S2T_CACHE.clear();
    S2T_CACHE.set(s, out);
    return out;
  }

  // ja: generated by gen_lang.py

  // ko: generated by gen_lang.py

  // es: generated by gen_lang.py

  // pt: generated by gen_lang.py

  // fr: generated by gen_lang.py

  // de: generated by gen_lang.py

  // it: generated by gen_lang.py

  // ru: generated by gen_lang.py

  // ar: generated by gen_lang.py

  // hi: generated by gen_lang.py

  // id: generated by gen_lang.py

  // tr: generated by gen_lang.py

  // vi: generated by gen_lang.py

  // th: generated by gen_lang.py

  /* places, roles and a few labels found missing by a full sweep */

  // small patterns added after the language files

  /* ===================== presentation layer: sound, motion, interface ===================== */
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const shapes = {
    star: '<path fill="currentColor" stroke="none" d="M12 1c.7 5.6 4.4 9.3 11 11-6.6 1.7-10.3 5.4-11 11-.7-5.6-4.4-9.3-11-11C7.6 10.3 11.300 6.600 12 1Z"/>',
    arrow: '<path d="M4 12h15m-5.500-5.500L19 12l-5.500 5.500"/>',
    back: '<path d="M20 12H5m5.500 5.500L5 12l5.500-5.500"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.300 9.200a2.800 2.800 0 0 1 5.500.700c0 1.900-2.800 2.200-2.800 4.100m0 2.900h.010"/>',
    book: '<rect x="4.500" y="3.500" width="15" height="17" rx="2"/><path d="M8.500 3.500v17m3-12.500h4.500m-4.500 3.500h3.500"/>',
    heart:
      '<path d="M20.500 8.700c0 4.300-8.500 9.800-8.500 9.800s-8.500-5.500-8.500-9.800A4.300 4.300 0 0 1 12 7.100a4.300 4.300 0 0 1 8.500 1.600Z"/>',
    sound: '<path d="M4 9.500v5h3.500l4.500 3.800V5.700L7.500 9.500H4Zm11.500 0a4 4 0 0 1 0 5m2.700-7.300a7.500 7.500 0 0 1 0 9.600"/>',
    mute: '<path d="M4 9.500v5h3.500l4.500 3.800V5.700L7.500 9.500H4Zm12 .500 4 4m0-4-4 4"/>',
    shield: '<path d="M12 3 4 6v6c0 4.5 4 7.5 8 9 4-1.5 8-4.5 8-9V6z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
    file: '<path d="M6 3h8l4 4v14H6zM14 3v5h4M9 12h6m-6 4h6"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 10.300v5.200m0-8.100h.010"/>',
  };
  const icon = (name) =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${shapes[name]}</svg>`;
  document.querySelectorAll("[data-icon]").forEach((el) => (el.innerHTML = icon(el.dataset.icon)));

  /* ---------- sound ---------- */
  let AC = null,
    master,
    verbIn,
    noiseBuf,
    tearNodes = null;
  const iosAudio = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  let audioRebuildAfterReturn = false;
  function resetAudioContext() {
    const previous = AC;
    if (tearNodes) {
      try {
        tearNodes.src.stop();
      } catch {}
      tearNodes = null;
    }
    AC = null;
    master = null;
    verbIn = null;
    noiseBuf = null;
    voiceEnds.length = 0;
    if (previous && previous.state !== "closed") {
      try {
        previous.close().catch(() => {});
      } catch {}
    }
  }
  function resumeAudioContext() {
    if (!save.sound || !AC || document.hidden || AC.state === "closed" || AC.state === "running") return;
    try {
      AC.resume().catch(() => {});
    } catch {}
  }
  function audio() {
    if (!save.sound || document.hidden) return null;
    if (AC?.state === "closed") resetAudioContext();
    try {
      if (!AC) {
        const A = window.AudioContext || window.webkitAudioContext;
        if (!A) return null;
        AC = new A();
        const comp = AC.createDynamicsCompressor();
        comp.threshold.value = -16;
        comp.knee.value = 12;
        comp.ratio.value = 3.5;
        comp.attack.value = 0.004;
        comp.release.value = 0.2;
        master = AC.createGain();
        master.gain.value = 0.85;
        master.connect(comp);
        comp.connect(AC.destination);
        const len = Math.floor(AC.sampleRate * 2.6),
          ir = AC.createBuffer(2, len, AC.sampleRate);
        for (let c = 0; c < 2; c++) {
          const d = ir.getChannelData(c);
          for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6) * (i < 400 ? i / 400 : 1);
        }
        verbIn = AC.createConvolver();
        verbIn.buffer = ir;
        const wet = AC.createGain();
        wet.gain.value = 0.42;
        verbIn.connect(wet);
        wet.connect(master);
        const n = AC.sampleRate * 2;
        noiseBuf = AC.createBuffer(1, n, AC.sampleRate);
        const nd = noiseBuf.getChannelData(0);
        for (let i = 0; i < n; i++) nd[i] = Math.random() * 2 - 1;
      }
      resumeAudioContext();
      return AC;
    } catch {
      return null;
    }
  }
  function route(node, wet) {
    node.connect(master);
    if (wet > 0) {
      const send = AC.createGain();
      send.gain.value = wet;
      node.connect(send);
      send.connect(verbIn);
    }
  }
  function shape(gain, t, attack, decay, volume) {
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, volume), t + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
  }
  // Phones choke when hundreds of voices sound at once (UR ceremonies used to start ~670), so bells keep to a budget:
  // partials above hearing or too quiet to notice are skipped, and when many voices are already ringing only the fundamental plays.
  const voiceEnds = [];
  function voicesAt(t) {
    while (voiceEnds.length && voiceEnds[0] < t) voiceEnds.shift();
    return voiceEnds.length;
  }
  function addVoice(end) {
    let i = voiceEnds.length;
    while (i && voiceEnds[i - 1] > end) i--;
    voiceEnds.splice(i, 0, end);
  }
  function bell(freq, t, decay, volume, wet = 0.55) {
    const busy = voicesAt(t);
    if (busy >= 110 && volume < 0.06) return;
    for (const [ratio, level] of busy >= 60
      ? [[1, 1]]
      : [
          [1, 1],
          [2.76, 0.26],
          [5.4, 0.1],
        ]) {
      if (freq * ratio > 15000 || volume * level < 0.003) continue;
      addVoice(t + decay + 0.1);
      const osc = AC.createOscillator(),
        gain = AC.createGain();
      osc.type = "sine";
      osc.frequency.value = freq * ratio;
      shape(gain, t, 0.004, decay / Math.sqrt(ratio), volume * level);
      osc.connect(gain);
      route(gain, wet);
      osc.start(t);
      osc.stop(t + decay + 0.1);
    }
  }
  function pad(freqs, t, duration, volume) {
    const filter = AC.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 1500;
    const gain = AC.createGain();
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(volume, t + duration * 0.3);
    gain.gain.linearRampToValueAtTime(0, t + duration);
    filter.connect(gain);
    route(gain, 0.7);
    for (const f of freqs)
      for (const cents of [-7, 7]) {
        const osc = AC.createOscillator();
        osc.type = "triangle";
        osc.frequency.value = f;
        osc.detune.value = cents;
        osc.connect(filter);
        osc.start(t);
        osc.stop(t + duration + 0.05);
      }
  }
  function hiss(t, duration, volume, { type = "bandpass", f0 = 2000, f1 = f0, q = 1, attack = 0.008, wet = 0.12 } = {}) {
    const src = AC.createBufferSource(),
      filter = AC.createBiquadFilter(),
      gain = AC.createGain();
    src.buffer = noiseBuf;
    filter.type = type;
    filter.Q.value = q;
    filter.frequency.setValueAtTime(f0, t);
    filter.frequency.exponentialRampToValueAtTime(f1, t + duration);
    shape(gain, t, attack, Math.max(0.01, duration - attack), volume);
    src.connect(filter);
    filter.connect(gain);
    route(gain, wet);
    src.start(t, Math.random() * 1.2, duration + 0.1);
  }
  function thump(t, f0, f1, duration, volume) {
    const osc = AC.createOscillator(),
      gain = AC.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(f0, t);
    osc.frequency.exponentialRampToValueAtTime(f1, t + duration);
    shape(gain, t, 0.006, duration, volume);
    osc.connect(gain);
    gain.connect(master);
    osc.start(t);
    osc.stop(t + duration + 0.1);
  }
  function tone(type, f0, f1, t, duration, volume, wet = 0.2, attack = 0.01) {
    const osc = AC.createOscillator(),
      gain = AC.createGain(),
      filter = AC.createBiquadFilter();
    osc.type = type;
    osc.frequency.setValueAtTime(f0, t);
    osc.frequency.exponentialRampToValueAtTime(f1, t + duration);
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(Math.max(f0, f1) * 3, t);
    shape(gain, t, attack, Math.max(0.02, duration - attack), volume);
    osc.connect(filter);
    filter.connect(gain);
    route(gain, wet);
    osc.start(t);
    osc.stop(t + duration + 0.1);
  }

  window.__sfx = sfx;
  function sfx(kind, tier = 0) {
    try {
      playSoundEffect(kind, tier);
    } catch (e) {
      console.warn("Sound effect interrupted", e);
    }
  }
  function playSoundEffect(kind, tier = 0) {
    if (!audio()) return;
    try {
      const t = AC.currentTime + 0.015,
        arp = (notes, step, volume, decay) => notes.forEach((n, i) => bell(NOTE[n], t + i * step, decay, volume * (1 - i * 0.04)));
      if (kind === "tick") {
        bell(1568, t, 0.07, 0.05, 0.2);
        hiss(t, 0.03, 0.03, { type: "highpass", f0: 5000 });
      } else if (kind === "fav") {
        bell(NOTE.D6, t, 0.3, 0.07);
        bell(NOTE.A6, t + 0.09, 0.45, 0.07);
      } else if (kind === "claim") {
        // a pack lands in your hands: a soft thud, a paper swish, three bright rising bells
        thump(t, 170, 70, 0.22, 0.42);
        hiss(t, 0.2, 0.09, { f0: 900, f1: 5200, q: 0.8 });
        bell(NOTE.A5, t + 0.05, 0.28, 0.11);
        bell(NOTE.D6, t + 0.14, 0.34, 0.11);
        bell(NOTE.Fs6, t + 0.23, 0.7, 0.12);
        bell(NOTE.A6, t + 0.25, 0.9, 0.06);
      } else if (kind === "cell") {
        const step = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21][tier % 10];
        bell(880 * Math.pow(2, step / 12), t, 0.22, 0.032);
        bell(1760 * Math.pow(2, step / 12), t, 0.12, 0.01);
      } else if (kind === "levelParty") {
        // the level-up window: a little triumphant tune over two chords, with sparkles
        thump(t, 140, 50, 0.4, 0.4);
        thump(t + 0.98, 150, 46, 0.6, 0.5);
        pad([NOTE.D4, NOTE.A4, NOTE.Fs5], t, 1, 0.045);
        pad([NOTE.A3, NOTE.E4, NOTE.Cs5], t + 0.5, 0.5, 0.04);
        pad([NOTE.D4, NOTE.A4, NOTE.D5, NOTE.Fs5], t + 0.98, 1.8, 0.055);
        [
          ["A5", 0, 0.22],
          ["A5", 0.13, 0.22],
          ["D6", 0.26, 0.5],
          ["Fs6", 0.52, 0.24],
          ["E6", 0.65, 0.24],
          ["Fs6", 0.78, 0.3],
          ["A6", 0.98, 1.5],
          ["D7", 1.1, 1.6],
        ].forEach(([n, at, len], i) => bell(NOTE[n], t + at, len, i >= 6 ? 0.1 : 0.085));
        hiss(t + 0.7, 0.4, 0.05, { type: "highpass", f0: 2500, f1: 9000, attack: 0.25 });
        for (let i = 0; i < 12; i++)
          bell(NOTE[["A6", "D7", "Fs6", "E6"][i % 4]] * (i % 3 ? 1 : 2), t + 1.05 + i * 0.06 + Math.random() * 0.03, 0.5, 0.02);
      } else if (kind === "levelUp") {
        // a bright rising fanfare: a thump, a swell, and bells climbing an octave and a half
        thump(t, 150, 48, 0.5, 0.5);
        hiss(t, 0.5, 0.05, { type: "highpass", f0: 1800, f1: 9000, attack: 0.3 });
        pad([NOTE.D4, NOTE.A4, NOTE.D5, NOTE.Fs5], t, 1.5, 0.05);
        ["D5", "Fs5", "A5", "D6", "Fs6", "A6", "D7"].forEach((n, i) =>
          bell(NOTE[n], t + i * 0.07, i === 6 ? 1.3 : 0.45, 0.085 - i * 0.004),
        );
        bell(NOTE.D6, t + 0.62, 1.4, 0.07);
        bell(NOTE.A6, t + 0.62, 1.4, 0.06);
      } else if (kind === "unfav") bell(NOTE.A5, t, 0.16, 0.04, 0.3);
      else if (kind === "sheet") {
        hiss(t, 0.14, 0.05, { type: "lowpass", f0: 900, f1: 300 });
        bell(NOTE.A5, t, 0.22, 0.03);
      } else if (kind === "nav") hiss(t, 0.13, 0.04, { f0: 700, f1: 1700, q: 0.7 });
      else if (kind === "tear") {
        hiss(t, 0.72, 0.2, { f0: 1100, f1: 3600, q: 1.1, attack: 0.05 });
        for (let i = 0; i < 24; i++)
          hiss(t + Math.pow(i / 24, 0.85) * 0.7, 0.035, 0.1 + Math.random() * 0.12, { f0: 2500 + Math.random() * 4000, q: 3 });
        thump(t, 160, 90, 0.12, 0.08);
      } else if (kind === "burst") {
        thump(t, 120, 36, 0.55, 0.5);
        hiss(t, 0.5, 0.2, { type: "highpass", f0: 400, f1: 7000, attack: 0.03, wet: 0.4 });
        hiss(t, 0.26, 0.18, { type: "lowpass", f0: 3000, f1: 200 });
        for (let i = 0; i < 4 + tier * 3; i++) bell(2200 + Math.random() * 3200, t + 0.04 + Math.random() * 0.4, 0.4, 0.018);
      } else if (kind === "flip") {
        hiss(t, 0.22, 0.08, { f0: 500, f1: 2200, q: 0.8, attack: 0.07 });
        hiss(t + 0.34, 0.22, 0.06, { f0: 2400, f1: 600, q: 0.8, attack: 0.04 });
      } else if (kind === "pop") {
        hiss(t, 0.09, 0.14, { type: "lowpass", f0: 5200, f1: 700 });
        thump(t, 220, 90, 0.09, 0.14);
      } else if (kind === "rise") {
        hiss(t, 0.6, 0.1, { f0: 500, f1: 5200, q: 1.2, attack: 0.4, wet: 0.3 });
        ["D5", "Fs5", "A5", "D6"].forEach((n, i) => bell(NOTE[n], t + i * 0.11, 0.5, 0.045));
      } else if (kind === "charge") {
        tone("sawtooth", 82, 660, t, 0.72, 0.11, 0.3, 0.5);
        tone("sine", 164, 1320, t, 0.72, 0.07, 0.4, 0.55);
        hiss(t, 0.72, 0.14, { type: "highpass", f0: 900, f1: 8000, attack: 0.6, wet: 0.4 });
        for (let i = 0; i < 9; i++) bell(700 + i * 190, t + 0.08 + i * 0.07, 0.2, 0.02 + 0.004 * i);
      } else if (kind === "impact") {
        thump(t, 150, 30, tier >= 4 ? 1.4 : 1, tier >= 4 ? 0.75 : 0.6);
        hiss(t, 0.4, 0.28, { type: "lowpass", f0: 7000, f1: 160, wet: 0.5 });
        hiss(t, 0.7, 0.1, { type: "highpass", f0: 3000, f1: 9000, attack: 0.02, wet: 0.7 });
        for (const n of ["D3", "A3", "D4"]) bell(NOTE[n], t, 1.6, 0.07, 0.7);
      } else if (kind === "bloop") {
        const f = [392, 466, 523, 587, 698][Math.floor(Math.random() * 5)] * (1 + tier * 0.05);
        tone("sine", f, f * 1.9, t, 0.16, 0.055, 0.4, 0.01);
      } else if (kind === "swell") {
        hiss(t, 1.4, 0.07 + tier * 0.01, { type: "bandpass", f0: 280, f1: 1900, q: 0.6, attack: 1, wet: 0.7 });
        pad([NOTE.D3, NOTE.A3, NOTE.D4, NOTE.Fs4], t, 1.8, 0.028);
      } else if (kind === "urIntro") {
        hiss(t, 0.42, 0.22, { type: "highpass", f0: 1500, f1: 9000, attack: 0.38, wet: 0.5 });
        tone("sine", 110, 440, t, 0.4, 0.06, 0.4, 0.3);
        thump(t + 0.36, 120, 40, 1.4, 0.32);
        hiss(t + 0.36, 1.2, 0.1, { type: "bandpass", f0: 400, f1: 2200, q: 0.6, attack: 0.5, wet: 0.7 });
        pad([NOTE.D2, NOTE.A2, NOTE.D3, NOTE.A3, NOTE.D4, NOTE.Fs4, NOTE.A4], t + 0.36, 2.4, 0.05);
        for (const n of ["D5", "Fs5", "A5", "D6", "Fs6"]) bell(NOTE[n], t + 0.36, 2.4, 0.05, 0.9);
        const run = ["D5", "E5", "Fs5", "A5", "Cs6", "D6", "E6", "Fs6", "A6", "D7"];
        run.forEach((n, i) => bell(NOTE[n], t + 0.62 + i * 0.052, 0.5, 0.04));
        run
          .slice()
          .reverse()
          .forEach((n, i) => bell(NOTE[n], t + 1.24 + i * 0.052, 0.5, 0.035));
        hiss(t + 1.5, 0.6, 0.16, { type: "highpass", f0: 1200, f1: 9500, attack: 0.52, wet: 0.5 });
      } else if (kind === "roll") {
        // timpani roll that swells into a hit
        for (let i = 0; i < 22; i++) {
          const k = i / 21;
          thump(t + Math.pow(k, 0.8) * 1.5, 95 + k * 30, 48, 0.16, 0.07 + k * 0.2);
        }
        hiss(t, 1.6, 0.08, { type: "bandpass", f0: 300, f1: 1600, q: 0.7, attack: 1.4, wet: 0.4 });
        tone("sine", 55, 110, t, 1.6, 0.05, 0.3, 1.2);
      } else if (kind === "urBuild") {
        // waves rolling in, each one higher and closer than the last
        const waves = [0, 0.75, 1.35, 1.8],
          runs = [
            ["D4", "Fs4", "A4", "D5"],
            ["Fs4", "A4", "D5", "Fs5", "A5"],
            ["A4", "D5", "Fs5", "A5", "D6", "Fs6"],
            ["D5", "Fs5", "A5", "D6", "Fs6", "A6", "D7"],
          ];
        waves.forEach((w, k) => {
          hiss(t + w, 0.9, 0.1 + k * 0.05, { type: "bandpass", f0: 300, f1: 2600 + k * 1200, q: 0.6, attack: 0.5, wet: 0.7 });
          thump(t + w + 0.45, 90 + k * 10, 40, 0.9, 0.35 + k * 0.18);
          pad([NOTE.D2 * (k > 1 ? 1 : 2), NOTE.A2, NOTE.D3, NOTE.Fs4].slice(0, 2 + k), t + w, 1.4, 0.03 + k * 0.012);
          runs[k].forEach((n, i) => bell(NOTE[n], t + w + 0.05 + i * (0.07 - k * 0.01), 0.9, 0.05 + k * 0.008, 0.8));
        });
        hiss(t, 2, 0.12, { type: "highpass", f0: 800, f1: 9000, attack: 1.8, wet: 0.6 });
        tone("sine", 73.4, 146.8, t, 2, 0.07, 0.4, 1.7);
      } else if (kind === "urDrop") {
        // the crest: the whole chord at once, a waterfall of bells, then waves of runs under the reveal
        thump(t, 90, 30, 1.8, 1.5);
        thump(t + 0.02, 60, 28, 1.6, 0.9);
        hiss(t, 2.4, 0.26, { type: "lowpass", f0: 9000, f1: 300, wet: 0.7 });
        hiss(t, 1.8, 0.1, { type: "highpass", f0: 5000, f1: 9500, attack: 0.02, wet: 0.8 });
        pad([NOTE.D2, NOTE.A2, NOTE.D3, NOTE.A3, NOTE.D4, NOTE.Fs4, NOTE.A4, NOTE.Cs5, NOTE.E5], t, 6, 0.07);
        for (const n of ["D5", "Fs5", "A5", "D6", "Fs6", "A6"]) bell(NOTE[n], t, 3.2, 0.06, 0.9);
        const fall = ["D7", "A6", "Fs6", "E6", "D6", "Cs6", "A5", "Fs5", "E5", "D5"];
        fall.forEach((n, i) => bell(NOTE[n], t + 0.15 + i * 0.06, 1.2, 0.045, 0.9));
        const up = ["D5", "E5", "Fs5", "A5", "Cs6", "D6", "E6", "Fs6", "A6", "D7"];
        for (let wave = 0; wave < 4; wave++) {
          const at = t + 0.9 + wave * 0.95;
          hiss(at, 0.95, 0.07 + wave * 0.015, { type: "bandpass", f0: 400, f1: 3600, q: 0.6, attack: 0.45, wet: 0.7 });
          up.forEach((n, i) => bell(NOTE[n], at + i * 0.045, 0.7, 0.034 + wave * 0.004, 0.85));
          up.slice()
            .reverse()
            .forEach((n, i) => bell(NOTE[n], at + 0.5 + i * 0.04, 0.6, 0.026, 0.85));
          thump(at + 0.42, 100, 42, 0.7, 0.35);
        }
        pad([NOTE.D3, NOTE.A3, NOTE.D4, NOTE.Fs4, NOTE.A4], t + 2, 3.6, 0.04);
      } else if (kind === "urShimmer") {
        // the holographic skin breaking up
        for (let i = 0; i < 40; i++) bell(3000 + Math.random() * 5000, t + Math.random() * 1.3, 0.25, 0.012, 0.9);
        hiss(t, 1.3, 0.08, { type: "highpass", f0: 4000, f1: 9000, attack: 0.3, wet: 0.7 });
      } else if (kind === "urLand") {
        thump(t, 110, 36, 1.2, 1);
        hiss(t, 1.6, 0.14, { type: "highpass", f0: 6000, f1: 9500, attack: 0.01, wet: 0.8 });
        for (const n of ["D5", "Fs5", "A5", "D6", "A6"]) bell(NOTE[n], t, 2.6, 0.045, 0.9);
        pad([NOTE.D3, NOTE.A3, NOTE.D4, NOTE.Fs4, NOTE.A4, NOTE.Cs5], t, 3.2, 0.045);
      } else if (kind === "reveal") {
        if (tier === 0) {
          bell(NOTE.A5, t, 0.32, 0.05, 0.25);
          hiss(t, 0.05, 0.03, { type: "highpass", f0: 4000 });
        } else if (tier === 1) {
          arp(["D5", "Fs5", "A5", "D6"], 0.085, 0.08, 1.1);
        } else if (tier === 2) {
          thump(t, 110, 45, 0.5, 0.3);
          pad([NOTE.D3, NOTE.A3, NOTE.D4, NOTE.Fs4], t, 2.6, 0.04);
          arp(["D5", "Fs5", "A5", "D6", "Fs6", "A6"], 0.07, 0.085, 1.5);
          for (const n of ["D6", "Fs6"]) bell(NOTE[n], t + 0.5, 1.8, 0.04, 0.8);
        } else {
          const grand = tier === 4;
          pad(
            grand
              ? [NOTE.D2, NOTE.D3, NOTE.A3, NOTE.D4, NOTE.E4, NOTE.Fs4, NOTE.A4, NOTE.Cs5]
              : [NOTE.D3, NOTE.A3, NOTE.D4, NOTE.Fs4, NOTE.A4],
            t,
            grand ? 5.2 : 3.6,
            0.045,
          );
          arp(
            grand ? ["D5", "E5", "Fs5", "A5", "Cs6", "D6", "Fs6", "A6", "D7"] : ["D5", "Fs5", "A5", "Cs6", "E6", "A6"],
            grand ? 0.058 : 0.068,
            0.08,
            1.7,
          );
          const chordAt = t + (grand ? 0.6 : 0.48);
          for (const n of ["D6", "Fs6", "A6"]) bell(NOTE[n], chordAt, 2.4, 0.055, 0.85);
          if (grand) for (const n of ["E6", "A6", "D7"]) bell(NOTE[n], chordAt + 0.55, 2.6, 0.045, 0.9);
          hiss(t + 0.1, grand ? 3 : 1.8, 0.035, { type: "highpass", f0: 6000, f1: 9000, attack: 0.4, wet: 0.6 });
          const high = ["A5", "Cs6", "D6", "E6", "Fs6", "A6", "D7"];
          for (let i = 0; i < (grand ? 26 : 9); i++)
            bell(
              NOTE[high[Math.floor(Math.random() * high.length)]] * (Math.random() < 0.3 ? 2 : 1),
              t + 0.8 + Math.random() * (grand ? 3.4 : 1.8),
              0.7,
              0.022,
              0.9,
            );
        }
      }
    } catch {}
  }
  function tearStart() {
    if (!audio() || tearNodes) return;
    try {
      const src = AC.createBufferSource(),
        filter = AC.createBiquadFilter(),
        gain = AC.createGain();
      src.buffer = noiseBuf;
      src.loop = true;
      filter.type = "bandpass";
      filter.frequency.value = 1800;
      filter.Q.value = 1.2;
      gain.gain.value = 0;
      src.connect(filter);
      filter.connect(gain);
      gain.connect(master);
      src.start();
      tearNodes = { src, filter, gain };
    } catch {}
  }
  function tearDrive(speed, p) {
    if (!tearNodes) return;
    try {
      const t = AC.currentTime,
        { gain, filter } = tearNodes;
      gain.gain.cancelScheduledValues(t);
      gain.gain.setTargetAtTime(Math.min(0.32, speed * 7), t, 0.015);
      gain.gain.setTargetAtTime(0, t + 0.07, 0.05);
      filter.frequency.setTargetAtTime(1500 + p * 2600, t, 0.03);
      if (speed > 0.004 && Math.random() < 0.55) hiss(t, 0.03, 0.07 + Math.random() * 0.08, { f0: 2800 + Math.random() * 3600, q: 3 });
    } catch {}
  }
  function tearStop() {
    if (!tearNodes) return;
    const { src, gain } = tearNodes;
    tearNodes = null;
    try {
      gain.gain.cancelScheduledValues(AC.currentTime);
      gain.gain.setTargetAtTime(0, AC.currentTime, 0.04);
      src.stop(AC.currentTime + 0.3);
    } catch {}
  }

  /* Recover Web Audio after a tab/app switch, phone lock, or audio interruption. */
  function onAudioForeground() {
    if (!document.hidden && save.sound) resumeAudioContext();
  }
  function onAudioGesture(event) {
    if (!event.isTrusted || !save.sound || document.hidden) return;
    if (audioRebuildAfterReturn) {
      audioRebuildAfterReturn = false;
      if (AC) resetAudioContext();
    }
    audio();
  }
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      if (iosAudio && AC) audioRebuildAfterReturn = true;
      tearStop();
    } else onAudioForeground();
  });
  window.addEventListener("pagehide", () => {
    if (iosAudio && AC) audioRebuildAfterReturn = true;
  });
  window.addEventListener("pageshow", onAudioForeground);
  window.addEventListener("focus", onAudioForeground);
  // Capture before the game's sound handlers. Touch-end is important for iOS user activation.
  for (const event of ["pointerdown", "touchend", "keydown"]) {
    document.addEventListener(event, onAudioGesture, { capture: true, passive: true });
  }

  /* ---------- starfield ---------- */
  const sky = byId("sky"),
    skyCtx = sky.getContext("2d");
  let stars = [],
    skyDpr = 1,
    meteor = null,
    nextMeteor = 5000;

  function drawSky(now) {
    const w = sky.width,
      h = sky.height,
      t = now / 1000;
    skyCtx.clearRect(0, 0, w, h);
    for (const s of stars) {
      const twinkle = motion.matches ? 1 : 0.62 + 0.38 * Math.sin(t * s.speed + s.phase);
      skyCtx.globalAlpha = s.a * twinkle;
      skyCtx.fillStyle = s.warm ? "#ffe9c4" : "#dfe4ff";
      const y = ((s.y + (t * 0.0016 * s.r) / skyDpr) % 1) * h;
      skyCtx.beginPath();
      skyCtx.arc(s.x * w, y, s.r, 0, TAU);
      skyCtx.fill();
    }
    if (meteor) {
      const p = (now - meteor.start) / meteor.span;
      if (p >= 1) meteor = null;
      else {
        const x = meteor.x + meteor.dx * p,
          y = meteor.y + meteor.dy * p,
          tail = 0.16;
        const g = skyCtx.createLinearGradient(x, y, x - meteor.dx * tail, y - meteor.dy * tail);
        g.addColorStop(0, `rgba(255,246,222,${Math.sin(p * Math.PI) * 0.9})`);
        g.addColorStop(1, "rgba(255,246,222,0)");
        skyCtx.globalAlpha = 1;
        skyCtx.strokeStyle = g;
        skyCtx.lineWidth = 1.2 * skyDpr;
        skyCtx.lineCap = "round";
        skyCtx.beginPath();
        skyCtx.moveTo(x, y);
        skyCtx.lineTo(x - meteor.dx * tail, y - meteor.dy * tail);
        skyCtx.stroke();
      }
    }
    skyCtx.globalAlpha = 1;
  }

  /* ---------- particles ---------- */
  const fx = byId("fx"),
    fxCtx = fx.getContext("2d"),
    flash = byId("flash");

  let fxDpr = 1,
    particles = [],
    rings = [],
    fxRunning = false,
    fxLast = 0,
    fxRaf = 0;
  const sprites = new Map();
  function sprite(color) {
    let c = sprites.get(color);
    if (!c) {
      c = document.createElement("canvas");
      c.width = c.height = 64;
      const x = c.getContext("2d"),
        g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, "#ffffff");
      g.addColorStop(0.2, color);
      g.addColorStop(0.42, rgba(color, 0.55));
      g.addColorStop(1, rgba(color, 0));
      x.fillStyle = g;
      x.fillRect(0, 0, 64, 64);
      sprites.set(color, c);
    }
    return c;
  }
  function sizeFx() {
    fxDpr = renderDpr();
    const w = Math.max(1, Math.round(innerWidth * fxDpr)),
      h = Math.max(1, Math.round(innerHeight * fxDpr));
    if (fx.width !== w || fx.height !== h) {
      fx.width = w;
      fx.height = h;
    }
  }
  function clearFxSurface() {
    fxCtx.setTransform(1, 0, 0, 1, 0, 0);
    fxCtx.globalAlpha = 1;
    fxCtx.globalCompositeOperation = "source-over";
    fxCtx.clearRect(0, 0, fx.width, fx.height);
  }
  function clearTransientFx() {
    particles.length = 0;
    rings.length = 0;
    bubbles.length = 0;
    bands.length = 0;
    flyers.length = 0;
    clearFxSurface();
    flash.classList.remove("go");
    if (!fxHooks.length) {
      if (fxRaf) cancelAnimationFrame(fxRaf);
      fxRaf = 0;
      fxRunning = false;
      fx.hidden = true;
    }
  }
  function clearMouthFx() {
    motes.length = 0;
    pack3d.mouthDirty = false;
    const c = byId("ribbons"),
      ctx = c.getContext("2d");
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, c.width, c.height);
    c.width = c.height = 1;
  }
  let chestEffectOwner = null;
  function emit(
    x,
    y,
    count,
    {
      colors,
      angle = -Math.PI / 2,
      spread = Math.PI,
      speed = [80, 400],
      life = [0.5, 1.2],
      size = [1.5, 4],
      gravity = 420,
      drag = 2,
      delay = 0,
      jitter = 0,
      confetti = false,
    },
  ) {
    if (motion.matches || document.hidden) return;
    if (mobileRender) count = Math.ceil(count * 0.6);
    for (let i = 0; i < count; i++) {
      const a = angle + (Math.random() - 0.5) * spread,
        v = speed[0] + Math.random() * (speed[1] - speed[0]);
      particles.push({
        x: x + (Math.random() - 0.5) * jitter,
        y: y + (Math.random() - 0.5) * jitter * 0.3,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v,
        age: -delay - Math.random() * 0.08,
        life: life[0] + Math.random() * (life[1] - life[0]),
        size: size[0] + Math.random() * (size[1] - size[0]),
        gravity,
        drag,
        color: colors[Math.floor(Math.random() * colors.length)],
        spin: Math.random() * TAU,
        star: Math.random() < 0.22,
        confetti,
        owner: chestEffectOwner,
        turn: (Math.random() - 0.5) * 14,
        flip: 6 + Math.random() * 10,
      });
    }
    const cap = mobileRender ? 240 : 600;
    if (particles.length > cap) particles.splice(0, particles.length - cap);
    startFx();
  }
  let bubbles = [],
    bands = [],
    flyers = [],
    fxHooks = [];
  function startFx() {
    if (!fxRunning) {
      fxRunning = true;
      fxLast = performance.now();
      sizeFx();
      fx.hidden = false;
      fxRaf = requestAnimationFrame(fxLoop);
    }
  }
  function ring(x, y, color, radius, span, delay = 0) {
    if (motion.matches) return;
    rings.push({ x, y, color, radius, span, age: -delay, owner: chestEffectOwner });
    if (rings.length > (mobileRender ? 12 : 32)) rings.shift();
    startFx();
  }
  function ripples(x, y, colors, count, radius, span = 1.6, gap = 0.28) {
    for (let i = 0; i < count; i++) ring(x, y, colors[i % colors.length], radius * (1 - i * 0.07), span, i * gap);
  }
  function bubble(
    x,
    y,
    count,
    { colors, spreadX = 60, spreadY = 16, size = [3, 10], rise = [30, 90], life = [1.8, 3.2], window = 0.8 } = {},
  ) {
    if (motion.matches) return;
    for (let i = 0; i < count; i++)
      bubbles.push({
        x: x + (Math.random() - 0.5) * 2 * spreadX,
        y: y + (Math.random() - 0.5) * 2 * spreadY,
        r: size[0] + Math.random() * (size[1] - size[0]),
        vy: -(rise[0] + Math.random() * (rise[1] - rise[0])),
        amp: 3 + Math.random() * 9,
        freq: 0.8 + Math.random() * 1.4,
        phase: Math.random() * TAU,
        age: -Math.random() * window,
        life: life[0] + Math.random() * (life[1] - life[0]),
        color: colors[Math.floor(Math.random() * colors.length)],
      });
    const cap = mobileRender ? 55 : 130;
    if (bubbles.length > cap) bubbles.splice(0, bubbles.length - cap);
    startFx();
  }
  function band(colors, { duration = 1.4, thick = 0.5, amp = 16, alpha = 0.8, delay = 0 } = {}) {
    if (motion.matches) return;
    bands.push({ colors, duration, thick, amp, alpha, age: -delay, phase: Math.random() * TAU });
    if (bands.length > (mobileRender ? 2 : 4)) bands.shift();
    startFx();
  }
  function mote(x, y, r, color, alpha, star) {
    if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(r) || !Number.isFinite(alpha) || r <= 0 || alpha <= 0) return;
    fxCtx.globalAlpha = Math.min(1, alpha);
    fxCtx.fillStyle = color;
    fxCtx.beginPath();
    if (star) {
      const k = r * 2.2;
      fxCtx.moveTo(x, y - k);
      fxCtx.quadraticCurveTo(x, y, x + k, y);
      fxCtx.quadraticCurveTo(x, y, x, y + k);
      fxCtx.quadraticCurveTo(x, y, x - k, y);
      fxCtx.quadraticCurveTo(x, y, x, y - k);
    } else fxCtx.arc(x, y, r, 0, TAU);
    fxCtx.fill();
  }
  const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  function fxLoop(now) {
    fxRaf = 0;
    if (mobileRender && now - fxLast < 30 && !document.hidden) {
      fxRaf = requestAnimationFrame(fxLoop);
      return;
    }
    const ageDt = Math.max(0, (now - fxLast) / 1000),
      dt = Math.min(0.05, ageDt);
    fxLast = now;
    const w = innerWidth,
      h = innerHeight,
      t = now / 1000;
    clearFxSurface();
    fxCtx.setTransform(fxDpr, 0, 0, fxDpr, 0, 0);
    bands = bands.filter((b) => (b.age += ageDt) < b.duration);
    for (const b of bands) {
      if (b.age < 0) continue;
      const u = easeInOut(b.age / b.duration),
        th = b.thick * h,
        lead = h + b.amp * 2 - u * (h + th + b.amp * 4);
      const lead_y = (x) =>
        lead + b.amp * Math.sin(x * 0.012 + t * 2.2 + b.phase) + b.amp * 0.45 * Math.sin(x * 0.031 - t * 3.1 + b.phase * 2);
      const trail_y = (x) => lead + th + b.amp * Math.sin(x * 0.014 - t * 2 + b.phase + 1.3) + b.amp * 0.4 * Math.sin(x * 0.027 + t * 2.6);
      const g = fxCtx.createLinearGradient(0, lead, 0, lead + th);
      g.addColorStop(0, rgba(b.colors[0], 0));
      b.colors.forEach((c, i) => g.addColorStop(0.2 + (0.6 * i) / Math.max(1, b.colors.length - 1), c));
      g.addColorStop(1, rgba(b.colors[b.colors.length - 1], 0));
      fxCtx.globalAlpha = b.alpha;
      fxCtx.fillStyle = g;
      fxCtx.beginPath();
      for (let x = 0; x <= w + 8; x += 8) fxCtx.lineTo(x, lead_y(x));
      for (let x = Math.ceil((w + 8) / 8) * 8; x >= 0; x -= 8) fxCtx.lineTo(x, trail_y(x));
      fxCtx.closePath();
      fxCtx.fill();
    }
    rings = rings.filter((r) => (r.age += ageDt) < r.span);
    for (const r of rings) {
      if (r.age < 0) continue;
      const p = r.age / r.span,
        e = 1 - Math.pow(1 - p, 4),
        a = Math.pow(1 - p, 1.5);
      fxCtx.strokeStyle = r.color;
      fxCtx.globalAlpha = a * 0.5;
      fxCtx.lineWidth = 1.2;
      fxCtx.beginPath();
      fxCtx.arc(r.x, r.y, r.radius * e, 0, TAU);
      fxCtx.stroke();
    }
    bubbles = bubbles.filter((b) => (b.age += ageDt) < b.life);
    for (const b of bubbles) {
      if (b.age < 0) continue;
      const q = b.age / b.life,
        y = b.y + b.vy * b.age,
        x = b.x + Math.sin(b.age * b.freq * Math.PI + b.phase) * b.amp;
      const pop = q > 0.86 ? (q - 0.86) / 0.14 : 0,
        r = b.r * Math.min(1, b.age * 3) * (1 + pop * 0.45),
        a = (q < 0.12 ? q / 0.12 : 1) * (1 - pop);
      if (r <= 0.2) continue;
      mote(x, y, Math.min(r, 4.2), b.color, a * 0.9, b.r > 7.5);
    }
    particles = particles.filter((p) => (p.age += ageDt) < p.life);
    for (const p of particles) {
      if (p.age < 0) continue;
      const damp = Math.exp(-p.drag * dt);
      p.vx *= damp;
      p.vy = p.vy * damp + p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      const t2 = p.age / p.life,
        fade = t2 < 0.15 ? t2 / 0.15 : Math.pow(1 - t2, 1.3),
        flicker = 0.8 + 0.2 * Math.sin(p.age * 9 + p.spin);
      mote(p.x, p.y, p.size * (1.15 - 0.45 * t2), p.color, fade * flicker, p.star);
    }
    flyers = flyers.filter((f) => (f.age += ageDt) < f.life);
    for (const f of flyers) {
      // the same motes, flown along a spiral to a target
      if (f.age < 0) continue;
      const k = f.age / f.life,
        e = k * k * (3 - 2 * k),
        r = f.rad * Math.sin(Math.PI * k) * (1 - k * 0.4),
        a = f.phase + f.turn * TAU * e;
      mote(
        f.sx * (1 - e) + f.tx * e + Math.cos(a) * r,
        f.sy * (1 - e) + f.ty * e + Math.sin(a) * r * 0.7,
        f.size * (1.2 - 0.45 * k),
        f.color,
        Math.min(1, k * 6) * (k > 0.9 ? (1 - k) * 10 : 1) * (0.8 + 0.2 * Math.sin(f.age * 9 + f.phase)),
        f.star,
      );
    }
    fxHooks = fxHooks.filter((hook) => {
      try {
        return hook(dt) !== false;
      } catch (e) {
        console.warn("Effect interrupted", e);
        recoverChargeFx();
        return false;
      }
    });
    fxCtx.globalAlpha = 1;
    if (particles.length || rings.length || bubbles.length || bands.length || flyers.length || fxHooks.length)
      fxRaf = requestAnimationFrame(fxLoop);
    else {
      fxRunning = false;
      clearFxSurface();
      fx.hidden = true;
    }
  }
  const DOT_COLORS = MOUTH_COLORS;
  function floatDots(x, y, tier, count, spread) {
    emit(x, y, count, {
      colors: DOT_COLORS[tier],
      spread: TAU,
      speed: [20, 140],
      life: [1.4, 3],
      size: [1.4, 3.8],
      gravity: -34,
      drag: 1.4,
      jitter: spread,
    });
  }
  function burstFx(rect, tier) {
    const x = rect.x + rect.width * 0.5,
      y = rect.y + rect.height * 0.14;
    flash.className = "flash " + RARITIES[tier].key;
    void flash.offsetWidth;
    flash.classList.add("go");
    ripples(x, y, TIER_COLORS[tier], 2 + Math.min(tier, 2), Math.max(innerWidth, innerHeight) * (0.3 + tier * 0.08), 1.4, 0.22);
    emit(x, y, 30 + tier * 22, {
      colors: DOT_COLORS[tier],
      spread: 2.2,
      speed: [90, 420 + tier * 60],
      life: [0.8, 1.6 + tier * 0.2],
      size: [1.2, 3.4],
      gravity: -40,
      drag: 2.2,
      jitter: rect.width * 0.6,
    });
  }
  const dim = byId("dim"),
    urSplash = byId("urSplash"),
    frame = byId("frame"),
    rays = byId("rays"),
    beat = byId("beat");
  function dimTo(value) {
    dim.style.opacity = String(value);
  }
  function endCeremony() {
    revealTimers.forEach(clearTimeout);
    revealTimers = [];
    ctaRow?.classList.remove("waiting");
    clearTransientFx();
    dimTo(0);
    urSplash.classList.remove("go");
    rays.classList.remove("go");
    beat.classList.remove("go");
    card?.classList.remove("foil", "dissolve");
  }
  function cardCenter() {
    const r = card.getBoundingClientRect();
    return [r.x + r.width / 2, r.y + r.height / 2, r];
  }
  const ctaRow = document.querySelector(".cta-row");
  const REVEAL_DONE = [650, 1250, 2600, 4700, 7000];
  function ceremony(person) {
    const tier = person.tier,
      colors = TIER_COLORS[tier],
      at = (ms, run) => revealTimers.push(setTimeout(run, ms));
    at(REVEAL_DONE[tier], () => {
      ctaRow.classList.remove("waiting");
      if (!revealQueue.length) checkTrophies();
    });
    const present = () => {
      cardStage.classList.remove("stack-pending");
      cardStage.classList.add("lit");
      card.classList.remove("hold");
      card.classList.add("reveal-" + tier);
    };
    const big = Math.max(innerWidth, innerHeight);
    if (tier === 0) {
      present();
      sfx("reveal", 0);
      return;
    }
    if (tier === 1) {
      present();
      sfx("flip");
      at(620, () => {
        sfx("reveal", 1);
        const [x, y, r] = cardCenter();
        ripples(x, y, colors, 2, big * 0.55, 1.7, 0.32);
        floatDots(x, y, 1, 24, r.width * 0.8);
      });
      return;
    }
    const rise = (bandColors, soft) => {
      // the old SSR build-up, now used for SR
      dimTo(0.5);
      sfx("swell", tier);
      band(bandColors[0], { duration: 1.7, thick: 0.45, amp: 18, alpha: 0.55 });
      band(bandColors[1], { duration: 1.9, thick: 0.28, amp: 12, alpha: 0.42, delay: 0.2 });
      bubble(innerWidth / 2, innerHeight + 10, 30, {
        colors,
        spreadX: innerWidth * 0.5,
        size: [3, 12],
        rise: [120, 260],
        life: [2, 3.2],
        window: 1.2,
      });
      at(700, () => {
        present();
        sfx("flip");
      });
      at(2000, () => {
        sfx("reveal", soft ? 2 : 3);
        const [x, y, r] = cardCenter();
        ripples(x, y, colors, 4, big * 0.85, 2.1, 0.3);
        bubble(x, r.bottom - 10, 22, { colors, spreadX: r.width * 0.7, size: [2, 6], rise: [40, 130], window: 1.6 });
        floatDots(x, y, tier, 70, r.width * 1.2);
      });
      for (const d of [2100, 2300, 2520, 2800, 3080]) at(d, () => sfx("bloop", tier));
      at(5400, () => dimTo(0));
    };
    if (tier === 2) {
      rise(
        [
          ["#efe4ff", "#b98cff", "#8b4dff", "#efe4ff"],
          ["#fbf6ff", "#d9c2ff", "#fbf6ff"],
        ],
        true,
      );
      return;
    }
    const splash = (text, cls) => {
      urSplash.querySelector("b").textContent = text;
      urSplash.className = "ur-splash " + cls;
      void urSplash.offsetWidth;
      at(380, () => urSplash.classList.add("go"));
    };
    if (tier === 3) {
      // the old UR ceremony, in gold
      dimTo(0.7);
      sfx("urIntro");
      const gold = ["#fff1cc", "#ffd36b", "#f5a623", "#ff7a1a", "#ffd36b", "#fff1cc"];
      band(gold, { duration: 2.7, thick: 1.35, amp: 26, alpha: 0.86 });
      band(gold.slice().reverse(), { duration: 2.9, thick: 0.6, amp: 18, alpha: 0.45, delay: 0.25 });
      bubble(innerWidth / 2, innerHeight + 10, 60, {
        colors,
        spreadX: innerWidth * 0.55,
        size: [4, 16],
        rise: [140, 320],
        life: [2.2, 3.4],
        window: 2,
      });
      splash("SSR", "ssr");
      at(2600, () => {
        present();
        sfx("flip");
      });
      at(4100, () => {
        sfx("reveal", 4);
        const [x, y, r] = cardCenter();
        ripples(x, y, colors, 6, big, 2.5, 0.26);
        bubble(x, r.bottom, 22, { colors, spreadX: r.width * 0.8, size: [2, 6], rise: [40, 150], window: 2 });
        floatDots(x, y, 3, 80, r.width * 1.4);
      });
      for (const d of [4200, 4380, 4560, 4820, 5100, 5440]) at(d, () => sfx("bloop", 3));
      at(5600, () => {
        const end = performance.now() + 2400;
        const drift = () => {
          if (performance.now() > end || screen !== "result") return;
          floatDots(Math.random() * innerWidth, innerHeight * (0.3 + Math.random() * 0.6), 3, 2, 40);
          revealTimers.push(setTimeout(drift, 140));
        };
        drift();
      });
      at(8400, () => dimTo(0));
      return;
    }
    // UR: a beat builds (light pulses on every kick), drops into the UR mark, then the card arrives sheathed in holographic foil that breaks into light
    dimTo(0.9);
    sfx("urBuild");
    const holo = ["#e8437f", "#f08a2c", "#e8c22a", "#2fc08c", "#3b82f6", "#8b5cf6", "#e8437f"];
    rays.classList.remove("go");
    void rays.offsetWidth;
    rays.classList.add("go");
    const cx = innerWidth / 2,
      cy = innerHeight * 0.45,
      pulse = (k, scale) => {
        ripples(cx, cy, [holo[k % 6]], 1, big * scale, 0.9, 0);
        beat.classList.remove("go");
        void beat.offsetWidth;
        beat.classList.add("go");
      };
    [0, 750, 1350, 1800].forEach((d, i) => at(d + 450, () => pulse(i, 0.35 + i * 0.1)));
    for (let i = 0; i < 8; i++)
      at(1000 + Math.pow(i / 8, 0.7) * 1000, () =>
        floatDots(cx + (Math.random() - 0.5) * innerWidth * 0.6, cy + (Math.random() - 0.5) * innerHeight * 0.4, 4, 3, 30),
      );
    at(2000, () => {
      sfx("urDrop");
      splash("UR", "ur");
      flash.className = "flash UR";
      void flash.offsetWidth;
      flash.classList.add("go");
      band(holo, { duration: 3, thick: 1.5, amp: 28, alpha: 0.9 });
      band(holo.slice().reverse(), { duration: 3.2, thick: 0.7, amp: 20, alpha: 0.5, delay: 0.3 });
      bubble(innerWidth / 2, innerHeight + 10, 50, {
        colors,
        spreadX: innerWidth * 0.55,
        size: [4, 16],
        rise: [140, 320],
        life: [2.2, 3.4],
        window: 2,
      });
    });
    for (let i = 0; i < 4; i++) at(2900 + i * 950 + 420, () => pulse(i + 4, 0.3));
    at(4000, () => {
      card.classList.add("foil");
      present();
    });
    at(5100, () => {
      sfx("urShimmer");
      card.classList.add("dissolve");
      const r = card.getBoundingClientRect(),
        start = performance.now(),
        dur = 1300;
      const shed = () => {
        const k = (performance.now() - start) / dur;
        if (k > 1 || screen !== "result") return;
        const y = r.top + r.height * k;
        for (let i = 0; i < 7; i++)
          emit(r.left + r.width * Math.random(), y, 1, {
            colors: holo,
            angle: -Math.PI / 2,
            spread: 1.4,
            speed: [40, 160],
            life: [0.7, 1.4],
            size: [1.2, 3],
            gravity: -60,
            drag: 1.6,
          });
        revealTimers.push(setTimeout(shed, 30));
      };
      shed();
    });
    at(6400, () => {
      sfx("urLand");
      card.classList.remove("foil", "dissolve");
      const [x, y, r] = cardCenter();
      ripples(x, y, colors, 6, big * 1.1, 2.4, 0.24);
      floatDots(x, y, 4, 80, r.width * 1.4);
      for (let k = 0; k < 3; k++)
        at(k * 240, () =>
          emit(innerWidth / 2, -12, 30, {
            colors: holo,
            spread: TAU,
            speed: [30, 150],
            life: [2.6, 3.8],
            size: [2, 4.2],
            gravity: 150,
            drag: 1.1,
            jitter: innerWidth * 0.55,
          }),
        );
    });
    at(7200, () => {
      const end = performance.now() + 2600;
      const drift = () => {
        if (performance.now() > end || screen !== "result") return;
        floatDots(Math.random() * innerWidth, innerHeight * (0.3 + Math.random() * 0.6), 4, 2, 40);
        revealTimers.push(setTimeout(drift, 140));
      };
      drift();
    });
    at(10200, () => {
      dimTo(0);
      rays.classList.remove("go");
    });
  }
  function setupTwinkles() {
    card.querySelectorAll(".twinkles i").forEach((star) => {
      const place = () => {
        star.style.left = (6 + Math.random() * 88).toFixed(1) + "%";
        star.style.top = (4 + Math.random() * 92).toFixed(1) + "%";
        star.style.setProperty("--s", (9 + Math.random() * 13).toFixed(1) + "px");
        star.style.setProperty("--d", (1.5 + Math.random() * 1.9).toFixed(2) + "s");
      };
      place();
      star.style.setProperty("--delay", (-Math.random() * 3).toFixed(2) + "s");
      star.addEventListener("animationiteration", place);
    });
  }
  /* ---------- interface ---------- */
  function formatAge(months) {
    if (months < 12) return `<strong>${months}</strong>个月`;
    const years = Math.floor(months / 12),
      rest = months % 12;
    return `<strong>${years}</strong>岁${rest ? rest + "个月" : ""}`;
  }

  const safe = (value) => String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");

  const badge = (tier) => (tier ? `<span class="rarity ${RARITIES[tier].key}">${RARITIES[tier].key}</span>` : "");
  function cardGrade({ tier, score }, key = "") {
    const grade = RARITIES[tier].key;
    return `<button type="button" class="rarity card-grade ${grade}" data-score-rank="${key}" aria-label="${grade} ${score}，查看卡片排名">${grade}<strong>${score}</strong></button>`;
  }
  const serial = (p) => `<span class="serial">NO. ${p.noid || String(p.id).padStart(6, "0")}</span>`;
  const views = {
    home: byId("homeView"),
    result: byId("resultView"),
    binder: byId("binderView"),
    market: byId("marketView"),
    trophy: byId("trophyView"),
  };
  const stage = byId("stage"),
    pouch = byId("pouch"),
    card = byId("personCard"),
    cardStage = byId("cardStage"),
    dialog = byId("dialog"),
    packWrap = byId("packWrap");
  let screen = "home",
    viewed = null,
    resultSource = "home",
    binderReturn = null,
    opening = false,
    binderFilter = false,
    binderTier = null,
    binderPage = 0,
    returnFocus = null;
  const BINDER_PAGE = 20;
  const tierFilter = byId("tierFilter"),
    tierOfKey = new Map();
  tierFilter.innerHTML = RARITIES.map(
    (rarity, tier) => `<button type="button" class="rarity ${rarity.key}" data-tier="${tier}" aria-pressed="false">${rarity.key}</button>`,
  ).join("");
  function keyTier(key) {
    if (!tierOfKey.has(key)) tierOfKey.set(key, loadCollectedPerson(key).tier);
    return tierOfKey.get(key);
  }
  const savedPending = () => (save.pending ? applyWish(loadPerson(save.pending.cards[0]), save.pending.wishId) : null);
  let pending = savedPending(),
    revealQueue = [],
    revealTotal = 1;
  let progress = 0,
    tearFrame = 0;
  const dragThreshold = 6;
  let grip = null,
    clickBlocked = false;

  const mainViewport = document.querySelector("#frame>main"),
    sharedDock = byId("sharedDock");
  const tabIds = { home: "homeButton", binder: "binderButton", trophy: "trophyButton", market: "marketButton" };
  const tabScroll = { home: 0, binder: 0, trophy: 0, market: 0 };
  function updateSharedDock(target) {
    const isTab = Object.prototype.hasOwnProperty.call(tabIds, target);
    document.documentElement.classList.toggle("tab-layout", isTab);
    sharedDock.hidden = !isTab;
    for (const [key, id] of Object.entries(tabIds)) {
      const button = byId(id),
        active = key === target;
      button.classList.toggle("selected", active);
      if (active) button.setAttribute("aria-current", "page");
      else button.removeAttribute("aria-current");
    }
  }
  function show(target) {
    const previous = screen;
    if (target !== previous && Object.prototype.hasOwnProperty.call(tabIds, previous)) tabScroll[previous] = mainViewport.scrollTop;
    if (target !== screen) {
      clearTransientFx();
      if (screen === "home") {
        clearTrophyText();
        swap3d.finish?.();
        clearMouthFx();
        if (typeof cancelChestFlights === "function") cancelChestFlights();
      }
      if (screen === "result") endCeremony();
    }
    if (screen === "home" && target !== "home") {
      views.home.classList.add("home-entered");
      for (const slot of tray.children) slot.classList.remove("tray-new", "landed");
      clearTimeout(labelWarmTimer);
    }
    if (target === "home" && screen !== "home") {
      pack3d.spin = 1;
      pack3d.flyStart = 0;
    }
    screen = target;
    document.body.dataset.screen = target;
    for (const key of Object.keys(views)) views[key].hidden = key !== target;
    updateSharedDock(target);
    if (target !== previous) {
      window.scrollTo(0, 0);
      mainViewport.scrollTop = tabScroll[target] ?? 0;
    }
    if (target === "home") wakePack();
    kickMini();
  }
  function updateSound() {
    const button = byId("soundButton");
    const label = save.sound ? "关闭音效" : "开启音效";
    button.innerHTML = icon(save.sound ? "sound" : "mute");
    button.setAttribute("aria-label", label);
    button.title = label;
  }
  let freshTimer = 0;
  function counters() {
    const count = `已开启 <strong>${number(save.draws)}</strong> 包`;
    const suffix = storageIssue ? " · 当前浏览器未能保存进度" : "";
    byId("homeCount").innerHTML = count + suffix;
    {
      const fresh = !save.draws && !save.keys.length,
        body = document.body.classList; // a new player's home fills in two seconds after the first pack opens
      if (fresh) body.add("fresh");
      else if (body.contains("fresh") && !freshTimer) freshTimer = setTimeout(() => body.remove("fresh"), 2000);
    }
  }
  function updateFavoriteButton(button, active) {
    const label = active ? "取消收藏" : "收藏档案";
    button.setAttribute("aria-pressed", String(active));
    button.setAttribute("aria-label", label);
    button.title = label;
  }
  function favoriteState() {
    const button = byId("favoriteButton");
    updateFavoriteButton(button, !!viewed && save.favorites.includes(personKey(viewed)));
  }
  function toggleFavorite(key, button) {
    const index = save.favorites.indexOf(key);
    const active = index === -1;
    if (active) {
      save.favorites.push(key);
      sfx("fav");
      if (button) {
        button.classList.remove("pop");
        void button.offsetWidth;
        button.classList.add("pop");
        const r = button.getBoundingClientRect();
        emit(r.x + r.width / 2, r.y + r.height / 2, 12, {
          colors: ["#ff8fb4", "#ffd0e0", "#ffffff"],
          spread: TAU,
          speed: [40, 170],
          life: [0.35, 0.75],
          size: [0.8, 1.8],
          gravity: 120,
          drag: 2.4,
        });
      }
    } else {
      save.favorites.splice(index, 1);
      sfx("unfav");
    }
    storeSave();
    counters();
    return active;
  }
  const exceededPercent = (rank) => (((TOTAL - rank) * 100) / TOTAL).toFixed(2);
  const radarSlope = Math.sqrt(3) / 2;
  const RADAR_DIRECTIONS = [
    [0, -1],
    [radarSlope, -0.5],
    [radarSlope, 0.5],
    [0, 1],
    [-radarSlope, 0.5],
    [-radarSlope, -0.5],
  ];
  const RADAR_LABELS = [
    [50, 5.5],
    [87, 31],
    [87, 69],
    [50, 94.5],
    [13, 69],
    [13, 31],
  ];
  const RADAR_ATTRIBUTE_ORDER = [0, 1, 2, 3, 5, 4];
  function radarMarkup(attributes) {
    const axesAttributes = RADAR_ATTRIBUTE_ORDER.map((index) => attributes[index]);
    const peak = Math.max(...axesAttributes.map((item) => item.score));
    const full = peak > 100 ? 45 : 58;
    const reach = (score) => (score <= 100 ? (full * Math.max(0, score)) / 100 : full + (58 - full) * Math.min(1, (score - 100) / 80));
    const point = (axis, score) => {
      const [x, y] = RADAR_DIRECTIONS[axis],
        radius = reach(score);
      return [(120 + x * radius).toFixed(2), (80 + y * radius).toFixed(2)];
    };
    const ring = (value) => RADAR_DIRECTIONS.map((_, i) => point(i, value).join(",")).join(" ");
    const grids = [25, 50, 75, 100]
      .map((value) => `<polygon class="radar-grid${value === 100 ? " radar-limit" : ""}" points="${ring(value)}"/>`)
      .join("");
    const axes = RADAR_DIRECTIONS.map((_, i) => {
      const [x, y] = point(i, Math.max(100, axesAttributes[i].score));
      return `<line class="radar-axis" x1="120" y1="80" x2="${x}" y2="${y}"/>`;
    }).join("");
    const vertices = axesAttributes.map(({ score }, i) => point(i, score));
    const dots = vertices
      .map(
        ([x, y], i) =>
          `<circle class="radar-dot ${RARITIES[axesAttributes[i].tier].key}" cx="${x}" cy="${y}" r="${axesAttributes[i].tier ? 3.4 : 2.4}"/>`,
      )
      .join("");
    const buttons = axesAttributes
      .map(({ name, score, rank, tier }, i) => {
        const [x, y] = RADAR_LABELS[i];
        const rarity = RARITIES[tier].key,
          level = tier ? `，${rarity}级` : "";
        return `<button type="button" class="radar-label ${rarity}" data-attribute="${RADAR_ATTRIBUTE_ORDER[i]}" style="--label-x:${x}%;--label-y:${y}%" aria-label="${name}，${score} 分${level}，超越了 ${exceededPercent(rank)}% 的人类，查看排名"><span>${name}</span><span class="radar-readout"><b>${score}</b>${badge(tier)}</span></button>`;
      })
      .join("");
    return `<div class="attributes"><div class="radar" role="group" aria-label="六项属性雷达图"><svg viewBox="0 0 240 160" aria-hidden="true">${grids}${axes}<polygon class="radar-shape" points="${vertices.map((vertex) => vertex.join(",")).join(" ")}"/>${dots}</svg>${buttons}</div></div>`;
  }
  function fitCardText() {
    const content = card.querySelector(".record-content");
    if (!content?.clientHeight) return;
    const last = content.lastElementChild;
    const limit = content.clientHeight - (parseFloat(getComputedStyle(content).paddingBottom) || 0);
    const fits = () => last.offsetTop + last.offsetHeight <= limit + 2;
    const setScale = (step) => card.style.setProperty("--card-font-scale", Math.max(0.66, step / 25));
    card.style.removeProperty("--card-font-scale");
    // Measure the content's natural height without the radar row taking up unused space.
    card.classList.add("measuring-text");
    if (fits()) {
      card.classList.remove("measuring-text");
      return;
    }
    let low = 16,
      high = 25;
    while (high - low > 1) {
      const step = Math.floor((low + high) / 2);
      setScale(step);
      if (fits()) low = step;
      else high = step;
    }
    setScale(low);
    card.classList.remove("measuring-text");
  }
  let revealTimers = [];
  const tagMarkup = (tag) => {
    if (tag.label)
      return (
        '<button type="button" class="ability-tag ' +
        RARITIES[tag.tier].key +
        '" data-ability="0" data-tag="' +
        (tag.kind || "") +
        '" data-value="' +
        String(tag.value || tag.label).replace(/"/g, "&quot;") +
        '" data-card="' +
        (tag.cardId || "") +
        '"><b>' +
        RARITIES[tag.tier].key +
        "</b><span>" +
        tag.label +
        "</span></button>"
      );
    const rarity = RARITIES[tag.tier].key;
    return `<button class="ability-tag ${rarity}" data-ability="${tag.i}"><b>${rarity}</b><span>${ABILITIES[tag.i].name}</span></button>`;
  };
  // long-word languages fit two talents to a row
  const tagsPerRow = () => (["zh", "zh-Hant", "ja", "ko"].includes(LANG) ? 3 : 2);
  function allTags() {
    if (!viewed) return;
    openDialog("天赋", `<div class="tag-row all-tags${tagsPerRow() === 2 ? " two" : ""}">${viewed.tags.map(tagMarkup).join("")}</div>`);
  }
  const UR_MOTES = Array.from({ length: 16 }, (_, i) => {
    const r = randomFor(77 + i, 0x51);
    return `<i class="${r() < 0.35 ? "star" : ""}" style="--x:${(4 + r() * 92).toFixed(1)}%;--d:${(5 + r() * 5).toFixed(2)}s;--t:${(-r() * 10).toFixed(2)}s;--s:${(0.6 + r() * 0.9).toFixed(2)};--h:${Math.floor(r() * 360)}deg;--w:${((r() - 0.5) * 24).toFixed(1)}px"></i>`;
  }).join("");
  // famous people keep their own name outside Chinese
  function nameOf(p) {
    if ((LANG === "zh" || LANG === "zh-Hant") && p.profile === "japan" && !p.historical && p.name !== save.nameOverrides?.[personKey(p)]) {
      const [given, family] = p.name.split("·");
      if (family) return family + given;
    }
    if (LANG === "ja" && p.historical && /^(CN|JP|KR|KP|TW|HK|MO)$/.test(p.historical.country)) return toHant(p.name);
    return !LANG.startsWith("zh") && p.historical ? (historicalById.get(p.id)?.[16] ?? p.name) : p.name;
  }
  function renderPerson(p, source, animate = false) {
    viewed = p;
    resultSource = source;
    {
      const owner = save.pastLives?.[personKey(p)],
        line = byId("pastLine");
      line.hidden = !owner;
      line.textContent = owner ? owner + "的前世是：" : "";
    }
    endCeremony();
    const reveal = animate && !motion.matches;
    const shown = p.tags.length;
    const tags =
      p.tags.slice(0, shown).map(tagMarkup).join("") +
      (p.tags.length > shown ? `<button class="ability-more" data-more-tags>查看更多<b>${p.tags.length}</b></button>` : "");
    const historical = p.historical;

    const origin = safe(p.nation || p.place) + (p.era ? " · " + p.era : "");
    const role = p.role ? " · " + safe(p.role) : "";
    const grade = RARITIES[p.tier].key;
    cardStage.className = "card-stage " + grade + (reveal ? "" : " lit");
    card.className = `card rarity-frame ${grade}${reveal ? " hold" : ""}`;
    renderCardStack(source === "home" && revealTotal > 1 ? revealTotal : 0, reveal);
    card.innerHTML = `<div class="card-body">${[1, 2, 3].map((z) => `<i class="edge" style="--z:-${z}px"></i>`).join("")}${reveal ? '<div class="card-back" aria-hidden="true"></div>' : ""}<div class="card-inner">${reveal && p.tier === 4 ? '<div class="foil-skin" aria-hidden="true"><i></i></div>' : ""}${p.tier === 3 ? `<div class="twinkles" aria-hidden="true">${"<i></i>".repeat(11)}</div>` : ""}${p.tier === 4 ? `<div class="ur-motes" aria-hidden="true">${UR_MOTES}</div>` : ""}<div class="portrait"><canvas width="672" height="352" aria-hidden="true"></canvas><div class="portrait-meta">${serial(p)}</div></div>
    <div class="record"><div class="record-content"><div class="name-row"><span class="rarity name-grade ${grade}">${grade}</span><h2 id="personName" tabindex="-1">${safe(nameOf(p))}</h2><span class="card-score" aria-label="${p.score} 分">${p.score}</span></div><p class="origin">${safe(p.work || "")} · ${safe(p.mode || "")}<br>${safe(p.role || "")}</p>
    <dl class="life"><div><dt>作品</dt><dd>${safe(p.work || "—")}</dd></div><div><dt>难度</dt><dd>${safe(p.mode || "—")}</dd></div><div><dt>编号</dt><dd>${safe(p.noid || p.no || "—")}</dd></div></dl>
    ${p.wish ? `<p class="wish"><b>符卡信息</b>「${safe(p.wish)}」</p>` : ""}
    ${radarMarkup(p.attributes)}
    <div class="tags-heading"><strong>特性</strong></div>${tags ? `<div class="tag-row${shown === 2 ? " two" : ""}">${tags}</div>` : `<p class="no-rare">无</p>`}</div></div></div></div>`;
    if (LANG !== "zh") trNode(card);
    if (reveal && p.tier) prepareCardBackArt();
    const portraitBox = card.querySelector(".portrait"),
      baseCanvas = portraitBox.querySelector("canvas");
    portrait(baseCanvas, p);
    byId("resultBackLabel").textContent = source === "binder" ? "返回图鉴" : source === "gift" ? "返回" : "返回开包";
    updateAgain(source);
    ctaRow.hidden = source === "binder" || source === "gift";
    byId("shareRow").hidden = source !== "binder" || isNamesakeCard(personKey(p));
    favoriteState();
    counters();
    show("result");
    fitCardText();
    byId("personName").focus({ preventScroll: true });
    setupTwinkles();
    ctaRow.classList.toggle("waiting", reveal);
    if (reveal) ceremony(p);
    else if (source === "home" && !revealQueue.length) checkTrophies();
  }
  if (typeof ResizeObserver === "function") new ResizeObserver(fitCardText).observe(card);
  else addEventListener("resize", fitCardText);
  document.fonts?.addEventListener("loadingdone", fitCardText);
  // Lenticular frame follows the card's turn (--mx runs from 130% at rest to below 0% fully turned).

  function tiltCard(event) {
    const bounds = card.getBoundingClientRect();
    const x = clamp((event.clientX - bounds.x) / bounds.width, 0, 1),
      y = clamp((event.clientY - bounds.y) / bounds.height, 0, 1);
    clearTimeout(restTimer);
    card.classList.remove("rest");
    card.classList.add("tilting");
    card.style.setProperty("--ry", ((x - 0.5) * 13).toFixed(2) + "deg");
    card.style.setProperty("--rx", ((0.5 - y) * 8).toFixed(2) + "deg");
    card.style.setProperty("--mx", (120 - x * 150).toFixed(1) + "%");
  }
  let restTimer = 0;
  function resetTilt() {
    if (!card.classList.contains("tilting")) return;
    card.classList.remove("tilting");
    card.classList.add("rest");
    for (const name of ["--rx", "--ry", "--mx"]) card.style.removeProperty(name);
    clearTimeout(restTimer);
    restTimer = setTimeout(() => card.classList.remove("rest"), 460);
  }
  card.addEventListener("pointermove", (event) => {
    if (!mobileRender && !motion.matches && screen === "result" && !event.buttons && !cardStage.classList.contains("advancing"))
      tiltCard(event);
  });
  for (const type of ["pointerleave", "pointerup", "pointercancel"]) card.addEventListener(type, resetTilt);

  const PACK_GLOW = [
    [0.72, 0.78, 0.9],
    [0.25, 0.5, 1],
    [0.6, 0.35, 1],
    [1, 0.62, 0.15],
    [1, 0.55, 0.8],
  ];
  function setTear(value) {
    progress = clamp(value, 0, 1);
    const p = progress;
    packWrap.classList.toggle("torn", p > 0);
    packWrap.style.setProperty("--tear", (p * 100).toFixed(3) + "%");
    const tier = glowTier();
    const glow = Math.min(tier >= 2 ? 1 : 0.72, p * 3.2);
    packWrap.dataset.tier = String(tier);
    packWrap.style.setProperty("--shine", glow.toFixed(3));
    pack3d.glow = PACK_GLOW[tier];
    wakePack();
  }
  function tearPoint() {
    const rect = pouch.getBoundingClientRect();
    return [rect.x + rect.width * progress, rect.y + rect.height * 0.125];
  }
  // Country and era packs: anyone born there (or then), at the pack's odds.
  // Exact duplicates are skipped, but the same person at a different age can still appear.
  function filterAccepts(f, identity) {
    if (f.from !== undefined && ((f.from !== null && identity.birth < f.from) || (f.to !== null && identity.birth >= f.to))) return false;
    if (f.countries && !identity.historical) {
      if (!f.countries.includes(nationOf(identity))) return false;
    } // ordinary people belong to the country on their card
    else {
      if (f.profiles && !f.profiles.includes(identity.profile)) return false;
      if (f.places && !f.places.includes(identity.place)) return false;
    }
    if (f.female !== undefined && identity.female !== f.female) return false;
    if (f.age && identity.maxAge < f.age[0]) return false;
    return true;
  }
  // the ages worth trying for one person: inside the pack's age range when it has one
  function filterAges(f, identity, many) {
    if (f.age) {
      const lo = f.age[0],
        hi = Math.min(f.age[1], identity.maxAge);
      return Array.from({ length: many ? 4 : 1 }, () => lo + Math.floor(Math.random() * (hi - lo + 1)));
    }
    return many ? [0.3, 0.5, 0.7, 0.9].map((k) => Math.floor(identity.maxAge * k)) : [Math.floor(Math.random() * (identity.maxAge + 1))];
  }
  function drawFiltered(kind, weights, lv, keepUR) {
    const f = kind.filter,
      owned = ownedHistoricalStages(save.keys),
      fits = (p) => !f.test || f.test(p),
      tries = f.test || f.age ? 9000 : 60000;
    for (let tier = rollCardTier(weights); tier >= 0; tier--) {
      if (tier === 4 || (tier === 3 && Math.random() < 0.05)) {
        // famous people who fit the pack
        const pool = HISTORICAL_ROWS.filter((row) =>
          f.countries ? f.countries.includes(row[11]) : filterAccepts({ ...f, profiles: null, places: null }, identityOf(row[0])),
        );
        for (let n = 0; n < 40 && pool.length; n++) {
          const identity = identityOf(pool[Math.floor(Math.random() * pool.length)][0]);
          const p = snapshot(identity, filterAges(f, identity, false)[0]);
          if (p.tier === tier && fits(p) && !owned.has(personKey(p))) return p;
        }
      }
      const block = GIFT_BLOCKS.find(([t]) => t === tier);
      for (let n = 0; n < tries; n++) {
        const id = block ? giftId(giftSlotAt(tier, Math.random())) : 1 + Math.floor(Math.random() * TOTAL),
          identity = identityOf(id);
        if (identity.historical || !filterAccepts(f, identity)) continue;
        for (const age of filterAges(f, identity, !!block)) {
          const p = snapshot(identity, age);
          if (p.tier === tier && fits(p) && !owned.has(personKey(p))) return p;
        }
      }
      if (tier === 4 && keepUR)
        return drawPityUR(owned, null, (p) => filterAccepts(f, p) && fits(p) && (!f.age || (p.age >= f.age[0] && p.age <= f.age[1])));
      if (!kind.weights.slice(0, tier).some(Boolean)) break; // no lower tier is allowed in this pack
    }
    return drawFromPack("base:1", save.drama, lv).person;
  }
  // a new player who still has no R after the second pack quietly gets +20% R per pack, until the first R or better;
  // the same for SR, +2% per pack, until the first SR or better
  function pityWeights(w) {
    if (!w[0]) return w;
    const total = w.reduce((a, b) => a + b, 0),
      out = w.slice();
    for (const [p, tier] of [
      [save.pity, 1],
      [save.pitySR, 2],
    ]) {
      if (!p || p.off || !p.boost) continue;
      const move = Math.min(out[0], total * p.boost);
      out[0] -= move;
      out[tier] += move;
    }
    return out;
  }
  // Keep a rolled UR when the pack's usual candidate search would downgrade it.
  function drawPityUR(owned, groups = null, accepts = () => true) {
    const pool = HISTORICAL_TIERS[4],
      offset = Math.floor(Math.random() * pool.length);
    let fallback = null;
    for (let n = 0; n < pool.length; n++) {
      const { identity, start, span } = pool[(offset + n) % pool.length][1];
      const person = snapshot(identity, start + Math.floor(Math.random() * span));
      if (owned.has(personKey(person))) continue;
      if (person.tier !== 4) continue;
      if ((!groups || groups.includes(birthGroup(person))) && accepts(person)) return person;
      fallback ??= person;
    }
    return fallback ?? drawPerson(11451419198);
  }
  // Store misses as an integer. -1 permanently closes the first-UR bonus.
  function urPityWeights(weights, lv) {
    if (lv < LEVEL_REFERENCE || save.urPity <= 0) return weights;
    const total = weights.reduce((sum, w) => sum + w, 0),
      ur = weights[4],
      other = total - ur;
    if (other <= 0) return weights;
    const move = Math.min(other, (total * save.urPity) / 500),
      scale = (other - move) / other;
    return weights.map((weight, tier) => (tier === 4 ? ur + move : weight * scale));
  }
  function packPityProgress() {
    return { lv: save.level.lv, charge: save.level.charge };
  }
  function advancePackPity(progress, tier) {
    if (tier === 4) save.urPity = -1;
    else if (progress.lv >= LEVEL_REFERENCE && save.urPity >= 0) save.urPity = Math.min(500, save.urPity + 1);
    const charge = progress.charge + LEVEL_CHARGE[tier];
    progress.lv += Math.floor(charge / LEVEL_CELLS);
    progress.charge = charge % LEVEL_CELLS;
  }
  function pityAfterPack(people) {
    const best = Math.max(...people.map((who) => who.tier));
    for (const [field, tier, step, cap] of [
      ["pity", 1, 0.2, 0.8],
      ["pitySR", 2, 0.02, 0.5],
    ]) {
      const p = save[field];
      if (!p || p.off) continue;
      if (best >= tier) {
        save[field] = { off: true, boost: 0 };
        continue;
      }
      if (save.draws >= 2) p.boost = Math.min(cap, (p.boost ?? 0) + step);
    }
  }
  function drawFromPack(key, state = save.drama, lv = save.level.lv) {
    if (window.TH_PORT) return TH_PORT.drawFromPack(key);
    const kind = packKind(key);
    if (kind.famous) return { person: drawFamousPack(kind), queue: state.queue.slice() };
    const baseWeights = pityWeights(kind.weights),
      weights = urPityWeights(baseWeights, lv);
    const keepUR = weights !== baseWeights;
    if (kind.filter)
      return { person: availableWish(drawFiltered(kind, weights, lv, keepUR), new Set(save.wishHistory)), queue: state.queue.slice() };
    const recentNames = new Set(save.keys.slice(-99).map((item) => identityOf(Number(item.split(":")[0])).name));
    if (!save.draws && !save.keys.length) {
      // a new player's very first card is always an N
      for (let i = 0; i < 12; i++) {
        const first = drawDramaticPack(state, save.wishHistory, [1, 0, 0, 0, 0], recentNames, new Set(), kind.groups);
        if (first.person.tier === 0) return first;
      }
    }
    const got = drawDramaticPack(state, save.wishHistory, weights, recentNames, ownedHistoricalStages(save.keys), kind.groups, keepUR);
    if (got.person.tier === 4 && Math.random() < 0.05) {
      // now and then a UR is one of the two prehistoric look-alikes
      const choices = [];
      for (const id of [1635859085, 4469487301]) {
        for (let n = 0; n < 8; n++) {
          const person = drawPerson(id);
          if (!save.keys.includes(personKey(person))) {
            choices.push(person);
            break;
          }
        }
      }
      if (choices.length) return { ...got, person: choices[Math.floor(Math.random() * choices.length)] };
    }
    return got;
  }
  // Bookkeeping for one collected card; finishPack replays exactly what createPending simulated.
  function collectCard(who, queue) {
    const key = personKey(who);
    if (!save.keys.includes(key)) save.keys.push(key);
    save.wishHistory = rememberWish(save.wishHistory, who.wishId);
    if (who.wishId && who.wishId !== loadPerson(key).wishId) save.cardWishes[key] = who.wishId;
    else delete save.cardWishes[key];
    save.drama = advanceDrama(save.drama, who, queue);
  }
  // Every card of a multi-card pack is decided before tearing, so the tear can glow with the pack's best card.
  function drawPackRest(first, queue, packKey) {
    const total = packCards(packKey);
    if (total <= 1) return [];
    const keep = {
      keys: save.keys.slice(),
      wishHistory: save.wishHistory.slice(),
      cardWishes: { ...save.cardWishes },
      drama: JSON.parse(JSON.stringify(save.drama)),
      urPity: save.urPity,
    };
    const rest = [],
      progress = packPityProgress();
    try {
      collectCard(first, queue);
      advancePackPity(progress, first.tier);
      for (let n = 1; n < total; n++) {
        const next = drawFromPack(packKey, save.drama, progress.lv);
        const who = availableWish(next.person, new Set(save.wishHistory));
        collectCard(who, next.queue);
        advancePackPity(progress, who.tier);
        rest.push({ key: personKey(who), wishId: who.wishId, queue: next.queue, tier: who.tier });
      }
    } finally {
      Object.assign(save, keep);
    }
    return rest;
  }
  const pendingTier = () => Math.max(pending?.tier ?? 0, ...(save.pending?.rest ?? []).map((card) => card.tier ?? 0));
  // Every light shown while a pack opens follows its best card.
  const glowTier = pendingTier;
  // Name packs. Past-life: the same name always leads to the same person, for every player. Namesake: a random person who carries the name.
  const NAME_PACKS = { past: ["前世回忆包", "测一测你的前世是谁"], namesake: ["同名之缘包", "随机找到一个历史上和你同名同姓的人"] };
  const namePackKind = () => ((k) => (NAME_PACKS[k] ? k : null))(save.currentPack.split(":")[0]);
  const isPastPack = () => namePackKind() === "past";
  let pastName = save.pending?.name ?? "";

  // Which name cultures a typed name belongs to: its script first, then the game's own name lists, then the device language.

  // A random ordinary person from those cultures, at the pack's odds, who will carry the typed name.

  // Asks for the name before the pack can be torn. Returns true while the pack is still waiting for it.
  function needsPastName() {
    return false;
  }
  dialog.addEventListener("click", (event) => {
    if (!event.target.closest("[data-past]")) return;
    const name = byId("pastInput").value.trim();
    if (!name) return;
    pastName = name;
    pending = null;
    save.pending = null;
    dialog.close();
  });
  function parkPending() {
    // set the pre-drawn pack aside, untouched, until the player comes back to it
    if (!pending || !save.pending) return;
    (save.parked ??= {})[save.pending.pack ?? "base:1"] = save.pending;
    pending = null;
    save.pending = null;
  }
  function createPending() {
    if (pending && (save.pending?.pack ?? "base:1") !== save.currentPack) parkPending();
    if (pending) return;
    const parked = save.parked?.[save.currentPack];
    if (parked) {
      delete save.parked[save.currentPack];
      save.pending = parked;
      pending = savedPending();
      if (parked.name) pastName = parked.name;
      storeSave();
      counters();
      return;
    }
    if (isPastPack()) {
      pending = pastLife(pastName);
      save.pending = {
        cards: [personKey(pending)],
        queue: save.drama.queue.slice(),
        wishId: pending.wishId,
        pack: save.currentPack,
        name: pastName,
        rest: [],
      };
      storeSave();
      counters();
      return;
    }
    if (namePackKind() === "namesake") {
      pending = namesake(pastName);
      save.pending = {
        cards: [personKey(pending)],
        queue: save.drama.queue.slice(),
        wishId: pending.wishId,
        pack: save.currentPack,
        name: pastName,
        rest: [],
      };
      storeSave();
      counters();
      return;
    }
    let next = drawFromPack(save.currentPack);
    pending = next.person;
    save.pending = { cards: [personKey(pending)], queue: next.queue, wishId: pending.wishId, pack: save.currentPack };
    if (namePackKind() === "namesake") save.pending.name = pastName;
    save.pending.rest = drawPackRest(pending, next.queue, save.currentPack);
    storeSave();
    counters();
  }
  function cancelTearFrame() {
    if (tearFrame) cancelAnimationFrame(tearFrame);
    tearFrame = 0;
  }
  function springBack() {
    cancelTearFrame();
    if (progress === 0 || motion.matches) {
      setTear(0);
      return;
    }
    const start = performance.now();
    const distance = progress;
    const frequency = 16;
    function tick(now) {
      const time = Math.max(0, (now - start) / 1000);
      const left = distance * (1 + frequency * time) * Math.exp(-frequency * time);
      if (left < 0.0015 || time > 0.56) {
        tearFrame = 0;
        setTear(0);
        return;
      }
      setTear(left);
      tearFrame = requestAnimationFrame(tick);
    }
    tearFrame = requestAnimationFrame(tick);
  }
  function dismissGuide() {
    if (save.guideSeen) return;
    save.guideSeen = true;
    packWrap.classList.add("has-interacted");
    storeSave();
  }
  function beginGrip(event) {
    if (opening || swapping || dialog.open || screen !== "home" || grip || event.button !== 0 || !event.isPrimary) return;
    if (!hasPack()) return; // nothing left to open
    if (chestBusy && shownCount(save.currentPack) < 1) cancelChestFlights();
    if (needsPastName()) {
      clickBlocked = true;
      return;
    }
    cancelTearFrame();
    clickBlocked = false;
    dismissGuide();
    const control = event.currentTarget;
    const width = control.getBoundingClientRect().width;
    grip = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      start: progress,
      control,
      active: false,
      travel: clamp(width * 0.72, 92, 170),
    };
    control.setPointerCapture(event.pointerId);
    control.classList.add("dragging");
    packWrap.classList.add("gripped");
    wakePack();
    audio();
  }
  function clearGrip() {
    const { control, id } = grip;
    grip = null;
    tearStop();
    control.classList.remove("dragging");
    packWrap.classList.remove("gripped");
    if (control.hasPointerCapture(id)) control.releasePointerCapture(id);
  }
  function gripProgress(clientX) {
    const distance = grip.start * grip.travel + clientX - grip.x;
    return distance >= grip.travel - 3 ? 1 : clamp(distance / grip.travel, 0, 1);
  }
  function moveGrip(event) {
    if (grip?.id !== event.pointerId || opening) return;
    const dx = event.clientX - grip.x,
      dy = event.clientY - grip.y;
    if (Math.hypot(dx, dy) >= dragThreshold) clickBlocked = true;
    if (!grip.active) {
      if (Math.abs(dx) < dragThreshold || Math.abs(dx) < Math.abs(dy) * 0.58) return;
      if (dx < 0 && grip.start === 0) return;
      grip.active = true;
      createPending();
      tearStart();
    }
    const value = gripProgress(event.clientX);
    const delta = value - progress;
    tearDrive(Math.abs(delta), value);
    if (delta > 0.004) {
      const [x, y] = tearPoint();
      emit(x, y, delta > 0.03 ? 3 : 1, {
        colors: TIER_COLORS[glowTier()],
        angle: -Math.PI / 2.4,
        spread: 1.9,
        speed: [40, 220],
        life: [0.3, 0.7],
        size: [0.7, 1.9],
        gravity: 380,
        drag: 2.2,
      });
    }
    if (value >= 1) {
      cancelTearFrame();
      setTear(1);
      clearGrip();
      finishPack();
      return;
    }
    cancelTearFrame();
    tearFrame = requestAnimationFrame(() => {
      tearFrame = 0;
      setTear(value);
    });
  }
  function endGrip(event) {
    if (grip?.id !== event.pointerId) return;
    const released = event.type === "pointerup";
    const tap = released && !grip.active && Math.hypot(event.clientX - grip.x, event.clientY - grip.y) < 10;
    if (!tap) clickBlocked = true;
    if (released && grip.active) setTear(gripProgress(event.clientX));
    clearGrip();
    if (progress >= 1) {
      cancelTearFrame();
      finishPack();
    } else if (tap) {
      clickBlocked = false;
      autoTear(event);
    } else springBack();
  }
  function autoTear(event) {
    if (opening || swapping || grip || dialog.open || screen !== "home" || (event.detail > 0 && clickBlocked)) return;
    if (!hasPack()) return;
    if (needsPastName()) return;
    dismissGuide();
    cancelTearFrame();
    createPending();
    animateTear();
  }
  function animateTear() {
    sfx("tear");
    opening = true;
    pouch.setAttribute("aria-busy", "true");
    const from = progress;
    const started = performance.now();
    const duration = (motion.matches ? 240 : 760) * (1 - from);
    let sparkAt = 0;
    function animate(now) {
      try {
        const linear = duration > 0 ? clamp((now - started) / duration, 0, 1) : 1;
        const step = linear < 0.5 ? 2 * linear * linear : 1 - Math.pow(-2 * linear + 2, 2) / 2;
        setTear(from + (1 - from) * step);
        if (now - sparkAt > 28) {
          sparkAt = now;
          const [x, y] = tearPoint();
          emit(x, y, 2, {
            colors: TIER_COLORS[glowTier()],
            angle: -Math.PI / 2.4,
            spread: 1.9,
            speed: [50, 240],
            life: [0.3, 0.7],
            size: [0.7, 1.9],
            gravity: 380,
            drag: 2.2,
          });
        }
        if (linear < 1) {
          tearFrame = requestAnimationFrame(animate);
          return;
        }
        tearFrame = 0;
        opening = false;
        finishPack();
      } catch (e) {
        console.warn("Pack animation interrupted", e);
        recoverPackInput();
      }
    }
    tearFrame = requestAnimationFrame(animate);
  }
  pouch.addEventListener("click", autoTear);
  pouch.addEventListener("pointerdown", beginGrip);
  pouch.addEventListener("pointermove", moveGrip);
  pouch.addEventListener("pointerup", endGrip);
  pouch.addEventListener("pointercancel", endGrip);
  pouch.addEventListener("lostpointercapture", endGrip);
  function prepareNext() {
    if (opening) return;
    endCeremony();
    revealQueue = [];
    renderCardStack(0);
    show("home");
    syncCurrentPack();
    checkTrophies();
    if (trophyReady) {
      dockToQueue();
      updateMarketDot();
    }
    setTimeout(playCharge, 350);
    cancelTearFrame();
    setTear(0);
    if (!mobileRender) pouch.focus({ preventScroll: true });
  }
  function recoverPackInput() {
    cancelTearFrame();
    opening = false;
    clickBlocked = false;
    if (grip) {
      try {
        clearGrip();
      } catch {
        grip = null;
      }
    }
    stage.classList.remove("opening");
    pack3d.flyStart = 0;
    pouch.removeAttribute("aria-busy");
    try {
      setTear(0);
    } catch (e) {
      console.warn("Pack visual recovery interrupted", e);
    }
  }
  function finishPack() {
    if (opening || progress < 1 || !pending || !hasPack()) return;
    opening = true;
    pouch.setAttribute("aria-busy", "true");
    let person = pending;
    revealQueue = [];
    const packKey = save.pending?.pack ?? save.currentPack,
      total = packCards(packKey);
    const pityProgress = packPityProgress(),
      rest = save.pending?.rest;
    const collect = (who, queue) => {
      collectCard(who, queue);
      advancePackPity(pityProgress, who.tier);
    };
    if (save.pending?.name && packKey.split(":")[0] === "past") {
      (save.pastLives ??= {})[personKey(person)] = save.pending.name;
      pastName = "";
    }
    if (save.pending?.name && packKey.split(":")[0] === "namesake") {
      (save.nameOverrides ??= {})[personKey(person)] = save.pending.name;
      person = { ...person, name: save.pending.name };
      pastName = "";
    }
    save.draws++;
    trophyDay();
    collect(person, save.pending?.queue ?? save.drama.queue);
    if (rest)
      for (const card of rest) {
        const who = applyWish(loadPerson(card.key), card.wishId);
        collect(who, card.queue);
        revealQueue.push(who);
      }
    else
      for (let n = 1; n < total; n++) {
        const next = drawFromPack(packKey, save.drama, pityProgress.lv);
        const who = availableWish(next.person, new Set(save.wishHistory));
        collect(who, next.queue);
        revealQueue.push(who);
      }
    revealTotal = total;
    if (save.packs[packKey]) {
      save.packs[packKey]--;
      if (!save.packs[packKey]) {
        delete save.packs[packKey];
        save.currentPack = ownedPacks()[0] ?? "base:1";
      }
    }
    save.pending = null;
    {
      const people = [person, ...revealQueue];
      trophyOnPack(packKey, people);
      pityAfterPack(people);
      addCharge(people.map((p) => p.tier));
    }
    storeSave();
    counters();
    const rect = pouch.getBoundingClientRect();
    stage.classList.add("opening");
    pack3d.flyStart = performance.now();
    wakePack();
    const best = Math.max(person.tier, ...revealQueue.map((who) => who.tier));
    window.setTimeout(
      () => {
        stage.classList.remove("opening");
        pack3d.flyStart = 0;
        pending = null;
        opening = false;
        pouch.removeAttribute("aria-busy");
        try {
          setTear(0);
        } catch (e) {
          console.warn("Pack reset interrupted", e);
        }
        try {
          renderPerson(person, "home", true);
        } catch (e) {
          console.warn("Card presentation interrupted", e);
          recoverPackInput();
        }
      },
      motion.matches ? 45 : 470,
    );
    try {
      burstFx(rect, best);
      sfx("burst", best);
    } catch (e) {
      console.warn("Pack burst interrupted", e);
    }
  }
  function updateBinderCount() {
    byId("binderCount").textContent = `已收录 ${number(save.keys.length)} 张卡 · ${number(save.favorites.length)} 张已收藏`;
  }
  function renderBinder() {
    const list = byId("binderList");
    const favored = new Set(save.favorites);
    let keys = binderFilter ? save.keys.filter((key) => favored.has(key)) : save.keys;
    if (binderTier !== null) keys = keys.filter((key) => keyTier(key) === binderTier);
    tierFilter.classList.toggle("active", binderTier !== null);
    tierFilter
      .querySelectorAll("button")
      .forEach((button) => button.setAttribute("aria-pressed", String(Number(button.dataset.tier) === binderTier)));
    byId("allTab").setAttribute("aria-pressed", String(!binderFilter));
    byId("favoritesTab").setAttribute("aria-pressed", String(binderFilter));
    updateBinderCount();
    const pages = Math.max(1, Math.ceil(keys.length / BINDER_PAGE));
    binderPage = Math.min(binderPage, pages - 1);
    const pager = byId("binderPager");
    pager.hidden = pages <= 1;
    pager.innerHTML = `<button type="button" data-page="-1" aria-label="上一页" ${binderPage ? "" : "disabled"}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3 5 8l5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button><span><b>${binderPage + 1}</b> / ${pages}</span><button type="button" data-page="1" aria-label="下一页" ${binderPage < pages - 1 ? "" : "disabled"}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m6 3 5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`;
    if (keys.length === 0) {
      list.innerHTML = `<p class="empty">${binderFilter ? "暂无收藏" : "暂无卡片"}</p>`;
      return;
    }
    const end = keys.length - binderPage * BINDER_PAGE,
      people = keys
        .slice(Math.max(0, end - BINDER_PAGE), end)
        .reverse()
        .map(loadCollectedPerson);
    list.innerHTML = people
      .map((p, i) => {
        const key = personKey(p),
          active = favored.has(key);
        const label = active ? "取消收藏" : "收藏档案";
        return `<article class="binder-card rarity-frame ${RARITIES[p.tier].key}" style="--i:${Math.min(i, 12)}">
      <button type="button" class="binder-open" data-person="${key}">
        <span class="thumb"><canvas width="336" height="176" aria-hidden="true"></canvas></span>
        <span class="binder-meta"><strong>${safe(nameOf(p))}</strong><small>${safe(p.work || p.place)} · ${safe(p.mode || "")}</small></span>
      </button>
      <div class="portrait-meta binder-portrait-meta">${serial(p)}${cardGrade(p, key)}</div>
      <button type="button" class="binder-favorite favorite" data-favorite="${key}" aria-pressed="${active}" aria-label="${label}" title="${label}">${icon("heart")}</button>
    </article>`;
      })
      .join("");
    list.querySelectorAll("canvas").forEach((canvas, i) => portrait(canvas, people[i]));
  }
  function showBinder() {
    renderBinder();
    show("binder");
  }
  let dialogBack = null;
  function openDialog(title, html, back = null) {
    dialogBack = back;
    const heading = byId("dialogTitle");
    heading.textContent = title;
    byId("dialogBody").innerHTML = html;
    if (!dialog.open) {
      returnFocus = document.activeElement;
      dialog.showModal();
      heading.focus({ preventScroll: true });
      sfx("sheet");
    }
    dialog.scrollTop = 0;
  }
  function rankPanel(tier, value, place) {
    const rarity = RARITIES[tier];
    const head = tier ? `<div class="rank-head">${badge(tier)}<span>全人类排名${rarity.rank}</span></div>` : "";
    return `<div class="rank-panel ${rarity.key}">${head}<strong>${value}</strong><small>${place}</small></div>`;
  }
  function placementDetails(title, tier, value, placement) {
    openDialog(title, rankPanel(tier, value, `第 ${number(1 + Math.round(placement.above))} 名 / ${number(placement.total)} 人`));
  }

  function lifeDetails(person) {
    if (!person) return;
    if (person.life === null) {
      openDialog("寿命排名", "<p>暂无排名</p>");
      return;
    }
    const approximate = "";
    placementDetails(
      "寿命排名",
      lifespanTier(person.life),
      approximate + formatAge(person.life).replace(/<\/?strong>/g, ""),
      lifespanPlacement(person.life),
    );
  }

  function attributeDetails(index) {
    const item = viewed?.attributes[index];
    if (!item) return;
    const rarity = RARITIES[item.tier];
    const percentile = exceededPercent(item.rank);
    openDialog(
      item.name,
      rankPanel(item.tier, `${item.score} 分`, `第 ${number(item.rank)} 名 / ${number(TOTAL)} 人`) +
        `<p>超越了 ${percentile}% 的人类。</p>`,
    );
  }
  function abilityDetails(i, back = null) {
    const tag = viewed?.tags.find((item) => item.i === i);
    if (!tag) return;
    const ability = ABILITIES[i],
      rarity = RARITIES[tag.tier];
    openDialog(
      ability.name,
      rankPanel(tag.tier, `第 ${number(tag.rank)} 名`, `${number(TOTAL)} 人`) +
        `${tag.early ? `<p><b>生得太早</b>　${ability.name}要到 ${ability.since} 年前后才出现。</p>` : ""}<p>${ability.description}</p>${ability.examples ? `<p><b>可体现于</b>　${ability.examples}</p>` : ""}`,
      back,
    );
  }
  const cardStack = byId("cardStack");
  let cardBackArtStarted = false;
  function prepareCardBackArt() {
    if (cardBackArtStarted) return;
    cardBackArtStarted = true;
    const texture = document.createElement("canvas");
    texture.width = 1440;
    texture.height = 2880;
    drawCardBack(texture);
    texture.toBlob((blob) => {
      if (!blob) {
        cardBackArtStarted = false;
        return;
      }
      cardStage.style.setProperty("--card-back-art", `url(${URL.createObjectURL(blob)})`);
    });
  }
  function renderCardStack(total, faceDown = false) {
    const hasStack = total > 1,
      behind = hasStack ? revealQueue.length : 0;
    cardStage.classList.toggle("with-stack", hasStack);
    cardStage.classList.toggle("stack-pending", hasStack && faceDown);
    if (!hasStack) {
      cardStage.style.removeProperty("--stack-overhang");
      cardStack.replaceChildren();
      return;
    }
    prepareCardBackArt();
    const stepX = Math.min(8, 28 / (total - 1)),
      stepY = Math.min(12, 40 / (total - 1));
    cardStage.style.setProperty("--stack-step-x", `${stepX}px`);
    cardStage.style.setProperty("--stack-step-y", `${stepY}px`);
    cardStage.style.setProperty("--stack-overhang", `${behind * stepY}px`);
    const sheets = Array.from({ length: behind }, (_, i) => {
      const sheet = document.createElement("div");
      sheet.className = "stack-sheet";
      sheet.style.setProperty("--stack-depth", behind - i);
      return sheet;
    });
    cardStack.replaceChildren(...sheets);
  }

  function canAdvanceResult() {
    return (
      screen === "result" &&
      resultSource !== "binder" &&
      !dialog.open &&
      !ctaRow.classList.contains("waiting") &&
      !cardStage.classList.contains("advancing")
    );
  }
  function resetCardSwipe(settle = false) {
    card.classList.toggle("swipe-reset", settle);
    card.classList.remove("swiping");
    for (const property of ["--swipe-x", "--swipe-y", "--swipe-angle"]) card.style.removeProperty(property);
  }
  async function advanceResult(direction = -1) {
    if (!canAdvanceResult()) return;
    if (!revealQueue.length && resultSource !== "home") {
      sfx("tick");
      prepareNext();
      return;
    }
    cardStage.classList.add("advancing");
    sfx(revealQueue.length ? "flip" : "tick");
    try {
      if (!motion.matches && typeof card.animate === "function") {
        const start = getComputedStyle(card).transform;
        const exit = (direction * (innerWidth + card.offsetWidth)) / 2;
        const slide = card.animate(
          [
            { transform: start, opacity: 1 },
            { transform: `translate3d(${exit}px,16px,0) rotate(${direction * 13}deg)`, opacity: 0 },
          ],
          { duration: 220, easing: "cubic-bezier(.18,.65,.37,1)", fill: "forwards" },
        );
        try {
          await slide.finished;
        } catch {
        } finally {
          slide.cancel();
        }
      }
    } finally {
      resetCardSwipe();
      cardStage.classList.remove("advancing");
      if (screen === "result") {
        if (revealQueue.length) renderPerson(revealQueue.shift(), "home", true);
        else prepareNext();
      }
    }
  }
  byId("againButton").addEventListener("click", () => advanceResult());
  {
    const view = views.result;
    let gesture = null,
      blockClickUntil = 0;
    view.addEventListener(
      "pointerdown",
      (e) => {
        if (!e.isPrimary || e.button !== 0 || !canAdvanceResult()) return;
        blockClickUntil = 0;
        resetCardSwipe();
        gesture = { id: e.pointerId, x: e.clientX, y: e.clientY, horizontal: false };
      },
      { passive: true },
    );
    window.addEventListener(
      "pointermove",
      (e) => {
        if (gesture?.id !== e.pointerId) return;
        const dx = e.clientX - gesture.x,
          dy = e.clientY - gesture.y;
        if (!gesture.horizontal) {
          if (Math.max(Math.abs(dx), Math.abs(dy)) < 9) return;
          if (Math.abs(dx) <= Math.abs(dy) * 1.25) {
            gesture = null;
            return;
          }
          gesture.horizontal = true;
        }
        if (motion.matches) return;
        card.classList.add("swiping");
        card.style.setProperty("--swipe-x", `${dx}px`);
        card.style.setProperty("--swipe-y", `${dy * 0.25}px`);
        card.style.setProperty("--swipe-angle", `${clamp(dx * 0.075, -12, 12)}deg`);
      },
      { passive: true },
    );
    const endSwipe = (e) => {
      if (gesture?.id !== e.pointerId) return;
      const { x, y, horizontal } = gesture,
        dx = e.clientX - x,
        dy = e.clientY - y;
      gesture = null;
      const horizontalRelease = e.type === "pointerup" && Math.abs(dx) > Math.abs(dy) * 1.5;
      if (horizontal || (horizontalRelease && Math.abs(dx) > 50)) blockClickUntil = performance.now() + 400;
      if (horizontalRelease && Math.abs(dx) > 50 && canAdvanceResult()) advanceResult(Math.sign(dx));
      else resetCardSwipe(horizontal);
    };
    window.addEventListener("pointerup", endSwipe, { passive: true });
    window.addEventListener("pointercancel", endSwipe, { passive: true });
    view.addEventListener(
      "click",
      (e) => {
        if (e.detail && performance.now() < blockClickUntil) {
          e.preventDefault();
          e.stopImmediatePropagation();
        }
      },
      true,
    );
  }
  byId("resultBack").addEventListener("click", () => {
    sfx("nav");
    resultSource === "binder" ? showBinder() : prepareNext();
  });
  byId("homeButton").addEventListener("click", () => {
    if (opening || chestBusy || screen === "home") return;
    sfx("nav");
    prepareNext();
  });
  byId("binderButton").addEventListener("click", () => {
    if (opening || chestBusy || screen === "binder") return;
    sfx("nav");
    showBinder();
  });
  byId("allTab").addEventListener("click", () => {
    sfx("tick");
    binderFilter = false;
    binderPage = 0;
    renderBinder();
  });
  byId("favoritesTab").addEventListener("click", () => {
    sfx("tick");
    binderFilter = true;
    binderPage = 0;
    renderBinder();
  });
  tierFilter.addEventListener("click", (event) => {
    const button = event.target.closest("[data-tier]");
    if (!button) return;
    const tier = Number(button.dataset.tier);
    sfx("tick");
    binderTier = binderTier === tier ? null : tier;
    binderPage = 0;
    renderBinder();
  });
  byId("binderPager").addEventListener("click", (event) => {
    const b = event.target.closest("[data-page]");
    if (!b || b.disabled) return;
    sfx("tick");
    binderPage += Number(b.dataset.page);
    renderBinder();
    mainViewport.scrollTop = 0;
    tabScroll.binder = 0;
  });
  byId("binderList").addEventListener("click", (event) => {
    const favorite = event.target.closest("[data-favorite]");
    if (favorite) {
      const active = toggleFavorite(favorite.dataset.favorite, favorite);
      if (binderFilter && !active) {
        renderBinder();
        byId("favoritesTab").focus({ preventScroll: true });
      } else {
        updateFavoriteButton(favorite, active);
        updateBinderCount();
      }
      return;
    }
    const entry = event.target.closest("[data-person]");
    if (entry) {
      sfx("flip");
      renderPerson(loadCollectedPerson(entry.dataset.person), "binder");
    }
  });
  byId("favoriteButton").addEventListener("click", (event) => {
    if (!viewed) return;
    toggleFavorite(personKey(viewed), event.currentTarget);
    favoriteState();
  });
  byId("soundButton").addEventListener("click", () => {
    save.sound = !save.sound;
    storeSave();
    updateSound();
    counters();
    if (save.sound) sfx("tick");
    else if (AC) AC.suspend().catch(() => {});
  });
  function cardTarget(event) {
    if (event.target.closest("button")) return event.target;
    const x = event.clientX,
      y = event.clientY;
    let best = null,
      area = Infinity;
    for (const button of card.querySelectorAll("button")) {
      const r = button.getBoundingClientRect();
      if (x >= r.left - 3 && x <= r.right + 3 && y >= r.top - 3 && y <= r.bottom + 3 && r.width * r.height < area) {
        best = button;
        area = r.width * r.height;
      }
    }
    return best ?? event.target;
  }
  card.addEventListener("click", (event) => {
    const target = cardTarget(event);
    if (target.closest("[data-more-tags]")) {
      allTags();
      return;
    }
    if (target.closest("[data-life-rank]")) {
      lifeDetails(viewed);
      return;
    }
    const tag = target.closest("[data-ability]");
    if (tag) abilityDetails(Number(tag.dataset.ability));
    const attribute = target.closest("[data-attribute]");
    if (attribute) attributeDetails(Number(attribute.dataset.attribute));
  });
  dialog.addEventListener("click", (event) => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) {
      if (dialogBack) {
        const back = dialogBack;
        dialogBack = null;
        back();
      } else dialog.close();
    }
  });
  dialog.addEventListener("click", (event) => {
    const tag = event.target.closest("#dialogBody [data-ability]");
    if (tag) {
      const fromList = !!event.target.closest(".all-tags");
      abilityDetails(Number(tag.dataset.ability), fromList ? allTags : null);
    }
  });
  // A detail opened from the full talent list steps back to the list instead of closing.
  dialog.addEventListener("cancel", (event) => {
    if (dialogBack) {
      event.preventDefault();
      const back = dialogBack;
      dialogBack = null;
      back();
    }
  });
  dialog.addEventListener("close", () => {
    if (returnFocus?.isConnected) returnFocus.focus({ preventScroll: true });
  });

  if (!initPack3d()) showPackFallback();
  document.fonts
    ?.load("750 16px Archive", "幻想郷符卡録")
    .then(() => {
      paintPackTextures();
      wakePack();
    })
    .catch(() => {});
  document.documentElement.style.setProperty("--paper-tex", `url(${paperTexture(1)})`);
  document.documentElement.style.setProperty("--desk-tex", `url(${paperTexture(0.55)})`);
  sizeFx();
  fx.hidden = true;
  addEventListener("resize", () => {
    sizeFx();
    wakePack();
  });
  stage.addEventListener("pointerdown", wakePack, { capture: true });
  stage.addEventListener("pointerenter", wakePack);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) wakePack();
  });
  packWrap.classList.toggle("has-interacted", save.guideSeen);
  setTear(progress);
  updateSound();
  counters();

  /* ---------- next / next card button ---------- */
  function updateAgain(source) {
    const label = byId("againLabel"),
      dots = byId("againDots");
    byId("resultBack").style.visibility = source === "home" ? "hidden" : ""; // cards from a pack move on with the button below or a swipe
    const multiCard = source === "home" && revealTotal > 1;
    byId("againButton").classList.toggle("pack-progress", multiCard);
    const progress = byId("resultProgress");
    progress.hidden = !multiCard;
    if (multiCard) {
      const shown = revealTotal - revealQueue.length;
      progress.textContent = `${shown} / ${revealTotal}`;
      label.textContent = revealQueue.length ? "下一张" : "下一包";
      dots.innerHTML = Array.from({ length: revealTotal }, (_, i) => `<i class="${i < shown ? "on" : ""}"></i>`).join("");
      return;
    }
    label.textContent = "下一包";
    dots.innerHTML = "";
  }

  /* ---------- entries ---------- */

  for (const el of document.querySelectorAll("[data-entry]")) el.innerHTML = ENTRY_ICONS[el.dataset.entry];

  /* ---------- market: the shelf resets on each quarter hour ---------- */
  const dayKey = (d = new Date()) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const SHELF_INTERVAL = 15 * 60 * 1000;
  const shelfSlot = (now) => Math.floor(now / SHELF_INTERVAL);
  const slotKey = (now) => "15m#" + shelfSlot(now);
  const SHELF_WEIGHTS = [
    [30, "normal"],
    [12, "blue"],
    [6, "purple"],
    [2, "gold"],
  ];
  const shelfKinds = (shelf) => Object.keys(PACK_KINDS).filter((k) => PACK_KINDS[k].shelf === shelf);
  const SHELF_TIER = { normal: 0, blue: 1, purple: 2, gold: 3 };
  const shelfOf = (key) => packKind(key).shelf ?? "normal";
  function rollShelf() {
    const offers = [],
      used = new Set();
    for (let i = 0; i < 6; i++) {
      const cat = weighted(SHELF_WEIGHTS, Math.random);
      const pool = shelfKinds(cat),
        unused = pool.filter((k) => !used.has(k));
      // Reuse a kind once this tier has run out of distinct packs.
      const kind = pick(unused.length ? unused : pool, Math.random);
      used.add(kind);
      offers.push(kind + ":" + (cat === "normal" ? (Math.random() < 0.5 ? 3 : 5) : cat === "blue" ? 3 : kind === "mega" ? 10 : 1));
    }
    return offers;
  }
  function restock(market) {
    market.offers = rollShelf();
    market.claimed = [];
  }
  function marketState(now = Date.now()) {
    const slot = slotKey(now);
    const m = (save.market ??= { slot: "", offers: [], claimed: [], goldClaimLevel: 0, baseAt: 0 });
    if (m.slot !== slot || m.offers.length !== 6) {
      m.slot = slot;
      restock(m);
      storeSave();
    }
    return m;
  }
  // Legacy saves claimed one gold pack per ten levels, so recover the last milestone earned.
  function readGoldClaimLevel(m) {
    if (Number.isSafeInteger(m.goldClaimLevel) && m.goldClaimLevel >= 0) return m.goldClaimLevel;
    return Number.isSafeInteger(m.goldClaims) && m.goldClaims >= 0 ? m.goldClaims * 10 : 0;
  }
  function goldNeed(m) {
    const last = m.goldClaimLevel ?? 0;
    // Milestones are anchored at the start of each band. Old claims remain valid.
    if (last < 10) return 10;
    if (last < 100) return Math.min(100, 20 * (Math.floor(last / 20) + 1));
    if (last < 250) return Math.min(250, 100 + 30 * (Math.floor((last - 100) / 30) + 1));
    if (last < 500) return Math.min(500, 250 + 50 * (Math.floor((last - 250) / 50) + 1));
    return 500 + 100 * (Math.floor((last - 500) / 100) + 1);
  }
  const goldTaken = (m) => save.level.lv < goldNeed(m);
  // five basic packs, taken again five minutes after each claim
  const BASE_GIFT = "base:1",
    BASE_GIFT_N = 5,
    BASE_CD = 5 * 60 * 1000;
  const baseLeft = (m) => Math.max(0, (m.baseAt ?? 0) + BASE_CD - Date.now());
  function updateMarketDot() {
    const m = marketState(),
      free = (goldTaken(m) ? 0 : 1) + (baseLeft(m) ? 0 : 1) + m.offers.length - m.claimed.length,
      button = byId("marketButton");
    let badge = button.querySelector(".entry-badge");
    if (!badge) {
      badge = document.createElement("i");
      badge.className = "entry-badge";
      button.querySelector(".entry-icon").appendChild(badge);
    }
    badge.textContent = free;
    badge.hidden = !free;
    button.classList.toggle("nudge", free > 0);
  }
  setInterval(() => {
    if (screen === "home") updateMarketDot();
  }, 60000);
  let marketTimer = 0;
  function tickMarket() {
    const now = Date.now(),
      m = marketState(now);
    if (byId("marketGrid").dataset.slot !== m.slot) {
      renderMarket(m);
      return;
    }
    const shelfEnd = (shelfSlot(now) + 1) * SHELF_INTERVAL;
    const pad = (s) => [Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60].map((v) => String(v).padStart(2, "0")).join(":");
    byId("marketTimer").innerHTML = `货架重置 <b>${pad(Math.ceil((shelfEnd - now) / 1000))}</b>`;
    const left = baseLeft(m),
      box = byId("baseOffer");
    if (box && box.classList.contains("taken") !== left > 0) renderBaseOffer();
    else if (left) byId("baseTimer").innerHTML = `重置 <b>${pad(Math.ceil(left / 1000))}</b>`;
  }
  const MARKET_FREE = "goldFamous:1";
  const FREE_CLAIM_LABEL = '免费领取<i class="entry-badge" aria-hidden="true">1</i>';
  function renderBaseOffer() {
    const left = baseLeft(marketState());
    let box = byId("baseOffer");
    if (!box) {
      box = document.createElement("div");
      box.id = "baseOffer";
      byId("marketFree").after(box);
    }
    const oldCanvas = box.querySelector("canvas");
    if (oldCanvas) unmountMiniPack(oldCanvas);
    box.className = "offer free base" + (left ? " taken" : "");
    box.innerHTML = `<div class="offer-pack"><canvas data-mini="${BASE_GIFT}" aria-hidden="true"></canvas></div><div class="free-side"><div class="offer-name">${packKind(BASE_GIFT).name}<span> ×${BASE_GIFT_N}</span></div><p class="market-timer free-timer" id="baseTimer">${left ? "" : "&nbsp;"}</p><button type="button" class="claim" data-base ${left ? "disabled" : ""}>${left ? "已领取" : FREE_CLAIM_LABEL}</button></div>`;
    mountMiniPack(box.querySelector("canvas"), BASE_GIFT, 1.1, 0.05);
  }
  function renderMarket(state = marketState()) {
    const gold = goldTaken(state),
      free = byId("marketFree"),
      grid = byId("marketGrid");
    free.querySelectorAll("canvas").forEach(unmountMiniPack);
    grid.querySelectorAll("canvas").forEach(unmountMiniPack);
    free.innerHTML = `<div class="offer free famous-offer${gold ? " locked" : ""}"><div class="offer-pack"><canvas data-mini="${MARKET_FREE}" aria-hidden="true"></canvas></div><div class="free-side"><div class="offer-name">${packKind(MARKET_FREE).name}</div><p class="market-timer free-timer" id="freeTimer">${goldNeed(state)}级可免费领取</p><button type="button" class="claim" data-free ${gold ? "disabled" : ""}>${FREE_CLAIM_LABEL}</button></div></div>`;
    mountMiniPack(free.querySelector("canvas"), MARKET_FREE, 0.4, -0.05);
    renderBaseOffer();
    grid.dataset.slot = state.slot;
    grid.innerHTML = state.offers
      .map((key, i) => {
        const taken = state.claimed.includes(i),
          kind = packKind(key);
        return `<div class="offer shelf-${shelfOf(key)}${kind.famous ? " famous-offer" : ""}${taken ? " taken" : ""}" style="--i:${i}"><div class="offer-pack"><canvas data-mini="${key}" aria-hidden="true"></canvas></div><div class="offer-name">${kind.name}</div><button type="button" class="claim" data-claim="${i}" ${taken ? "disabled" : ""}>${taken ? "已领取" : "领取"}</button></div>`;
      })
      .join("");
    grid.querySelectorAll("[data-mini]").forEach((c, i) => mountMiniPack(c, c.dataset.mini, i * 1.3, i % 2 ? 0.06 : -0.06));
    tickMarket();
    updateMarketDot();
  }
  function animateMarketClaim(button, tier) {
    const offer = button.closest(".offer");
    offer.classList.add("claiming");
    const r = offer.querySelector(".offer-pack").getBoundingClientRect();
    floatDots(r.x + r.width / 2, r.y + r.height / 2, tier, 26, r.width * 0.4);
    return offer;
  }
  window.__grantPack = (key) => {
    save.packs[key] = (save.packs[key] ?? 0) + 1;
    storeSave();
    sfx("claim");
  };
  function claimGoldPack(button, state) {
    if (goldTaken(state)) return;
    state.goldClaimLevel = goldNeed(state);
    save.packs[MARKET_FREE] = (save.packs[MARKET_FREE] ?? 0) + 1;
    storeSave();
    sfx("claim");
    trophyBump("market");
    const offer = animateMarketClaim(button, SHELF_TIER.gold);
    button.disabled = true;
    byId("freeTimer").textContent = goldNeed(state) + "级可免费领取";
    setTimeout(() => {
      offer.classList.remove("claiming");
      const locked = goldTaken(state);
      offer.classList.toggle("locked", locked);
      button.disabled = locked;
    }, 520);
    updateMarketDot();
  }
  function showMarket() {
    if (opening || chestBusy || screen === "market") return;
    sfx("nav");
    renderMarket();
    show("market");
    clearInterval(marketTimer);
    marketTimer = setInterval(() => {
      if (screen === "market") tickMarket();
      else clearInterval(marketTimer);
    }, 1000);
  }
  byId("marketButton").addEventListener("click", showMarket);
  byId("marketView").addEventListener("click", (event) => {
    const button = event.target.closest("[data-claim],[data-free],[data-base]");
    if (!button || button.disabled) return;
    const state = marketState();
    if ("free" in button.dataset) {
      claimGoldPack(button, state);
      return;
    }
    if ("base" in button.dataset) {
      if (baseLeft(state)) return;
      state.baseAt = Date.now();
      save.packs[BASE_GIFT] = (save.packs[BASE_GIFT] ?? 0) + BASE_GIFT_N;
      storeSave();
      sfx("claim");
      trophyBump("market");
      const offer = animateMarketClaim(button, 0);
      button.disabled = true;
      button.textContent = "已领取";
      setTimeout(() => {
        offer.classList.add("taken");
        tickMarket();
      }, 520);
      updateMarketDot();
      return;
    }
    // The button may still represent the old shelf if a timer was delayed in the background.
    if (button.closest("#marketGrid").dataset.slot !== state.slot) {
      renderMarket(state);
      return;
    }
    const i = Number(button.dataset.claim),
      key = state.offers[i];
    if (!key || state.claimed.includes(i)) return;
    state.claimed.push(i);
    const k = key.split(":")[0];
    // Remember claimed name packs for saves carried back to the ad-supported build.
    if ((k === "past" || k === "namesake") && !save.freeUsed.includes(k)) save.freeUsed.push(k);
    save.packs[key] = (save.packs[key] ?? 0) + 1;
    storeSave();
    sfx("claim");
    trophyBump("market");
    const offer = animateMarketClaim(button, SHELF_TIER[shelfOf(key)] ?? 0);
    button.disabled = true;
    button.textContent = "已领取";
    setTimeout(() => offer.classList.add("taken"), 520);
    if (packKind(key).ad === "first")
      byId("marketGrid")
        .querySelectorAll("[data-claim]")
        .forEach((b) => {
          if (!b.disabled && state.offers[b.dataset.claim].split(":")[0] === k) b.innerHTML = claimLabel(state.offers[b.dataset.claim]);
        });
    updateMarketDot();
  });

  /* ---------- pack tray: the other packs wait in a shallow groove under the pack ---------- */
  const tray = byId("tray"),
    trayWrap = byId("trayWrap");
  var chestIncoming = {}; // packs out of a chest that are still in the air
  const shownCount = (key) => Math.max(0, (save.packs[key] ?? 0) - (chestIncoming[key] ?? 0));
  const packCountLabel = (key) => "×" + shownCount(key);
  function ownedPacks() {
    const keys = Object.keys(save.packs).filter((key) => save.packs[key] > 0);
    return keys.includes("base:1") ? ["base:1", ...keys.filter((k) => k !== "base:1")] : keys;
  }
  const hasPack = () => save.packs[save.currentPack] > 0;
  function renderTray() {
    const others = ownedPacks().filter((key) => key !== save.currentPack),
      wanted = new Set(others);
    const existing = new Map([...tray.children].map((slot) => [slot.dataset.pack, slot]));
    let added = false;
    trayWrap.hidden = false;
    trayWrap.classList.toggle("tray-none", !others.length);
    // A removed pack is the only canvas we discard. Existing canvases keep their GPU-rendered pixels.
    for (const [key, slot] of existing) {
      if (wanted.has(key)) continue;
      const canvas = slot.querySelector("canvas");
      unmountMiniPack(canvas);
      slot.remove();
      existing.delete(key);
    }
    for (let i = 0; i < others.length; i++) {
      const key = others[i];
      let slot = existing.get(key);
      if (!slot) {
        slot = document.createElement("button");
        slot.type = "button";
        slot.className = "tray-pack tray-new";
        slot.setAttribute("role", "listitem");
        slot.dataset.pack = key;
        slot.setAttribute("aria-label", packKind(key).name + " " + packCards(key) + "张");
        slot.innerHTML = `<span class="tray-art"><canvas data-mini="${key}" aria-hidden="true"></canvas></span><b class="tray-count"></b>`;
        // Existing slots never restart their entrance. New ones keep the original animation.
        slot.addEventListener("animationend", (e) => {
          if (e.target === slot && e.animationName === "tray-pack-in") slot.classList.remove("tray-new");
        });
        slot.addEventListener("animationend", (e) => {
          if (e.target === slot && e.animationName === "tray-landed") slot.classList.remove("landed");
        });
        tray.insertBefore(slot, tray.children[i] || null);
        mountMiniPack(slot.querySelector("canvas"), key, i * 1.7, i % 2 ? 0.07 : -0.07);
        added = true;
      } else if (tray.children[i] !== slot) {
        tray.insertBefore(slot, tray.children[i] || null);
      }
      if (slot.style.getPropertyValue("--i") !== String(i)) slot.style.setProperty("--i", i);
      const count = slot.querySelector(".tray-count"),
        label = packCountLabel(key),
        visibility = shownCount(key) ? "" : "hidden";
      if (count.textContent !== label) count.textContent = label;
      if (slot.style.visibility !== visibility) slot.style.visibility = visibility;
    }
    // No warming/texture upload/thumbnail reconstruction just because the player returns home.
    if (added) warmPackLabels(ownedPacks());
    renderPile();
    kickMini();
  }
  // how many of the floating pack are left, shown beside it
  function renderPile() {
    const key = save.currentPack,
      total = shownCount(key),
      chip = byId("pileCount");
    chip.hidden = false;
    if (chip.textContent !== "×" + total) chip.textContent = "×" + total;
    stage.classList.toggle("no-packs", total < 1);
  }
  function syncCurrentPack() {
    if (!save.packs[save.currentPack]) {
      const next = ownedPacks()[0] ?? "base:1";
      if (next !== save.currentPack) {
        save.currentPack = next;
        storeSave();
      }
    } // the next pack in the tray takes the empty spot
    if (pack3d.packKey !== save.currentPack) {
      pack3d.packKey = save.currentPack;
      paintPackTextures();
      wakePack();
    }
    renderTray();
  }
  let swapping = false;
  tray.addEventListener("click", (event) => {
    const item = event.target.closest("[data-pack]");
    if (!item || swapping || opening || grip || progress > 0) return;
    const key = item.dataset.pack,
      old = save.currentPack,
      trayCanvas = item.querySelector("canvas");
    swapping = true;
    sfx("flip");
    try {
      const fromMini = [...miniPack.items].find((m) => m.canvas === trayCanvas) || { phase: 0, roll: 0 },
        trayRect = trayCanvas.getBoundingClientRect();
      // state changes now; the pictures follow when the flight lands
      save.currentPack = key;
      storeSave();
      if (pending) {
        parkPending();
        storeSave();
      }
      const reveal = () => {
        stage.classList.remove("swapping");
        trayCanvas.style.visibility = "";
        swapping = false;
      };
      // the clicked slot becomes the outgoing pack, in place, so nothing else in the tray moves
      item.dataset.pack = old;
      trayCanvas.dataset.mini = old;
      item.querySelector(".tray-count").textContent = packCountLabel(old);
      item.setAttribute("aria-label", packKind(old).name + " " + packCards(old) + "张");
      if (fromMini.canvas) {
        fromMini.key = old;
        fromMini.drawnAt = null;
        kickMini();
      }
      pack3d.packKey = key;
      paintPackTextures();
      wakePack();
      renderPile();
      const toMini = fromMini;
      const ok =
        !motion.matches &&
        pack3d.ok &&
        runPackSwap({
          outKey: old,
          inKey: key,
          bigCanvas: pack3d.canvas,
          trayCanvas,
          trayRect,
          fromMini: { ...fromMini },
          toMini,
          onStart: () => {
            stage.classList.add("swapping");
            trayCanvas.style.visibility = "hidden";
          },
          onEnd: reveal,
        });
      if (!ok) reveal();
    } catch (e) {
      console.warn("Pack selection interrupted", e);
      swap3d.finish?.();
      swapping = false;
      stage.classList.remove("swapping");
      trayCanvas.style.visibility = "";
      try {
        syncCurrentPack();
      } catch {}
    }
  });
  syncCurrentPack();
  updateMarketDot();

  /* ---------- sharing: a card becomes a sealed code, and a picture that carries the same code ---------- */

  // ---- the picture: card art, name, the code, and a 12x12 mark that holds the code's bits ----
  const GIFT_W = 600,
    GIFT_H = 800,
    MARK = { x: 186, y: 470, cell: 19, n: 12 };

  // Finds the mark anywhere in a picture (the saved image, a screenshot, a cropped or recompressed copy) and reads its bits.

  // ---- gift ----
  const GIFT_DAILY_LIMIT = 3;
  for (const [locale, [quota, limit]] of Object.entries({
    en: ["Gifts claimed today: $1 / $2", "Daily gift limit reached"],
    ja: ["今日受け取ったギフト：$1 / $2", "今日のギフト受け取り上限に達しました"],
    ko: ["오늘 받은 선물: $1 / $2", "오늘 받을 수 있는 선물을 모두 받았습니다"],
    es: ["Regalos recibidos hoy: $1 / $2", "Has alcanzado el límite diario de regalos"],
    pt: ["Presentes resgatados hoje: $1 / $2", "Você atingiu o limite diário de presentes"],
    fr: ["Cadeaux reçus aujourd’hui : $1 / $2", "Limite quotidienne de cadeaux atteinte"],
    de: ["Heute erhaltene Geschenke: $1 / $2", "Tägliches Geschenkelimit erreicht"],
    it: ["Regali riscattati oggi: $1 / $2", "Limite giornaliero di regali raggiunto"],
    ru: ["Подарков получено сегодня: $1 / $2", "Достигнут дневной лимит подарков"],
    ar: ["الهدايا المستلمة اليوم: $1 / $2", "بلغت الحد اليومي للهدايا"],
    hi: ["आज लिए गए उपहार: $1 / $2", "आज के उपहारों की सीमा पूरी हो गई"],
    id: ["Hadiah yang diklaim hari ini: $1 / $2", "Batas hadiah harian tercapai"],
    tr: ["Bugün alınan hediyeler: $1 / $2", "Günlük hediye sınırına ulaşıldı"],
    vi: ["Quà đã nhận hôm nay: $1 / $2", "Đã đạt giới hạn nhận quà hôm nay"],
    th: ["ของขวัญที่รับวันนี้: $1 / $2", "ถึงขีดจำกัดการรับของขวัญวันนี้แล้ว"],
  })) {
  }
  const giftToday = () => {
    const day = dayKey();
    if (save.giftDay?.day !== day) save.giftDay = { day, count: 0 };
    return save.giftDay;
  };
  const giftQuota = (today) => `今日已领取 ${Math.min(today.count, GIFT_DAILY_LIMIT)} / ${GIFT_DAILY_LIMIT} 份礼物`;

  byId("giftButton").addEventListener("click", () => {
    sfx("nav");
    openGift();
  });
  dialog.addEventListener("click", (event) => {
    const share = event.target.closest("[data-share]"),
      gift = event.target.closest("[data-gift]");
    if (share?.dataset.share === "copy")
      copyText(share.dataset.code).then((ok) => {
        share.textContent = ok ? "已复制" : "复制失败";
      });
    if (share?.dataset.share === "save" && sharePicture) savePicture(sharePicture, share);
    if (gift?.dataset.gift === "claim") redeemGift(byId("giftInput").value);
    if (gift?.dataset.gift === "photo") {
      const today = giftToday();
      byId("giftQuota").textContent = giftQuota(today);
      if (today.count >= GIFT_DAILY_LIMIT) {
        byId("giftMessage").textContent = "今日礼物已领完";
        return;
      }
      byId("giftFile").click();
    }
    if (gift?.dataset.gift === "confirm") confirmGift(gift);
  });
  dialog.addEventListener("change", (event) => {
    if (event.target.id !== "giftFile") return;
    const input = event.target,
      file = input.files?.[0];
    if (!file) return;
    const image = new Image(),
      url = URL.createObjectURL(file);
    input.value = "";
    const active = () => dialog.open && byId("giftFile") === input;
    image.onload = () => {
      URL.revokeObjectURL(url);
      if (!active()) return;
      const code = readGiftPicture(image);
      if (code) redeemGift(code);
      else byId("giftMessage").textContent = "无法识别";
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      if (active()) byId("giftMessage").textContent = "无法识别";
    };
    image.src = url;
  });

  /* ---------- level: cards and trophies charge a ten-cell bar; every level improves the odds of the ordinary packs ---------- */
  const levelRow = byId("levelRow"),
    levelBar = byId("levelBar"),
    levelNum = byId("levelNum");
  levelBar.innerHTML = "<i></i>".repeat(LEVEL_CELLS);
  save.level.tints ??= [];
  const levelShown = { lv: save.level.lv, charge: save.level.charge, tints: save.level.tints.slice() };
  const EXP_NAMES = ["普通卡", "稀有卡", "超稀有卡", "SSR卡", "UR卡"];
  const EXP_BASE = [["#9aa6ba"], ["#2f7bff"], ["#8b4dff"], ["#ff9412"], ["#ff3d7f", "#ff9f0a", "#f5c400", "#18c98f", "#2f9bff", "#a855f7"]];
  // every rarity flies in many shades of its own colour
  const EXP_SHADES = EXP_BASE.map((list) =>
    list.flatMap((c) => [
      mixHex(c, "#ffffff", 0.5),
      mixHex(c, "#ffffff", 0.25),
      c,
      c,
      mixHex(c, "#000000", 0.18),
      mixHex(c, "#000000", 0.34),
    ]),
  );

  let chargeQueue = [],
    chargeBusy = false,
    chargeEpoch = 0,
    activeChargeItems = [];
  let fastTrophyItems = [],
    fastTrophyRunning = false,
    trophyUpgradePending = false,
    trophyFlushTimer = 0;
  const cellTimers = new Map();
  function clearTint(cell) {
    clearTimeout(cellTimers.get(cell));
    cellTimers.delete(cell);
    cell.style.background = "";
    cell.classList.remove("tint", "ur");
  }
  const paintCell = (cell, tier) => {
    cell.classList.toggle("ur", tier === 4);
    cell.style.background = tier === 4 ? "" : EXP_FILL[tier];
  }; // rainbow cells take the UR look from the stylesheet
  // the market opens at level 2 and gifts at level 3
  function renderDock() {
    let changed = !renderDock.ready;
    const shown = [
      ["marketButton", 2],
      ["giftButton", 3],
    ].map(([id, need]) => {
      const el = byId(id),
        open = levelShown.lv >= need;
      if (el.hidden === open) {
        changed = true;
        if (open && renderDock.ready) el.classList.add("unlock");
        el.hidden = !open;
      }
      return open;
    });
    if (changed) {
      document.querySelector(".home-entries").style.gridTemplateColumns = `repeat(${3 + Number(shown[0])},1fr)`;
      renderDock.ready = true;
      if (typeof fitDock === "function") requestAnimationFrame(fitDock);
    }
  }
  function renderLevel() {
    renderDock();
    renderChest();
    if (renderLevel.lastLv !== levelShown.lv) {
      renderLevel.lastLv = levelShown.lv;
      levelNum.textContent = levelShown.lv + " 级";
    }
    [...levelBar.children].forEach((cell, i) => {
      const on = i < levelShown.charge;
      cell.classList.toggle("on", on);
      if (!cellTimers.has(cell)) {
        cell.classList.remove("tint");
        if (on) paintCell(cell, levelShown.tints[i] ?? 0);
        else {
          cell.style.background = "";
          cell.classList.remove("ur");
        }
      }
    });
  }
  // the save moves at once; the bar on screen catches up when the player is home
  function gainExp(tier) {
    const L = save.level;
    L.tints ??= [];
    const up = () => {
      L.charge = 0;
      L.lv++;
      L.tints = [];
      save.chests = (save.chests ?? 0) + 1;
    }; // every level drops a chest
    for (let n = LEVEL_CHARGE[tier] ?? 0; n > 0; n--) {
      if (L.charge >= LEVEL_CELLS) up();
      L.charge++;
      L.tints.push(tier);
    }
    if (L.charge >= LEVEL_CELLS) up();
    applyLevel();
  }
  const chargeItem = (tier, from, name) => ({ tier, from, label: (name ?? EXP_NAMES[tier]) + " exp+" + LEVEL_CHARGE[tier] });
  function addCharge(tiers) {
    for (const tier of tiers) {
      gainExp(tier);
      chargeQueue.push(chargeItem(tier, "pack"));
    }
  }
  function levelUpFx() {
    levelRow.classList.remove("up");
    void levelRow.offsetWidth;
    levelRow.classList.add("up");
    sfx("levelUp");
    const bar = levelBar.getBoundingClientRect(),
      num = levelNum.getBoundingClientRect(),
      cx = bar.x + bar.width / 2,
      cy = bar.y + bar.height / 2,
      gold = ["#ffe9a6", "#f6c84e", "#ffffff", "#8fe07a", "#35b04f"];
    for (let i = 0; i < LEVEL_CELLS; i++)
      emit(bar.x + (bar.width * (i + 0.5)) / LEVEL_CELLS, cy, 7, {
        colors: gold,
        angle: -Math.PI / 2,
        spread: Math.PI * 1.2,
        speed: [90, 360],
        life: [0.6, 1.3],
        size: [1.6, 4],
        gravity: 380,
        drag: 1.6,
        delay: i * 0.018,
      });
    ring(cx, cy, "#f6c84e", bar.width * 0.75, 0.8);
    ring(cx, cy, "#8fe07a", bar.width * 1.1, 1, 0.08);
    ring(num.x + num.width / 2, num.y + num.height / 2, "#ffe9a6", 60, 0.7, 0.05);
    const splash = byId("levelSplash");
    splash.textContent = levelShown.lv + " 级";
    splash.classList.remove("go");
    void splash.offsetWidth;
    splash.classList.add("go");
  }
  function levelUnit(tier) {
    // one cell lights in the colour of what filled it, and turns green a second later
    if (levelShown.charge >= LEVEL_CELLS) {
      levelShown.charge = 0;
      levelShown.tints = [];
      levelShown.lv++;
      [...levelBar.children].forEach(clearTint);
      renderLevel();
      levelUpFx();
    }
    const cell = levelBar.children[levelShown.charge];
    levelShown.charge++;
    levelShown.tints.push(tier);
    clearTint(cell);
    cell.classList.add("on", "tint");
    paintCell(cell, tier);
    cell.classList.remove("pop");
    void cell.offsetWidth;
    cell.classList.add("pop");
    cellTimers.set(
      cell,
      setTimeout(() => {
        cellTimers.delete(cell);
        cell.classList.remove("tint");
      }, 1000),
    ); // the glow fades, the colour stays
  }
  const CHARGE_T = { burst: 0.42, gather: 0.34, hold: 0.26, depart: 0.42, fly: 0.5, gap: 0.5 };
  // card exp rises from the collection entry, trophy exp from the trophy entry
  const expStack = []; // one column of slots for both entries, so bubbles never overlap
  function chargeSource(from) {
    const r = byId(from === "pack" ? "binderButton" : "trophyButton").getBoundingClientRect();
    return { x: r.x + r.width / 2, y: r.y + r.height / 2, w: r.width, h: r.height, top: r.y };
  }
  function expBubble(item, src) {
    // a new bubble takes the lowest slot and lifts the ones before it
    const stack = expStack,
      el = document.createElement("div"),
      cut = item.label.lastIndexOf(" ");
    el.className = "exp-tag t" + item.tier;
    el.innerHTML = `<i></i><span>${item.label.slice(0, cut)}</span><b>${item.label.slice(cut + 1)}</b>`;
    document.body.appendChild(el);
    const half = el.offsetWidth / 2 + 8;
    el.style.left = Math.max(half, Math.min(innerWidth - half, src.x)) + "px";
    el.style.top = src.top - 8 + "px";
    stack.unshift(el);
    stack.forEach((bubble, i) => bubble.style.setProperty("--slot", i));
    void el.offsetWidth;
    el.classList.add("in");
    item.el = el;
    item.stack = stack;
  }
  function expBubbleGone(item, quick) {
    const el = item.el;
    if (!el) return;
    item.el = null;
    const i = item.stack.indexOf(el);
    if (i >= 0) item.stack.splice(i, 1);
    if (quick) {
      el.remove();
      return;
    }
    el.classList.add("out");
    setTimeout(() => el.remove(), 460);
  }
  // Trophy text stays above its entry for the same reading time as card EXP.
  const trophyTextItems = new Set();
  function showTrophyText(item, src) {
    const label = { tier: item.tier, label: item.label };
    expBubble(label, src);
    label.el.classList.add("trophy-exp-tag");
    trophyTextItems.add(label);
    label.timer = setTimeout(
      () => {
        trophyTextItems.delete(label);
        expBubbleGone(label);
      },
      (CHARGE_T.burst + CHARGE_T.gather + CHARGE_T.hold + CHARGE_T.depart) * 1000,
    );
  }
  function clearTrophyText() {
    for (const label of trophyTextItems) {
      clearTimeout(label.timer);
      expBubbleGone(label, true);
    }
    trophyTextItems.clear();
    document.querySelectorAll(".trophy-exp-tag").forEach((el) => el.remove());
  }
  // the bar on screen is the save minus the exp still waiting to fly in, so nothing is played twice
  function shownFromSave() {
    const L = save.level;
    let lv = L.lv,
      charge = L.charge,
      tints = (L.tints ??= []).slice();
    const pending = [...chargeQueue, ...activeChargeItems, ...dockCharges, ...fastTrophyItems].filter((item) => !item.credited);
    for (const item of pending.reverse())
      for (let n = Math.max(0, (LEVEL_CHARGE[item.tier] ?? 0) - (item.filled ?? 0)); n > 0; n--) {
        if (charge === 0) {
          if (lv <= 1) break;
          lv--;
          charge = LEVEL_CELLS;
          tints = Array(LEVEL_CELLS).fill(0);
        }
        charge--;
        tints.pop();
      }
    levelShown.lv = lv;
    levelShown.charge = charge;
    levelShown.tints = tints;
  }
  // Trophy rewards are saved by gainExp once. Their fast visuals never block card exp.
  function announceTrophyUpgrade() {
    if (!trophyUpgradePending || screen !== "home" || opening || grip) return;
    trophyUpgradePending = false;
    const before = levelShown.lv;
    // A trophy crossed a saved level boundary. Earlier earned card exp may still be in flight:
    // settle those units now as part of the same level, but let their original visuals finish.
    for (const item of [...chargeQueue, ...activeChargeItems, ...dockCharges, ...fastTrophyItems]) {
      item.credited = true;
      item.filled = LEVEL_CHARGE[item.tier] ?? 0;
    }
    clearTimeout(levelSoon);
    levelSoon = null;
    for (const cell of levelBar.children) clearTint(cell);
    shownFromSave();
    renderLevel();
    if (levelShown.lv > before) {
      levelFrom = levelFrom === null ? before : Math.min(levelFrom, before);
      levelUpFx();
      levelUpDialog();
      levelFrom = levelShown.lv;
    } else if (levelFrom !== null) {
      levelUpDialog();
    }
  }
  function flushTrophyExp() {
    if (screen !== "home" || opening || typeof dockCharges === "undefined") return;
    if (!dockCharges.length && !trophyUpgradePending) return;
    if (grip) {
      if (!trophyFlushTimer)
        trophyFlushTimer = setTimeout(() => {
          trophyFlushTimer = 0;
          flushTrophyExp();
        }, 80);
      return;
    }
    clearTimeout(trophyFlushTimer);
    trophyFlushTimer = 0;
    announceTrophyUpgrade();
    if (!dockCharges.length) return;
    const exp = dockCharges.splice(0);
    if (motion.matches) {
      const before = levelShown.lv;
      shownFromSave();
      renderLevel();
      if (levelShown.lv > before) {
        levelFrom ??= before;
        levelUpFx();
        levelUpDialog();
      }
      return;
    }
    const now = performance.now(),
      src = chargeSource("dock");
    for (const item of exp) {
      const units = LEVEL_CHARGE[item.tier] ?? 0,
        count = Math.min(mobileRender ? 28 : 54, 18 + units * 2),
        shades = EXP_SHADES[item.tier];
      item.start = now;
      item.filled = item.credited ? units : 0;
      item.arrived = 0;
      item.parts = Array.from({ length: count }, (_, i) => ({
        sx: src.x + (Math.random() - 0.5) * src.w * 0.35,
        sy: src.y + (Math.random() - 0.5) * 8,
        leave: (CHARGE_T.depart * 0.5 * i) / count,
        bend: (Math.random() - 0.5) * 110,
        size: (1.8 + Math.random() * 2.4) * (item.tier >= 3 ? 1.2 : 1),
        color: shades[Math.floor(Math.random() * shades.length)],
        star: i % 3 === 0,
        hist: [],
        done: false,
      }));
      showTrophyText(item, src);
      fastTrophyItems.push(item);
    }
    if (fastTrophyRunning) return;
    fastTrophyRunning = true;
    fxHooks.push(() => {
      if (screen !== "home") {
        for (const item of fastTrophyItems) expBubbleGone(item, true);
        fastTrophyItems = [];
        fastTrophyRunning = false;
        shownFromSave();
        renderLevel();
        return false;
      }
      const time = performance.now();
      for (const item of fastTrophyItems) {
        const t = (time - item.start) / 1000,
          units = LEVEL_CHARGE[item.tier] ?? 0;
        const cell =
            levelBar.children[Math.min(LEVEL_CELLS - 1, levelShown.charge >= LEVEL_CELLS ? 0 : levelShown.charge)].getBoundingClientRect(),
          tx = cell.x + cell.width / 2,
          ty = cell.y + cell.height / 2;
        for (const p of item.parts) {
          if (p.done || t < p.leave) continue;
          const k = Math.min(1, (t - p.leave) / (CHARGE_T.fly * 0.5)),
            e = easeInOut(k),
            u = 1 - e;
          const cx = (p.sx + tx) / 2 + p.bend,
            cy = Math.min(p.sy, ty) - 60 - Math.abs(p.bend) * 0.3;
          const x = u * u * p.sx + 2 * u * e * cx + e * e * tx,
            y = u * u * p.sy + 2 * u * e * cy + e * e * ty,
            size = p.size * (1 - 0.5 * e);
          if (k >= 1) {
            p.done = true;
            item.arrived++;
            continue;
          }
          p.hist.push(x, y);
          if (p.hist.length > 8) p.hist.splice(0, 2);
          for (let h = 0; h < p.hist.length - 2; h += 2) {
            const f = (h / 2 + 1) / (p.hist.length / 2);
            mote(p.hist[h], p.hist[h + 1], size * f * 0.7, p.color, f * 0.35, false);
          }
          mote(x, y, size, p.color, Math.min(1, k * 8), p.star);
        }
        const due = Math.floor((item.arrived / item.parts.length) * units + 1e-6);
        while (item.filled < due) {
          item.filled++;
          levelUnit(item.tier);
          sfx("cell", (levelShown.charge + LEVEL_CELLS - 1) % LEVEL_CELLS);
        }
        item.done = item.arrived >= item.parts.length;
      }
      fastTrophyItems = fastTrophyItems.filter((item) => !item.done);
      if (fastTrophyItems.length) return true;
      fastTrophyRunning = false;
      const before = levelShown.lv;
      shownFromSave();
      renderLevel();
      if (levelShown.lv > before) {
        levelFrom ??= before;
        levelUpFx();
        levelUpDialog();
      }
      return false;
    });
    startFx();
  }
  function playCharge() {
    flushTrophyExp();
    if (chargeBusy || opening) return; // a pack being torn: the exp waits until the player is back home
    if (!chargeQueue.length) {
      if (levelFrom !== null && levelDialog.hidden) levelUpDialog();
      return;
    } // a level-up skipped while opening fast is settled once the player is home
    levelFrom ??= levelShown.lv;
    const settle = () => {
      shownFromSave();
      renderLevel();
      checkTrophies();
    };
    if (motion.matches || screen !== "home") {
      chargeQueue = [];
      settle();
      levelUpDialog();
      return;
    }
    chargeBusy = true;
    const epoch = ++chargeEpoch;
    if (save.level.lv > levelShown.lv) blockForLevel(true); // a level-up is coming: hold the player still until its window is closed
    const T = CHARGE_T,
      streamAt = T.burst + T.gather + T.hold,
      items = [];
    activeChargeItems = items;
    let clock = 0;
    const take = () => {
      const gap = chargeQueue.length >= 3 ? T.gap * 0.35 : T.gap; // a pile of exp at once (several trophies) streams in quicker
      while (chargeQueue.length) {
        const item = chargeQueue.shift();
        items.push({
          ...item,
          start: Math.max(clock, items.length ? items.at(-1).start + gap : 0),
          parts: null,
          done: false,
          filled: item.credited ? LEVEL_CHARGE[item.tier] : 0,
          arrived: 0,
        });
      }
    };
    const finish = () => {
      if (epoch !== chargeEpoch) return;
      for (const item of items) expBubbleGone(item, true);
      activeChargeItems = [];
      chargeBusy = false;
      settle();
      if (chargeQueue.length) playCharge();
      else levelUpDialog();
    };
    take();
    let last = performance.now();
    fxHooks.push(() => {
      if (epoch !== chargeEpoch) return false;
      const now = performance.now(),
        dt = Math.min(0.1, (now - last) / 1000);
      last = now; // real time, so a slow phone does not play it in slow motion
      clock += dt;
      take();
      if (screen !== "home") {
        for (const item of items) expBubbleGone(item, true);
        activeChargeItems = [];
        chargeQueue = [];
        chargeBusy = false;
        settle();
        blockForLevel(false);
        return false;
      }
      const tipCell =
        levelBar.children[Math.min(LEVEL_CELLS - 1, levelShown.charge >= LEVEL_CELLS ? 0 : levelShown.charge)].getBoundingClientRect();
      const tx = tipCell.x + tipCell.width / 2,
        ty = tipCell.y + tipCell.height / 2; // particles home in on the live tip of the bar
      for (const item of items) {
        const t = clock - item.start;
        if (t < 0 || item.done) continue;
        if (!item.parts) {
          // born: a burst out of the entry, and its bubble above it
          const src = chargeSource(item.from),
            units = LEVEL_CHARGE[item.tier],
            count = Math.min(54, 18 + units * 2),
            shades = EXP_SHADES[item.tier];
          item.parts = Array.from({ length: count }, (_, i) => {
            const ang = -Math.PI / 2 + (Math.random() - 0.5) * 2.4;
            return {
              sx: src.x + (Math.random() - 0.5) * src.w * 0.4,
              sy: src.y,
              vx: Math.cos(ang),
              vy: Math.sin(ang),
              reach: 40 + Math.random() * 60,
              spin: (Math.random() < 0.5 ? -1 : 1) * (1.2 + Math.random() * 1.4),
              phase: Math.random() * TAU,
              orbit: 0.75 + Math.random() * 0.55,
              size: (1.8 + Math.random() * 2.4) * (item.tier >= 3 ? 1.2 : 1),
              color: shades[Math.floor(Math.random() * shades.length)],
              star: i % 3 === 0,
              leave: streamAt + T.depart * (i / count) + Math.random() * 0.05,
              bend: (Math.random() - 0.5) * 120,
              hist: [],
              done: false,
            };
          });
          item.count = count;
          expBubble(item, src);
        }
        const tag = item.el?.getBoundingClientRect();
        if (tag) {
          item.gx = tag.x + tag.width / 2;
          item.gy = tag.y + tag.height / 2;
          item.gw = tag.width * 0.56;
        }
        if (t >= streamAt && item.el && !item.el.classList.contains("drain")) item.el.classList.add("drain");
        const gw = item.gw ?? 50;
        for (const p of item.parts) {
          if (p.done) continue;
          // 1 burst up and out, 2 settle into a ring around the bubble, 3 stream into the bar one after another
          const k1 = Math.min(1, t / T.burst),
            e1 = 1 - Math.pow(1 - k1, 3);
          const ax = p.sx + p.vx * p.reach * e1,
            ay = p.sy + p.vy * p.reach * e1;
          const ao = p.phase + t * p.spin * 2.2,
            bx = item.gx + Math.cos(ao) * gw * p.orbit,
            by = item.gy + Math.sin(ao) * 14 * p.orbit;
          let x = ax,
            y = ay,
            size = p.size,
            alpha = Math.min(1, t * 8);
          if (t > T.burst) {
            const k2 = Math.min(1, (t - T.burst) / T.gather),
              e2 = k2 * k2 * (3 - 2 * k2);
            x = ax + (bx - ax) * e2;
            y = ay + (by - ay) * e2;
          }
          if (t > p.leave) {
            if (p.fx === undefined) {
              p.fx = x;
              p.fy = y;
            }
            const k3 = Math.min(1, (t - p.leave) / T.fly),
              e3 = k3 < 0.5 ? 4 * k3 * k3 * k3 : 1 - Math.pow(-2 * k3 + 2, 3) / 2;
            const cx = (p.fx + tx) / 2 + p.bend,
              cy = Math.min(p.fy, ty) - 60 - Math.abs(p.bend) * 0.3; // a curved path, a little different for each mote
            const u = 1 - e3;
            x = u * u * p.fx + 2 * u * e3 * cx + e3 * e3 * tx;
            y = u * u * p.fy + 2 * u * e3 * cy + e3 * e3 * ty;
            size = p.size * (1 - 0.5 * e3);
            if (k3 >= 1) {
              p.done = true;
              item.arrived++;
              continue;
            }
          }
          p.hist.push(x, y);
          if (p.hist.length > 10) p.hist.splice(0, 2);
          for (let h = 0; h < p.hist.length - 2; h += 2) {
            const f = (h / 2 + 1) / (p.hist.length / 2);
            mote(p.hist[h], p.hist[h + 1], size * f * 0.7, p.color, alpha * f * 0.35, false);
          }
          mote(x, y, size, p.color, alpha * (0.85 + 0.15 * Math.sin(clock * 10 + p.phase)), p.star);
        }
        // the bar fills as the stream lands, one cell per share of the motes
        const units = LEVEL_CHARGE[item.tier],
          due = Math.floor((item.arrived / item.count) * units + 1e-6);
        while (item.filled < Math.min(units, due)) {
          item.filled++;
          levelUnit(item.tier);
          sfx("cell", (levelShown.charge + LEVEL_CELLS - 1) % LEVEL_CELLS);
          const c = levelBar.children[(levelShown.charge + LEVEL_CELLS - 1) % LEVEL_CELLS].getBoundingClientRect();
          emit(c.x + c.width / 2, c.y + c.height / 2, 6, {
            colors: EXP_SHADES[item.tier],
            spread: TAU,
            speed: [40, 140],
            life: [0.25, 0.5],
            size: [1, 2.4],
            gravity: 40,
            drag: 3,
          });
        }
        if (item.el && item.parts.every((p) => p.done || p.fx !== undefined)) expBubbleGone(item); // the bubble fades once its last mote has left
        if (item.arrived >= item.count) {
          while (item.filled < units) {
            item.filled++;
            levelUnit(item.tier);
          }
          item.done = true;
          expBubbleGone(item);
        }
      }
      // the bar is full: the level-up and its window come at once, without waiting for the rest of the exp
      if (levelShown.charge >= LEVEL_CELLS && save.level.lv > levelShown.lv && !levelSoon)
        levelSoon = setTimeout(() => {
          levelSoon = null;
          if (screen !== "home" || levelShown.charge < LEVEL_CELLS) return;
          levelShown.charge = 0;
          levelShown.tints = [];
          levelShown.lv++;
          [...levelBar.children].forEach(clearTint);
          renderLevel();
          levelUpFx();
          levelFrom ??= levelShown.lv - 1;
          levelUpDialog();
          levelFrom = levelShown.lv;
        }, 250);
      if (items.length && items.every((item) => item.done) && !chargeQueue.length) {
        setTimeout(finish, 1050);
        return false;
      }
    });
    startFx();
  }
  // while a level-up plays out, nothing else on the page can be touched
  function blockForLevel(on) {
    byId("levelBlock").hidden = true;
  } // only the visible upgrade window may intercept input
  function recoverChargeFx() {
    clearTrophyText();
    if (!chargeBusy && !fastTrophyRunning) return;
    fastTrophyItems = [];
    fastTrophyRunning = false;
    ++chargeEpoch;
    chargeBusy = false;
    chargeQueue = [];
    activeChargeItems = [];
    clearTimeout(levelSoon);
    levelSoon = null;
    for (const el of expStack) el.remove();
    expStack.length = 0;
    document.querySelectorAll(".exp-tag").forEach((el) => el.remove());
    blockForLevel(false);
    try {
      shownFromSave();
      renderLevel();
      checkTrophies();
      levelUpDialog();
    } catch (e) {
      console.warn("Level visual recovery interrupted", e);
    }
  }
  function oddsPct(weights, i) {
    const p = (100 * weights[i]) / weights.reduce((a, b) => a + b, 0);
    const rounded = p.toFixed(4);
    return p > 0 && rounded === "0.0000" ? "&lt;0.0001%" : rounded + "%";
  }
  // the level-up window: where the player was, where they are, and what each rarity's odds became
  let levelFrom = null,
    levelSoon = null,
    levelDialogFrom = null,
    levelDialogTo = null;
  const levelDialog = byId("levelDialog");
  function levelUpDialog() {
    if (screen !== "home" || opening || grip) {
      blockForLevel(false);
      return;
    } // shown the next time the player is home
    const open = !levelDialog.hidden && levelDialogFrom !== null,
      from = open ? levelDialogFrom : levelFrom,
      to = levelShown.lv;
    levelFrom = null;
    if (from === null || to <= from) {
      if (!open) blockForLevel(false);
      return;
    }
    if (open && to === levelDialogTo) return; // already showing this
    levelDialogFrom = from;
    levelDialogTo = to;
    const before = levelWeights(from),
      after = levelWeights(to);
    byId("levelDialogBody").innerHTML = `<div class="lu-rays" aria-hidden="true"></div>
    <p class="lu-title">升级</p>
    <div class="lu-levels"><span class="lu-old">${from}</span><svg viewBox="0 0 40 16" aria-hidden="true"><path d="M2 8h30M26 2l8 6-8 6" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/></svg><span class="lu-new">${to}</span><i>级</i></div>
    <div class="lu-rows">${RARITIES.map((r, i) => {
      const a = oddsPct(before, i),
        b = oddsPct(after, i),
        up = after[i] / after.reduce((x, y) => x + y, 0) > before[i] / before.reduce((x, y) => x + y, 0);
      return `<div class="lu-row${a === b ? " same" : up ? " up" : " down"}" style="--i:${i}"><span class="rarity ${r.key}">${r.key}</span><span class="lu-a">${a}</span><svg viewBox="0 0 16 10" aria-hidden="true"><path d="M1 5h11M9 1.500l4 3.500-4 3.500" fill="none" stroke="currentColor" stroke-width="1.600" stroke-linecap="round" stroke-linejoin="round"/></svg><b class="lu-b">${b}</b></div>`;
    }).join("")}</div>
    <button type="button" class="lu-ok" id="levelDialogOk">太棒了！</button>`;
    if (!open) {
      levelDialog.hidden = false;
      void levelDialog.offsetWidth;
      levelDialog.classList.add("in");
      sfx("levelParty");
    }
    byId("levelDialogOk").focus({ preventScroll: true });
  }
  levelDialog.addEventListener("click", (event) => {
    if (!event.target.closest("#levelDialogOk") && event.target.closest("#levelDialogBody")) return;
    sfx("nav");
    levelDialogFrom = levelDialogTo = null;
    levelDialog.classList.remove("in");
    levelDialog.hidden = true;
    blockForLevel(false);
  });
  function showOdds() {
    const weights = levelWeights(save.level.lv);
    sfx("nav");
    openDialog(
      "抽卡几率",
      `<p class="odds-sub">升级后提升</p><div class="odds">${RARITIES.map((r, i) => `<div class="odds-row"><span class="rarity ${r.key}">${r.key}</span><b>${oddsPct(weights, i)}</b></div>`).join("")}</div><p class="odds-note">注意：清理浏览器记录可能会导致游戏进度丢失！</p>`,
    );
  }
  byId("levelInfo").addEventListener("click", showOdds);
  renderLevel();

  /* ---------- level chest: one per level, each holds one random pack ---------- */
  var levelChest = byId("levelChest"),
    chestBadge = byId("chestBadge"),
    chestSeen = null,
    chestBusy = false,
    chestUnlaunched = 0;
  // the chest counts the levels the bar has shown, not the ones still flying in
  const chestShown = () => Math.max(0, (save.chests ?? 0) - Math.max(0, save.level.lv - levelShown.lv));
  function renderChest() {
    if (!levelChest) return;
    const n = chestShown() + (chestUnlaunched || 0);
    if (n === chestSeen) return;
    levelChest.classList.toggle("has", n > 0);
    chestBadge.hidden = !n;
    chestBadge.textContent = n;
    if (chestSeen !== null && n > chestSeen) {
      levelChest.classList.remove("got");
      void levelChest.offsetWidth;
      levelChest.classList.add("got");
      setTimeout(() => levelChest.classList.remove("got"), 620);
    }
    chestSeen = n;
  }
  const CHEST_ODDS = [
    ["base", 60],
    ["normal", 20],
    ["blue", 10],
    ["purple", 5],
    ["gold", 5],
  ];
  function chestPack() {
    let x = Math.random() * 100,
      cat = "base";
    for (const [c, w] of CHEST_ODDS) {
      if ((x -= w) < 0) {
        cat = c;
        break;
      }
    }
    if (cat === "base") return "base:1";
    const pool = shelfKinds(cat),
      kind = pool[Math.floor(Math.random() * pool.length)];
    return kind + ":" + (cat === "normal" ? (Math.random() < 0.5 ? 3 : 5) : cat === "blue" ? 3 : kind === "mega" ? 10 : 1); // the same sizes the market shelves use
  }
  // the pack rises out of the chest, spins, and flies down to where it will wait; several can be in the air at once
  const chestFx = { layer: null, flights: [], raf: 0, queue: [], timer: 0, nextAt: 0 };
  const CHEST_T = 1700,
    CHEST_GAP = 500;
  const chestTier = (key) => (key === "base:1" ? 0 : (SHELF_TIER[shelfOf(key)] ?? 0));
  function chestLayer() {
    if (chestFx.layer === null) {
      try {
        chestFx.layer = swapLayer(true) || false;
      } catch (e) {
        chestFx.layer = false;
      }
    }
    return chestFx.layer || null;
  }
  // Each flight owns exactly two textures, released as soon as that flight lands.
  function chestTex(L, f) {
    if (!f.tex) {
      const gl = L.gl;
      f.tex = [];
      try {
        packLabelPair(f.key).forEach((c, i) => {
          const t = gl.createTexture();
          if (!t) throw new Error("Chest texture unavailable");
          f.tex.push(t);
          gl.activeTexture(gl.TEXTURE0 + i);
          uploadPackTexture(gl, t, c);
        });
      } catch (e) {
        chestReleaseTex(f);
        throw e;
      }
    }
    return f.tex;
  }
  function chestReleaseTex(f) {
    const L = chestFx.layer;
    if (f.tex && L) {
      const gl = L.gl;
      for (let i = 0; i < f.tex.length; i++) {
        gl.activeTexture(gl.TEXTURE0 + i);
        gl.bindTexture(gl.TEXTURE_2D, null);
        gl.deleteTexture(f.tex[i]);
      }
    }
    f.tex = null;
  }
  function chestResetTex() {
    for (const f of chestFx.flights) chestReleaseTex(f);
  }
  function chestWithFx(f, fn) {
    const previous = chestEffectOwner;
    chestEffectOwner = f;
    try {
      return fn();
    } finally {
      chestEffectOwner = previous;
    }
  }
  function chestReleaseFlight(f) {
    chestReleaseTex(f);
    f.halo?.remove();
    f.img?.remove();
    f.halo = f.img = null;
    particles = particles.filter((p) => p.owner !== f);
    rings = rings.filter((r) => r.owner !== f);
  }
  function chestHideLayer() {
    const L = chestFx.layer;
    if (L) {
      L.canvas.hidden = true;
      L.canvas.width = L.canvas.height = 1;
    }
  }
  function chestDraw(L, rect, aspect, pose, f) {
    const { gl, u, canvas } = L,
      dpr = canvas.width / innerWidth,
      pair = chestTex(L, f),
      key = f.key;
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, pair[0]);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, pair[1]);
    const { yaw, pitch, roll } = pose,
      cy = Math.cos(yaw),
      sy = Math.sin(yaw),
      cx = Math.cos(pitch),
      sx = Math.sin(pitch),
      cz = Math.cos(roll),
      sz = Math.sin(roll);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.viewport(
      Math.round(rect.x * dpr),
      Math.round(canvas.height - (rect.y + rect.h) * dpr),
      Math.max(1, Math.round(rect.w * dpr)),
      Math.max(1, Math.round(rect.h * dpr)),
    );
    gl.uniformMatrix3fv(u.uM, false, [
      cy * cz + sy * sx * sz,
      cx * sz,
      -sy * cz + cy * sx * sz,
      -cy * sz + sy * sx * cz,
      cx * cz,
      sy * sz + cy * sx * cz,
      sy * cx,
      -sx,
      cy * cx,
    ]);
    gl.uniform1f(u.uAspect, aspect);
    gl.uniform1f(u.uTear, 0);
    gl.uniform1f(u.uKappa, 0.55);
    gl.uniform1f(u.uScale, pose.scale);
    gl.uniform1f(u.uTime, pose.time);
    gl.uniform3f(u.uGlow, 0, 0, 0);
    gl.uniform1f(u.uPass, 0);
    gl.uniform1f(u.uFly, 0);
    gl.uniform1f(u.uAlpha, 1);
    gl.uniform1f(u.uSpin, packSpin(key));
    gl.drawArrays(gl.TRIANGLES, 0, 6 * 44 * 72 * 2);
  }
  // where a pack lands: the floating pack when it is the one on show, otherwise its tray slot
  function chestTarget(key) {
    if (key !== save.currentPack) {
      const canvas = tray.querySelector(`[data-pack="${CSS.escape(key)}"] canvas`);
      if (canvas) {
        const r = canvas.getBoundingClientRect(),
          mini = [...miniPack.items].find((m) => m.canvas === canvas) || { phase: 0, roll: 0 };
        return {
          rect: { x: r.x, y: r.y, w: r.width, h: r.height },
          pose: (t) => miniPose(t, mini, 0),
          slot: canvas.closest("[data-pack]"),
        };
      }
    }
    const r = pack3d.canvas.getBoundingClientRect();
    return { rect: { x: r.x, y: r.y, w: r.width, h: r.height }, pose: (t) => bigPose(t), big: true };
  }
  const lerpBox = (a, b, e) => ({ x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e, w: a.w + (b.w - a.w) * e, h: a.h + (b.h - a.h) * e });
  const chestEase = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2),
    chestOut = (x) => 1 - Math.pow(1 - x, 3);
  function chestBurst(x, y, tier, big) {
    // blue and better packs make more of a show
    const colors = DOT_COLORS[tier];
    if (!tier) {
      emit(x, y, big ? 18 : 14, { colors, spread: TAU, speed: [30, 150], life: [0.4, 0.9], size: [1, 2.6], gravity: 120, drag: 2 });
      return;
    }
    const k = big ? 1 : 0.7;
    emit(x, y, Math.round((30 + tier * 28) * k), {
      colors,
      spread: TAU,
      speed: [60, 220 + tier * 90],
      life: [0.6, 1.1 + tier * 0.25],
      size: [1.2, 3 + tier * 0.5],
      gravity: 60,
      drag: 1.8,
    });
    ripples(x, y, TIER_COLORS[tier], 1 + tier, (70 + tier * 40) * k, 1 + tier * 0.15, 0.12);
    if (tier >= 3)
      emit(x, y, Math.round(40 * k), {
        colors: ["#fff6d0", "#ffe9a6", "#ffffff"],
        spread: TAU,
        speed: [160, 420],
        life: [0.4, 0.8],
        size: [0.8, 2],
        gravity: 0,
        drag: 2.6,
      });
  }
  function chestLoop(now) {
    try {
      chestLoopFrame(now);
    } catch (e) {
      console.warn("Chest animation interrupted", e);
      cancelChestFlights();
    }
  }
  function chestLoopFrame(now) {
    chestFx.raf = 0;
    const L = chestFx.layer || null,
      t = now / 1000;
    if (document.hidden || screen !== "home" || (L && L.gl.isContextLost())) {
      cancelChestFlights();
      return;
    }
    if (L) {
      const { gl, canvas } = L;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    }
    for (const f of chestFx.flights.slice()) {
      const p = chestFly.forceP ?? Math.min(1, Math.max(0, (now - f.start) / CHEST_T)),
        to = chestTarget(f.key),
        goal = to.pose(t);
      if (p >= 1) {
        chestFx.flights.splice(chestFx.flights.indexOf(f), 1);
        chestReleaseFlight(f);
        chestLand(f.key, to, f.tier);
        continue;
      }
      let r,
        aspect = 0.75;
      if (p < 0.32) r = lerpBox(f.from, f.mid, chestOut(p / 0.32));
      else if (p < 0.5) {
        r = { ...f.mid, y: f.mid.y - Math.sin(((p - 0.32) / 0.18) * Math.PI) * 6 };
        if (!f.peak) {
          f.peak = true;
          if (f.tier) {
            chestWithFx(f, () => chestBurst(r.x + r.w / 2, r.y + r.h / 2, f.tier, true));
            sfx("reveal", Math.min(4, f.tier + 1));
            if (f.tier >= 3) {
              flash.className = "flash " + RARITIES[3].key;
              void flash.offsetWidth;
              flash.classList.add("go");
            }
          }
        }
      } else {
        const e = chestEase((p - 0.5) / 0.5);
        r = lerpBox(f.mid, to.rect, e);
        r.x += Math.sin(Math.PI * e) * Math.min(70, innerWidth * 0.15) * f.side;
        aspect = 0.75 + (to.rect.w / to.rect.h - 0.75) * e;
      }
      const k = Math.max(0, (p - 0.5) / 0.5);
      if (f.halo) {
        const s = r.w * (1.9 + f.tier * 0.25) * (p < 0.5 ? Math.min(1, p / 0.3) : 1 - 0.55 * k);
        f.halo.style.transform = `translate(${r.x + r.w / 2 - s / 2}px,${r.y + r.h / 2 - s / 2}px)`;
        f.halo.style.width = f.halo.style.height = s + "px";
      }
      if (f.img) {
        const scale = 0.82 + 0.18 * Math.abs(Math.cos(TAU * chestOut(p)));
        f.img.style.width = r.w + "px";
        f.img.style.height = r.h + "px";
        f.img.style.transform = `translate(${r.x}px,${r.y}px) scaleX(${scale}) rotate(${Math.sin(p * Math.PI) * 10 * f.side}deg)`;
      } else if (L) {
        try {
          chestDraw(
            L,
            r,
            aspect,
            {
              yaw: goal.yaw * p + TAU * 3 * chestOut(p),
              pitch: goal.pitch * k,
              roll: goal.roll * k,
              scale: 1.32 + (goal.scale - 1.32) * k,
              time: goal.time,
            },
            f,
          );
        } catch (e) {
          chestReleaseTex(f);
          const img = document.createElement("img");
          img.className = "chest-flight";
          img.alt = "";
          img.src = packThumb(f.key);
          document.body.appendChild(img);
          f.img = img;
        }
      }
      if (f.tier && Math.random() < 0.35 + f.tier * 0.2)
        chestWithFx(f, () =>
          emit(r.x + r.w / 2, r.y + r.h * 0.5, 1 + f.tier, {
            colors: DOT_COLORS[f.tier],
            spread: TAU,
            speed: [10, 60],
            life: [0.4, 0.9],
            size: [1, 2.4 + f.tier * 0.4],
            gravity: -20,
            drag: 2,
            jitter: r.w * 0.3,
          }),
        );
    }
    if (L) {
      if (chestFx.flights.length) L.canvas.hidden = false;
      else chestHideLayer();
    }
    if (chestFx.flights.length) chestFx.raf = requestAnimationFrame(chestLoop);
    else chestIdle();
  }
  function chestLand(key, to, tier) {
    chestIncoming[key] = Math.max(0, (chestIncoming[key] ?? 0) - 1);
    if (to.slot) {
      const c = to.slot.querySelector(".tray-count");
      c.textContent = packCountLabel(key);
      to.slot.style.visibility = "";
      to.slot.classList.remove("landed");
      void to.slot.offsetWidth;
      to.slot.classList.add("landed");
    } else {
      if (pack3d.packKey !== save.currentPack) syncCurrentPack();
      else renderPile();
    }
    chestBurst(to.rect.x + to.rect.w / 2, to.rect.y + to.rect.h / 2, tier, !!to.big);
    sfx("flip");
  }
  function setChestLock(on) {
    chestBusy = on;
    document.body.classList.toggle("chest-collecting", on);
    if (on) levelChest.setAttribute("aria-busy", "true");
    else levelChest.removeAttribute("aria-busy");
  }
  function chestIdle() {
    if (chestFx.flights.length || chestFx.queue.length || chestFx.timer) return;
    chestFx.nextAt = 0;
    chestUnlaunched = 0;
    if (chestBusy) {
      setChestLock(false);
      renderChest();
    }
  }
  // One batch scheduler: every queued pack starts 500ms after the previous launch.
  function chestSchedule() {
    if (chestFx.timer || !chestFx.queue.length) return;
    const next = chestFx.queue[0],
      at = Math.max(next.earliest, chestFx.nextAt),
      wait = at - performance.now();
    if (wait > 0) {
      chestFx.timer = setTimeout(() => {
        chestFx.timer = 0;
        chestSchedule();
      }, Math.ceil(wait));
      return;
    }
    chestFx.queue.shift();
    chestUnlaunched = Math.max(0, chestUnlaunched - 1);
    try {
      renderChest();
      chestLaunch(next.key);
    } catch (e) {
      console.warn("Chest launch interrupted", e);
      cancelChestFlights();
      return;
    }
    chestFx.nextAt = performance.now() + CHEST_GAP;
    chestSchedule();
    chestIdle();
  }
  function cancelChestFlights() {
    if (!chestBusy && !chestFx.flights.length && !chestFx.queue.length) return;
    if (chestFx.raf) cancelAnimationFrame(chestFx.raf);
    chestFx.raf = 0;
    clearTimeout(chestFx.timer);
    chestFx.timer = 0;
    chestFx.nextAt = 0;
    for (const f of chestFx.flights) chestReleaseFlight(f);
    chestFx.flights.length = 0;
    chestFx.queue.length = 0;
    chestHideLayer();
    clearTimeout(chestLaunch.lid);
    levelChest.classList.remove("pop");
    chestIncoming = {};
    chestUnlaunched = 0;
    setChestLock(false);
    // All accepted rewards were already committed to the existing save before animation.
    renderTray();
    renderPile();
    renderChest();
  }
  function chestLaunch(key) {
    if (screen !== "home") {
      chestIncoming[key] = Math.max(0, (chestIncoming[key] ?? 0) - 1);
      renderTray();
      renderPile();
      chestIdle();
      return;
    }
    const tier = chestTier(key),
      cr = levelChest.getBoundingClientRect(),
      cx = cr.x + cr.width / 2,
      from = { x: cx - 11, y: cr.y + 2, w: 22, h: 29 };
    levelChest.classList.remove("pop");
    void levelChest.offsetWidth;
    levelChest.classList.add("pop");
    clearTimeout(chestLaunch.lid);
    chestLaunch.lid = setTimeout(() => levelChest.classList.remove("pop"), 500);
    sfx("claim");
    const flight = { key, tier, halo: null, img: null, tex: null, start: performance.now(), from };
    chestWithFx(flight, () => {
      emit(cx, cr.y + cr.height * 0.4, 20 + tier * 14, {
        colors: DOT_COLORS[tier],
        angle: -Math.PI / 2,
        spread: 1.6,
        speed: [60, 240 + tier * 60],
        life: [0.5, 1.1],
        size: [1.2, 3.2],
        gravity: 260,
        drag: 1.8,
      });
      if (tier) ripples(cx, cr.y + cr.height / 2, TIER_COLORS[tier], tier, 30 + tier * 12, 0.6, 0.1);
    });
    if (key !== save.currentPack && !tray.querySelector(`[data-pack="${CSS.escape(key)}"]`)) renderTray(); // a new kind gets its (still empty) slot now
    const L = motion.matches ? null : chestLayer();
    if (motion.matches) {
      chestReleaseFlight(flight);
      chestLand(key, chestTarget(key), tier);
      chestIdle();
      return;
    }
    if (L) {
      const dpr = Math.min(2, devicePixelRatio || 1),
        w = Math.round(innerWidth * dpr),
        h = Math.round(innerHeight * dpr);
      if (L.canvas.width !== w || L.canvas.height !== h) {
        L.canvas.width = w;
        L.canvas.height = h;
      }
      L.canvas.style.filter = swapShadow(1);
      L.canvas.hidden = false;
    }
    let img = null;
    if (!L) {
      img = document.createElement("img");
      img.className = "chest-flight";
      img.alt = "";
      img.src = packThumb(key);
      document.body.appendChild(img);
    }
    const n = chestFx.flights.length,
      mw = Math.min(170, innerWidth * 0.44),
      off = ((n % 3) - 1) * mw * 0.35; // packs in the air at once spread out a little
    let halo = null;
    if (tier) {
      halo = document.createElement("i");
      halo.className = "chest-halo t" + tier;
      document.body.appendChild(halo);
    }
    Object.assign(flight, {
      halo,
      img,
      start: performance.now(),
      mid: { x: innerWidth / 2 - mw / 2 + off, y: from.y + from.h + 18 + (n % 2) * 12, w: mw, h: mw / 0.75 },
      side: n % 2 ? -1 : 1,
    });
    chestFx.flights.push(flight);
    if (!chestFx.raf) chestFx.raf = requestAnimationFrame(chestLoop);
  }
  function chestFly() {} // chestFly.forceP freezes every flight at one moment, for screenshots
  function openChest() {
    if (chestBusy || chestShown() < 1 || screen !== "home" || opening || grip || swapping || dialog.open || !levelDialog.hidden) return;
    const count = chestShown(),
      requestedAt = performance.now();
    setChestLock(true);
    chestUnlaunched = count;
    // Commit the full batch once, before animating, so a reload/background interruption cannot lose rewards.
    for (let i = 0; i < count; i++) {
      const key = chestPack();
      save.chests--;
      save.packs[key] = (save.packs[key] ?? 0) + 1;
      chestIncoming[key] = (chestIncoming[key] ?? 0) + 1;
      chestFx.queue.push({ key, earliest: requestedAt });
    }
    storeSave();
    try {
      renderChest();
      if (pack3d.packKey !== save.currentPack || !save.packs[save.currentPack]) syncCurrentPack();
      else renderPile();
      chestSchedule();
    } catch (e) {
      console.warn("Chest batch interrupted", e);
      cancelChestFlights();
    }
  }
  levelChest.addEventListener("click", openChest);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      clearTrophyText();
      swap3d.finish?.();
      if (grip) {
        try {
          clearGrip();
          cancelTearFrame();
          clickBlocked = false;
          setTear(0);
        } catch (e) {
          recoverPackInput();
        }
      }
      cancelChestFlights();
      clearTransientFx();
      clearMouthFx();
      clearTimeout(labelWarmTimer);
    } else {
      sizeFx();
      if (fxRunning && !fxRaf) {
        fxRunning = false;
        startFx();
      }
      if (screen === "home") wakePack();
      kickMini();
    }
  });
  renderChest();

  /* ---------- trophies: ladders of goals. Reaching a rung shows a banner; nothing to claim. ---------- */
  const TROPHY_GRADES = [
    ["#f6f8fb", "#8d98ac"],
    ["#6aa8ff", "#1d4fc0"],
    ["#b98cff", "#5a2ac0"],
    ["#ffb347", "#c96a08"],
    ["#ffffff", "#7a3fe0"],
  ]; // white, blue, purple, orange, rainbow
  const TROPHY_ERAS = [-1000, 500, 1500, 1900];
  var trophyReady = false;
  const trophyFirstRun = !save.trophy || !save.trophy.n;
  {
    const old = save.trophy ?? {};
    save.trophy = { seen: old.seen ?? {}, n: old.n ?? old.legacy ?? {}, kinds: old.kinds ?? [], day: old.day ?? "" };
  }
  const tn = (key) => save.trophy.n[key] ?? 0;
  // a rung is [goal, grade]; grade 0 white, 1 blue, 2 purple, 3 orange, 4 rainbow. Hard goals start on a higher grade.
  const TW = 0,
    TB = 1,
    TP = 2,
    TO = 3,
    TX = 4;

  const TROPHY_TRACKS = [
    {
      id: "open",
      name: "开包",
      goal: (n) => `开启 ${n} 包`,
      steps: [
        [10, TW],
        [50, TB],
        [150, TP],
        [400, TO],
        [800, TX],
      ],
      value: (s) => save.draws,
    },
    {
      id: "cards",
      name: "收藏",
      goal: (n) => `拥有 ${n} 张符卡`,
      steps: [
        [10, TW],
        [50, TB],
        [150, TP],
        [400, TO],
        [800, TX],
      ],
      value: (s) => save.keys.length,
    },
    {
      id: "level",
      name: "等级",
      goal: (n) => `升到 ${n} 级`,
      steps: [
        [5, TW],
        [15, TB],
        [35, TP],
        [60, TO],
        [90, TX],
      ],
      value: (s) => levelShown.lv,
    },
    {
      id: "r",
      name: "R",
      goal: (n) => `拥有 ${n} 张 R`,
      steps: [
        [10, TW],
        [50, TB],
        [150, TP],
        [300, TO],
        [600, TX],
      ],
      value: (s) => s.tiers[1],
    },
    {
      id: "sr",
      name: "SR",
      goal: (n) => `拥有 ${n} 张 SR`,
      steps: [
        [1, TW],
        [5, TB],
        [15, TP],
        [40, TO],
        [80, TX],
      ],
      value: (s) => s.tiers[2],
    },
    {
      id: "ssr",
      name: "SSR",
      goal: (n) => `拥有 ${n} 张 SSR`,
      steps: [
        [1, TB],
        [5, TP],
        [15, TO],
        [30, TX],
      ],
      value: (s) => s.tiers[3],
    },
    {
      id: "ur",
      name: "UR",
      goal: (n) => `拥有 ${n} 张 UR`,
      steps: [
        [1, TP],
        [3, TO],
        [6, TX],
      ],
      value: (s) => s.tiers[4],
    },
    {
      id: "works",
      name: "作品",
      goal: (n) => `收集 ${n} 部作品的符卡`,
      steps: [
        [1, TW],
        [3, TB],
        [6, TP],
        [10, TO],
        [14, TX],
      ],
      value: (s) => s.worksCount,
    },
    {
      id: "workmax",
      name: "本命",
      goal: (n) => `同一作品收集 ${n} 张`,
      steps: [
        [5, TW],
        [20, TB],
        [50, TP],
        [90, TO],
        [140, TX],
      ],
      value: (s) => s.workMax,
    },
    {
      id: "lineage",
      name: "谱系",
      goal: (n) => `集齐 ${n} 条谱系`,
      steps: [
        [5, TW],
        [20, TB],
        [60, TP],
        [150, TO],
        [300, TX],
      ],
      value: (s) => s.lineages,
    },
    {
      id: "hard",
      name: "高难",
      goal: (n) => `收集 ${n} 张 SSR 以上`,
      steps: [
        [1, TW],
        [5, TB],
        [15, TP],
        [40, TO],
        [80, TX],
      ],
      value: (s) => s.hardPlus,
    },
    {
      id: "worksDone",
      name: "全作品",
      goal: (n) => `${n} 部作品集齐`,
      steps: [
        [1, TW],
        [3, TB],
        [6, TP],
        [10, TO],
        [14, TX],
      ],
      value: (s) => s.worksDone || 0,
    },
    {
      id: "factionsDone",
      name: "全势力",
      goal: (n) => `${n} 个势力集齐`,
      steps: [
        [1, TW],
        [3, TB],
        [6, TP],
        [12, TO],
        [20, TX],
      ],
      value: (s) => s.factionsDone || 0,
    },
    {
      id: "kindsDone",
      name: "类型",
      goal: (n) => `收集 ${n} 种符卡类型`,
      steps: [
        [2, TW],
        [3, TB],
        [4, TP],
        [5, TO],
        [6, TX],
      ],
      value: (s) => s.kindsDone || 0,
    },
    {
      id: "lineagesDone",
      name: "谱系全通",
      goal: (n) => `${n} 条谱系集齐`,
      steps: [
        [5, TW],
        [25, TB],
        [80, TP],
        [200, TO],
        [400, TX],
      ],
      value: (s) => s.lineagesDone || 0,
    },
    {
      id: "total",
      name: "奖杯",
      goal: (n) => `达成 ${n} 个奖杯`,
      steps: [
        [10, TW],
        [30, TB],
        [60, TP],
        [100, TO],
        [140, TX],
      ],
      value: (s) => s.total,
    },
  ];
  const stepGoal = (track, k) => track.steps[k][0],
    stepGrade = (track, k) => (k < 0 ? -1 : track.steps[k][1]);
  const trophyMemo = new Map();
  function trophyStats() {
    if (window.TH_PORT && TH_PORT.stats) return TH_PORT.stats(save.keys);
    const s = {
      tiers: [0, 0, 0, 0, 0],
      attr: [0, 0, 0, 0, 0, 0],
      famous: 0,
      old: 0,
      now: 0,
      elders: 0,
      century: 0,
      babies: 0,
      gifted: 0,
      genius: 0,
      peak: 0,
      hex: 0,
      total: 0,
    };
    const places = new Map(),
      roles = new Set(),
      talents = new Set(),
      eras = [0, 0, 0, 0, 0];
    for (const key of save.keys) {
      let m = trophyMemo.get(key);
      if (!m) {
        try {
          const p = loadPerson(key);
          m = {
            tier: p.tier,
            place: p.place,
            birth: p.birth,
            era: TROPHY_ERAS.filter((y) => p.birth >= y).length,
            life: p.life,
            age: p.age,
            role: p.role,
            hist: !!p.historical,
            attr: p.attributes.map((a) => a.tier),
            low: Math.min(...p.attributes.map((a) => a.score)),
            tags: p.tags.map((t) => [t.i, t.tier]),
          };
        } catch {
          m = {
            tier: 0,
            place: "",
            birth: 0,
            era: 2,
            life: 0,
            age: 999,
            role: "",
            hist: false,
            attr: [0, 0, 0, 0, 0, 0],
            low: 0,
            tags: [],
          };
        }
        trophyMemo.set(key, m);
      }
      s.tiers[m.tier]++;
      places.set(m.place, (places.get(m.place) ?? 0) + 1);
      eras[m.era]++;
      roles.add(m.role);
      if (m.hist) s.famous++;
      if (m.birth < -5000) s.old++;
      if (m.birth >= 1950) s.now++;
      if (m.life >= 960) s.elders++;
      if (m.life >= 1200) s.century++;
      if (m.age < 12) s.babies++;
      m.attr.forEach((t, i) => {
        if (t >= 1) s.attr[i]++;
      });
      if (m.attr.some((t) => t >= 3)) s.peak++;
      if (m.low >= 60) s.hex++;
      if (m.tags.length >= 3) s.gifted++;
      for (const [i, t] of m.tags) {
        talents.add(i);
        if (t >= 3) s.genius++;
      }
    }
    s.places = places.size;
    s.placeMax = Math.max(0, ...places.values());
    s.eraMin = Math.min(...eras);
    s.roles = roles.size;
    s.talents = talents.size;
    return s;
  }
  function trophyStates() {
    const stats = trophyStats(),
      state = (track) => {
        const value = track.value(stats) || 0,
          reached = track.steps.filter(([n]) => value >= n).length;
        if (track.retired) {
          if (!reached) return null;
          track = { ...track, steps: track.steps.slice(0, reached) };
        }
        const done = reached >= track.steps.length,
          level = Math.min(reached, track.steps.length - 1),
          target = stepGoal(track, level);
        return { track, value, reached, done, level, target, ratio: done ? 1 : Math.min(1, value / target) };
      };
    const rest = TROPHY_TRACKS.filter((t) => t.id !== "total")
      .map(state)
      .filter(Boolean);
    stats.total = rest.reduce((n, s) => n + s.reached, 0);
    return [...rest, state(TROPHY_TRACKS.find((t) => t.id === "total"))];
  }
  let cupSeq = 0;
  const cupIcon = (level) => {
    const g = Math.min(Math.max(level, 0), TROPHY_GRADES.length - 1),
      rainbow = g === 4,
      id = "cupg" + ++cupSeq,
      [a, b] = TROPHY_GRADES[g],
      fill = rainbow ? `url(#${id})` : a,
      line = rainbow ? "#8a63d2" : b;
    // rainbow cups use the UR look: the holo colours slide across, with a sweep of light
    const defs = rainbow
      ? `<defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0" spreadMethod="repeat">${["#ff3d7f", "#ff9f0a", "#f5c400", "#18c98f", "#2f9bff", "#a855f7", "#ff3d7f"].map((c, i) => `<stop offset="${(i / 6).toFixed(3)}" stop-color="${c}"/>`).join("")}<animateTransform attributeName="gradientTransform" type="translate" from="0 0" to="-1 0" dur="2.6s" repeatCount="indefinite"/></linearGradient><linearGradient id="${id}s" x1="0" y1="0" x2="1" y2="0"><stop offset=".3" stop-color="#fff" stop-opacity="0"/><stop offset=".46" stop-color="#fff" stop-opacity=".72"/><stop offset=".52" stop-color="#fff" stop-opacity=".25"/><stop offset=".66" stop-color="#fff" stop-opacity="0"/><animateTransform attributeName="gradientTransform" type="translate" values="-1 0;1.2 0;1.2 0" keyTimes="0;.6;1" dur="2.6s" repeatCount="indefinite"/></linearGradient></defs>`
      : "";
    const bowl = "M9 5h14v7a7 7 0 0 1-14 0z",
      base =
        "M11.200 23h9.600a1.200 1.200 0 0 1 1.200 1.200v1.200a1.200 1.200 0 0 1-1.200 1.200h-9.600a1.200 1.200 0 0 1-1.200-1.200v-1.200a1.200 1.200 0 0 1 1.200-1.200z";
    const shine = rainbow ? `<path d="${bowl}" fill="url(#${id}s)"/><path d="${base}" fill="url(#${id}s)"/>` : "";
    return `<svg class="cup${rainbow ? " rainbow" : ""}" viewBox="0 0 32 32" aria-hidden="true">${defs}<path d="M9 7H5.500c0 4 1.600 6.400 4.600 6.900M23 7h3.500c0 4-1.600 6.400-4.600 6.900" fill="none" stroke="${line}" stroke-width="2" stroke-linecap="round"/><path d="${bowl}" fill="${fill}" stroke="${line}" stroke-width="1"/><path d="M14.200 18.500h3.600l.7 4.500h-5z" fill="${line}"/><path d="${base}" fill="${fill}" stroke="${line}" stroke-width="1"/>${shine}<path d="M12 7.500v4.500a4 4 0 0 0 1.600 3.200" fill="none" stroke="#ffffffc0" stroke-width="1.400" stroke-linecap="round"/></svg>`;
  };
  // ---- banner ----
  const trophyBanner = byId("trophyBanner");
  let bannerQueue = [],
    bannerBusy = false;
  var dockCharges = [];
  // trophies charge the level bar too: from the banner when the player is home, otherwise from the trophy entry on the way back
  function dockToQueue() {
    flushTrophyExp();
  }
  function nextBanner() {
    if (bannerBusy || !bannerQueue.length) return;
    const { track, level } = bannerQueue.shift();
    bannerBusy = true; // notification timing is independent of experience
    trophyBanner.innerHTML = `${cupIcon(stepGrade(track, level))}<span class="tb-text"><b>${track.name}</b><i>${track.goal(stepGoal(track, level))}</i></span>`;
    trophyBanner.hidden = false;
    void trophyBanner.offsetWidth;
    trophyBanner.classList.add("in");
    sfx("fav");
    setTimeout(() => {
      trophyBanner.classList.remove("in");
      setTimeout(() => {
        trophyBanner.hidden = true;
        bannerBusy = false;
        nextBanner();
      }, 420);
    }, 2600);
  }
  trophyBanner.addEventListener("click", () => {
    if (!opening && (screen !== "result" || !revealQueue.length)) showTrophies();
  });
  function checkTrophies(quiet = false) {
    if (!trophyReady) return null;
    const states = trophyStates();
    let changed = false;
    for (const s of states) {
      const seen = save.trophy.seen[s.track.id] ?? 0;
      if (s.reached > seen) {
        save.trophy.seen[s.track.id] = s.reached;
        changed = true;
        if (!quiet) {
          for (let step = seen; step < s.reached; step++) {
            const tier = stepGrade(s.track, step),
              before = save.level.lv;
            gainExp(tier);
            if (save.level.lv > before) trophyUpgradePending = true;
            dockCharges.push(chargeItem(tier, "dock", "奖杯"));
          }
          bannerQueue.push({ track: s.track, level: s.reached - 1 });
        }
      }
    }
    if (changed) {
      storeSave();
      nextBanner();
      flushTrophyExp();
    }
    if (screen === "trophy") renderTrophies(states);
    return states;
  }
  function trophyBump(field) {
    if (!trophyReady) return;
    save.trophy.n[field] = tn(field) + 1;
    storeSave();
    checkTrophies();
  }
  function trophyDay() {
    // called when a pack is opened
    const today = dayKey(),
      t = save.trophy;
    if (!t?.n || t.day === today) return;
    const y = new Date();
    y.setDate(y.getDate() - 1);
    t.n.streak = t.day === dayKey(y) ? tn("streak") + 1 : 1;
    t.day = today;
  }
  function trophyOnPack(packKey, people) {
    // counted at the tear; banners wait for the last card
    const t = save.trophy;
    if (!t?.n) return;
    const name = String(packKey).split(":")[0],
      kind = packKind(packKey),
      n = t.n,
      add = (k) => {
        n[k] = (n[k] ?? 0) + 1;
      };
    if (!t.kinds.includes(name)) t.kinds.push(name);
    if (packCards(packKey) === 10) add("ten");
    if (kind.shelf === "gold") add("gold");
    if (kind.shelf === "blue" || kind.shelf === "purple") add("blue");
    if (people.filter((p) => p.tier >= 2).length >= 2) add("twin");
    if (people.every((p) => p.tier === 0)) {
      add("dry");
      n.dryMax = Math.max(n.dryMax ?? 0, n.dry);
      n.hot = 0;
    } else {
      add("hot");
      n.hotMax = Math.max(n.hotMax ?? 0, n.hot);
      n.dry = 0;
    }
    const h = new Date().getHours();
    if (h < 5) add("night");
    else if (h < 8) add("dawn");
  }
  // ---- the trophy screen ----
  function renderTrophies(states = trophyStates()) {
    const rows = states.slice().sort((a, b) => a.done - b.done || b.ratio - a.ratio || b.reached - a.reached);
    const got = states.reduce((n, s) => n + s.reached, 0),
      all = states.reduce((n, s) => n + s.track.steps.length, 0);
    byId("trophyCount").innerHTML = `<b>${got}</b> / ${all}`;
    byId("trophyList").innerHTML = rows
      .map((s, i) => {
        const { track } = s,
          pips = track.steps.map((_, k) => `<i class="${k < s.reached ? "on" : ""}"></i>`).join("");
        return `<div class="trophy-row${s.done ? " done" : ""}${s.reached ? "" : " none"}" style="--i:${Math.min(i, 14)}">${cupIcon(stepGrade(track, s.reached - 1))}<div class="t-main"><div class="t-head"><b>${track.name}</b><span class="t-pips">${pips}</span></div><div class="t-goal">${track.goal(s.target)}</div>${s.done ? "" : `<div class="t-bar"><i style="width:${Math.round(s.ratio * 100)}%"></i></div>`}</div>${s.done ? "" : `<span class="t-num">${number(Math.min(s.value, s.target))}/${number(s.target)}</span>`}</div>`;
      })
      .join("");
  }
  function showTrophies() {
    if (opening || chestBusy || screen === "trophy") return;
    sfx("nav");
    show("trophy");
    renderTrophies(checkTrophies());
  }
  byId("trophyButton").addEventListener("click", showTrophies);
  document.body.dataset.screen ??= screen;
  trophyReady = true;
  checkTrophies(trophyFirstRun);
  if (!save.draws && !save.keys.length && pending && pending.tier > 0 && !packKind(save.currentPack).famous) {
    pending = null;
    save.pending = null;
    createPending();
  }
  if (!save.sound) {
    save.sound = true;
    storeSave();
  }
  document.addEventListener("keydown", (event) => {
    if (event.key === "Tab") document.body.classList.add("kbd");
  });
  document.addEventListener("pointerdown", () => document.body.classList.remove("kbd"));

  /* Batch lock is intentionally active only for the chest collection sequence. */
  {
    const stop = (e) => {
      if (chestBusy && e.isTrusted) {
        if (e.cancelable) e.preventDefault();
        e.stopImmediatePropagation();
      }
    };
    for (const type of [
      "pointerdown",
      "pointerup",
      "pointermove",
      "touchstart",
      "touchmove",
      "touchend",
      "click",
      "dblclick",
      "contextmenu",
      "wheel",
      "keydown",
      "keyup",
    ])
      document.addEventListener(type, stop, { capture: true, passive: false });
  }
  /* Mobile home buttons: dispatch one click at touch-end, instead of depending on Safari's delayed/suppressed compatibility click. */
  {
    const selector = "#homeView button:not(#pouch),#soundButton,#sharedDock button";
    let tap = null,
      lastTap = null;
    const eligible = (b) =>
      b instanceof HTMLButtonElement && !b.disabled && !b.closest("[hidden]") && getComputedStyle(b).visibility === "visible";
    document.addEventListener(
      "touchstart",
      (e) => {
        tap = null;
        if (
          chestBusy ||
          !Object.prototype.hasOwnProperty.call(tabIds, screen) ||
          dialog.open ||
          !levelDialog.hidden ||
          e.touches.length !== 1
        )
          return;
        const b = e.target.closest?.(selector);
        if (!eligible(b)) return;
        const t = e.changedTouches[0];
        if (t) tap = { b, id: t.identifier, x: t.clientX, y: t.clientY };
      },
      { capture: true, passive: true },
    );
    document.addEventListener(
      "touchmove",
      (e) => {
        if (!tap) return;
        const t = [...e.touches].find((t) => t.identifier === tap.id);
        if (e.touches.length !== 1 || !t || Math.hypot(t.clientX - tap.x, t.clientY - tap.y) > 14) tap = null;
      },
      { capture: true, passive: true },
    );
    document.addEventListener(
      "touchcancel",
      () => {
        tap = null;
      },
      { capture: true, passive: true },
    );
    document.addEventListener(
      "touchend",
      (e) => {
        const a = tap;
        tap = null;
        if (
          !a ||
          chestBusy ||
          !Object.prototype.hasOwnProperty.call(tabIds, screen) ||
          dialog.open ||
          !levelDialog.hidden ||
          e.touches.length ||
          !eligible(a.b)
        )
          return;
        const t = [...e.changedTouches].find((t) => t.identifier === a.id);
        if (!t || Math.hypot(t.clientX - a.x, t.clientY - a.y) > 14) return;
        const r = a.b.getBoundingClientRect();
        if (t.clientX < r.left - 8 || t.clientX > r.right + 8 || t.clientY < r.top - 8 || t.clientY > r.bottom + 8) return;
        if (e.cancelable) e.preventDefault();
        lastTap = { b: a.b, at: performance.now() };
        a.b.click();
      },
      { capture: true, passive: false },
    );
    document.addEventListener(
      "click",
      (e) => {
        if (e.isTrusted && lastTap && performance.now() - lastTap.at < 750 && e.target.closest?.(selector) === lastTap.b) {
          lastTap = null;
          if (e.cancelable) e.preventDefault();
          e.stopImmediatePropagation();
        }
      },
      { capture: true },
    );
  }
  /* Game-only gesture guard: native single-finger taps/scroll remain untouched. */
  {
    const stopDefault = (e) => {
      if (e.cancelable) e.preventDefault();
    };
    for (const event of ["gesturestart", "gesturechange", "gestureend"])
      document.addEventListener(event, stopDefault, { capture: true, passive: false });
    for (const event of ["touchstart", "touchmove"])
      document.addEventListener(
        event,
        (e) => {
          if (e.touches.length > 1) stopDefault(e);
        },
        { capture: true, passive: false },
      );
  }

  /* ---------- the language button and switching ---------- */
  const paintAboutButton = () => {
    const button = byId("aboutButton");
    button.innerHTML = icon("info");
    button.setAttribute("aria-label", tr("关于"));
  };

  document.addEventListener("langchange", paintAboutButton);

  byId("aboutButton").addEventListener("click", () => {
    sfx("nav");
    showAbout();
  });

  /* ---------- 存档数据：导出 / 导入 / 清除 ---------- */
  const TXT = (zh, en) => (LANG === "en" ? en : zh);
  const paintDataButton = () => {
    const button = byId("dataButton");
    button.innerHTML = icon("file");
    button.setAttribute("aria-label", TXT("存档数据", "Save data"));
  };
  document.addEventListener("langchange", paintDataButton);
  let dataClearArmed = false;
  function saveSummary() {
    return TXT(
      `已收录 ${save.keys.length} 张卡 · 等级 ${save.level.lv} · 已开启 ${save.draws} 包`,
      `${save.keys.length} cards · level ${save.level.lv} · ${save.draws} packs opened`,
    );
  }
  function savePayload() {
    let data = {};
    try {
      data = JSON.parse(localStorage.getItem(STORE) || "{}") || {};
    } catch {}
    return { app: "1in100billion", kind: "save", v: 1, exported: new Date().toISOString(), lang: LANG, data };
  }
  function openData() {
    dataClearArmed = false;
    openDialog(
      TXT("存档数据", "Save data"),
      `<p class="gift-lead">${TXT("换浏览器、换设备时，用这里把存档搬过去。", "Move your collection between browsers or devices.")}</p><p class="data-summary">${saveSummary()}</p><textarea class="gift-input data-box" id="dataBox" rows="3" spellcheck="false" placeholder="${TXT("导出的数据会出现在这里；也可以把别处导出的数据粘进来", "Exported data shows up here — or paste data from another device")}"></textarea><div class="share-actions"><button type="button" class="claim" data-data="export">${TXT("导出并复制", "Export & copy")}</button><button type="button" class="claim" data-data="download">${TXT("下载文件", "Download")}</button></div><div class="share-actions"><button type="button" class="claim" data-data="import">${TXT("导入这份数据", "Import this data")}</button><button type="button" class="claim" data-data="pick">${TXT("选择文件", "Choose file")}</button></div><div class="share-actions"><button type="button" class="claim danger" id="dataClear" data-data="clear">${TXT("清除数据", "Clear data")}</button></div><p class="gift-message" id="dataMessage" role="status"></p><input type="file" id="dataFile" accept=".json,.txt,application/json,text/plain" hidden>`,
    );
  }
  function dataSay(text) {
    const el = byId("dataMessage");
    if (el) el.textContent = text;
  }
  async function exportToBox() {
    const text = JSON.stringify(savePayload()),
      box = byId("dataBox");
    box.value = text;
    box.scrollTop = 0;
    let ok = false;
    try {
      await navigator.clipboard.writeText(text);
      ok = true;
    } catch {}
    if (!ok) {
      box.focus();
      box.select();
      try {
        ok = document.execCommand("copy");
      } catch {}
    }
    dataSay(
      ok
        ? TXT("已复制到剪贴板，存到云笔记或发给自己就行。", "Copied — keep it somewhere safe.")
        : TXT("复制失败，请手动全选文本框内容复制。", "Copy failed — select the text and copy it manually."),
    );
  }
  function downloadSave() {
    const text = JSON.stringify(savePayload()),
      blob = new Blob([text], { type: "application/json" });
    const d = new Date(),
      pad = (n) => String(n).padStart(2, "0");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `touhou-spell-archive-${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    dataSay(TXT("文件已开始下载。", "Download started."));
  }
  function applyImported(text) {
    let obj;
    try {
      obj = JSON.parse(String(text).trim());
    } catch {
      dataSay(TXT("这不是有效的存档数据（JSON 解析失败）。", "That is not valid save data (JSON parse failed)."));
      return false;
    }
    const data = obj && obj.kind === "save" && obj.data ? obj.data : obj;
    if (!data || typeof data !== "object" || Array.isArray(data)) {
      dataSay(TXT("这不是有效的存档数据。", "That is not valid save data."));
      return false;
    }
    if (!Array.isArray(data.keys) && !data.level && !data.packs) {
      dataSay(TXT("这份数据里没有卡片/等级信息。", "This data has no cards or level in it."));
      return false;
    }
    try {
      localStorage.setItem(STORE, JSON.stringify(data));
    } catch {
      dataSay(TXT("写入失败，浏览器可能禁止了本地存储。", "Could not write — this browser blocked local storage."));
      return false;
    }
    dataSay(TXT("导入成功，正在重新载入…", "Imported — reloading…"));
    setTimeout(() => location.reload(), 650);
    return true;
  }
  dialog.addEventListener("click", (event) => {
    const button = event.target.closest("[data-data]");
    if (!button) return;
    const action = button.dataset.data;
    if (action === "export") {
      exportToBox();
      return;
    }
    if (action === "download") {
      downloadSave();
      return;
    }
    if (action === "pick") {
      byId("dataFile").click();
      return;
    }
    if (action === "import") {
      applyImported(byId("dataBox").value);
      return;
    }
    if (action === "clear") {
      if (!dataClearArmed) {
        dataClearArmed = true;
        button.classList.add("armed");
        button.textContent = TXT("再点一次确认清除", "Tap again to erase");
        dataSay(
          TXT("清除会删掉全部卡片、等级和进度，且无法恢复。", "This erases every card, level and bit of progress. It cannot be undone."),
        );
        return;
      }
      try {
        localStorage.removeItem(STORE);
      } catch {}
      dataSay(TXT("已清除，正在重新载入…", "Cleared — reloading…"));
      setTimeout(() => location.reload(), 500);
    }
  });
  dialog.addEventListener("change", (event) => {
    if (event.target.id !== "dataFile") return;
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    file
      .text()
      .then((text) => applyImported(text))
      .catch(() => dataSay(TXT("读取文件失败。", "Could not read that file.")));
  });
  byId("dataButton").addEventListener("click", () => {
    sfx("nav");
    openData();
  });
  paintDataButton();

  byId("dialogBody").addEventListener("click", (event) => {
    const b = event.target.closest("[data-lang]");
    if (!b) return;
    sfx("tick");
    dialog.close();
    setLang(b.dataset.lang);
  });
  function repaintPackArt() {
    packThumbs.clear();
    miniCache.clear();
    packLabels.clear();
    if (miniPack.gl) for (const pair of miniPack.tex.values()) for (const t of pair) miniPack.gl.deleteTexture(t);
    miniPack.tex.clear();
    if (typeof chestResetTex === "function") chestResetTex();
    if (swap3d.layers) for (const layer of swap3d.layers) layer.key = null;
    try {
      paintPackTextures();
      wakePack();
    } catch (e) {}
    for (const item of miniPack.items) item.drawnAt = 0;
    kickMini();
  }
  if (window.TH_PORT && TH_PORT.noteRepaint) TH_PORT.noteRepaint(repaintPackArt);
  document.addEventListener("langchange", () => {
    // pictures with words in them are painted again
    packThumbs.clear();
    miniCache.clear();
    packLabels.clear();
    if (miniPack.gl) for (const pair of miniPack.tex.values()) for (const t of pair) miniPack.gl.deleteTexture(t);
    miniPack.tex.clear();
    if (typeof chestResetTex === "function") chestResetTex();
    if (swap3d.layers) for (const layer of swap3d.layers) layer.key = null;
    try {
      paintPackTextures();
      wakePack();
    } catch {}
    for (const item of miniPack.items) item.drawnAt = 0;
    kickMini();
    renderTray();
    renderLevel();
    if (screen === "market") renderMarket();
    if (screen === "trophy") renderTrophies();
    if (screen === "binder") renderBinder();
    if (screen === "result" && viewed) renderPerson(viewed, resultSource);
  });
  paintAboutButton();
  // the title keeps clear of the language button in long-word languages
  function fitTitle() {
    const h = byId("gameTitle");
    h.style.fontSize = "";
    const room = document.documentElement.clientWidth - 32,
      r = document.createRange();
    r.selectNodeContents(h);
    let size = parseFloat(getComputedStyle(h).fontSize);
    for (let n = 0; n < 30 && r.getBoundingClientRect().width > room && size > 18; n++) {
      size -= 1;
      h.style.fontSize = size + "px";
    }
  }
  document.addEventListener("langchange", () => requestAnimationFrame(fitTitle));
  addEventListener("resize", fitTitle);
  // dock labels shrink to stay inside their buttons, so long words never touch the screen edges
  function fitDock() {
    const entries = [...document.querySelectorAll(".home-entries .entry:not([hidden])")];
    entries.forEach((e) => (e.style.fontSize = ""));
    if (!entries.length) return;
    let size = parseFloat(getComputedStyle(entries[0]).fontSize);
    const over = () => entries.some((e) => e.scrollWidth > e.clientWidth + 1);
    for (let n = 0; n < 14 && over() && size > 9; n++) {
      size -= 0.5;
      entries.forEach((e) => (e.style.fontSize = size + "px"));
    }
  }
  document.addEventListener("langchange", () => requestAnimationFrame(fitDock));
  addEventListener("resize", fitDock);
  for (const [code, label] of Object.entries({
    en: "Home",
    ja: "ホーム",
    ko: "홈",
    es: "Inicio",
    pt: "Início",
    fr: "Accueil",
    de: "Start",
    it: "Home",
    ru: "Главная",
    ar: "الرئيسية",
    hi: "होम",
    id: "Beranda",
    tr: "Ana sayfa",
    vi: "Trang chủ",
    th: "หน้าหลัก",
  }))
    I18N[code].words["主页"] = label;

  updateSharedDock(screen);
  document.documentElement.lang = "zh-CN";
  fitTitle();
  fitDock();
  window.requestIdleCallback?.(prepareCardBackArt);
})();
