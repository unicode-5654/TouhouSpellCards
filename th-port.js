/* 东方符卡版：把 TH_DATA 接进 100bcards 引擎 */
(() => {
  'use strict';
  const D = window.TH_DATA;
  if (!D) {
    console.error('TH_DATA 缺失');
    return;
  }

  const pool = D.cards.slice();
  pool.forEach((c, i) => {
    c.num = 100000 + i;
  });
  const byNum = new Map(pool.map((c) => [c.num, c]));
  const STAT_NAMES = ['密度', '弹速', '诱导', '范围', '持续', '华丽'];
  const WEIGHTS = [1000, 500, 100, 10, 1];
  const WORKS = {};
  pool.forEach((c) => {
    if (c.wid && !WORKS[c.wid]) WORKS[c.wid] = c.work;
  });

  function identity(id) {
    const c = byNum.get(id);
    if (!c) return null;
    return {
      id: c.num,
      name: c.name,
      birth: c.year || 2000,
      month: 0,
      birthMonth: (c.year || 2000) * 12,
      maxAge: 0,
      life: null,
      region: '东亚',
      place: '幻想乡',
      female: true,
      profile: 'chinaModern',
      th: c,
    };
  }

  const KIND_LABEL = {
    boss: 'BOSS符卡',
    player: '自机符卡',
    lastword: 'Last Word',
    vs: '对战符卡',
    story: '故事符卡',
    special: '特殊符卡',
  };
  const kindLabel = (kind) => KIND_LABEL[kind] || KIND_LABEL.special;

  /* 标签等级：同类按「平均卡面分 + 数量加成」排序分档，与卡的稀有度无关 */
  let lastCardId = '';
  const TAG_TIER = new Map();
  const TAG_SCORE = new Map();

  /* 卡面分：六维平均拉伸到 0-100 */
  const cardScoreOf = (c) => {
    const st = c.stats || [0];
    const avg = st.reduce((a, b) => a + b, 0) / st.length;
    return Math.max(0, Math.min(100, ((avg - 0.52) / 0.3) * 100));
  };

  const TAG_LEVELS = [
    [90, 4],
    [80, 3],
    [68, 2],
    [52, 1],
  ];

  function computeTagTiers() {
    const groups = new Map();
    const add = (kind, value, score) => {
      if (!value) return;
      const key = kind + ':' + value;
      let g = groups.get(key);
      if (!g) {
        g = { scores: [] };
        groups.set(key, g);
      }
      g.scores.push(score);
    };
    for (const c of pool) {
      const sc = cardScoreOf(c);
      add('type', c.kind, sc);
      add('char', c.char, sc);
      if (c.faction && c.faction !== '其他') add('faction', c.faction, sc);
      const race = raceOf(c.char);
      if (race) add('race', race, sc);
    }
    for (const [key, g] of groups) {
      g.scores.sort((a, b) => b - a);
      const top = g.scores.slice(0, Math.min(8, g.scores.length));
      const mean = top.reduce((a, b) => a + b, 0) / top.length;
      const score = Math.min(100, mean + Math.min(1, g.scores.length / 250) * 8);
      let tier = 0;
      for (const [need, t] of TAG_LEVELS) {
        if (score >= need) {
          tier = t;
          break;
        }
      }
      TAG_SCORE.set(key, Math.round(score));
      TAG_TIER.set(key, tier);
    }
  }

  const tagTier = (kind, value) => TAG_TIER.get(kind + ':' + value) ?? 0;

  let lineageIndex = null;
  function lineageOf(id) {
    if (!lineageIndex) {
      lineageIndex = new Map();
      (D.lineages || []).forEach((l) => l.ids.forEach((cid) => lineageIndex.set(cid, l)));
    }
    return lineageIndex.get(id) || null;
  }

  function raceOf(name) {
    const meta = D.chars[name] || {};
    return normRace(meta.species);
  }

  function card(ident) {
    const c = ident.th || byNum.get(ident.id) || pool[0];
    lastCardId = c.id;
    const st = c.stats || [0.5, 0.5, 0.5, 0.5, 0.5, 0.5];
    const attributes = st.map((v, i) => {
      const score = Math.round(Math.max(0.02, Math.min(1, v)) * 100);
      return {
        name: STAT_NAMES[i],
        score,
        scoreRank: score,
        rank: Math.max(1, Math.round((1 - v) * 1e9)),
        tier: c.tier,
        basis: '',
        source: null,
      };
    });
    const meta = D.chars[c.char] || {};
    const race = raceOf(c.char);
    const tags = [
      { i: 0, tier: tagTier('type', c.kind), kind: 'type', value: c.kind, label: kindLabel(c.kind), cardId: c.id },
      { i: 0, tier: tagTier('char', c.char), kind: 'char', value: c.char, label: c.char, cardId: c.id },
      ...(c.faction && c.faction !== '其他'
        ? [
            {
              i: 0,
              tier: tagTier('faction', c.faction),
              kind: 'faction',
              value: c.faction,
              label: c.faction,
              cardId: c.id,
            },
          ]
        : []),
      ...(race ? [{ i: 0, tier: tagTier('race', race), kind: 'race', value: race, label: race, cardId: c.id }] : []),
    ];
    return {
      ...ident,
      id: c.num,
      name: c.name,
      age: 0,
      life: null,
      remaining: null,
      birth: c.year || 2000,
      year: c.year || 2000,
      month: 0,
      female: true,
      nation: c.work || '',
      place: c.work || '',
      era: c.mode || '',
      role: c.char || '',
      wish: (c.desc && c.desc.trim()) || [meta.species, meta.ja].filter(Boolean).join(' · ') || c.work + ' · ' + c.mode,
      wishKind: 0,
      wishId: 0,
      attributes,
      tags,
      x: 1,
      score: Math.round(cardScoreOf(c)),
      tier: c.tier,
      art: 'modern',
      historical: null,
      work: c.work,
      mode: c.mode,
      no: c.no,
      wid: c.wid,
      noid: c.noid,
      kind: c.kind,
      th: c,
    };
  }

  /* 出货权重：等级曲线 + R/SR 补偿 + UR 保底 */
  const LEVEL_START = [40000, 10000, 400, 20, 1]; // 1 级时的权重
  const LEVEL_REF = 100; // 100 级到顶（之后不再提升）
  const LEVEL_K = 0.045;

  let pity = Number(localStorage.getItem('thport.pity') || 0);
  let pityR = Number(localStorage.getItem('thport.pityR') || 0); // 连续没出 R 以上的包数
  let pitySR = Number(localStorage.getItem('thport.pitySR') || 0); // 连续没出 SR 以上的包数
  const savePity = () => {
    try {
      localStorage.setItem('thport.pity', String(pity));
      localStorage.setItem('thport.pityR', String(pityR));
      localStorage.setItem('thport.pitySR', String(pitySR));
    } catch (e) {
      /* ignore */
    }
  };

  function levelWeights(lv) {
    const level = Math.max(1, Math.min(LEVEL_REF, Number(lv) || 1));
    const t = (1 - Math.exp(-LEVEL_K * (level - 1))) / (1 - Math.exp(-LEVEL_K * (LEVEL_REF - 1)));
    return LEVEL_START.map((start, i) => Math.pow(start, 1 - t) * Math.pow(WEIGHTS[i], t));
  }

  function pityWeights(w) {
    const total = w.reduce((a, b) => a + b, 0);
    const out = w.slice();
    if (!out[0]) return out;
    for (const [count, tier, step, cap] of [
      [pityR, 1, 0.2, 0.8],
      [pitySR, 2, 0.02, 0.5],
    ]) {
      const move = Math.min(out[0], total * Math.min(cap, step * count));
      if (move > 0) {
        out[0] -= move;
        out[tier] += move;
      }
    }
    return out;
  }

  function rollTier(level) {
    if (pity >= 100) {
      pity = 0;
      savePity();
      return 4;
    }
    const w = pityWeights(levelWeights(level));
    const total = w.reduce((a, b) => a + b, 0);
    let r = Math.random() * total;
    for (let t = 0; t < w.length; t++) {
      r -= w[t];
      if (r < 0) return t;
    }
    return 0;
  }

  function noteTier(tier) {
    if (tier >= 1) pityR = 0;
    else pityR = Math.min(500, pityR + 1);
    if (tier >= 2) pitySR = 0;
    else pitySR = Math.min(500, pitySR + 1);
    savePity();
  }

  /* 卡包 → 卡池 */
  function poolFor(kind) {
    const group = { r: RACES, f: FACTIONS, s: STAGES }[kind[0]];
    if (kind[0] === 'w') {
      const wid = kind.slice(2).replace(/Rare$/, '');
      return pool.filter((c) => c.wid === wid);
    }
    const picked = group && group[+kind.slice(2).replace(/Rare$|Super$/, '')];
    return picked ? pool.filter((c) => picked.ids.has(c.num)) : null;
  }

  function drawFromPack(key) {
    const level =
      Number(arguments[2]) ||
      (() => {
        try {
          return (JSON.parse(localStorage.getItem('touhou-spell-archive-v1') || '{}').level || {}).lv || 1;
        } catch (e) {
          return 1;
        }
      })();
    const kind = String(key || '').split(':')[0];
    const minTier = minTierOf(kind);
    const fixedTier = kind.slice(0, 2) === 'd_' ? Number(kind.slice(2)) : -1;
    const list = poolFor(kind);
    const base = list && list.length ? list : pool;

    const eligible = base.filter((c) => c.tier >= minTier);
    const use = eligible.length ? eligible : base;

    let tier = fixedTier >= 0 ? fixedTier : rollTier(level);
    if (tier < minTier) tier = minTier;
    if (fixedTier < 0 && tier !== 4) {
      pity++;
      savePity();
    }

    let cands = use.filter((c) => c.tier === tier);
    if (!cands.length) {
      const top = Math.max(...use.map((c) => c.tier));
      cands = use.filter((c) => c.tier === top);
    }
    const c = cands[Math.floor(Math.random() * cands.length)];

    try {
      const raw = JSON.parse(localStorage.getItem('touhou-spell-archive-v1') || '{}');
      const had = (raw.keys || []).some((k) => Number(String(k).split(':')[0]) === c.num);
      if (had) addPPoints(P_REWARD[c.tier] || 1);
    } catch (e) {
      /* ignore */
    }
    noteTier(tier);
    try {
      window.dispatchEvent(new CustomEvent('th-draw', { detail: { num: c.num, tier } }));
    } catch (e) {
      /* ignore */
    }
    return { person: card(identity(c.num)), queue: [] };
  }

  window.TH_PAINT_EARTH = function () {
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 512;
    const g = c.getContext('2d');
    const bg = g.createLinearGradient(0, 0, 0, 512);
    bg.addColorStop(0, '#0c3f8f');
    bg.addColorStop(0.5, '#1668c9');
    bg.addColorStop(1, '#0c3f8f');
    g.fillStyle = bg;
    g.fillRect(0, 0, 1024, 512);
    let seed = 19;
    const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
    for (let i = 0; i < 90; i++) {
      const x = rnd() * 1024,
        y = rnd() * 512,
        r = 8 + rnd() * 46;
      g.fillStyle = `rgba(${60 + rnd() * 40},${110 + rnd() * 50},${70 + rnd() * 40},${0.18 + rnd() * 0.25})`;
      g.beginPath();
      g.ellipse(x, y, r, r * (0.4 + rnd() * 0.8), rnd() * 3.14, 0, Math.PI * 2);
      g.fill();
    }
    for (let i = 0; i < 400; i++) {
      g.fillStyle = `rgba(255,255,255,${rnd() * 0.05})`;
      g.fillRect(rnd() * 1024, rnd() * 512, 2, 2);
    }
    return c;
  };

  /* 卡背：深紫底 + 金色双框 + THBWiki logo */
  let cardBackCanvas = null;
  const cardBackLogo = new Image();
  cardBackLogo.src = (window.TH_ART && window.TH_ART.logo) || '';

  function paintCardBack(canvas) {
    cardBackCanvas = canvas;
    const ctx = canvas.getContext('2d');
    const w = canvas.width,
      h = canvas.height,
      u = w / 100;
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#191327');
    bg.addColorStop(0.55, '#241a3a');
    bg.addColorStop(1, '#141021');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    let seed = 7;
    const rand = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
    for (let i = 0; i < 260; i++) {
      const x = rand() * w,
        y = rand() * h,
        r = rand() * 1.5 * u + 0.3 * u;
      ctx.fillStyle = `rgba(230,235,255,${(0.08 + rand() * 0.22).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    const glow = ctx.createRadialGradient(w / 2, h * 0.46, w * 0.05, w / 2, h * 0.46, w * 0.55);
    glow.addColorStop(0, 'rgba(201,163,74,.16)');
    glow.addColorStop(1, 'rgba(201,163,74,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(214,186,120,.9)';
    ctx.lineWidth = 1.1 * u;
    ctx.strokeRect(5 * u, 5 * u, w - 10 * u, h - 10 * u);
    ctx.strokeStyle = 'rgba(214,186,120,.35)';
    ctx.lineWidth = 0.35 * u;
    ctx.strokeRect(7.6 * u, 7.6 * u, w - 15.2 * u, h - 15.2 * u);

    if (cardBackLogo.complete && cardBackLogo.naturalWidth) {
      const r = w * 0.2;
      ctx.save();
      ctx.beginPath();
      ctx.arc(w / 2, h * 0.44, r, 0, Math.PI * 2);
      ctx.fillStyle = '#fffdf6';
      ctx.fill();
      ctx.clip();
      const sc = (r * 2) / Math.max(cardBackLogo.naturalWidth, cardBackLogo.naturalHeight);
      const dw = cardBackLogo.naturalWidth * sc,
        dh = cardBackLogo.naturalHeight * sc;
      ctx.drawImage(cardBackLogo, w / 2 - dw / 2, h * 0.44 - dh / 2, dw, dh);
      ctx.restore();
      ctx.beginPath();
      ctx.arc(w / 2, h * 0.44, r, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(214,186,120,.8)';
      ctx.lineWidth = 0.5 * u;
      ctx.stroke();
    }

    ctx.fillStyle = '#e9d7a8';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `700 ${6 * u}px "Noto Serif SC", serif`;
    ctx.fillText('幻想乡符卡录', w / 2, h * 0.68);
    ctx.fillStyle = 'rgba(233,215,168,.55)';
    ctx.font = `400 ${2.4 * u}px "Noto Serif SC", serif`;
    ctx.fillText('TOUHOU SPELL ARCHIVE', w / 2, h * 0.72);
    return true;
  }

  window.TH_CARD_BACK = paintCardBack;
  cardBackLogo.addEventListener('load', () => {
    if (!cardBackCanvas) return;
    paintCardBack(cardBackCanvas);
    cardBackCanvas.toBlob((blob) => {
      if (!blob) return;
      try {
        document.getElementById('cardStage').style.setProperty('--card-back-art', `url(${URL.createObjectURL(blob)})`);
      } catch (e) {
        /* ignore */
      }
    });
  });

  /* ---------------- P 点 ---------------- */
  const P_STORE = 'th_p_points_v1';
  const P_REWARD = [1, 2, 5, 20, 100]; // 重复卡折算：N/R/SR/SSR/UR

  function pPoints() {
    try {
      const raw = JSON.parse(localStorage.getItem(P_STORE) || '{}');
      return Math.max(0, Math.floor(Number(raw.n) || 0));
    } catch (e) {
      return 0;
    }
  }

  function setPPoints(n) {
    const value = Math.max(0, Math.floor(Number(n) || 0));
    try {
      localStorage.setItem(P_STORE, JSON.stringify({ n: value }));
      window.dispatchEvent(new CustomEvent('th-p-change', { detail: { total: value } }));
    } catch (e) {
      /* ignore */
    }
  }

  function addPPoints(n) {
    const before = pPoints();
    setPPoints(before + n);
    const gained = pPoints() - before;
    if (gained > 0) {
      try {
        window.dispatchEvent(new CustomEvent('th-p-award', { detail: { n: gained, total: pPoints() } }));
      } catch (e) {
        /* ignore */
      }
    }
    return gained;
  }

  function spendPPoints(n) {
    if (pPoints() < n) return false;
    setPPoints(pPoints() - n);
    return true;
  }

  let PACKS = [];
  let PACK_NAMES = {};

  function definePacks(KINDS) {
    const keep = new Set(['base', 'rare', 'superRare', 'gold', 'mega', 'famous', 'goldFamous']);
    const RENAME = {
      base: '基础符卡包',
      rare: '稀有符卡包',
      superRare: '至臻符卡包',
      gold: '黄金符卡包',
      mega: '豪华符卡包',
      famous: '符卡精选包',
      goldFamous: '黄金精选包',
    };
    Object.keys(RENAME).forEach((k) => {
      if (KINDS[k]) KINDS[k].name = RENAME[k];
    });
    Object.keys(KINDS).forEach((k) => {
      if (!keep.has(k) && !/^[wrdfs]_/.test(k)) KINDS[k].shelf = 'disabled';
    });
    Object.keys(WORKS).forEach((wid) => {
      const name = WORKS[wid];
      const list = pool.filter((c) => c.wid === wid);
      KINDS['w_' + wid] = {
        name: name + '包',
        groups: null,
        weights: WEIGHTS.slice(),
        lon: null,
        sky: 'base',
        shelf: 'normal',
      };

      if (list.some((c) => c.tier >= 2)) {
        KINDS['w_' + wid + 'Rare'] = {
          name: '稀有' + name + '包',
          groups: null,
          weights: [0, 500, 100, 10, 1],
          lon: null,
          sky: 'rare',
          shelf: 'blue',
        };
      }
    });
    RACES.forEach((race, i) => {
      KINDS['r_' + i] = {
        name: race.name + '符卡包',
        groups: null,
        weights: WEIGHTS.slice(),
        lon: null,
        sky: 'base',
        shelf: 'normal',
      };
    });

    const addGroup = (prefix, item, i, label) => {
      const list = pool.filter((c) => item.ids.has(c.num));
      KINDS[prefix + '_' + i] = {
        name: label + '符卡包',
        groups: null,
        weights: WEIGHTS.slice(),
        lon: null,
        sky: 'base',
        shelf: 'normal',
      };
      if (list.some((c) => c.tier >= 2)) {
        KINDS[prefix + '_' + i + 'Rare'] = {
          name: '稀有' + label + '符卡包',
          groups: null,
          weights: [0, 500, 100, 10, 1],
          lon: null,
          sky: 'rare',
          shelf: 'blue',
        };
      }
      if (list.some((c) => c.tier >= 3)) {
        KINDS[prefix + '_' + i + 'Super'] = {
          name: '至尊' + label + '符卡包',
          groups: null,
          weights: [0, 0, 100, 10, 1],
          lon: null,
          sky: 'rare',
          shelf: 'purple',
        };
      }
    };
    FACTIONS.forEach((faction, i) => addGroup('f', faction, i, faction.name));
    STAGES.forEach((stage, i) => addGroup('s', stage, i, stageLabel(stage.name)));
    DIFF_NAMES.forEach((name, i) => {
      KINDS['d_' + i] = {
        name: name + '符卡包',
        groups: null,
        weights: WEIGHTS.slice(),
        lon: null,
        sky: 'rare',
        shelf: 'blue',
      };
    });
    PACKS = Object.keys(KINDS).filter((k) => KINDS[k] && KINDS[k].shelf !== 'disabled');
    PACK_NAMES = Object.fromEntries(PACKS.map((k) => [k, (KINDS[k] && KINDS[k].name) || k]));
  }

  /* 卡包自检 */
  function packAudit() {
    return PACKS.map((kind) => {
      const list = poolFor(kind) || pool;
      const min = minTierOf(kind);
      const eligible = list.filter((c) => c.tier >= min);
      const tiers = [...new Set(list.map((c) => c.tier))].sort();
      return {
        kind,
        name: (packSpec(kind) || {}).title || kind,
        size: list.length,
        eligible: eligible.length,
        min,
        tiers,
        ok: eligible.length > 0,
      };
    });
  }

  function drawId() {
    return pool[Math.floor(Math.random() * pool.length)].num;
  }

  /* ---- 卡面 / 分享图 ---- */
  const imgCache = new Map();
  function art(canvas, p) {
    const c = (p && (p.th || (p.th === undefined && byNum.get(p.id)))) || pool[0];
    const W = 672,
      H = 352;
    canvas.width = W;
    canvas.height = H;
    const g = canvas.getContext('2d');
    g.fillStyle = '#0a0a10';
    g.fillRect(0, 0, W, H);
    const paint = (img) => {
      if (!img || !img.complete || !img.naturalWidth) return;
      g.fillStyle = '#0a0a10';
      g.fillRect(0, 0, W, H);
      const s = Math.max(W / img.naturalWidth, H / img.naturalHeight);
      const dw = img.naturalWidth * s,
        dh = img.naturalHeight * s;
      g.drawImage(img, (W - dw) / 2, (H - dh) / 2, dw, dh);
    };
    let img = imgCache.get(c.id);
    if (img) {
      paint(img);
      return;
    }
    img = new Image();
    // 本地 file:// 立绘不能设 crossOrigin，否则加载失败
    if (/^https?:/i.test(c.img)) {
      img.crossOrigin = 'anonymous';
      img.referrerPolicy = 'no-referrer';
    }
    img.onload = () => {
      imgCache.set(c.id, img);
      paint(img);
    };
    img.src = c.img;
    imgCache.set(c.id, img);
  }

  /* 奖杯统计 */
  const linOf = new Map();
  (D.lineages || []).forEach((l) => l.ids.forEach((id) => linOf.set(id, l.key)));
  function stats(keys) {
    const s = {
      tiers: [0, 0, 0, 0, 0],
      attr: [0, 0, 0, 0, 0, 0],
      places: 0,
      placeMax: 0,
      eraMin: 0,
      roles: 0,
      talents: 0,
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
      worksCount: 0,
      workMax: 0,
      lineages: 0,
      hardPlus: 0,
      famous: 0,
    };
    const works = new Map(),
      lins = new Set();
    for (const key of keys) {
      const num = Number(String(key).split(':')[0]);
      const c = byNum.get(num);
      if (!c) continue;
      s.tiers[c.tier] = (s.tiers[c.tier] || 0) + 1;
      works.set(c.wid, (works.get(c.wid) || 0) + 1);
      const lk = linOf.get(c.id);
      if (lk) lins.add(lk);
      if (c.tier >= 3) s.hardPlus++;
    }

    const totals = new Map();
    for (const c of pool) totals.set(c.wid, (totals.get(c.wid) || 0) + 1);
    let worksDone = 0;
    for (const [wid, total] of totals) {
      if ((works.get(wid) || 0) >= total) worksDone++;
    }

    const facTotal = new Map();
    for (const c of pool) {
      if (!c.faction || c.faction === '其他') continue;
      facTotal.set(c.faction, (facTotal.get(c.faction) || 0) + 1);
    }
    const facGot = new Map();
    for (const key of keys) {
      const c = byNum.get(Number(String(key).split(':')[0]));
      if (c && c.faction && c.faction !== '其他') facGot.set(c.faction, (facGot.get(c.faction) || 0) + 1);
    }
    let factionsDone = 0;
    for (const [name, total] of facTotal) {
      if ((facGot.get(name) || 0) >= total) factionsDone++;
    }

    const kinds = new Set();
    const linTotals = new Map();
    (D.lineages || []).forEach((l) => linTotals.set(l.key, l.ids.length));
    const linGot = new Map();
    for (const key of keys) {
      const c = byNum.get(Number(String(key).split(':')[0]));
      if (!c) continue;
      kinds.add(c.kind);
      const lk = linOf.get(c.id);
      if (lk) linGot.set(lk, (linGot.get(lk) || 0) + 1);
    }
    let lineagesDone = 0;
    for (const [key, total] of linTotals) {
      if ((linGot.get(key) || 0) >= total) lineagesDone++;
    }

    s.worksCount = works.size;
    s.workMax = Math.max(0, ...works.values());
    s.lineages = lins.size;
    s.worksDone = worksDone;
    s.factionsDone = factionsDone;
    s.kindsDone = kinds.size;
    s.lineagesDone = lineagesDone;
    return s;
  }

  /* 分组 */
  const RACE_ALIAS = { 魔女魔法使: '魔法使', 半人半灵: '人类', 人类与幽灵的混血: '人类' };
  function normRace(raw) {
    if (!raw) return '';
    let name = String(raw).split('\n')[0].trim();
    name = name
      .replace(/（[^）]*）/g, '')
      .replace(/\([^)]*\)/g, '')
      .trim();
    name = name.replace(/\s*with.*$/i, '').trim();
    return RACE_ALIAS[name] || name;
  }
  const RACES = (() => {
    const groups = new Map();
    for (const c of pool) {
      const race = normRace((D.chars[c.char] || {}).species);
      if (!race) continue;
      if (!groups.has(race)) groups.set(race, new Set());
      groups.get(race).add(c.num);
    }
    return [...groups.entries()]
      .filter(([name, ids]) => name !== '其他' && ids.size >= 30)
      .sort((a, b) => b[1].size - a[1].size)
      .slice(0, 10)
      .map(([name, ids]) => ({ name, ids }));
  })();
  const FACTIONS = (() => {
    const groups = new Map();
    for (const c of pool) {
      const name = c.faction || '其他';
      if (!groups.has(name)) groups.set(name, new Set());
      groups.get(name).add(c.num);
    }
    return [...groups.entries()]
      .filter(([name, ids]) => name !== '其他' && ids.size >= 30)
      .sort((a, b) => b[1].size - a[1].size)
      .map(([name, ids]) => ({ name, ids }));
  })();

  const STAGE_ORDER = ['1面', '2面', '3面', '4面', '5面', '6面', 'EX', 'LastWord', '其他'];
  const STAGES = (() => {
    const groups = new Map();
    for (const c of pool) {
      const name = c.stage || '其他';
      if (!groups.has(name)) groups.set(name, new Set());
      groups.get(name).add(c.num);
    }
    return STAGE_ORDER.filter((name) => groups.has(name)).map((name) => ({ name, ids: groups.get(name) }));
  })();

  const stageLabel = (name) => (name === '其他' ? '特殊' : name === 'LastWord' ? 'Last Word' : name);
  const DIFF_NAMES = ['EASY', 'NORMAL', 'EXTRA', 'HARD', 'LUNATIC'];
  const DIFF_SUB = ['DIFFICULTY', 'DIFFICULTY', 'DIFFICULTY', 'DIFFICULTY', 'DIFFICULTY'];
  const DIFF_HUE = [205, 132, 275, 28, 350];

  /* 卡包外观 */
  const COVERS = window.TH_COVERS || {};
  const coverCache = new Map();
  let repaintFn = null;
  let repaintTimer = 0;

  const hashHue = (txt) => {
    let h = 0;
    for (const ch of String(txt)) h = (h * 31 + ch.codePointAt(0)) >>> 0;
    return h % 360;
  };

  /* 封面解码完成后重画卡包贴图 */
  let repaintPending = false;
  function noteRepaint(fn) {
    repaintFn = fn;
    if (repaintPending) {
      repaintPending = false;
      refreshPackArt();
    }
  }
  function refreshPackArt() {
    if (!repaintFn) {
      repaintPending = true;
      return;
    }
    if (repaintTimer) return;
    repaintTimer = setTimeout(() => {
      repaintTimer = 0;
      try {
        repaintFn();
      } catch (e) {
        console.warn('[th-port] 卡包重绘失败', e);
      }
    }, 120);
  }

  function coverImage(wid) {
    if (!COVERS[wid]) return null;
    let img = coverCache.get(wid);
    if (!img) {
      img = new Image();
      img.onload = () => refreshPackArt();
      img.src = COVERS[wid];
      coverCache.set(wid, img);
    }
    return img;
  }

  /* 卡包中间的贴图：作品用封面，基础包用 THBWiki logo，精选包用原作 B 精灵，
     势力用势力页的代表图，面数用星点阵。稀有度用原版那种小徽章。 */
  const ART = window.TH_ART || {};
  const FACTION_ART = window.TH_FACTION_ART || {};
  const RACE_ART = window.TH_RACE_ART || {};
  const DIFF_ART = window.TH_DIFF_ART || {};
  const BOMB_ART = window.TH_BOMB_ART || {};
  const STAGE_ART = window.TH_STAGE_ART || {};
  const artCache = new Map();

  function loadArt(src) {
    if (!src) return null;
    let img = artCache.get(src);
    if (!img) {
      img = new Image();
      img.onload = () => refreshPackArt();
      img.src = src;
      artCache.set(src, img);
    }
    return img;
  }

  /* 稀有度徽章配色 */
  const FOIL_STOPS = {
    blue: ['#bfe0ff', '#5b93f0', '#1f4db8', '#7fb4ff', '#cfe8ff', '#3f73d8'],
    purple: ['#e2c8ff', '#9a63ee', '#4a1ba6', '#b488fa', '#ecd8ff', '#7038d0'],
    gold: ['#ffe9a0', '#eab53a', '#a66a08', '#f2cc5e', '#ffefb8', '#c98a18'],
  };

  const CHIPS = {
    0: ['#e9e9ef', '#c3c3cf', '#2a2a36'],
    1: ['#a8ccff', '#5a9bff', '#0b2140'],
    2: ['#d7b6ff', '#a863ff', '#22093d'],
    3: ['#ffd79a', '#e09a3a', '#3a1c00'],
    4: ['#ff9ccb', '#ff3d7f', '#3d0021'],
  };
  const TIER_KEYS = ['N', 'R', 'SR', 'SSR', 'UR'];

  /* 卡包能开出的稀有度：minTier 以下不出现 */
  function minTierOf(kind) {
    if (/Super$/.test(kind)) return 3;
    if (/Rare$/.test(kind)) return 2;
    if (/^w_/.test(kind) && /Rare$/.test(kind)) return 2;
    return { base: 0, rare: 2, superRare: 3, gold: 3, mega: 4, famous: 2, goldFamous: 3 }[kind] ?? 0;
  }

  function tiersOfPool(list, minTier) {
    const set = new Set();
    for (const c of list) if (c.tier >= minTier) set.add(c.tier);
    if (!set.size) for (const c of list) set.add(c.tier);
    return set;
  }

  function groupOf(kind) {
    const table = {
      r: [RACES, 'RACE'],
      f: [FACTIONS, 'FACTION'],
      s: [STAGES, 'STAGE'],
    }[kind[0]];
    if (!table) return null;
    const item = table[0][+kind.slice(2).replace(/Rare$|Super$/, '')];
    if (!item) return null;
    return { item, label: table[1], kind };
  }

  function packSpec(key) {
    const minTier = minTierOf(key);

    if (key.slice(0, 2) === 'w_') {
      const rare = /Rare$/.test(key);
      const wid = key.slice(2).replace(/Rare$/, '');
      const list = pool.filter((c) => c.wid === wid);
      return {
        title: (WORKS[wid] || wid) + '包',
        sub: wid.toUpperCase() + (rare ? ' · 稀有' : ''),
        art: { type: 'cover', wid },
        shape: 'square',
        hue: hashHue(wid),
        style: rare ? 'blue' : 'normal',
        pips: tiersOfPool(list, rare ? 2 : 0),
        minTier: rare ? 2 : 0,
      };
    }
    if (key === 'base') {
      return {
        title: '基础符卡包',
        sub: 'THBWiki',
        art: { type: 'logo' },
        shape: 'circle',
        hue: 350,
        style: 'normal',
        pips: tiersOfPool(pool, 0),
        minTier: 0,
      };
    }
    if (key === 'famous' || key === 'goldFamous') {
      const gold = key === 'goldFamous';
      return {
        title: gold ? '黄金符卡精选包' : '符卡精选包',
        sub: 'BOMB',
        art: { type: 'bombimg', key: gold ? 'star' : 'square' },
        shape: 'circle',
        hue: gold ? 42 : 286,
        style: gold ? 'gold' : 'blue',
        pips: tiersOfPool(pool, minTierOf(key)),
        minTier: minTierOf(key),
      };
    }
    if (key === 'rare' || key === 'superRare' || key === 'gold' || key === 'mega') {
      const meta = {
        rare: ['稀有符卡包', 205, 'blue'],
        superRare: ['至臻符卡包', 268, 'purple'],
        gold: ['黄金符卡包', 42, 'gold'],
        mega: ['豪华符卡包', 300, 'purple'],
      }[key];
      return {
        title: meta[0],
        sub: 'RARE',
        art: { type: 'bomb', star: key !== 'rare' },
        shape: 'circle',
        hue: meta[1],
        style: meta[2],
        pips: tiersOfPool(pool, minTierOf(key)),
        minTier: minTierOf(key),
      };
    }
    const group = groupOf(key);
    if (group) {
      const { item } = group;
      const tier = /Super$/.test(key) ? 'super' : /Rare$/.test(key) ? 'rare' : 'normal';
      const ids = item.ids;
      const list = [];
      ids.forEach((num) => {
        const c = byNum.get(num);
        if (c) list.push(c);
      });
      const title = key[0] === 's' ? stageLabel(item.name) : item.name;
      const art =
        key[0] === 'f'
          ? { type: 'faction', name: item.name }
          : key[0] === 'r'
            ? { type: 'race', name: item.name }
            : key[0] === 's'
              ? { type: 'stage', key: stageArtKey(item.name) }
              : { type: 'emblem', glyph: title.slice(0, 1) };
      return {
        title: (tier === 'rare' ? '稀有' : tier === 'super' ? '至尊' : '') + title + '符卡包',
        sub: group.label + (tier === 'normal' ? '' : tier === 'rare' ? ' · 稀有' : ' · 至尊'),
        art,
        shape: key[0] === 's' ? 'circle' : art.type === 'emblem' ? 'circle' : 'circle',
        hue: hashHue(item.name + key[0]) + (tier === 'rare' ? 0 : tier === 'super' ? 20 : 0),
        style: tier === 'rare' ? 'blue' : tier === 'super' ? 'purple' : 'normal',
        pips: tiersOfPool(list, minTier),
        minTier,
      };
    }
    if (key.slice(0, 2) === 'd_') {
      const i = +key.slice(2);
      if (!(i >= 0 && i < DIFF_NAMES.length)) return null;
      return {
        title: DIFF_NAMES[i] + '符卡包',
        sub: DIFF_SUB[i],
        art: { type: 'diff', key: ['easy', 'normal', 'extra', 'hard', 'lunatic'][i] },
        shape: 'circle',
        hue: DIFF_HUE[i],
        style: 'normal',
        pips: new Set([i]),
        minTier: i,
      };
    }
    return null;
  }

  function stageArtKey(name) {
    if (name === 'EX') return 'stageex';
    if (name === 'LastWord') return 'lastword';
    if (name === '其他') return 'other';
    return 'stage' + (String(name).replace(/[^\d]/g, '') || '1');
  }

  function roundRectPath(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawStarPath(ctx, cx, cy, r) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      const rad = i % 2 ? r * 0.42 : r;
      const x = cx + Math.cos(a) * rad;
      const y = cy + Math.sin(a) * rad;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.closePath();
  }

  function drawEmblem(ctx, size, glyph, hue) {
    const c = size / 2;
    const g = ctx.createRadialGradient(c * 0.8, c * 0.7, 2, c, c, size * 0.62);
    g.addColorStop(0, `hsl(${hue},70%,52%)`);
    g.addColorStop(1, `hsl(${(hue + 40) % 360},60%,18%)`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = 'rgba(255,255,255,.28)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(c, c, size * 0.34, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(c, c, size * 0.42, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.font = `700 ${Math.round(size * 0.42)}px "PingFang SC","Microsoft YaHei",serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(0,0,0,.55)';
    ctx.shadowBlur = 6;
    ctx.fillText(glyph, c, c + size * 0.02);
  }

  function drawStars(ctx, size, count) {
    const c = size / 2;
    const g = ctx.createRadialGradient(c, c, 2, c, c, size * 0.55);
    g.addColorStop(0, 'rgba(255,241,196,.35)');
    g.addColorStop(1, 'rgba(20,16,40,.9)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    const r = count <= 3 ? size * 0.12 : size * 0.085;
    const ring = size * (count <= 3 ? 0.22 : 0.3);
    if (count <= 3) {
      const gap = size * 0.26;
      for (let i = 0; i < count; i++) {
        ctx.fillStyle = '#fff6d8';
        drawStarPath(ctx, c + (i - (count - 1) / 2) * gap, c, r);
        ctx.fill();
      }
      return;
    }
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 - Math.PI / 2;
      const x = c + Math.cos(a) * ring;
      const y = c + Math.sin(a) * ring;
      ctx.fillStyle = i === 0 ? '#ffe9a8' : '#fff6d8';
      drawStarPath(ctx, x, y, r);
      ctx.fill();
    }
  }

  function drawBombSprite(ctx, size, star) {
    const img = loadArt(BOMB_ART[star ? 'star' : 'square']);
    const box = size * 0.8;
    if (img && img.complete && img.naturalWidth) {
      const sc = Math.min(box / img.naturalWidth, box / img.naturalHeight);
      const w = img.naturalWidth * sc,
        h = img.naturalHeight * sc;
      ctx.drawImage(img, (size - w) / 2, (size - h) / 2, w, h);
      return;
    }
    ctx.fillStyle = 'rgba(255,240,210,.85)';
    ctx.beginPath();
    if (star) {
      for (let i = 0; i < 10; i++) {
        const r = i % 2 ? box * 0.22 : box * 0.48;
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        ctx.lineTo(size / 2 + Math.cos(a) * r, size / 2 + Math.sin(a) * r);
      }
      ctx.closePath();
    } else {
      ctx.rect((size - box) / 2, (size - box) / 2, box, box);
    }
    ctx.fill();
  }

  function drawPackArt(ctx, spec, x, y, size) {
    const art = spec.art;
    if (art.type === 'cover') {
      const img = loadArt(COVERS[art.wid]);
      ctx.fillStyle = '#0b0a12';
      ctx.fillRect(x, y, size, size);
      if (img && img.complete && img.naturalWidth) {
        const sc = Math.max(size / img.naturalWidth, size / img.naturalHeight);
        const dw = img.naturalWidth * sc,
          dh = img.naturalHeight * sc;
        ctx.drawImage(img, x + (size - dw) / 2, y + (size - dh) / 2, dw, dh);
      }
    } else if (art.type === 'logo') {
      const img = loadArt(ART.logo);
      ctx.fillStyle = '#fffdf8';
      ctx.fillRect(x, y, size, size);
      if (img && img.complete && img.naturalWidth) {
        const pad = size * 0.13;
        const box = size - pad * 2;
        const sc = Math.min(box / img.naturalWidth, box / img.naturalHeight);
        const dw = img.naturalWidth * sc,
          dh = img.naturalHeight * sc;
        ctx.drawImage(img, x + (size - dw) / 2, y + (size - dh) / 2, dw, dh);
      }
    } else if (art.type === 'faction' || art.type === 'race') {
      const img = loadArt((art.type === 'faction' ? FACTION_ART : RACE_ART)[art.name]);
      ctx.fillStyle = '#1a1626';
      ctx.fillRect(x, y, size, size);
      if (img && img.complete && img.naturalWidth) {
        const sc = Math.max(size / img.naturalWidth, size / img.naturalHeight);
        const dw = img.naturalWidth * sc,
          dh = img.naturalHeight * sc;
        ctx.drawImage(img, x + (size - dw) / 2, y + (size - dh) / 2, dw, dh);
      }
    } else if (art.type === 'bombimg') {
      const img = loadArt(BOMB_ART[art.key]);
      ctx.fillStyle = '#14121c';
      ctx.fillRect(x, y, size, size);
      const halo = ctx.createRadialGradient(x + size / 2, y + size / 2, 2, x + size / 2, y + size / 2, size * 0.7);
      halo.addColorStop(0, `hsla(${spec.hue},80%,60%,.3)`);
      halo.addColorStop(1, 'transparent');
      ctx.fillStyle = halo;
      ctx.fillRect(x, y, size, size);
      if (img && img.complete && img.naturalWidth) {
        const sc = Math.min((size * 0.72) / img.naturalWidth, (size * 0.72) / img.naturalHeight);
        const dw = img.naturalWidth * sc,
          dh = img.naturalHeight * sc;
        ctx.drawImage(img, x + (size - dw) / 2, y + (size - dh) / 2, dw, dh);
      }
    } else if (art.type === 'bomb') {
      ctx.fillStyle = '#14121c';
      ctx.fillRect(x, y, size, size);
      const halo = ctx.createRadialGradient(x + size / 2, y + size / 2, 2, x + size / 2, y + size / 2, size * 0.7);
      halo.addColorStop(0, `hsla(${spec.hue},80%,60%,.35)`);
      halo.addColorStop(1, 'transparent');
      ctx.fillStyle = halo;
      ctx.fillRect(x, y, size, size);
      ctx.save();
      ctx.translate(x, y);
      drawBombSprite(ctx, size, art.star);
      ctx.restore();
    } else if (art.type === 'stage') {
      const img = loadArt(STAGE_ART[art.key]);
      ctx.fillStyle = '#14121c';
      ctx.fillRect(x, y, size, size);
      const halo = ctx.createRadialGradient(x + size / 2, y + size / 2, 2, x + size / 2, y + size / 2, size * 0.7);
      halo.addColorStop(0, `hsla(${spec.hue},80%,60%,.26)`);
      halo.addColorStop(1, 'transparent');
      ctx.fillStyle = halo;
      ctx.fillRect(x, y, size, size);
      if (img && img.complete && img.naturalWidth) {
        const sc = Math.min((size * 0.94) / img.naturalWidth, (size * 0.94) / img.naturalHeight);
        const dw = img.naturalWidth * sc,
          dh = img.naturalHeight * sc;
        ctx.drawImage(img, x + (size - dw) / 2, y + (size - dh) / 2, dw, dh);
      }
    } else if (art.type === 'diff') {
      const img = loadArt(DIFF_ART[art.key]);
      ctx.fillStyle = '#14121c';
      ctx.fillRect(x, y, size, size);
      const halo = ctx.createRadialGradient(x + size / 2, y + size / 2, 2, x + size / 2, y + size / 2, size * 0.7);
      halo.addColorStop(0, `hsla(${spec.hue},80%,60%,.28)`);
      halo.addColorStop(1, 'transparent');
      ctx.fillStyle = halo;
      ctx.fillRect(x, y, size, size);
      if (img && img.complete && img.naturalWidth) {
        const sc = Math.min((size * 0.92) / img.naturalWidth, (size * 0.92) / img.naturalHeight);
        const dw = img.naturalWidth * sc,
          dh = img.naturalHeight * sc;
        ctx.drawImage(img, x + (size - dw) / 2, y + (size - dh) / 2, dw, dh);
      }
    } else if (art.type === 'stars') {
      ctx.save();
      ctx.translate(x, y);
      drawStars(ctx, size, art.n);
      ctx.restore();
    } else {
      ctx.save();
      ctx.translate(x, y);
      drawEmblem(ctx, size, art.glyph, spec.hue);
      ctx.restore();
    }
  }

  function drawTierChips(ctx, tiers, cx, y) {
    const keys = TIER_KEYS.filter((_, i) => tiers.has(i));
    if (!keys.length) return;
    const size = 3.4;
    ctx.font = `700 ${size}px Arial,Helvetica,sans-serif`;
    const pad = 1.4,
      gap = 1.5,
      h = 5;
    const widths = keys.map((k) => ctx.measureText(k).width + pad * 2);
    let x = cx - (widths.reduce((a, b) => a + b, 0) + gap * (keys.length - 1)) / 2;
    keys.forEach((k, i) => {
      const tier = TIER_KEYS.indexOf(k);
      const [a, b, ink] = CHIPS[tier];
      const w = widths[i];
      const g = ctx.createLinearGradient(x, 0, x + w, 0);
      if (tier === 4) {
        ['#ff3d7f', '#ff9f0a', '#f5c400', '#18c98f', '#2f9bff', '#a855f7'].forEach((c, j, arr) =>
          g.addColorStop(j / (arr.length - 1), c),
        );
      } else {
        g.addColorStop(0, a);
        g.addColorStop(0.5, b);
        g.addColorStop(1, a);
      }
      ctx.fillStyle = g;
      roundRectPath(ctx, x, y - h / 2, w, h, 1.2);
      ctx.fill();
      ctx.fillStyle = ink;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(k, x + w / 2, y + 0.2);
      x += w + gap;
    });
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
  }

  function fitText(ctx, text, maxWidth, size, minSize) {
    let s = size;
    ctx.font = `700 ${s}px "PingFang SC","Microsoft YaHei",sans-serif`;
    while (ctx.measureText(text).width > maxWidth && s > minSize) {
      s -= 0.4;
      ctx.font = `700 ${s}px "PingFang SC","Microsoft YaHei",sans-serif`;
    }
    return s;
  }

  function drawPackFace(canvas, back, spec) {
    const W = 104,
      H = 150;
    const s = canvas.width / W;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(s, 0, 0, s, 0, 0);
    ctx.clearRect(0, 0, W, H);

    const stops = FOIL_STOPS[spec.style];
    const bg = ctx.createLinearGradient(0, 0, W, H);
    if (stops) {
      stops.forEach((c, i) => bg.addColorStop(i / (stops.length - 1), c));
    } else {
      bg.addColorStop(0, `hsl(${spec.hue},55%,34%)`);
      bg.addColorStop(0.5, `hsl(${spec.hue},48%,21%)`);
      bg.addColorStop(1, `hsl(${(spec.hue + 30) % 360},52%,13%)`);
    }
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    if (stops) {
      const edge = ctx.createLinearGradient(0, 0, 0, H);
      edge.addColorStop(0, 'rgba(255,255,255,.35)');
      edge.addColorStop(0.5, 'rgba(255,255,255,0)');
      edge.addColorStop(1, 'rgba(0,0,0,.35)');
      ctx.fillStyle = edge;
      ctx.fillRect(0, 0, W, H);
    }

    ctx.globalAlpha = 0.05;
    ctx.fillStyle = '#fff';
    for (let x = -160; x < 160; x += 12) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + 4, 0);
      ctx.lineTo(x + 4 - 150, 150);
      ctx.lineTo(x - 150, 150);
      ctx.closePath();
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    if (back) {
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(255,255,255,.16)';
      ctx.font = '700 16px "PingFang SC","Microsoft YaHei",serif';
      ctx.fillText('幻想郷', W / 2, H / 2);
      ctx.font = '500 6px "PingFang SC","Microsoft YaHei",sans-serif';
      ctx.fillStyle = 'rgba(255,255,255,.3)';
      ctx.fillText('TOUHOU SPELL CARD', W / 2, H / 2 + 12);
      ctx.strokeStyle = 'rgba(255,255,255,.18)';
      ctx.lineWidth = 1;
      roundRectPath(ctx, 4, 4, W - 8, H - 8, 4);
      ctx.stroke();
      return;
    }

    // 上下压深，保证文字可读
    const shade = ctx.createLinearGradient(0, 0, 0, H);
    shade.addColorStop(0, 'rgba(3,3,8,.72)');
    shade.addColorStop(0.2, 'rgba(3,3,8,.06)');
    shade.addColorStop(0.64, 'rgba(3,3,8,.05)');
    shade.addColorStop(1, 'rgba(3,3,8,.82)');
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, W, H);

    // 顶部
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(255,238,244,.8)';
    ctx.font = '600 6.5px "PingFang SC","Microsoft YaHei",sans-serif';
    ctx.fillText('符 卡 包', W / 2, 12);

    // 中间贴图：圆形 / 方形
    const box = 50,
      bx = (W - box) / 2,
      by = 22;
    ctx.save();
    if (spec.shape === 'circle') {
      ctx.beginPath();
      ctx.arc(W / 2, by + box / 2, box / 2, 0, Math.PI * 2);
      ctx.clip();
    } else {
      roundRectPath(ctx, bx, by, box, box, 5);
      ctx.clip();
    }
    drawPackArt(ctx, spec, bx, by, box);
    ctx.restore();

    ctx.strokeStyle = spec.style === 'normal' ? 'rgba(255,255,255,.5)' : 'rgba(255,225,160,.85)';
    ctx.lineWidth = 1.2;
    if (spec.shape === 'circle') {
      ctx.beginPath();
      ctx.arc(W / 2, by + box / 2, box / 2, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      roundRectPath(ctx, bx, by, box, box, 5);
      ctx.stroke();
    }

    // 名字牌
    const title = spec.title;
    const size = fitText(ctx, title, 92, 10.5, 5.5);
    const tw = ctx.measureText(title).width;
    ctx.fillStyle = 'rgba(6,6,20,.55)';
    roundRectPath(ctx, W / 2 - tw / 2 - 4, 95, tw + 8, 13, 3);
    ctx.fill();
    if (spec.style !== 'normal') {
      ctx.strokeStyle = 'rgba(255,255,255,.55)';
      ctx.lineWidth = 0.5;
      roundRectPath(ctx, W / 2 - tw / 2 - 4, 95, tw + 8, 13, 3);
      ctx.stroke();
    }
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(title, W / 2, 95 + 6.6);
    ctx.textBaseline = 'alphabetic';

    // 稀有度徽章 + 底部说明
    drawTierChips(ctx, spec.pips, W / 2, 117);
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(255,255,255,.45)';
    ctx.font = '500 5.5px "PingFang SC","Microsoft YaHei",sans-serif';
    ctx.fillText(spec.sub, W / 2, 128);

    if (spec.style !== 'normal') {
      ctx.save();
      ctx.globalAlpha = 0.18;
      const sheen = ctx.createLinearGradient(0, 0, W, H);
      sheen.addColorStop(0, '#7ee0ff');
      sheen.addColorStop(0.5, '#b487ff');
      sheen.addColorStop(1, '#ffd166');
      ctx.fillStyle = sheen;
      ctx.beginPath();
      ctx.moveTo(0, H * 0.64);
      ctx.lineTo(W, H * 0.4);
      ctx.lineTo(W, H * 0.52);
      ctx.lineTo(0, H * 0.76);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    ctx.strokeStyle = spec.style === 'normal' ? 'rgba(255,255,255,.32)' : 'rgba(255,215,120,.8)';
    ctx.lineWidth = 1.2;
    roundRectPath(ctx, 2.5, 2.5, W - 5, H - 5, 5);
    ctx.stroke();
  }

  function packFamily(name, family) {
    if (name === 'base' || /^[wrdfs]_/.test(String(name))) return 'nation';
    return family;
  }

  function packLabel(canvas, back, flatGlobe, packKey) {
    const key = String(packKey || '').split(':')[0];
    const spec = packSpec(key) || {
      title: key,
      sub: '',
      art: { type: 'logo' },
      shape: 'circle',
      hue: 280,
      style: 'normal',
      pips: [0, 1, 2, 3, 4],
      minTier: 0,
    };
    drawPackFace(canvas, back, spec);
    return true;
  }

  // 预热全部贴图，避免卡包先画出渐变/空圆再跳变
  Object.keys(COVERS).forEach((wid) => coverImage(wid));
  Object.keys(FACTION_ART).forEach((name) => loadArt(FACTION_ART[name]));
  Object.keys(RACE_ART).forEach((name) => loadArt(RACE_ART[name]));
  Object.keys(DIFF_ART).forEach((k) => loadArt(DIFF_ART[k]));
  Object.keys(BOMB_ART).forEach((k) => loadArt(BOMB_ART[k]));
  if (window.TH_ART && TH_ART.logo) loadArt(TH_ART.logo);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() =>
      setTimeout(() => {
        try {
          window.__repaintPacks && window.__repaintPacks();
        } catch (e) {
          /* ignore */
        }
      }, 260),
    );
  }
  Object.keys(STAGE_ART).forEach((k) => loadArt(STAGE_ART[k]));
  if (ART.logo) loadArt(ART.logo);

  computeTagTiers();

  window.TH_PORT = {
    identity,
    card,
    drawId,
    drawFromPack,
    definePacks,
    art,
    stats,
    cardScoreOf,
    packLabel,
    packSpec,
    packFamily,
    packAudit,
    raceOf,
    lineageOf,
    noteRepaint,
    lastCard: () => lastCardId,
    packKeys: () => PACKS.slice(),
    packName: (k) => PACK_NAMES[k] || k,
    pPoints,
    addPPoints,
    setPPoints,
    spendPPoints,
    pool,
    WORKS,
    RACES,
    FACTIONS,
    STAGES,
  };

  const fixTitle = () => {
    const t = document.getElementById('gameTitle');
    if (t && !/符卡録/.test(t.textContent)) t.innerHTML = '<span class="number">幻想郷</span>符卡録';
    if (!/符卡録/.test(document.title)) document.title = '幻想郷 · 符卡録';
    const tag = document.getElementById('gameTagline');
    if (tag) tag.textContent = '撕开符卡包，收集幻想乡的弹幕。';
  };
  setInterval(fixTitle, 800);

  /* ---- 调试入口 ---- */
  const qs = location.search;
  if (/[?&]auto/.test(qs)) {
    setTimeout(() => {
      const b = document.getElementById('pouch');
      if (!b) return;
      const r = b.getBoundingClientRect();
      const x = r.left + r.width / 2,
        y = r.top + r.height / 2;
      const ev = (type, cx) =>
        b.dispatchEvent(
          new PointerEvent(type, {
            bubbles: true,
            cancelable: true,
            clientX: cx,
            clientY: y,
            pointerId: 1,
            pointerType: 'touch',
            isPrimary: true,
          }),
        );
      ev('pointerdown', x);
      for (let i = 1; i <= 8; i++) setTimeout(() => ev('pointermove', x + i * 18), i * 40);
      setTimeout(() => ev('pointerup', x + 160), 420);
    }, 1500);
    if (/[?&]back/.test(qs))
      setTimeout(() => {
        const b = document.getElementById('resultBack');
        if (b) b.click();
      }, 6500);
  }
  if (/[?&]market/.test(qs))
    setTimeout(() => {
      const b = document.getElementById('marketButton');
      if (b) b.click();
    }, 2000);
  if (/[?&]binder/.test(qs))
    setTimeout(() => {
      const b = document.getElementById('binderButton');
      if (b) b.click();
    }, 2000);
  if (/[?&]trophy/.test(qs))
    setTimeout(() => {
      const b = document.getElementById('trophyButton');
      if (b) b.click();
    }, 2000);

  if (/[?&]debug/.test(qs)) {
    const box = document.createElement('div');
    box.style.cssText =
      'position:fixed;left:8px;top:8px;z-index:99999;max-width:46vw;max-height:60vh;overflow:auto;' +
      'background:#000d;color:#ffb3c0;font:11px/1.5 monospace;padding:8px;border-radius:8px;white-space:pre-wrap';
    document.body.appendChild(box);
    const log = (m) => {
      box.textContent += m + '\n';
    };
    window.addEventListener('error', (e) => {
      const st = (e.error && e.error.stack) || '';
      log('ERR ' + (e.message || '') + '\n' + st.split('\n').slice(0, 4).join('\n'));
    });
    log(
      'TH_PORT ready, cards=' +
        pool.length +
        ', works=' +
        Object.keys(WORKS).length +
        ', races=' +
        RACES.length +
        ', factions=' +
        FACTIONS.length +
        ', stages=' +
        STAGES.length,
    );
  }
})();
