(() => {
  'use strict';
  const P = window.TH_PORT;
  if (!P) return;

  const STORE = 'touhou-spell-archive-v1';

  (() => {
    const q = new URLSearchParams(location.search);
    const pack = q.get('grantpack');
    const card = q.get('grantcard');
    let pending = null;
    try {
      pending = JSON.parse(sessionStorage.getItem('th_pending') || 'null');
    } catch (e) {
      /* ignore */
    }
    if (!pack && !card && !pending) return;
    try {
      const raw = JSON.parse(localStorage.getItem(STORE) || '{}');
      raw.packs = raw.packs || {};
      raw.keys = raw.keys || [];
      const addPack = (key) => {
        const full = key.includes(':') ? key : key + ':1';
        raw.packs[full] = (raw.packs[full] || 0) + 1;
      };
      const addCard = (num) => {
        const key = Number(num) + ':0';
        if (!raw.keys.includes(key)) raw.keys.push(key);
      };
      if (pack) addPack(pack);
      if (card) addCard(card);
      if (pending) {
        (pending.packs || []).forEach(addPack);
        (pending.cards || []).forEach(addCard);
      }
      localStorage.setItem(STORE, JSON.stringify(raw));
      sessionStorage.removeItem('th_pending');
      sessionStorage.setItem('th_flash', pending || pack ? '兑换的卡包已入库' : '符卡已兑换');
    } catch (e) {
      /* ignore */
    }
    history.replaceState(null, '', location.pathname);
  })();
  const TIERS = ['N', 'R', 'SR', 'SSR', 'UR'];

  /* ---------------- 存档 ---------------- */
  const readSave = () => {
    try {
      return JSON.parse(localStorage.getItem(STORE)) || {};
    } catch (e) {
      return {};
    }
  };
  const ownedNums = () => new Set((readSave().keys || []).map((k) => Number(String(k).split(':')[0])));

  const cardByNum = new Map(P.pool.map((c) => [c.num, c]));
  const cardById = new Map(P.pool.map((c) => [c.id, c]));

  function ownedCards() {
    const nums = ownedNums();
    const out = new Set();
    for (const n of nums) {
      const c = cardByNum.get(n);
      if (c) out.add(c.id);
    }
    return out;
  }

  /* ---------------- 数据 ---------------- */
  function workRows() {
    const owned = ownedCards();
    const works = new Map();
    for (const c of P.pool) {
      const key = c.wid || 'x_' + c.work;
      let w = works.get(key);
      if (!w) {
        w = { key, name: c.work, wid: c.wid || '', year: c.year || 0, total: 0, got: 0, tiers: [0, 0, 0, 0, 0] };
        works.set(key, w);
      }
      w.total++;
      if (owned.has(c.id)) {
        w.got++;
        w.tiers[c.tier]++;
      }
    }
    return [...works.values()].sort(
      (a, b) => b.got / b.total - a.got / a.total || b.got - a.got || a.year - b.year || a.name.localeCompare(b.name),
    );
  }

  const LINEAGES = (window.TH_DATA.lineages || [])
    .map((l) => ({
      key: l.key,
      title: l.title,
      cards: l.ids
        .map((id) => cardById.get(id))
        .filter(Boolean)
        .sort((a, b) => a.tier - b.tier || a.year - b.year),
    }))
    .filter((l) => l.cards.length > 1);

  /* ---------------- 样式 ---------------- */
  const CSS = `
  .th-tab{font:inherit;color:inherit;background:none;border:0;padding:6px 12px;border-radius:999px;cursor:pointer;opacity:.6}
  .th-tab:hover{opacity:1;background:rgba(0,0,0,.05)}
  .th-panel{position:fixed;inset:0;z-index:9000;display:grid;place-items:center;background:rgba(12,10,20,.55);backdrop-filter:blur(3px)}
  .th-panel[hidden]{display:none}
  .th-card{width:min(620px,94vw);max-height:84vh;display:flex;flex-direction:column;border-radius:20px;
    background:linear-gradient(180deg,#fffdf8,#f4efe4);box-shadow:0 30px 80px -30px #000a,0 0 0 1px #d9cfbc;overflow:hidden}
  .th-head{display:flex;align-items:baseline;gap:10px;padding:18px 20px 10px}
  .th-head h3{margin:0;font-size:19px;letter-spacing:.04em}
  .th-head small{color:#8a7f6d;font-size:12px}
  .th-close{margin-left:auto;border:0;background:none;font-size:20px;line-height:1;color:#8a7f6d;cursor:pointer;padding:4px 8px;border-radius:8px}
  .th-close:hover{background:rgba(0,0,0,.06);color:#3a3126}
  .th-body{overflow:auto;padding:4px 20px 20px}
  .th-row{display:grid;grid-template-columns:1fr auto;gap:6px 12px;padding:10px 0;border-top:1px solid rgba(120,105,80,.14)}
  .th-row:first-child{border-top:0}
  .th-row[data-work]{cursor:pointer;border-radius:8px;padding:10px 8px;margin:0 -8px}
  .th-row[data-work]:hover,.th-row[data-work]:focus-visible{background:#fff9e8;outline:none}
  .th-row[data-work]:focus-visible{box-shadow:inset 0 0 0 2px #c9a34a}
  .th-name{font-size:14px;font-weight:700;letter-spacing:.02em}
  .th-name i{font-style:normal;color:#9c8f79;font-weight:500;font-size:11px;margin-left:6px}
  .th-num{font-size:12px;color:#8a7f6d;font-variant-numeric:tabular-nums;text-align:right}
  .th-num b{color:#3a3126;font-size:14px}
  .th-bar{grid-column:1/-1;height:5px;border-radius:99px;background:rgba(120,105,80,.16);overflow:hidden}
  .th-bar i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#c9a34a,#e0c477)}
  .th-row.full .th-bar i{background:linear-gradient(90deg,#b13a4a,#e0728a)}
  .th-tiers{grid-column:1/-1;display:flex;gap:6px;flex-wrap:wrap}
  .th-tier{font-size:10px;letter-spacing:.06em;color:#6f6553;background:rgba(120,105,80,.1);border-radius:6px;padding:1px 6px}

  .th-filters-sort{margin-top:-4px}
  .th-fgroup{display:flex;flex-wrap:wrap;gap:5px;align-items:center;padding:3px 20px}
  .th-fgroup:last-child{padding-bottom:10px}
  .th-fgroup b{font-size:11px;color:#9c8f79;font-weight:600;margin-right:4px;min-width:32px}
  .th-fgroup button{font:inherit;font-size:11px;padding:3px 9px;border-radius:999px;border:1px solid rgba(120,105,80,.3);background:none;color:#6f6553;cursor:pointer}
  .th-fgroup button[aria-pressed="true"]{background:#2b2233;color:#f6eedd;border-color:#2b2233}
  .th-lineage{float:right;margin:1px 0 2px 8px;font:inherit;z-index:4;
    font-size:clamp(9px,3.4cqi,12px);line-height:1;padding:4px 8px;border-radius:999px;
    border:1px solid rgba(120,105,80,.35);background:rgba(255,253,247,.92);color:#6f6553;cursor:pointer}
  .th-lineage b{color:#b07e2a;font-weight:700}
  .th-lineage:hover{border-color:#c9a34a}
  .th-rank.focus{outline:2px solid #c9a34a;outline-offset:1px}
  #thPShop{width:min(92vw,470px);margin:22px auto 0;text-align:left}
  .th-pshop-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:12px}
  .th-pshop-head h3{margin:0;font-size:17px;font-weight:700;letter-spacing:.02em}
  .th-p-bal{display:inline-flex;align-items:center;gap:6px;font-size:14px;font-weight:700;color:#7a6a4f}
  .th-p-ico{width:22px;height:22px;image-rendering:pixelated;vertical-align:-4px}
  .th-pthumb-wrap{display:flex;justify-content:center;margin:2px 0 6px}
  .th-pthumb{width:74px;height:106px;display:block}
  .th-pshop-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
  .th-offer{background:#fffdf7;border:1px solid rgba(120,105,80,.2);border-radius:12px;padding:10px;text-align:center}
  .th-offer img{width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:8px;background:#eee;display:block}
  .th-offer .nm{margin-top:8px;font-size:13px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .th-offer .mt{margin-top:2px;font-size:11px;color:#8a7f6d}
  .th-offer button{margin-top:8px;width:100%;font:inherit;font-size:12px;font-weight:700;padding:7px 10px;border-radius:999px;
    border:1px solid #2b2233;background:#2b2233;color:#f6eedd;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:5px}
  .th-offer button:disabled{background:#e8e1d3;border-color:#e8e1d3;color:#9c8f79;cursor:not-allowed}
  .th-offer button .th-p-ico{width:16px;height:16px}
  .th-pshop-sub{margin:16px 0 8px;font-size:13px;font-weight:700;color:#6f6553}
  .th-pshop-tip{margin:10px 0 0;font-size:11px;color:#9c8f79;line-height:1.6}
  .th-toast{position:fixed;left:50%;bottom:86px;transform:translate(-50%,12px);z-index:9800;opacity:0;pointer-events:none;
    background:#2b2233;color:#f6eedd;font-size:13px;padding:9px 16px;border-radius:999px;transition:.25s}
  .th-toast.on{opacity:1;transform:translate(-50%,0)}
  #binderView.th-inline #binderList,
  #binderView.th-inline #binderPager,
  #binderView.th-inline #tierFilter{display:none!important}
  #langButton{display:none!important}
  .th-about{font-size:13px;line-height:1.8;color:#4a4033;padding:6px 2px}
  .th-about b{color:#2b2233}
  .th-code{font-family:ui-monospace,monospace;font-size:16px;letter-spacing:.08em;background:#f6efe0;padding:10px 12px;border-radius:8px}
  .th-copy{font:inherit;font-size:12px;font-weight:700;padding:7px 14px;border-radius:999px;border:1px solid #2b2233;background:#2b2233;color:#f6eedd;cursor:pointer}
  .th-gift-input{font:inherit;font-size:14px;padding:8px 10px;border-radius:8px;border:1px solid rgba(120,105,80,.35);width:100%;box-sizing:border-box;margin-bottom:8px}
  #thBinderPane{width:100%;max-width:980px;margin:0 auto;padding:4px 0 48px;text-align:left}
  #thBinderPane .th-pane-head{padding:4px 2px 10px}
  #thBinderPane .th-pane-head h3{margin:0;font-size:20px;font-weight:700;letter-spacing:.02em}
  #thBinderPane .th-pane-head p{margin:4px 0 0;font-size:12px;color:#8a7f6d}
  #thBinderPane #thBFilters,#thBinderPane #thBBody{width:100%;max-width:100%;min-width:0}
  #thBinderPane .th-fgroup{width:100%;box-sizing:border-box}
  #thBinderPane .th-filters{flex-wrap:wrap}
  #thBinderPane .th-grid{padding-top:12px;grid-template-columns:repeat(auto-fill,minmax(190px,1fr))}
  #thBinderPane .th-page{padding-bottom:20px}
  #binderView .th-tab{font:inherit;font-size:12px;padding:6px 14px;border-radius:999px;border:1px solid transparent;
    background:none;color:#6f6553;cursor:pointer}
  #binderView .th-tab.on{background:#2b2233!important;color:#f6eedd!important;border-color:#2b2233!important}
  .th-chip-head{display:flex;align-items:center;justify-content:space-between;gap:12px;
    padding:8px 20px 2px;font-size:11px;color:#9c8f79}
  .th-chip-toggle{font:inherit;font-size:11px;padding:4px 12px;border-radius:999px;
    border:1px solid rgba(120,105,80,.35);background:#fff;color:#6f6553;cursor:pointer}
  .th-chip-toggle b{margin-left:4px;color:#b07e2a}
  .th-chip-head .th-clear{font:inherit;font-size:11px;padding:3px 10px;border-radius:999px;
    border:1px solid rgba(120,105,80,.35);background:none;color:#6f6553;cursor:pointer}
  .th-chip-head .th-clear:hover{border-color:#c9a34a;color:#8a6a24}
  .th-rank.mine{border-color:#c9a34a;background:linear-gradient(180deg,#fffdf6,#fbf2da)}

  .th-filters{display:flex;gap:8px;padding:0 20px 10px}
  .th-filters button{font:inherit;font-size:12px;padding:4px 12px;border-radius:999px;border:1px solid rgba(120,105,80,.3);background:none;color:#6f6553;cursor:pointer}
  .th-filters button[aria-pressed="true"]{background:#2b2233;color:#f6eedd;border-color:#2b2233}
  .th-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(128px,1fr));gap:8px}
  .th-cell{position:relative;text-align:left;border:1px solid rgba(120,105,80,.25);border-radius:10px;background:#fffdf7;
    padding:9px 10px 8px;cursor:pointer;font:inherit;color:#3a3126;min-height:64px;display:flex;flex-direction:column;gap:4px}
  .th-cell:hover{border-color:#c9a34a;box-shadow:0 6px 16px -10px #0006}
  .th-cell.got{background:linear-gradient(180deg,#fffef9,#f7efdc)}
  .th-cell.miss{opacity:.55;background:#efeade}
  .th-cell .t{font-size:12px;font-weight:700;line-height:1.3;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
  .th-cell .c{font-size:10px;color:#8a7f6d;font-variant-numeric:tabular-nums;margin-top:auto}
  .th-cell .q{position:absolute;right:8px;top:6px;font-size:11px;color:#b9a98d}
  .th-detail{display:grid;gap:6px}
  .th-ver{display:grid;grid-template-columns:auto 1fr auto;gap:10px;align-items:center;padding:8px 10px;border-radius:10px;background:#fffdf7;border:1px solid rgba(120,105,80,.18)}
  .th-ver.miss{opacity:.5;background:#efeade}
  .th-ver .nm{font-size:13px;font-weight:600}
  .th-ver .mt{font-size:11px;color:#8a7f6d}
  .th-badge{font-size:10px;font-weight:700;letter-spacing:.08em;padding:2px 7px;border-radius:999px;color:#fff}
  .th-badge.t0{background:#9696a6}.th-badge.t1{background:#5aa0ff}.th-badge.t2{background:#b487ff}
  .th-badge.t3{background:#e09a3a}.th-badge.t4{background:#ff78c8}
  .th-back{border:0;background:none;color:#8a6a2f;font:inherit;font-size:12px;cursor:pointer;padding:0 0 8px}
  .th-page{display:flex;justify-content:center;gap:12px;padding:14px 0 2px;font-size:12px;color:#6f6553}
  .th-page button{border:1px solid rgba(120,105,80,.3);background:none;border-radius:8px;padding:4px 12px;cursor:pointer;font:inherit}
  .th-page button:disabled{opacity:.35;cursor:default}
  .th-ver img{width:76px;height:44px;object-fit:cover;border-radius:6px;background:#241026;cursor:zoom-in;display:block}
  .th-ver .ph{width:76px;height:44px;border-radius:6px;background:#e7e0d2;display:grid;place-items:center;color:#b3a58c;font-size:15px}
  #personCard .portrait{cursor:zoom-in}
  #personCard .portrait:focus-visible{outline:2px solid #c9a34a;outline-offset:2px}
  .th-rank{display:grid;grid-template-columns:34px 1fr auto;gap:2px 10px;align-items:center;
    padding:7px 8px;border-radius:9px;background:#fffdf7;border:1px solid rgba(120,105,80,.16);margin-bottom:6px;
    text-align:left;font:inherit;color:#3a3126;cursor:pointer;width:100%}
  .th-rank:hover{border-color:#c9a34a}
  .th-rank .no{font-size:11px;color:#9c8f79;font-variant-numeric:tabular-nums}
  .th-rank .nm{font-size:13px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .th-rank .mt{font-size:11px;color:#8a7f6d}
  .th-rank .sc{font-size:13px;font-weight:700;color:#7a6a4f;font-variant-numeric:tabular-nums}
  .th-lightbox{position:fixed;inset:0;z-index:9500;display:grid;place-items:center;padding:3vh 3vw;
    background:rgba(6,5,10,.88);backdrop-filter:blur(4px);cursor:zoom-out}
  .th-lightbox[hidden]{display:none}
  .th-lightbox figure{margin:0;display:flex;flex-direction:column;align-items:center;gap:12px;max-width:100%}
  .th-lightbox img{max-width:94vw;max-height:84vh;border-radius:10px;box-shadow:0 30px 80px -20px #000;background:#0a0a10}
  .th-lightbox figcaption{color:#e8dfd0;font-size:13px;letter-spacing:.04em;text-align:center}
  .th-lightbox .th-lb-fail{color:#e8dfd0;font-size:14px;padding:28px 32px;border:1px dashed #ffffff44;border-radius:10px}
  `;

  function injectStyle() {
    if (document.getElementById('th-style')) return;
    const st = document.createElement('style');
    st.id = 'th-style';
    st.textContent = CSS;
    document.head.appendChild(st);
  }

  /* ---------------- 大图（点卡面放大） ---------------- */
  const lightbox = document.createElement('div');
  lightbox.className = 'th-lightbox';
  lightbox.hidden = true;
  lightbox.innerHTML = '<figure><img alt="" referrerpolicy="no-referrer"><div class="th-lb-fail" hidden>图片加载失败，点击任意处关闭</div><figcaption></figcaption></figure>';

  function closeLightbox() {
    lightbox.hidden = true;
    const img = lightbox.querySelector('img');
    img.removeAttribute('src');
    img.hidden = false;
    const fail = lightbox.querySelector('.th-lb-fail');
    if (fail) fail.hidden = true;
    document.removeEventListener('keydown', onLightboxKey);
  }
  function onLightboxKey(e) {
    if (e.key === 'Escape') closeLightbox();
  }
  function openLightbox(url, caption) {
    if (!url) return;
    const img = lightbox.querySelector('img');
    const fail = lightbox.querySelector('.th-lb-fail');
    fail.hidden = true;
    img.hidden = false;
    img.alt = '';
    img.onload = () => { img.hidden = false; fail.hidden = true; };
    img.onerror = () => { img.hidden = true; fail.hidden = false; };
    img.src = url;
    lightbox.querySelector('figcaption').textContent = caption || '';
    lightbox.hidden = false;
    document.addEventListener('keydown', onLightboxKey);
  }
  lightbox.addEventListener('click', closeLightbox);

  /** 卡面 DOM → 卡数据：优先按符卡编号（TH08-092）反查 */
  const cardByNoid = new Map(P.pool.filter((c) => c.noid).map((c) => [c.noid, c]));
  function cardOf(cardEl) {
    const serial = cardEl && cardEl.querySelector('.serial');
    const text = serial ? serial.textContent : '';
    const hit = /NO\.\s*([A-Z]{2,5}\d{2,3}-\d{3})/.exec(text);
    if (hit) return cardByNoid.get(hit[1]) || null;
    const num = /(\d{3,})/.exec(text);
    return num ? cardByNum.get(Number(num[1])) : null;
  }
  function zoomCard(cardEl) {
    const card = cardOf(cardEl);
    if (card) openLightbox(card.img, `「${card.name}」 ${card.work} · ${card.mode}`);
  }

  /* ---------------- 特性排行 ---------------- */
  const TAG_KIND_NAME = { type: '类型', char: '使用者', faction: '势力', race: '种族' };

  function tagCards(kind, value) {
    return P.pool
      .filter((c) => {
        if (kind === 'type') return c.kind === value;
        if (kind === 'char') return c.char === value;
        if (kind === 'faction') return c.faction === value;
        if (kind === 'race') return P.raceOf(c.char) === value;
        return false;
      })
      .map((c) => ({
        c,
        score: Math.round(
          P.cardScoreOf
            ? P.cardScoreOf(c)
            : ((c.stats || []).reduce((a, b) => a + b, 0) / (c.stats ? c.stats.length : 1)) * 100,
        ),
      }))
      .sort((a, b) => b.score - a.score || b.c.tier - a.c.tier);
  }

  const RANK = { kind: null, value: null, display: '', page: 0, size: 60, focus: '' };

  function renderTagRanking(kind, value, display, focus) {
    RANK.kind = kind;
    RANK.value = value;
    RANK.display = display || value;
    if (focus !== undefined) RANK.focus = focus;
    const rows = tagCards(kind, value);
    const group = TAG_KIND_NAME[kind] || '标签';
    const owned = ownedCards();
    let focusRank = RANK.focus ? rows.findIndex((r) => r.c.id === RANK.focus) + 1 : 0;
    if (focusRank) RANK.page = Math.floor((focusRank - 1) / RANK.size);
    const pages = Math.max(1, Math.ceil(rows.length / RANK.size));
    RANK.page = Math.max(0, Math.min(RANK.page, pages - 1));

    el('thTitle').textContent = '标签排行';
    el('thSub').textContent =
      group + ' · ' + RANK.display + ' · ' + rows.length + ' 张' + (focusRank ? ' · 这张卡 #' + focusRank : '');
    el('thFilters').innerHTML = focusRank
      ? '<div class="th-filters"><button type="button" data-rank-jump="1">定位这张卡 #' + focusRank + '</button></div>'
      : '<div class="th-filters"><button type="button" disabled>定位这张卡</button></div>';

    const from = RANK.page * RANK.size;
    const slice = rows.slice(from, from + RANK.size);
    el('thBody').innerHTML =
      slice
        .map((r, i) => {
          const c = r.c;
          const mine = owned.has(c.id);
          const focus = c.id === RANK.focus;
          return (
            '<button type="button" class="th-rank' +
            (mine ? ' mine' : '') +
            (focus ? ' focus' : '') +
            '"' +
            (focus ? ' data-focus="1"' : '') +
            ' data-tagcard="' +
            encodeURIComponent(c.id) +
            '">' +
            '<span class="no">#' +
            (from + i + 1) +
            '</span>' +
            '<span><span class="nm">' +
            (mine ? '★ ' : '') +
            c.name +
            '</span>' +
            '<span class="mt">' +
            c.work +
            ' · ' +
            c.mode +
            '</span></span>' +
            '<span class="sc">' +
            r.score +
            '</span></button>'
          );
        })
        .join('') || '<p class="mt">没有符合条件的卡</p>';

    if (pages > 1) {
      el('thBody').innerHTML +=
        '<div class="th-page">' +
        '<button type="button" data-rank-page="-1"' +
        (RANK.page === 0 ? ' disabled' : '') +
        '>上一页</button>' +
        '<span>' +
        (RANK.page + 1) +
        ' / ' +
        pages +
        '</span>' +
        '<button type="button" data-rank-page="1"' +
        (RANK.page === pages - 1 ? ' disabled' : '') +
        '>下一页</button>' +
        '</div>';
    }
    if (focusRank) {
      requestAnimationFrame(() => {
        const target = el('thBody').querySelector('[data-focus="1"]');
        if (target) target.scrollIntoView({ block: 'center' });
      });
    }
  }

  /* ---------------- 筛选器（多条件并行） ---------------- */
  const FILTER_KEYS = ['type', 'faction', 'race', 'work'];
  const FILTER = { type: new Set(), faction: new Set(), race: new Set(), work: new Set() };
  const FLT = { page: 0, size: 60 };
  const TYPE_LABEL = {
    boss: 'BOSS符卡',
    player: '自机符卡',
    lastword: 'Last Word',
    vs: '对战符卡',
    story: '故事符卡',
    special: '特殊符卡',
  };

  const filterActive = () => FILTER_KEYS.some((k) => FILTER[k].size);
  function clearFilter() {
    FILTER_KEYS.forEach((k) => FILTER[k].clear());
  }
  function cardPasses(c) {
    if (FILTER.type.size && !FILTER.type.has(c.kind)) return false;
    if (FILTER.faction.size && !FILTER.faction.has(c.faction)) return false;
    if (FILTER.race.size && !FILTER.race.has(P.raceOf(c.char))) return false;
    if (FILTER.work.size && !FILTER.work.has(c.wid)) return false;
    return true;
  }

  function filterChips(collapsible) {
    const group = (title, key, items) => {
      const set = FILTER[key];
      return (
        '<div class="th-fgroup"><b>' +
        title +
        '</b>' +
        '<button type="button" data-flt="' +
        key +
        '" data-val="" aria-pressed="' +
        (set.size === 0) +
        '">全部</button>' +
        items
          .map(
            ([value, label]) =>
              '<button type="button" data-flt="' +
              key +
              '" data-val="' +
              value +
              '" aria-pressed="' +
              set.has(value) +
              '">' +
              label +
              '</button>',
          )
          .join('') +
        '</div>'
      );
    };
    const types = Object.keys(TYPE_LABEL).map((k) => [k, TYPE_LABEL[k]]);
    const factions = P.FACTIONS.map((f) => [f.name, f.name]);
    const races = P.RACES.map((r) => [r.name, r.name]);
    const works = Object.keys(P.WORKS).map((wid) => [wid, P.WORKS[wid]]);
    const groups =
      group('类型', 'type', types) +
      group('势力', 'faction', factions) +
      group('种族', 'race', races) +
      group('作品', 'work', works);
    const active = filterActive();
    const head =
      '<div class="th-chip-head">' +
      (collapsible
        ? '<button type="button" class="th-chip-toggle" data-flt-toggle="1">筛选条件' +
          (active ? ' <b>' + FILTER_KEYS.reduce((n, k) => n + FILTER[k].size, 0) + '</b>' : '') +
          '</button>'
        : '<span>可多选，同一组内满足其一</span>') +
      (active ? '<button type="button" class="th-clear" data-flt-clear="1">清空</button>' : '') +
      '</div>';
    if (collapsible && !LIN.chips) return head;
    return head + groups;
  }

  function filterResults() {
    return P.pool
      .filter(cardPasses)
      .map((c) => ({ c, score: Math.round(P.cardScoreOf ? P.cardScoreOf(c) : 0) }))
      .sort((a, b) => b.score - a.score);
  }

  function renderFilterPanel() {
    el('thTitle').textContent = '筛选符卡';
    el('thFilters').innerHTML = filterChips();
    const rows = filterResults();
    const pages = Math.max(1, Math.ceil(rows.length / FLT.size));
    FLT.page = Math.max(0, Math.min(FLT.page, pages - 1));
    const from = FLT.page * FLT.size;
    el('thSub').textContent = rows.length + ' 张' + (filterActive() ? ' · 已筛选' : '');
    el('thBody').innerHTML =
      rows
        .slice(from, from + FLT.size)
        .map((r, i) => {
          const c = r.c;
          return (
            '<button type="button" class="th-rank" data-tagcard="' +
            encodeURIComponent(c.id) +
            '">' +
            '<span class="no">#' +
            (from + i + 1) +
            '</span>' +
            '<span><span class="nm">' +
            c.name +
            '</span>' +
            '<span class="mt">' +
            c.work +
            ' · ' +
            c.mode +
            '</span></span>' +
            '<span class="sc">' +
            r.score +
            '</span></button>'
          );
        })
        .join('') || '<p class="mt">没有符合条件的卡</p>';
    if (pages > 1) {
      el('thBody').innerHTML +=
        '<div class="th-page">' +
        '<button type="button" data-flt-page="-1"' +
        (FLT.page === 0 ? ' disabled' : '') +
        '>上一页</button>' +
        '<span>' +
        (FLT.page + 1) +
        ' / ' +
        pages +
        '</span>' +
        '<button type="button" data-flt-page="1"' +
        (FLT.page === pages - 1 ? ' disabled' : '') +
        '>下一页</button>' +
        '</div>';
    }
  }

  /* ---------------- 卡面谱系按钮 ---------------- */
  let lineageBtn = null;

  function ensureLineageButton() {
    const cardEl = document.getElementById('personCard');
    if (!cardEl) return;
    const box = cardEl.querySelector('.record-content');
    const origin = box && box.querySelector('.origin');
    if (!box || !origin) return;
    const id = P.lastCard ? P.lastCard() : '';
    const line = id && P.lineageOf ? P.lineageOf(id) : null;
    if (!line || line.ids.length < 2) {
      if (lineageBtn && lineageBtn.isConnected) lineageBtn.remove();
      lineageBtn = null;
      return;
    }
    const owned = ownedCards();
    const got = line.ids.filter((cid) => owned.has(cid)).length;
    if (!lineageBtn || !lineageBtn.isConnected) {
      lineageBtn = document.createElement('button');
      lineageBtn.type = 'button';
      lineageBtn.className = 'th-lineage';
      origin.insertBefore(lineageBtn, origin.firstChild);
    }
    const html = '谱系 <b>' + got + '/' + line.ids.length + '</b> ›';
    if (lineageBtn.dataset.key !== line.key || lineageBtn.innerHTML !== html) {
      lineageBtn.dataset.key = line.key;
      lineageBtn.dataset.lin = encodeURIComponent(line.key);
      lineageBtn.innerHTML = html;
      lineageBtn.title = '查看「' + line.title + '」的历代版本';
    }
  }

  /* ---------------- 面板外壳 ---------------- */
  const panel = document.createElement('div');
  panel.className = 'th-panel';
  panel.hidden = true;
  panel.innerHTML =
    '<div class="th-card" role="dialog" aria-modal="true">' +
    '<div class="th-head"><h3 id="thTitle"></h3><small id="thSub"></small>' +
    '<button class="th-close" type="button" aria-label="关闭">×</button></div>' +
    '<div id="thFilters"></div><div class="th-body" id="thBody"></div></div>';

  const INLINE_MAP = { thTitle: 'thBTitle', thSub: 'thBSub', thFilters: 'thBFilters', thBody: 'thBBody' };
  let SURFACE = 'dialog';
  const el = (id) => {
    if (SURFACE === 'inline' && INLINE_MAP[id]) {
      const node = document.getElementById(INLINE_MAP[id]);
      if (node) return node;
    }
    return document.getElementById(id);
  };
  let closeHandler = null;

  function openPanel(title, render) {
    SURFACE = 'dialog';
    el('thTitle').textContent = title;
    el('thSub').textContent = '';
    el('thFilters').innerHTML = '';
    el('thBody').innerHTML = '';
    panel.hidden = false;
    closeHandler = render();
    document.addEventListener('keydown', onKey);
  }
  function closePanel() {
    panel.hidden = true;
    if (typeof closeHandler === 'function') closeHandler();
    closeHandler = null;
    document.removeEventListener('keydown', onKey);
  }
  function onKey(e) {
    if (e.key === 'Escape') closePanel();
  }

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const row = e.target.closest('[data-work]');
    if (!row) return;
    e.preventDefault();
    WORK.page = 0;
    renderWorkCards(row.dataset.work);
  });

  panel.addEventListener('click', (e) => {
    if (e.target === panel || e.target.classList.contains('th-close')) closePanel();
  });

  /* ---------------- 作品收藏 ---------------- */
  function renderWorks() {
    el('thTitle').textContent = '作品收藏';
    el('thFilters').innerHTML = '';
    const rows = workRows();
    const got = rows.reduce((n, r) => n + r.got, 0);
    const total = rows.reduce((n, r) => n + r.total, 0);
    el('thSub').textContent = `已收集 ${got} / ${total} 张 · ${(total ? (got / total) * 100 : 0).toFixed(1)}%`;
    el('thBody').innerHTML = rows
      .map((r) => {
        const pct = r.total ? Math.round((r.got / r.total) * 100) : 0;
        const tiers = r.tiers.map((n, i) => (n ? `<span class="th-tier">${TIERS[i]} ${n}</span>` : '')).join('');
        return `<div class="th-row${r.got === r.total ? ' full' : ''}" data-work="${r.key}" tabindex="0" role="button">
        <div class="th-name">${r.name}${r.wid ? `<i>${r.wid.toUpperCase()}</i>` : ''}</div>
        <div class="th-num"><b>${r.got}</b>/${r.total}</div>
        <div class="th-bar"><i style="width:${pct}%"></i></div>
        ${tiers ? `<div class="th-tiers">${tiers}</div>` : ''}
      </div>`;
      })
      .join('');
  }

  /* ---------------- 作品详情：这个作品有哪些卡 ---------------- */
  const WORK = { key: '', page: 0, size: 60 };

  function workCards(key) {
    return P.pool
      .filter((c) => (c.wid || 'x_' + c.work) === key)
      .map((c) => ({ c, score: Math.round(P.cardScoreOf ? P.cardScoreOf(c) : 0) }))
      .sort((a, b) => b.c.tier - a.c.tier || b.score - a.score || a.c.name.localeCompare(b.c.name, 'zh'));
  }

  function renderWorkCards(key) {
    if (key) WORK.key = key;
    const rows = workCards(WORK.key);
    const owned = ownedCards();
    const got = rows.filter((r) => owned.has(r.c.id)).length;
    const title = rows.length ? rows[0].c.work : WORK.key;
    const pages = Math.max(1, Math.ceil(rows.length / WORK.size));
    WORK.page = Math.max(0, Math.min(WORK.page, pages - 1));
    const from = WORK.page * WORK.size;
    el('thTitle').textContent = '作品符卡';
    el('thSub').textContent = `${title} · 已收集 ${got} / ${rows.length}`;
    el('thFilters').innerHTML =
      '<div class="th-filters"><button type="button" data-work-back="1">← 返回作品列表</button></div>';
    el('thBody').innerHTML =
      rows
        .slice(from, from + WORK.size)
        .map((r) => {
          const c = r.c;
          const mine = owned.has(c.id);
          return (
            '<button type="button" class="th-rank' +
            (mine ? ' mine' : '') +
            '" data-tagcard="' +
            encodeURIComponent(c.id) +
            '">' +
            '<span class="no">' +
            TIERS[c.tier] +
            '</span>' +
            '<span><span class="nm">' +
            (mine ? '★ ' : '') +
            c.name +
            '</span>' +
            '<span class="mt">' +
            c.mode +
            ' · ' +
            c.char +
            '</span></span>' +
            '<span class="sc">' +
            r.score +
            '</span></button>'
          );
        })
        .join('') || '<p class="mt">这个作品还没有卡</p>';
    if (pages > 1) {
      el('thBody').innerHTML +=
        '<div class="th-page">' +
        '<button type="button" data-work-page="-1"' +
        (WORK.page === 0 ? ' disabled' : '') +
        '>上一页</button>' +
        '<span>' +
        (WORK.page + 1) +
        ' / ' +
        pages +
        '</span>' +
        '<button type="button" data-work-page="1"' +
        (WORK.page === pages - 1 ? ' disabled' : '') +
        '>下一页</button>' +
        '</div>';
    }
  }

  /* ---------------- 谱系图鉴 ---------------- */
  const LIN = { filter: 'all', page: 0, size: 48 };

  function linRows() {
    const owned = ownedCards();
    const rows = LINEAGES.map((l) => {
      const got = l.cards.filter((c) => owned.has(c.id)).length;
      return { ...l, got, total: l.cards.length, owned };
    });
    rows.sort((a, b) => b.got / b.total - a.got / a.total || b.got - a.got);
    return rows;
  }

  function renderLineageGrid() {
    el('thTitle').textContent = '谱系图鉴';
    const all = linRows();
    const ownedCount = all.filter((r) => r.got > 0).length;
    const doneCount = all.filter((r) => r.got === r.total).length;
    el('thSub').textContent = `${all.length} 条谱系 · 已收集 ${ownedCount} · 已集齐 ${doneCount}`;

    const shown =
      LIN.filter === 'got'
        ? all.filter((r) => r.got === r.total)
        : LIN.filter === 'miss'
          ? all.filter((r) => r.got < r.total)
          : all;
    const pages = Math.max(1, Math.ceil(shown.length / LIN.size));
    LIN.page = Math.min(LIN.page, pages - 1);
    const slice = shown.slice(LIN.page * LIN.size, (LIN.page + 1) * LIN.size);

    el('thFilters').innerHTML =
      `<div class="th-filters">` +
      [
        ['all', '全部'],
        ['got', '已集齐'],
        ['miss', '未集齐'],
      ]
        .map(
          ([key, label]) =>
            `<button type="button" data-lin-filter="${key}" aria-pressed="${LIN.filter === key}">${label}</button>`,
        )
        .join('') +
      `</div>`;

    el('thBody').innerHTML =
      `<div class="th-grid">` +
      slice
        .map((r) => {
          const cls = r.got === 0 ? 'miss' : r.got === r.total ? 'got full' : 'got';
          return `<button type="button" class="th-cell ${cls}" data-lin="${encodeURIComponent(r.key)}">
        <span class="t">${r.got ? r.title : '???'}</span>
        <span class="c">${r.got} / ${r.total}</span>
        ${r.got === 0 ? '<span class="q">?</span>' : ''}
      </button>`;
        })
        .join('') +
      `</div>` +
      (pages > 1
        ? `<div class="th-page">
        <button type="button" data-lin-page="-1" ${LIN.page === 0 ? 'disabled' : ''}>上一页</button>
        <span>${LIN.page + 1} / ${pages}</span>
        <button type="button" data-lin-page="1" ${LIN.page === pages - 1 ? 'disabled' : ''}>下一页</button>
      </div>`
        : '');
  }

  function renderLineageDetail(key) {
    const lineage = LINEAGES.find((l) => l.key === key);
    if (!lineage) return;
    const owned = ownedCards();
    el('thTitle').textContent = '谱系图鉴';
    el('thSub').textContent =
      `${lineage.title} · ${lineage.cards.filter((c) => owned.has(c.id)).length} / ${lineage.cards.length}`;
    el('thFilters').innerHTML =
      '<div class="th-filters"><button type="button" data-lin-back="1">← 返回谱系</button></div>';
    el('thBody').innerHTML =
      '<div class="th-detail">' +
      lineage.cards
        .map((c) => {
          const has = owned.has(c.id);
          const shot = has
            ? `<img src="${c.img}" alt="" loading="lazy" data-zoom="${c.img}" data-caption="「${c.name}」 ${c.work} · ${c.mode}">`
            : '<span class="ph" aria-hidden="true">?</span>';
          return `<div class="th-ver${has ? '' : ' miss'}">
        ${shot}
        <div><div class="nm">${has ? c.name : '???'}</div>
        <div class="mt">${c.work} · ${c.mode}${c.stage ? ' · ' + c.stage : ''}</div></div>
        <span class="th-badge t${c.tier}">${TIERS[c.tier]}</span>
      </div>`;
        })
        .join('') +
      '</div>';
  }

  /* ---------------- 事件 ---------------- */
  document.addEventListener('click', (e) => {
    const filter = e.target.closest('[data-lin-filter]');
    if (filter) {
      LIN.filter = filter.dataset.linFilter;
      LIN.page = 0;
      renderLineageGrid();
      return;
    }
    const page = e.target.closest('[data-lin-page]');
    if (page) {
      LIN.page += Number(page.dataset.linPage);
      renderLineageGrid();
      return;
    }
    const cell = e.target.closest('[data-lin]');
    if (cell) {
      sfx('cell', 4);
      renderLineageDetail(decodeURIComponent(cell.dataset.lin));
      return;
    }
    const workRow = e.target.closest('[data-work]');
    if (workRow) {
      sfx('cell', 2);
      WORK.page = 0;
      renderWorkCards(workRow.dataset.work);
      return;
    }
    if (e.target.closest('[data-work-back]')) {
      renderWorks();
      return;
    }
    const wp = e.target.closest('[data-work-page]');
    if (wp) {
      WORK.page += Number(wp.dataset.workPage);
      renderWorkCards();
      return;
    }
    const chip = e.target.closest('[data-flt]');
    if (chip) {
      sfx('tick');
      const set = FILTER[chip.dataset.flt];
      const val = chip.dataset.val;
      if (!val) set.clear();
      else if (set.has(val)) set.delete(val);
      else set.add(val);
      FLT.page = 0;
      renderFilterPanel();
      return;
    }
    if (e.target.closest('[data-flt-clear]')) {
      clearFilter();
      FLT.page = 0;
      renderFilterPanel();
      return;
    }
    const rp = e.target.closest('[data-rank-page]');
    if (rp) {
      RANK.page += Number(rp.dataset.rankPage);
      renderTagRanking(RANK.kind, RANK.value, RANK.display);
      return;
    }
    if (e.target.closest('[data-rank-jump]')) {
      const rows = tagCards(RANK.kind, RANK.value);
      const idx = rows.findIndex((r) => r.c.id === RANK.focus);
      if (idx >= 0) {
        RANK.page = Math.floor(idx / RANK.size);
        renderTagRanking(RANK.kind, RANK.value, RANK.display);
      }
      return;
    }
    const fp = e.target.closest('[data-flt-page]');
    if (fp) {
      FLT.page += Number(fp.dataset.fltPage);
      renderFilterPanel();
      return;
    }
    const rank = e.target.closest('[data-tagcard]');
    if (rank) {
      const card = cardById.get(decodeURIComponent(rank.dataset.tagcard));
      if (card) openLightbox(card.img, '「' + card.name + '」 ' + card.work + ' · ' + card.mode);
      return;
    }
    if (e.target.closest('[data-lin-back]')) {
      renderLineageGrid();
    }
  });

  /* ---------------- 点击特性标签看排行 ---------------- */
  document.addEventListener('click', (e) => {
    const lineage = e.target.closest('.th-lineage');
    if (lineage) {
      e.preventDefault();
      openPanel('谱系图鉴', () => renderLineageDetail(decodeURIComponent(lineage.dataset.lin)));
      return;
    }
    const tag = e.target.closest('.ability-tag[data-tag]');
    if (!tag) return;
    const kind = tag.dataset.tag;
    const value = tag.dataset.value;
    if (!kind || !value) return;
    const span = tag.querySelector('span');
    const display = (span && span.textContent) || value;
    e.preventDefault();
    if (kind === 'lineage') {
      e.stopPropagation();
      const pane = document.getElementById('thBinderPane');
      if (pane && !pane.hidden) renderLineageDetail(value);
      else openPanel('谱系图鉴', () => renderLineageDetail(value));
      return;
    }
    e.stopPropagation();
    openPanel('标签排行', () => renderTagRanking(kind, value, display, tag.dataset.card || ''));
  });

  /* ---------------- 卡面谱系按钮 ---------------- */
  const personCard = document.getElementById('personCard');
  if (personCard) {
    new MutationObserver(() => {
      if (!requestAnimationFrame) return;
      requestAnimationFrame(ensureLineageButton);
    }).observe(personCard, { childList: true, subtree: true });
    ensureLineageButton();
  }

  /* ---------------- 点击放大 ---------------- */
  document.addEventListener('click', (e) => {
    const zoom = e.target.closest('[data-zoom]');
    if (zoom) {
      e.preventDefault();
      openLightbox(zoom.dataset.zoom, zoom.dataset.caption || '');
      return;
    }
    const portrait = e.target.closest('#personCard .portrait');
    if (portrait) zoomCard(portrait.closest('#personCard'));
  });

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const active = document.activeElement;
    if (!active || !active.closest || !active.closest('#personCard .portrait')) return;
    e.preventDefault();
    zoomCard(document.getElementById('personCard'));
  });

  function makePortraitZoomable() {
    const cardEl = document.getElementById('personCard');
    if (!cardEl) return;
    const mark = () => {
      const portrait = cardEl.querySelector('.portrait');
      if (portrait && !portrait.hasAttribute('tabindex')) {
        portrait.tabIndex = 0;
        portrait.setAttribute('role', 'button');
        portrait.setAttribute('aria-label', '查看卡面大图');
      }
    };
    mark();
    new MutationObserver(mark).observe(cardEl, { childList: true });
  }

  /* ---------------- 入口 ---------------- */
  /* 主页下方的卡包槽：支持滚轮横向滑动 */
  function enableTrayWheel() {
    const tray = document.querySelector('.tray');
    if (!tray) return;
    tray.addEventListener(
      'wheel',
      (e) => {
        if (e.ctrlKey || e.metaKey) return;
        const d = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
        if (!d) return;
        const max = tray.scrollWidth - tray.clientWidth;
        if (max <= 1) return;
        e.preventDefault();
        tray.scrollLeft = Math.max(0, Math.min(max, tray.scrollLeft + d));
      },
      { passive: false },
    );
  }

  /* ---------------- P 点兑换所 ---------------- */
  const P_CARD_PRICE = [20, 50, 150, 400, 1200];
  const P_PACK_PRICE = { base: 60, rare: 180, superRare: 450, gold: 800, mega: 900, famous: 160, goldFamous: 700 };
  const SHOP_KEY = 'th_shop_v1';
  let pShopBox = null;
  let SHOP = null;

  function packPrice(key) {
    if (P_PACK_PRICE[key]) return P_PACK_PRICE[key];
    const kind = String(key).split(':')[0];
    const base = { w_: 120, f_: 180, r_: 160, s_: 140, d_: 150 }[kind.slice(0, 2)] || 150;
    return base + (kind.endsWith('Rare') ? 140 : 0) + (kind.endsWith('Super') ? 420 : 0);
  }

  function shopLoad() {
    try {
      const raw = JSON.parse(localStorage.getItem(SHOP_KEY) || 'null');
      if (raw && Array.isArray(raw.cards) && Array.isArray(raw.packs)) SHOP = raw;
    } catch (e) {
      /* ignore */
    }
    if (!SHOP) SHOP = { cards: [null, null, null], packs: [null, null, null] };
  }

  function shopSave() {
    try {
      localStorage.setItem(SHOP_KEY, JSON.stringify(SHOP));
    } catch (e) {
      /* ignore */
    }
  }

  function randomUnownedNum() {
    const owned = ownedCards();
    const pool = P.pool.filter((c) => !owned.has(c.id));
    return pool.length ? pool[Math.floor(Math.random() * pool.length)].num : null;
  }

  function randomPackKey() {
    const keys = P.packKeys ? P.packKeys() : [];
    return keys.length ? keys[Math.floor(Math.random() * keys.length)] : null;
  }

  function shopEnsure() {
    shopLoad();
    const owned = ownedCards();
    SHOP.cards = SHOP.cards.map((num) => {
      const card = num != null && P.pool.find((c) => c.num === Number(num));
      return card && !owned.has(card.id) ? card.num : randomUnownedNum();
    });
    SHOP.packs = SHOP.packs.map((key) => key || randomPackKey());
    shopSave();
  }

  function pIcon() {
    return window.TH_P_ART ? '<img class="th-p-ico" src="' + window.TH_P_ART + '" alt="P">' : '<b>P</b>';
  }

  const PACK_KIND = { w: '作品包', f: '势力包', r: '种族包', s: '面数包', d: '难度包' };
  function packLabel(key) {
    const kind = String(key).split(':')[0];
    return PACK_KIND[kind[0]] || '卡包';
  }

  function renderPShop() {
    if (!pShopBox) return;
    shopEnsure();
    const total = P.pPoints ? P.pPoints() : 0;
    const cards = SHOP.cards.map((num) => (num == null ? null : P.pool.find((c) => c.num === Number(num))));
    const packs = SHOP.packs.slice();

    const cardItems = cards
      .map((card, i) => {
        if (!card) return '<div class="th-offer"><div class="nm">没有可兑换的卡</div></div>';
        const price = P_CARD_PRICE[card.tier] || 20;
        const ok = total >= price;
        return (
          '<div class="th-offer">' +
          '<button type="button" class="th-pimg" data-pimg="' +
          card.num +
          '" aria-label="查看大图">' +
          '<img src="' +
          card.img +
          '" alt="" loading="lazy"></button>' +
          '<div class="nm">' +
          card.name +
          '</div>' +
          '<div class="mt">' +
          card.work +
          ' · ' +
          TIERS[card.tier] +
          '</div>' +
          '<button type="button" class="th-buy" data-buy="' +
          card.num +
          '"' +
          (ok ? '' : ' disabled') +
          '>' +
          pIcon() +
          price +
          (ok ? ' 兑换' : ' 不足') +
          '</button>' +
          '</div>'
        );
      })
      .join('');

    const packItems = packs
      .map((key, i) => {
        if (!key) return '<div class="th-offer"><div class="nm">没有可兑换的包</div></div>';
        const price = packPrice(key);
        const ok = total >= price;
        return (
          '<div class="th-offer">' +
          '<div class="th-pthumb-wrap"><canvas class="th-pthumb" data-packkey="' +
          key +
          '" aria-label="卡包"></canvas></div>' +
          '<div class="mt">' +
          packLabel(key) +
          ' · ' +
          (P.packName ? P.packName(key) : '') +
          '</div>' +
          '<button type="button" class="th-buy" data-pbuy="' +
          i +
          '"' +
          (ok ? '' : ' disabled') +
          '>' +
          pIcon() +
          price +
          (ok ? ' 兑换' : ' 不足') +
          '</button>' +
          '</div>'
        );
      })
      .join('');

    pShopBox.innerHTML =
      '<div class="th-pshop-head"><h3>P点兑换所</h3>' +
      '<span class="th-p-bal">' +
      pIcon() +
      '<b>' +
      total +
      '</b></span></div>' +
      '<h4 class="th-pshop-sub">符卡兑换</h4><div class="th-pshop-grid">' +
      cardItems +
      '</div>' +
      '<h4 class="th-pshop-sub">卡包兑换</h4><div class="th-pshop-grid">' +
      packItems +
      '</div>' +
      '<p class="th-pshop-tip">重复抽到的符卡折算 P 点（N 1 / R 2 / SR 5 / SSR 20 / UR 100）。' +
      '兑换后这一格会立刻刷新；已经拥有的卡也会自动换掉。点卡图可以看大图。</p>';

    pShopBox.querySelectorAll('canvas[data-packkey]').forEach((canvas, i) => {
      try {
        if (window.__mountMiniPack) {
          window.__mountMiniPack(canvas, canvas.dataset.packkey + ':1', i * 1.3, i % 2 ? 0.06 : -0.06);
        }
      } catch (e) {
        /* ignore */
      }
    });
  }

  function mountPShop() {
    const view = document.getElementById('marketView');
    if (!view || pShopBox) return;
    pShopBox = document.createElement('section');
    pShopBox.id = 'thPShop';
    view.appendChild(pShopBox);
    renderPShop();
  }

  function pToast(text) {
    let node = document.getElementById('thToast');
    if (!node) {
      node = document.createElement('div');
      node.id = 'thToast';
      node.className = 'th-toast';
      document.body.appendChild(node);
    }
    node.textContent = text;
    node.classList.add('on');
    clearTimeout(pToast.timer);
    pToast.timer = setTimeout(() => node.classList.remove('on'), 2200);
  }

  function queueGrant(item) {
    try {
      const pending = JSON.parse(sessionStorage.getItem('th_pending') || '{}');
      pending.cards = (pending.cards || []).concat(item.cards || []);
      pending.packs = (pending.packs || []).concat(item.packs || []);
      sessionStorage.setItem('th_pending', JSON.stringify(pending));
    } catch (e) {
      /* ignore */
    }
  }

  function buyCard(num) {
    const card = P.pool.find((c) => c.num === Number(num));
    if (!card) return;
    if (ownedCards().has(card.id)) {
      pToast('已经拥有这张符卡');
      return;
    }
    const price = P_CARD_PRICE[card.tier] || 20;
    if (!P.spendPPoints(price)) {
      pToast('P 点不足，再撕几包吧');
      return;
    }
    try {
      const raw = JSON.parse(localStorage.getItem(STORE) || '{}');
      raw.keys = [...(raw.keys || []), card.num + ':0'];
      localStorage.setItem(STORE, JSON.stringify(raw));
    } catch (e) {
      /* ignore */
    }
    const idx = SHOP.cards.findIndex((n) => Number(n) === card.num);
    if (idx >= 0) SHOP.cards[idx] = randomUnownedNum();
    shopSave();
    queueGrant({ cards: [card.num] });
    pToast('已兑换：' + card.name + ' · 回主页时入库');
    renderPShop();
  }

  function buyPack(index) {
    const key = SHOP.packs[index];
    if (!key) return;
    const price = packPrice(key);
    if (!P.spendPPoints(price)) {
      pToast('P 点不足，再撕几包吧');
      return;
    }
    const full = String(key).includes(':') ? key : key + ':1';
    if (window.__grantPack) {
      window.__grantPack(full);
    } else {
      try {
        const raw = JSON.parse(localStorage.getItem(STORE) || '{}');
        raw.packs = raw.packs || {};
        raw.packs[full] = (raw.packs[full] || 0) + 1;
        localStorage.setItem(STORE, JSON.stringify(raw));
      } catch (e) {
        /* ignore */
      }
    }
    SHOP.packs[index] = randomPackKey();
    shopSave();
    pToast('已兑换：' + (P.packName ? P.packName(key) : key) + '，已放入卡包');
    renderPShop();
  }

  /* ---------------- 图鉴内嵌页 ---------------- */
  let binderPane = null;

  function ensureBinderPane() {
    if (binderPane) return binderPane;
    const view = document.getElementById('binderView');
    if (!view) return null;
    binderPane = document.createElement('div');
    binderPane.id = 'thBinderPane';
    binderPane.hidden = true;
    binderPane.innerHTML =
      '<div class="th-pane-head"><h3 id="thBTitle"></h3><p id="thBSub"></p></div>' +
      '<div id="thBFilters"></div><div id="thBBody"></div>';
    view.appendChild(binderPane);
    return binderPane;
  }

  const sfx = (kind, tier) => {
    try {
      if (window.__sfx) window.__sfx(kind, tier || 0);
    } catch (e) {
      /* ignore */
    }
  };

  function setBinderMode(mode) {
    sfx('nav');
    if (panel && !panel.hidden) closePanel();
    const pane = ensureBinderPane();
    if (!pane) return;
    const on = !!mode;
    SURFACE = on ? 'inline' : 'dialog';
    pane.hidden = !on;
    const view = document.getElementById('binderView');
    if (view) view.classList.toggle('th-inline', on);

    document.querySelectorAll('#binderView .th-tab').forEach((b) => {
      const active = on && b.dataset.mode === mode;
      b.classList.toggle('on', active);
      b.style.setProperty('background', active ? '#2b2233' : '#fffdf7', 'important');
      b.style.setProperty('color', active ? '#f6eedd' : '#6f6553', 'important');
      b.style.setProperty('border-color', active ? '#2b2233' : 'rgba(120,105,80,.28)', 'important');
      b.style.setProperty('box-shadow', 'none', 'important');
    });
    if (!on) return;
    const filters = document.getElementById('thBFilters');
    const body = document.getElementById('thBBody');
    if (filters) filters.innerHTML = '';
    if (body) body.innerHTML = '';
    if (mode === 'works') renderWorks();
    else if (mode === 'lin') {
      LIN.page = 0;
      renderLineageGrid();
    } else if (mode === 'filter') {
      FLT.page = 0;
      renderFilterPanel();
    }
  }

  function mount() {
    injectStyle();
    document.body.appendChild(panel);
    document.body.appendChild(lightbox);
    makePortraitZoomable();
    enableTrayWheel();
    const tabs = document.querySelector('#binderView .binder-tabs');
    if (!tabs || el('thWorksTab')) return;

    const worksBtn = document.createElement('button');
    worksBtn.id = 'thWorksTab';
    worksBtn.className = 'th-tab';
    worksBtn.type = 'button';
    worksBtn.textContent = '作品';
    worksBtn.dataset.mode = 'works';
    worksBtn.addEventListener('click', () => setBinderMode('works'));

    const linBtn = document.createElement('button');
    linBtn.id = 'thLineageTab';
    linBtn.className = 'th-tab';
    linBtn.type = 'button';
    linBtn.textContent = '谱系';
    linBtn.dataset.mode = 'lin';
    linBtn.addEventListener('click', () => setBinderMode('lin'));

    const filterBtn = document.createElement('button');
    filterBtn.id = 'thFilterTab';
    filterBtn.className = 'th-tab';
    filterBtn.type = 'button';
    filterBtn.textContent = '筛选';
    filterBtn.dataset.mode = 'filter';
    filterBtn.addEventListener('click', () => setBinderMode('filter'));

    ['allTab', 'favoritesTab'].forEach((id) => {
      const node = document.getElementById(id);
      if (node) node.addEventListener('click', () => setBinderMode(null));
    });

    {
      const view = document.getElementById('binderView');
      if (view) {
        const resetInlineIfHidden = () => {
          if (SURFACE !== 'inline') return;
          if (view.offsetParent === null) setBinderMode(null);
        };
        new MutationObserver(resetInlineIfHidden).observe(view, {
          attributes: true,
          attributeFilter: ['style', 'class', 'hidden'],
        });
      }
    }

    {
      const home = document.getElementById('homeButton');
      if (home)
        home.addEventListener('click', () => {
          let pending = null;
          try {
            pending = JSON.parse(sessionStorage.getItem('th_pending') || 'null');
          } catch (e) {
            /* ignore */
          }
          if (!pending) return;
          location.href = location.pathname + '?pending=1';
        });
    }

    /* 说明、分享、礼物：不走原版那套 */
    const GIFT_ALPHABET = '0123456789abcdefghijklmnopqrstuvwxyz';

    function b36(n) {
      let out = '';
      let v = Math.max(0, Math.floor(n));
      do {
        out = GIFT_ALPHABET[v % 36] + out;
        v = Math.floor(v / 36);
      } while (v > 0);
      return out;
    }

    function giftCode(num) {
      const check = (num * 31 + 7) % 1296;
      return 'TH-' + b36(num).toUpperCase() + '-' + b36(check).toUpperCase().padStart(2, '0');
    }

    function parseGift(code) {
      const m = String(code || '')
        .trim()
        .toUpperCase()
        .match(/^TH-([0-9A-Z]+)-([0-9A-Z]{2})$/);
      if (!m) return null;
      const num = parseInt(m[1], 36);
      const check = parseInt(m[2], 36);
      if (!Number.isFinite(num) || (num * 31 + 7) % 1296 !== check) return null;
      return P.pool.find((c) => c.num === num) || null;
    }

    function renderAbout() {
      el('thTitle').textContent = '说明';
      el('thSub').textContent = '幻想乡符卡录 · 玩法';
      el('thFilters').innerHTML = '';
      el('thBody').innerHTML =
        '<div class="th-about">' +
        '<p><b>撕包</b>：主页点卡包或向右拖动封口，一包一张符卡。</p>' +
        '<p><b>稀有度</b>：EASY/NORMAL 出 N/R，EXTRA 起 SR，HARD 出 SSR，LUNATIC 出 UR；' +
        '等级越高，普通包的稀有度越好，另有 R/SR 连续未出补偿与 100 包 UR 保底。</p>' +
        '<p><b>P 点</b>：重复符卡按稀有度折算（1/2/5/20/100），在市场兑换所换符卡或卡包。</p>' +
        '<p><b>图鉴</b>：按作品、谱系、筛选三种方式查看；谱系是同一张符卡的历代版本。</p>' +
        '<p><b>标签</b>：类型 / 使用者 / 势力 / 种族，标签等级独立计算，点标签看排行。</p>' +
        '<p><b>存档</b>：本作使用独立存档，不影响其他版本。</p>' +
        '</div>';
    }

    function renderShare() {
      const id = P.lastCard ? P.lastCard() : '';
      const card = P.pool.find((c) => c.id === id);
      el('thTitle').textContent = '分享';
      el('thSub').textContent = card ? card.name : '';
      el('thFilters').innerHTML = '';
      el('thBody').innerHTML = card
        ? '<div class="th-about"><p>把下面的代码发给朋友，TA 在市场或个人入口的礼物里粘贴即可领取。</p>' +
          '<p class="th-code">' +
          giftCode(card.num) +
          '</p>' +
          '<button type="button" class="th-copy" data-copy="' +
          giftCode(card.num) +
          '">复制代码</button>' +
          '<p>分享不会失去这张卡。</p></div>'
        : '<p class="mt">先开一张卡再来分享。</p>';
    }

    function renderGift() {
      el('thTitle').textContent = '礼物';
      el('thSub').textContent = '输入朋友给的代码';
      el('thFilters').innerHTML = '';
      el('thBody').innerHTML =
        '<div class="th-about"><input id="thGiftInput" class="th-gift-input" placeholder="TH-XXXX-XX" autocomplete="off">' +
        '<button type="button" class="th-copy" id="thGiftClaim">领取</button>' +
        '<p id="thGiftMsg" class="mt"></p></div>';
      const btn = document.getElementById('thGiftClaim');
      const input = document.getElementById('thGiftInput');
      const msg = document.getElementById('thGiftMsg');
      btn.addEventListener('click', () => {
        const card = parseGift(input.value);
        if (!card) {
          msg.textContent = '代码不对';
          return;
        }
        if (ownedCards().has(card.id)) {
          msg.textContent = '已经拥有这张符卡';
          return;
        }
        location.href = location.pathname + '?grantcard=' + card.num;
      });
    }

    function mountPanels() {
      const about = document.getElementById('aboutButton');
      if (about)
        about.addEventListener(
          'click',
          (e) => {
            e.stopImmediatePropagation();
            e.preventDefault();
            openPanel('说明', renderAbout);
          },
          true,
        );
      const share = document.getElementById('shareButton');
      if (share) {
        if (!share.textContent.trim()) {
          share.innerHTML =
            '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8.5" y="3.5" width="11" height="15" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M5.5 7.5v11a2 2 0 0 0 2 2h8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg><span>分享</span>';
        }
        share.addEventListener(
          'click',
          (e) => {
            e.stopImmediatePropagation();
            e.preventDefault();
            openPanel('分享', renderShare);
          },
          true,
        );
      }
      const gift = document.getElementById('giftButton');
      if (gift && !gift.textContent.trim()) gift.innerHTML = '<span class="gift-color-icon">✿</span><span>礼物</span>';
      if (gift)
        gift.addEventListener(
          'click',
          (e) => {
            e.stopImmediatePropagation();
            e.preventDefault();
            openPanel('礼物', renderGift);
          },
          true,
        );
      const market = document.getElementById('marketButton');
      if (market)
        market.addEventListener('click', () => {
          setTimeout(() => {
            try {
              window.__refreshMiniPacks && window.__refreshMiniPacks();
              window.__repaintPacks && window.__repaintPacks();
            } catch (err) {
              /* ignore */
            }
          }, 350);
        });
      document.addEventListener('click', (e) => {
        const copy = e.target.closest('[data-copy]');
        if (!copy) return;
        const text = copy.dataset.copy;
        try {
          navigator.clipboard.writeText(text);
          copy.textContent = '已复制';
        } catch (err) {
          /* ignore */
        }
      });
    }

    mountPShop();
    mountPanels();
    document.addEventListener('click', (e) => {
      const buy = e.target.closest('[data-buy]');
      if (buy) {
        e.preventDefault();
        buyCard(buy.dataset.buy);
        return;
      }
      const pbuy = e.target.closest('[data-pbuy]');
      if (pbuy) {
        e.preventDefault();
        buyPack(Number(pbuy.dataset.pbuy));
        return;
      }
      const pimg = e.target.closest('[data-pimg]');
      if (pimg) {
        e.preventDefault();
        const card = P.pool.find((c) => c.num === Number(pimg.dataset.pimg));
        if (card) openLightbox(card.img, '「' + card.name + '」 ' + card.work + ' · ' + card.mode);
      }
    });
    window.addEventListener('th-p-award', (e) => {
      pToast('重复符卡 +' + e.detail.n + ' P点');
      renderPShop();
    });
    window.addEventListener('th-p-change', () => renderPShop());
    window.addEventListener('th-draw', () => setTimeout(renderPShop, 80));

    tabs.appendChild(worksBtn);
    tabs.appendChild(linBtn);
    tabs.appendChild(filterBtn);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();

  // 调试入口
  const qs = location.search;
  const clickMatch = qs.match(/[?&]click=([\w]+)/);
  if (clickMatch)
    setTimeout(() => {
      const b = document.getElementById(clickMatch[1]);
      if (b) b.click();
    }, 2600);

  if (/[?&]giveall/.test(qs)) {
    try {
      const raw = JSON.parse(localStorage.getItem(STORE) || '{}');
      const keys = new Set(raw.keys || []);
      P.pool.forEach((c) => keys.add(c.num + ':0'));
      raw.keys = [...keys];
      raw.level = Math.max(raw.level || 1, 12);
      localStorage.setItem(STORE, JSON.stringify(raw));
    } catch (e) {
      /* ignore */
    }
  }
  if (/[?&]give/.test(qs)) {
    try {
      const raw = JSON.parse(localStorage.getItem(STORE) || '{}');
      const keys = new Set(raw.keys || []);
      P.pool
        .filter((c, i) => i % 7 === 0)
        .slice(0, 120)
        .forEach((c) => keys.add(c.num + ':0'));
      raw.keys = [...keys];
      raw.level = Math.max(raw.level || 1, 12);
      localStorage.setItem(STORE, JSON.stringify(raw));
    } catch (e) {
      /* ignore */
    }
  }
  if (/[?&]filter/.test(qs))
    setTimeout(() => {
      clearFilter();
      FLT.page = 0;
      openPanel('筛选符卡', renderFilterPanel);
    }, 2200);
  if (/[?&]buypack/.test(qs))
    setTimeout(() => {
      const btn = document.querySelector('[data-pbuy]');
      if (btn && !btn.disabled) btn.click();
    }, 5200);
  if (/[?&]lininline/.test(qs)) {
    setTimeout(() => document.getElementById('thLineageTab').click(), 2000);
    setTimeout(() => {
      const c = document.querySelector('[data-lin]');
      if (c) c.click();
    }, 3000);
    setTimeout(() => document.getElementById('thWorksTab').click(), 4200);
  }
  {
    const m = qs.match(/[?&]cur=([\w]+)/);
    if (m && !sessionStorage.getItem('th_cur_done')) {
      sessionStorage.setItem('th_cur_done', '1');
      setTimeout(() => {
        try {
          const raw = JSON.parse(localStorage.getItem(STORE) || '{}');
          raw.packs = raw.packs || {};
          const key = m[1] + ':1';
          raw.packs[key] = (raw.packs[key] || 0) + 1;
          raw.currentPack = key;
          localStorage.setItem(STORE, JSON.stringify(raw));
          location.href = location.pathname;
        } catch (e) {
          /* ignore */
        }
      }, 1200);
    }
  }
  if (/[?&]workback/.test(qs)) {
    setTimeout(() => document.getElementById('thWorksTab').click(), 2000);
    setTimeout(() => {
      const r = document.querySelector('[data-work]');
      if (r) r.click();
    }, 3000);
    setTimeout(() => {
      const b = document.querySelector('[data-work-back]');
      if (b) b.click();
    }, 4200);
  }
  if (/[?&]works/.test(qs)) setTimeout(() => openPanel('作品收藏', renderWorks), 2200);
  if (/[?&]lin/.test(qs)) setTimeout(() => openPanel('谱系图鉴', renderLineageGrid), 2200);
  if (/[?&]audit/.test(qs))
    setTimeout(() => {
      const rows = P.packAudit().sort((a, b) => a.ok - b.ok || a.kind.localeCompare(b.kind));
      const bad = rows.filter((r) => !r.ok);
      const pool = P.pool;
      const noWid = pool.filter((c) => !c.wid).length;
      const noImg = pool.filter((c) => !c.img).length;
      const noids = new Set(pool.map((c) => c.noid));
      const head =
        '<div style="padding:14px 18px;color:#fff;font:13px/1.7 monospace;background:#17141f">' +
        '卡片 ' +
        pool.length +
        ' · 缺 wid ' +
        noWid +
        ' · 缺图 ' +
        noImg +
        ' · 编号唯一 ' +
        (noids.size === pool.length ? '是' : '否') +
        ' · 卡包 ' +
        rows.length +
        ' · 异常 ' +
        bad.length +
        '</div>';
      const table =
        '<table style="width:100%;border-collapse:collapse;color:#e8e2d6;font:12px monospace">' +
        '<tr style="color:#9f968a"><th align=left>包</th><th>卡池</th><th>可出</th><th>下限</th><th align=left>档位</th><th>状态</th></tr>' +
        rows
          .map(
            (r) =>
              '<tr style="border-top:1px solid #2a2632">' +
              '<td>' +
              r.kind +
              ' · ' +
              r.name +
              '</td>' +
              '<td align=center>' +
              r.size +
              '</td><td align=center>' +
              r.eligible +
              '</td>' +
              '<td align=center>' +
              r.min +
              '</td><td>' +
              r.tiers.join(',') +
              '</td>' +
              '<td align=center style="color:' +
              (r.ok ? '#7ee29a' : '#ff7a8a') +
              '">' +
              (r.ok ? 'OK' : '空池') +
              '</td></tr>',
          )
          .join('') +
        '</table>';
      const wrap = document.createElement('div');
      wrap.style.cssText = 'position:fixed;inset:0;z-index:9700;background:#0f0d16;overflow:auto';
      wrap.innerHTML = head + table;
      document.body.appendChild(wrap);
    }, 1500);
  if (/[?&]packs/.test(qs))
    setTimeout(() => {
      const keys = [
        'rare',
        'superRare',
        'gold',
        'mega',
        'famous',
        'goldFamous',
        'base',
        ...Object.keys(P.WORKS).map((w) => 'w_' + w),
        ...Object.keys(P.WORKS).map((w) => 'w_' + w + 'Rare'),
        'r_0',
        'r_1',
        'r_2',
        'f_0',
        'f_0Rare',
        'f_0Super',
        's_0',
        's_7',
        'd_0',
        'd_4',
      ];
      const wrap = document.createElement('div');
      wrap.style.cssText =
        'position:fixed;inset:0;z-index:9600;background:#12101a;display:grid;grid-template-columns:repeat(6,1fr);gap:10px;padding:14px;overflow:auto';
      keys.forEach((k) => {
        const c = document.createElement('canvas');
        c.width = 312;
        c.height = 450;
        c.style.width = '100%';
        P.packLabel(c, false, false, k);
        const cap = document.createElement('div');
        cap.style.cssText = 'color:#fff;font:11px monospace';
        cap.textContent = k;
        wrap.appendChild(c);
        wrap.appendChild(cap);
      });
      document.body.appendChild(wrap);
    }, 1500);
  if (/[?&]lindetail/.test(qs))
    setTimeout(() => {
      const c = document.querySelector('.th-cell');
      if (c) c.click();
    }, 2800);
  if (/[?&]tagrank/.test(qs))
    setTimeout(() => {
      const b = document.querySelector('#personCard .ability-tag');
      if (b) b.click();
    }, 7200);
  if (/[?&]zoom/.test(qs))
    setTimeout(() => {
      const p = document.querySelector('#personCard .portrait');
      if (p) p.click();
    }, 7500);
})();
