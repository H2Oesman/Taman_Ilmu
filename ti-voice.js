/* Taman Ilmu — voice commands for every page (Indonesian & English).
   A 🎤 button sits at the bottom-left. Tap it (on a computer, or rest the cursor on it) and say a command:
   scroll up/down, top/bottom, back to main, next/previous, language, dark mode, transliteration,
   translation, open/choose anything shown on the page, choose answer A–E, search …
   Say "bantuan" / "help" for the list. Speech is processed by the browser's speech service. */
(function () {
  if (window.__tiVoice) return; window.__tiVoice = true;
  const VER = 'v11';                                   // shown in the help list, to tell which copy a browser is running
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) return;                                   // e.g. Firefox: no button at all
  const HUB = 'https://h2oesman.github.io/Taman_Ilmu/';
  const T0 = Date.now(), LOG = [];
  const lg = m => { LOG.push(((Date.now() - T0) / 1000).toFixed(1) + 's ' + m); if (LOG.length > 20) LOG.shift(); };
  try { ['start', 'stop', 'abort'].forEach(k => { const o = SR.prototype[k]; if (typeof o !== 'function') return;
    SR.prototype[k] = function () { lg(k + (this.__ti ? '' : '(page)')); return o.apply(this, arguments); }; }); } catch (e) {}
  const IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (/(^|[?&#])(novoice|nomic)\b/i.test(location.search + location.hash)) return;

  /* ---------- language of the page as it is shown now ---------- */
  function isEn() {
    const b = document.body;
    if (b.classList.contains('en')) return true;
    const ec = document.getElementById('english-content');
    if (ec) return !ec.classList.contains('hidden') && ec.style.display !== 'none';
    return (document.documentElement.lang || '').toLowerCase().startsWith('en');
  }
  const T = {
    id: {
      btn: 'Perintah suara — ketuk lalu ucapkan perintah (di komputer cukup arahkan kursor). Ucapkan “bantuan” untuk daftar perintah.',
      listen: '🎤 Mendengarkan… ucapkan perintah', nothing: 'Tidak terdengar — coba lagi', unknown: 'Perintah tidak dikenali:',
      bad: 'Kata itu tidak diterima di sini.', denied: 'Mikrofon tidak diizinkan. Izinkan mikrofon di pengaturan browser.',
      done: '✓', already: 'Sudah', up: 'Gulir ke atas', down: 'Gulir ke bawah', top: 'Ke paling atas', bottom: 'Ke paling bawah',
      home: 'Ke halaman utama', hub: 'Ke Taman Ilmu', back: 'Kembali', next: 'Berikutnya', prev: 'Sebelumnya', stop: 'Audio dihentikan',
      search: 'Cari:', noSearch: 'Halaman ini tidak punya kotak pencarian.', choice: 'Pilihan', noChoice: 'Pilihan tidak ditemukan:',
      close: 'Tutup', speed: 'Kecepatan', section: 'Bagian', noSection: 'Bagian tidak ditemukan:', sub: 'Subbagian', noSub: 'Subbagian tidak ditemukan di bagian ini:', item: 'Nomor', ayah: 'Ayat', q: 'Soal', step: 'Langkah', noItem: 'Nomor itu tidak ada di bagian ini:',
      helpTitle: 'Perintah suara (' + VER + ')',
      help: ['“turun” / “naik” — gulir satu layar', '“paling atas” / “paling bawah”', '“halaman utama” · “Taman Ilmu” · “kembali”',
        '“berikutnya” / “sebelumnya”', '“bahasa Inggris” / “bahasa Indonesia”', '“mode gelap” / “mode terang”',
        '“transliterasi” · “terjemahan” · “kecepatan 1,5”', '“pilih B” — jawaban kuis', '“cari Yasin” — isi kotak pencarian',
        '“bagian 3” / “ke bagian ketiga” — lompat ke bagian bernomor', '“subbagian 2” · “subbagian berikutnya” · “bagian 3.2” — bagian kecil di dalam bagian ini', '“nomor 5” · “ayat 7” · “soal 3” · “langkah 2” · “nomor berikutnya” — butir bernomor di bagian ini', '“stop” — hentikan audio', 'atau sebut nama tombol / tautan yang terlihat, mis. “uji hafalan”, “Al-Fatihah”'],
    },
    en: {
      btn: 'Voice commands — tap, then say a command (on a computer just rest the cursor here). Say “help” for the list.',
      listen: '🎤 Listening… say a command', nothing: 'Nothing heard — try again', unknown: 'Command not recognised:',
      bad: 'That word is not accepted here.', denied: 'Microphone not allowed. Allow it in the browser settings.',
      done: '✓', already: 'Already', up: 'Scrolled up', down: 'Scrolled down', top: 'To the top', bottom: 'To the bottom',
      home: 'To the main page', hub: 'To the Garden of Knowledge', back: 'Back', next: 'Next', prev: 'Previous', stop: 'Audio stopped',
      search: 'Search:', noSearch: 'This page has no search box.', choice: 'Choice', noChoice: 'Choice not found:',
      close: 'Close', speed: 'Speed', section: 'Section', noSection: 'Section not found:', sub: 'Subsection', noSub: 'No such subsection in this section:', item: 'Item', ayah: 'Verse', q: 'Question', step: 'Step', noItem: 'No such numbered item in this section:',
      helpTitle: 'Voice commands (' + VER + ')',
      help: ['“scroll down” / “scroll up” — one screen', '“top” / “bottom”', '“main page” · “Garden of Knowledge” · “go back”',
        '“next” / “previous”', '“English” / “Indonesian”', '“dark mode” / “light mode”',
        '“transliteration” · “translation” · “speed 1.5”', '“choose B” — quiz answer', '“search Yasin” — fills the search box',
        '“section 3” / “go to the third section” — jump to a numbered section', '“subsection 2” · “next subsection” · “section 3.2” — parts inside the current section', '“item 5” · “verse 7” · “question 3” · “step 2” · “next item” — numbered items in this section', '“stop” — stop the audio', 'or say the name of any button / link you can see, e.g. “test memorisation”, “Al-Fatihah”'],
    },
  };
  const L = () => T[isEn() ? 'en' : 'id'];

  /* ---------- words not accepted (English & Indonesian); browsers also mask rude words with asterisks ---------- */
  const BAD = ['fuck','fucking','fucker','motherfucker','shit','bullshit','bitch','bastard','asshole','arsehole','dick','dickhead','cock','cunt','pussy','prick','twat','wanker','slut','whore','nigger','nigga','faggot','fag','retard','porn','porno','sex','sexy','nude','naked','boobs','tits','penis','vagina','damn','goddamn','crap','piss','blowjob','dildo',
    'anjing','anjir','anjay','bangsat','babi','kontol','memek','ngentot','entot','jancok','jancuk','cuk','asu','bajingan','brengsek','keparat','kampret','tai','tahi','taik','goblok','goblog','tolol','bego','idiot','bodoh','sinting','pelacur','lonte','perek','sundal','jablay','pantek','puki','pepek','bokep','cabul','mesum','telanjang','monyet','kunyuk','sialan'];
  const BAD_RE = new RegExp('(^|[^a-z])(' + BAD.join('|') + ')(?=$|[^a-z])', 'i');
  const isBad = t => !!t && (/\w\*+|\*{2,}/.test(t) || BAD_RE.test(t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')));

  /* ---------- text helpers ---------- */
  const norm = t => (t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/['‘’`ʿʾ]/g, '').replace(/[^a-z0-9\u0621-\u064a.,]+/g, ' ').replace(/\s+/g, ' ').trim();
  const UNITS = { nol:0, kosong:0, satu:1, dua:2, tiga:3, empat:4, lima:5, enam:6, tujuh:7, delapan:8, sembilan:9, sepuluh:10, sebelas:11, seratus:100,
    zero:0, one:1, two:2, three:3, four:4, five:5, six:6, seven:7, eight:8, nine:9, ten:10, eleven:11, twelve:12, thirteen:13, fourteen:14, fifteen:15,
    sixteen:16, seventeen:17, eighteen:18, nineteen:19, twenty:20, thirty:30, forty:40, fifty:50, sixty:60, seventy:70, eighty:80, ninety:90 };
  function wordsToNum(t) {                          // "seratus dua belas" / "one hundred twelve" → 112; "satu koma lima" → 1.5
    const toks = t.split(' '), out = []; let total = 0, cur = 0, any = false, frac = null;
    const flush = () => { if (any) out.push(String(total + cur) + (frac !== null ? '.' + frac : '')); total = cur = 0; any = false; frac = null; };
    for (let i = 0; i < toks.length; i++) { const w = toks[i];
      if ((w === 'koma' || w === 'point') && any && toks[i + 1] in UNITS) { frac = UNITS[toks[++i]]; continue; }
      if (w in UNITS) { if (w === 'seratus') total += 100; else cur += UNITS[w]; any = true; }
      else if (any && w === 'belas') cur += 10;
      else if (any && w === 'puluh') cur *= 10;
      else if (any && (w === 'ratus' || w === 'hundred')) { total += (cur || 1) * 100; cur = 0; }
      else { flush(); out.push(w); } }
    flush(); return out.join(' ').replace(/(\d),(\d)/g, '$1.$2');
  }
  function simil(a, b) { if (!a.length || !b.length) return 0; let p = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; }
    return 1 - p[b.length] / Math.max(a.length, b.length); }

  /* ---------- UI ---------- */
  const css = document.createElement('style');
  css.textContent = `
  #tiVoiceBtn{position:fixed;left:14px;bottom:14px;z-index:2147483000;width:46px;height:46px;border-radius:50%;border:1px solid rgba(0,0,0,.15);
    background:#0f6b4f;color:#fff;font-size:20px;line-height:1;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.25);display:flex;align-items:center;justify-content:center;padding:0;opacity:.85}
  #tiVoiceBtn:hover,#tiVoiceBtn:focus-visible{opacity:1} #tiVoiceBtn:focus-visible{outline:3px solid #e0b956;outline-offset:2px}
  #tiVoiceBtn.arm{outline:2px dotted #d9534f;outline-offset:3px}
  #tiVoiceBtn.on{background:#d9534f;opacity:1;animation:tiVPulse 1s ease-in-out infinite}
  @keyframes tiVPulse{50%{transform:scale(1.12)}} @media (prefers-reduced-motion:reduce){#tiVoiceBtn.on{animation:none}}
  #tiVoiceToast{position:fixed;left:14px;bottom:70px;z-index:2147483000;max-width:min(420px,calc(100vw - 28px));background:#17201c;color:#e7ece9;
    border-radius:12px;padding:9px 13px;font:14px/1.4 system-ui,-apple-system,"Segoe UI",sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.3);display:none}
  #tiVoiceToast.show{display:block} #tiVoiceToast b{color:#e0b956} #tiVoiceToast ul{margin:6px 0 0;padding-left:18px} #tiVoiceToast li{margin:2px 0}
  #tiVoiceToast .x{float:right;margin-left:10px;cursor:pointer;opacity:.7;background:none;border:0;color:inherit;font-size:16px}
  .ti-voice-hit{outline:3px solid #e0b956!important;outline-offset:2px;transition:outline-color .6s}
  @media print{#tiVoiceBtn,#tiVoiceToast{display:none!important}}`;
  document.head.appendChild(css);
  const btn = document.createElement('button'); btn.id = 'tiVoiceBtn'; btn.type = 'button'; btn.textContent = '🎤';
  const toast = document.createElement('div'); toast.id = 'tiVoiceToast'; toast.setAttribute('aria-live', 'polite');
  document.body.appendChild(btn); document.body.appendChild(toast);
  /* keep clear of the page's own buttons in the bottom-left corner */
  function place() {
    // iPhone/iPad Safari draws its address bar over the bottom of the page, so start higher there
    let lift = IOS ? 96 : 14;
    const vv = window.visualViewport; if (vv) lift += Math.max(0, Math.round(innerHeight - (vv.height + vv.offsetTop)));
    let moved = true, guard = 0;
    while (moved && guard++ < 8 && lift < innerHeight * .6) { moved = false;
      document.querySelectorAll('body *').forEach(e => { if (e === btn || e === toast || btn.contains(e)) return;
        const s = getComputedStyle(e); if (s.position !== 'fixed' && s.position !== 'sticky') return; if (s.display === 'none' || s.visibility === 'hidden') return;
        const r = e.getBoundingClientRect(); if (r.width < 4 || r.height < 4 || r.width > innerWidth * .6 || r.left > 70) return;
        const myTop = innerHeight - lift - 46, myBottom = innerHeight - lift;
        if (r.top < myBottom + 6 && r.bottom > myTop - 6) { lift = Math.round(innerHeight - r.top + 8); moved = true; } }); }
    btn.style.bottom = `calc(env(safe-area-inset-bottom, 0px) + ${lift}px)`;
    toast.style.bottom = `calc(env(safe-area-inset-bottom, 0px) + ${lift + 56}px)`;
  }
  setTimeout(place, 600); setTimeout(place, 2000); addEventListener('resize', () => setTimeout(place, 200)); if (window.visualViewport) visualViewport.addEventListener('resize', () => setTimeout(place, 200));
  const setBtnLabel = () => { btn.title = L().btn; btn.setAttribute('aria-label', L().btn); };
  setBtnLabel(); new MutationObserver(setBtnLabel).observe(document.body, { attributes: true, attributeFilter: ['class'], subtree: false });
  document.addEventListener('click', () => setTimeout(setBtnLabel, 50), true);
  let toastT = null;
  function say(html, ms) { toast.innerHTML = html; toast.classList.add('show'); clearTimeout(toastT); if (ms !== 0) toastT = setTimeout(() => toast.classList.remove('show'), ms || 3500); }
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function showHelp() { const M = L(); say(`<button class="x" type="button" aria-label="${M.close}">×</button><b>${M.helpTitle}</b><ul>${M.help.map(h => `<li>${esc(h)}</li>`).join('')}</ul>`, 20000);
    toast.querySelector('.x').onclick = () => toast.classList.remove('show'); }
  function flash(el) { el.classList.add('ti-voice-hit'); setTimeout(() => el.classList.remove('ti-voice-hit'), 1400); }

  /* ---------- what can be clicked, and how it is called ---------- */
  const visible = el => { if (!el.isConnected || el.closest('#tiVoiceBtn,#tiVoiceToast')) return false; const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return false; const s = getComputedStyle(el); return s.visibility !== 'hidden' && s.display !== 'none' && el.offsetParent !== null || s.position === 'fixed'; };
  const inView = el => { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; };
  function nameOf(el) {
    let t = [el.getAttribute('aria-label'), el.getAttribute('title'), el.dataset && (el.dataset.title || el.dataset.k)].filter(Boolean).join(' ');
    if (el.tagName === 'INPUT' && el.id) { const lb = document.querySelector(`label[for="${CSS.escape(el.id)}"]`); if (lb) t += ' ' + lb.textContent; }
    t += ' ' + (el.textContent || '');
    if (el.tagName === 'INPUT' && el.placeholder) t += ' ' + el.placeholder;
    return norm(wordsToNum(norm(t)));
  }
  function candidates() {
    const sel = 'button, a[href], [role=button], [role=tab], [role=switch], summary, label, select, input[type=checkbox], input[type=radio], [data-pick], [data-open-seg], [data-target], [data-jump], .toc-link, .tg, .tool-btn, .mini-btn, [onclick], [tabindex="0"]';
    const seen = new Set(), out = [];
    document.querySelectorAll(sel).forEach(el => { const c = el.closest('label') && el.tagName === 'INPUT' ? el.closest('label') : el;
      if (seen.has(c) || !visible(c)) return; seen.add(c); const n = nameOf(c); if (n) out.push({ el: c, n }); });
    return out;
  }
  const STRIP = /^(tolong |please |coba |saya mau |saya ingin |i want to |can you |bisa )?(klik|click|tekan|press|tap|ketuk|buka|open|tampilkan|show|lihat|view|go to|ke|pergi ke|pilih|select|choose|nyalakan|hidupkan|aktifkan|turn on|matikan|nonaktifkan|turn off|switch|ganti|toggle|putar|play|sembunyikan|hide|tutup|close)?\s*/;
  function bestMatch(phrase, list) {
    const p = phrase.replace(STRIP, '').trim() || phrase; if (!p) return null;
    const pw = p.split(' ').filter(w => w.length > 1 || /\d/.test(w));
    let best = null, bs = 0;
    list.forEach(c => {
      let sc = 0; const n = c.n;
      if (/^\d+$/.test(p)) { if (new RegExp('^' + p + '\\b').test(n) || n === p) sc = 1.5; }
      else if ((' ' + n + ' ').includes(' ' + p + ' ')) sc = 1.2 + Math.min(.5, p.length / Math.max(n.length, 1));
      else { const nw = n.split(' '); let hit = 0;
        pw.forEach(w => { let m = 0; nw.forEach(x => { if (x === w) m = 1; else if (w.length >= 4 && x.startsWith(w)) m = Math.max(m, .9); else if (w.length >= 4) m = Math.max(m, simil(w, x) >= .8 ? .8 : 0); }); hit += m; });
        sc = pw.length ? hit / pw.length : 0; if (sc < .99) sc *= .95; }
      if (sc > 0 && inView(c.el)) sc += .08;
      if (sc > bs) { bs = sc; best = c; } });
    return bs >= .75 ? best : null;
  }
  function activate(el) {
    if (el.tagName === 'SELECT') { el.focus(); return; }
    el.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); flash(el);
    if (el.tagName === 'A' && el.target === '_blank') { window.open(el.href, '_blank', 'noopener'); return; }
    el.click();
  }

  /* ---------- page controls that are named differently on each page ---------- */
  const find = (selectors, test) => { for (const s of selectors) { const all = [...document.querySelectorAll(s)].filter(e => !e.closest('#tiVoiceBtn,#tiVoiceToast')); const v = all.filter(visible).concat(all); const e = test ? v.find(test) : v[0]; if (e) return e; } return null; };
  const LANG_SEL = ['#tLang', '#languageToggle', '#langToggle', '#lang-toggle', '[data-lang-toggle]', '.language-toggle', '.lang-toggle', 'button[id*="lang" i]', '[id*="lang" i][role=button]'];
  const DARK_SEL = ['#tDark', '#darkModeToggle', '#darkToggle', '#dark-toggle', '[data-dark-toggle]', '.dark-toggle', '.dark-mode-toggle', 'button[id*="dark" i]', '[id*="dark" i][role=button]'];
  const isDark = () => /(^|\s)(dark|dark-mode|darkmode)(\s|$)/.test(document.body.className + ' ' + document.documentElement.className);
  function byText(re) { return candidates().find(c => re.test(c.n)); }
  const PAGE_HOME = () => find(['a.top-home-link[href$="index.html"]', 'a.top-home-link', 'a.home-link', 'a[rel=home]', 'a[href="index.html"]', 'a[href="./"]', 'a[href$="/Taman_Ilmu/"]']);
  const SEARCH = () => find(['#tiSearch', '.toc-search', 'input[type=search]', 'input[placeholder*="Cari" i]', 'input[placeholder*="Search" i]'], e => visible(e)) ||
                       find(['#tiSearch', '.toc-search', 'input[type=search]', 'input[placeholder*="Cari" i]', 'input[placeholder*="Search" i]']);
  const mediaStop = () => { let n = 0; document.querySelectorAll('audio, video').forEach(m => { if (!m.paused) { m.pause(); n++; } }); try { speechSynthesis.cancel(); } catch (e) {} return n; };
  const LETTER = { a:'A', ah:'A', ay:'A', b:'B', be:'B', bee:'B', bi:'B', c:'C', ce:'C', se:'C', see:'C', sea:'C', si:'C', ci:'C', d:'D', de:'D', dee:'D', di:'D', e:'E', ee:'E' };
  // scroll whatever is scrollable under the middle of the screen (an open pop-up, a panel), else the page
  const scrollBox = () => { let e = document.elementFromPoint(innerWidth / 2, innerHeight / 2);
    while (e && e !== document.body && e !== document.documentElement) { const s = getComputedStyle(e);
      if (/(auto|scroll)/.test(s.overflowY) && e.scrollHeight > e.clientHeight + 20) return e; e = e.parentElement; }
    return null; };
  function scrollBy(dy) { const b = scrollBox(); if (b) b.scrollBy({ top: dy * b.clientHeight * .85, behavior: 'smooth' }); else window.scrollBy({ top: dy * innerHeight * .85, behavior: 'smooth' }); }
  function scrollEnd(top) { const b = scrollBox(); const t = b || window; const h = b ? b.scrollHeight : document.documentElement.scrollHeight; t.scrollTo({ top: top ? 0 : h, behavior: 'smooth' }); }

  /* ---------- numbered sections ---------- */
  const ORD = { pertama:1, kedua:2, ketiga:3, keempat:4, kelima:5, keenam:6, ketujuh:7, kedelapan:8, kesembilan:9, kesepuluh:10, kesebelas:11,
    first:1, second:2, third:3, fourth:4, fifth:5, sixth:6, seventh:7, eighth:8, ninth:9, tenth:10, eleventh:11, twelfth:12, terakhir:-1, last:-1 };
  const shown = el => { const t = el.innerText != null && visible(el) ? el.innerText : el.textContent; return (t || '').replace(/\s+/g, ' ').trim(); };
  // the text of an element in the language shown now (pages keep both languages, one hidden)
  function labelOf(el) {
    const lang = isEn() ? 'en' : 'id', other = lang === 'en' ? 'id' : 'en';
    const c = el.cloneNode(true);
    c.querySelectorAll(`[data-l="${other}"], [lang="${other}"], [lang^="${other}-"], .${other}-only, script, style`).forEach(x => x.remove());
    const bits = []; const walk = n => { if (n.nodeType === 3) { if (n.nodeValue.trim()) bits.push(n.nodeValue.trim()); } else n.childNodes.forEach(walk); }; walk(c);
    return bits.join(' ').replace(/\s+/g, ' ').replace(/\s+([.,:;)])/g, '$1').trim();
  }
  function goSection(n) {
    const exact = t => n > 0 && new RegExp('^\\D{0,3}?' + n + '(?!\\d)').test(t);          // "3. …", "3 …"
    const loose = t => n > 0 && new RegExp('^[^\\d]{1,24}?\\b' + n + '\\b').test(t);             // "Pertemuan 3 — …", "Session 3 …"
    const links = [...document.querySelectorAll('.toc-link, #tocContent a, .toc a, nav a[href^="#"], .toc-list a')].filter(a => !a.closest('#tiVoiceBtn,#tiVoiceToast'));
    const vis = links.filter(visible), pool = vis.length ? vis : links;
    // 1) the page's own contents list: clicking it lets the page open the right page, tab or pop-up
    let hit = n === -1 ? null : (pool.find(a => exact(labelOf(a))) || links.find(a => exact(labelOf(a))) || pool.find(a => loose(labelOf(a))) || links.find(a => loose(labelOf(a))));
    if (!hit && n === -1) { const num = pool.filter(a => /^\D{0,3}?\d+[.)\s]/.test(labelOf(a))); hit = num[num.length - 1] || null; }
    if (hit) { const title = labelOf(hit).replace(/^\D{0,3}?\d+[.)]?\s*/, '').slice(0, 60); activate(hit); return title; }
    // 2) a heading that starts with the number ("3 Doa Sujud Tilawah")
    const heads = [...document.querySelectorAll('h2, h3')].filter(visible);
    let h = heads.find(x => exact(labelOf(x)));
    // 3) otherwise the n-th heading on the page
    if (!h) h = n === -1 ? heads[heads.length - 1] : heads[n - 1];
    if (!h) return null;
    h.scrollIntoView({ behavior: 'smooth', block: 'start' }); flash(h); return labelOf(h).replace(/^\d+\s*/, '').slice(0, 60);
  }

  /* ---------- subsections of the section being read ---------- */
  const LV = el => /^H[1-6]$/.test(el.tagName) ? +el.tagName[1] : el.tagName === 'SUMMARY' ? 6 : 5;
  function subsections(secN) {
    const pop = [...document.querySelectorAll('.quiz-pop.open .quiz-pop-body, .pdf-pop.open .pdf-body, [role=dialog][open], dialog[open], .modal.open')].filter(visible).pop();
    const root = pop || document;
    const all = [...root.querySelectorAll('h2, h3, h4, h5, summary, .sec-h, .sub-h')].filter(e => visible(e) && !e.closest('#tiVoiceBtn,#tiVoiceToast,.toc-box,#urutan,nav,header,footer,.toc'));
    if (pop) return { subs: all, sec: null };                          // a pop-up counts as the section: everything inside is a subsection
    const numbered = document.querySelector('.toc-link') || [...document.querySelectorAll('h2')].some(h => /^\D{0,3}\d+[.\s]/.test(labelOf(h)));
    const isSec = e => e.tagName === 'H2' || (!numbered && e.tagName === 'H3');
    const secs = all.filter(isSec);
    let sec = null;
    if (secN) sec = secs.find(h => new RegExp('^\\D{0,3}?' + secN + '(?!\\d)').test(labelOf(h))) || secs[secN - 1] || null;
    if (!sec) for (const h of secs) { if (h.getBoundingClientRect().top <= 140) sec = h; else break; }
    if (!sec) sec = secs[0] || null;
    const i = sec ? all.indexOf(sec) : -1, subs = [];
    for (let k = i + 1; k < all.length; k++) { if (isSec(all[k])) break; subs.push(all[k]); }
    return { subs, sec };
  }
  function goSub(n, dir, secN) {
    const { subs, sec } = subsections(secN); if (!subs.length) return null;
    let el;
    if (dir) { const cur = subs.filter(e => e.getBoundingClientRect().top <= 150).length - 1;
      el = dir > 0 ? subs.find(e => e.getBoundingClientRect().top > 150) : subs[Math.max(0, cur - (subs[cur] && subs[cur].getBoundingClientRect().top > -40 ? 1 : 0))]; }
    else el = subs.find(e => new RegExp('^\\D{0,3}?' + n + '(?!\\d)').test(labelOf(e))) || (n === -1 ? subs[subs.length - 1] : subs[n - 1]);
    if (!el) return null;
    el.scrollIntoView({ behavior: 'smooth', block: 'start' }); flash(el);
    return { t: labelOf(el).replace(/[▶▾▸►]/g, '').trim().slice(0, 60), s: sec ? labelOf(sec).replace(/\s+/g, ' ').slice(0, 40) : '' };
  }

  /* ---------- numbered items (list items, ayat, quiz questions, steps) in the section being read ---------- */
  const NUMRE = /^\D{0,3}?(\d{1,3})(?!\d)/;
  function itemScope() {
    const pop = [...document.querySelectorAll('.quiz-pop.open .quiz-pop-body, .pdf-pop.open .pdf-body, [role=dialog][open], dialog[open], .modal.open')].filter(visible).pop();
    if (pop) return { root: pop, from: null, to: null };
    const { sec } = subsections(); if (!sec) return { root: document.body, from: null, to: null };
    const all = [...document.querySelectorAll('h2' + (document.querySelector('.toc-link') ? '' : ', h3'))].filter(visible);
    const to = all.find(h => sec.compareDocumentPosition(h) & Node.DOCUMENT_POSITION_FOLLOWING) || null;
    return { root: document.body, from: sec, to };
  }
  function numbered(sc, kind) {
    const inRange = e => (!sc.from || (sc.from.compareDocumentPosition(e) & Node.DOCUMENT_POSITION_FOLLOWING)) && (!sc.to || (e.compareDocumentPosition(sc.to) & Node.DOCUMENT_POSITION_FOLLOWING));
    const sel = kind === 'ayah' ? '.ayah, [data-a], [id^="a-"], .verse, .ayat, li, p, div, article, summary'
      : 'li, p, div, article, section, summary, tr, dt, label, h3, h4, h5, .ayah, .q, [class*="question"], [class*="step"]';
    const out = [];
    sc.root.querySelectorAll(sel).forEach(e => { if (e.closest('#tiVoiceBtn,#tiVoiceToast,.toc-box,#urutan,nav,header,footer,.toc') || !inRange(e) || !visible(e)) return;
      let n = null; const am = kind === 'ayah' && (e.id || '').match(/^a-\d+-(\d+)$/);
      if (am) n = +am[1]; else if (kind === 'ayah' && e.dataset && e.dataset.a) n = +e.dataset.a;
      else { const t = (e.innerText || '').trim(); if (t.length > 4000) return; const m = t.match(NUMRE); if (m) n = +m[1]; }
      if (n !== null) out.push({ e, n }); });
    return out;
  }
  let lastItem = null;
  function olItem(sc, n) {   // plain numbered lists (1. 2. 3. drawn by the browser, not written in the text)
    const ol = [...sc.root.querySelectorAll('ol')].filter(o => visible(o) && !o.closest('.toc-box,#urutan,nav,.toc') && (!sc.from || (sc.from.compareDocumentPosition(o) & Node.DOCUMENT_POSITION_FOLLOWING)) && (!sc.to || (o.compareDocumentPosition(sc.to) & Node.DOCUMENT_POSITION_FOLLOWING)))[0];
    if (!ol) return null; const st = +(ol.getAttribute('start') || 1); return ol.children[n - st] || null;
  }
  function pick(list, n) { const c = list.filter(x => x.n === n && !list.some(y => y.e !== x.e && x.e.contains(y.e) && y.n !== n)); return c.length ? c[0].e : null; }
  function goItem(n, kind, dir) {
    let sc = itemScope(), list = numbered(sc, kind), el = null;
    if (dir && lastItem && lastItem.isConnected && lastItem.tagName === 'LI' && lastItem.parentElement.tagName === 'OL' && !list.some(x => x.e === lastItem) && visible(lastItem)) {
      const sib = dir > 0 ? lastItem.nextElementSibling : lastItem.previousElementSibling;
      if (sib) { const ol = lastItem.parentElement, num = [...ol.children].indexOf(sib) + +(ol.getAttribute('start') || 1);
        lastItem = sib; sib.scrollIntoView({ behavior: 'smooth', block: 'center' }); flash(sib); return { n: num, t: (sib.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 60) }; } }
    if (dir) { const base = lastItem && lastItem.isConnected ? (list.find(x => x.e === lastItem) || {}).n : null;
      const cur = base != null ? base : (list.filter(x => x.e.getBoundingClientRect().top <= 150).pop() || {}).n || 0; n = cur + dir; if (n < 1) return null; }
    el = pick(list, n) || (kind !== 'ayah' && !dir ? olItem(sc, n) : null);
    // a verse of the open surah that is in another part: let the Qur'an page open it
    if (!el && kind === 'ayah') { const t = document.querySelector('.quiz-pop.open .pdf-title'); const m = t && t.innerText.match(/^\s*(\d{1,3})\./);
      if (m && document.querySelector('[data-open-seg]')) { const a = document.createElement('a'); a.dataset.jump = `a-${m[1]}-${n}`; a.hidden = true; document.body.appendChild(a); a.click(); a.remove();
        const got = document.getElementById(`a-${m[1]}-${n}`); if (got) { lastItem = got; setTimeout(() => flash(got), 600); return { n, t: '' }; }
        return { n, t: '', pending: true }; } }
    if (!el && sc.from) {   // not in this section: the nearest one further down the page
      const all = numbered({ root: document.body, from: null, to: null }, kind).filter(x => x.n === n);
      const below = all.filter(x => x.e.getBoundingClientRect().top > -20 && !all.some(y => y.e !== x.e && x.e.contains(y.e)));
      el = (below[0] || {}).e || null; }
    if (!el) return null;
    lastItem = el; el.scrollIntoView({ behavior: 'smooth', block: 'center' }); flash(el);
    return { n, t: (el.innerText || '').trim().replace(/\s+/g, ' ').replace(NUMRE, '').replace(/^[.)\s:—-]+/, '').slice(0, 60) };
  }

  /* ---------- commands ---------- */
  const R = (re, fn) => ({ re, fn });
  const ok = msg => { say(`${L().done} ${esc(msg)}`); return true; };
  const COMMANDS = [
    R(/^(ke\s+|go to\s+|jump to\s+)?(the\s+)?(nomor|no|butir|poin|item|point|number|soal|pertanyaan|question|ayat|ayah|verse|langkah|step)\s+(berikutnya|selanjutnya|next|sebelumnya|previous|prev)$|^(next|previous|prev)\s+(item|point|question|verse|ayah|step)$/, (m) => {
      const w = m[3] || m[6], kind = /^(ayat|ayah|verse)$/.test(w) ? 'ayah' : 'item', dir = /^(berikutnya|selanjutnya|next)$/.test(m[4] || m[5]) ? 1 : -1;
      const r = goItem(0, kind, dir); if (!r) { say(esc(L().noItem)); return true; }
      const lab = kind === 'ayah' ? L().ayah : /^(soal|pertanyaan|question)$/.test(w) ? L().q : /^(langkah|step)$/.test(w) ? L().step : L().item;
      return ok(`${lab} ${r.n}${r.t ? ': ' + r.t : ''}`); }),
    R(/^(ke\s+|go to\s+|jump to\s+)?(the\s+)?(nomor|no|butir|poin|item|point|number|soal|pertanyaan|question|ayat|ayah|verse|langkah|step)\s+(nomor\s+|number\s+|ke\s*)?(\d{1,3}|\w+)$|^((ke|go to|jump to)\s+)?(the\s+)?(\w+)\s+(item|point|question|verse|step)$/, (m) => {
      const w = m[3] || m[10], tok = m[5] || m[9]; const n = /^\d+$/.test(tok) ? +tok : ORD[tok] || ORD['ke' + tok]; if (!n || n < 1) return false;
      const kind = /^(ayat|ayah|verse)$/.test(w) ? 'ayah' : 'item';
      const r = goItem(n, kind); if (!r) { say(`${esc(L().noItem)} ${n}`); return true; }
      const lab = kind === 'ayah' ? L().ayah : /^(soal|pertanyaan|question)$/.test(w) ? L().q : /^(langkah|step)$/.test(w) ? L().step : L().item;
      return ok(`${lab} ${n}${r.t ? ': ' + r.t : ''}`); }),
    R(/^(ke\s+|go to\s+|jump to\s+)?(the\s+)?(sub ?bagian|sub ?bab|anak bagian|bagian kecil|sub ?seksi|sub ?poin|sub-?section|sub ?part|sub ?chapter)\s+(berikutnya|selanjutnya|next|sebelumnya|previous|prev)$|^(next|previous|prev) sub-? ?section$/, (m) => {
      const w = m[4] || m[5]; const r = goSub(0, /^(berikutnya|selanjutnya|next)$/.test(w) ? 1 : -1);
      if (!r) { say(esc(L().noSub)); return true; } return ok(`${L().sub}: ${r.t}`); }),
    R(/^(ke\s+|go to\s+|jump to\s+)?(the\s+)?(sub ?bagian|sub ?bab|anak bagian|bagian kecil|sub ?seksi|sub ?poin|sub-?section|sub ?part|sub ?chapter)\s+(nomor\s+|number\s+|no\s+|ke\s*)?(\d{1,3}|\w+)$|^((ke|go to|jump to)\s+)?(the\s+)?(\w+)\s+(sub ?bagian|sub-? ?section)$/, (m) => {
      const tok = m[5] || m[9]; const n = /^\d+$/.test(tok) ? +tok : ORD[tok] || ORD['ke' + tok]; if (!n) return false;
      const r = goSub(n); if (!r) { say(`${esc(L().noSub)} ${n > 0 ? n : ''}`); return true; }
      return ok(`${L().sub}${n > 0 ? ' ' + n : ''}: ${r.t}`); }),
    R(/^((ke|pergi ke|buka|lompat ke|go to|jump to|open|scroll to)\s+)?(the\s+)?(bagian|seksi|bab|pasal|section|part|chapter)\s+(nomor\s+|number\s+|no\s+)?(\d{1,3})\.(\d{1,2})$/, (m) => {
      const a = +m[6], b = +m[7]; const t = goSection(a); if (t === null) { say(`${esc(L().noSection)} ${a}`); return true; }
      setTimeout(() => { const r = goSub(b, 0, a); say(r ? `${L().done} ${esc(L().section)} ${a}.${b}: ${esc(r.t)}` : `${esc(L().noSub)} ${a}.${b}`); }, 900); return true; }),
    R(/^((ke|pergi ke|buka|lompat ke|go to|jump to|open|scroll to)\s+)?(the\s+)?(bagian|seksi|bab|pasal|section|part|chapter)\s+(nomor\s+|number\s+|no\s+|ke\s*)?(\d{1,3}|\w+)$|^((ke|go to|jump to)\s+)?(the\s+)?(\w+)\s+(bagian|section|part|chapter)$/, (m) => {
      const tok = m[6] || m[10]; const n = /^\d+$/.test(tok) ? +tok : ORD[tok] || ORD['ke' + tok];
      if (!n) return false;
      const t = goSection(n);
      if (t === null) { say(`${esc(L().noSection)} ${n > 0 ? n : ''}`); return true; }
      return ok(`${L().section}${n > 0 ? ' ' + n : ''}${t ? ': ' + t : ''}`); }),
    R(/^(bantuan|tolong bantu|help|perintah( apa saja)?|daftar perintah|commands?|what can i say|apa yang bisa)( ya| dong)?$/, () => { showHelp(); return true; }),
    R(/^(paling atas|ke paling atas|ke atas sekali|awal( halaman)?|ke awal|top|go to (the )?top|to the top|back to top|scroll to (the )?top|atas sekali)$/, () => { scrollEnd(true); return ok(L().top); }),
    R(/^(paling bawah|ke paling bawah|ke bawah sekali|akhir( halaman)?|ke akhir|bottom|go to (the )?bottom|to the bottom|scroll to (the )?bottom|end of (the )?page|bawah sekali)$/, () => { scrollEnd(false); return ok(L().bottom); }),
    R(/^(turun|gulir( ke)? bawah|geser( ke)? bawah|scroll( down)?|down|scroll daun|page down|lanjut baca|ke bawah|bawah)( lagi| sedikit)?$/, () => { scrollBy(1); return ok(L().down); }),
    R(/^(naik|gulir( ke)? atas|geser( ke)? atas|scroll up|up|page up|ke atas|atas)( lagi| sedikit)?$/, () => { scrollBy(-1); return ok(L().up); }),
    R(/^(taman ilmu|garden of knowledge|daftar halaman|semua halaman|all pages|hub)$/, () => { say(`${L().done} ${esc(L().hub)}`); setTimeout(() => location.href = HUB, 300); return true; }),
    R(/^((kembali|balik) ke )?(halaman )?(utama|beranda|menu utama|depan)$|^(back to )?(the )?(main( page| menu)?|home( page)?)$|^(go )?(back )?home$|^back to main$/, () => {
      const a = PAGE_HOME(); say(`${L().done} ${esc(L().home)}`);
      setTimeout(() => { if (a && a.href && a.href.split('#')[0] !== location.href.split('#')[0]) location.href = a.href; else location.href = HUB; }, 300); return true; }),
    R(/^(kembali|balik|mundur|go back|back|previous page|halaman sebelumnya)$/, () => { say(`${L().done} ${esc(L().back)}`); setTimeout(() => { if (history.length > 1) history.back(); else location.href = HUB; }, 300); return true; }),
    R(/^(berikutnya|selanjutnya|lanjut|next|next page|halaman berikutnya)$/, () => { const a = find(['a.pagination-next', 'a[rel=next]', '.seg-nav button:last-child', '[data-pa=next]']) || byText(/^(selanjutnya|berikutnya|next)\b/); if (!a) return false; activate(a); return ok(L().next); }),
    R(/^(sebelumnya|previous|prev)$/, () => { const a = find(['a.pagination-prev', 'a[rel=prev]', '.seg-nav button:first-child', '[data-pa=prev]']) || byText(/^(sebelumnya|previous)\b/); if (!a) return false; activate(a); return ok(L().prev); }),
    R(/^(tutup|close|keluar|exit|tutup (pop ?up|jendela|ini)|close (the )?(pop ?up|window|this))$/, () => {
      const b = find(['[data-close-quiz]', '#aboutClose', '#pdfClose', '[data-close]', '.modal.open .close', '[aria-label="Tutup"]', '[aria-label="Close"]', '.close-btn', '.pop-close'], e => visible(e));
      if (b) { b.click(); return ok(L().close); }
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); return ok(L().close); }),
    R(/^(stop|berhenti|hentikan|diam|pause|jeda|stop audio|hentikan audio|matikan audio|stop (the )?(audio|recitation|playing))$/, () => {
      const b = byText(/^(stop|berhenti|hentikan)\b/) || find(['[data-stop]', '.stop-btn', '#stopAll']); mediaStop(); if (b && visible(b.el || b)) (b.el || b).click(); return ok(L().stop); }),
    R(/^((bahasa|ganti bahasa|pakai bahasa|switch to|change to|in|ke bahasa|language|versi) )?(inggris|english|indonesia|indonesian|bahasa indonesia)( version| language)?$|^(ganti bahasa|bahasa|language|change language|switch language|toggle language)$/, (m, p) => {
      const want = /inggris|english/.test(p) ? 'en' : /indonesia/.test(p) ? 'id' : null;
      if (want && (want === 'en') === isEn()) return ok(`${L().already}: ${want === 'en' ? 'English' : 'Bahasa Indonesia'}`);
      const b = find(LANG_SEL); if (!b) { const c = byText(/\b(english|indonesia|bahasa|language)\b/); if (!c) return false; activate(c.el); } else activate(b);
      setTimeout(() => say(`${T[isEn() ? 'en' : 'id'].done} ${isEn() ? 'English' : 'Bahasa Indonesia'}`), 150); return true; }),
    R(/^((mode|tema|tampilan|layar|turn on|turn off|switch to|nyalakan|matikan|aktifkan) )?(gelap|dark|terang|light|malam|night|siang)( mode| theme)?$|^(dark mode|light mode|mode gelap|mode terang)( (on|off))?$/, (m, p) => {
      const off = /^(matikan|turn off)\b|\boff$/.test(p); let want = /gelap|dark|malam|night/.test(p); if (off) want = !want;
      if (want === isDark()) return ok(`${L().already}: ${want ? (isEn() ? 'dark mode' : 'mode gelap') : (isEn() ? 'light mode' : 'mode terang')}`);
      const b = find(DARK_SEL) || (byText(/\b(gelap|dark|terang|light)\b/) || {}).el; if (!b) return false; activate(b);
      return ok(want ? (isEn() ? 'Dark mode' : 'Mode gelap') : (isEn() ? 'Light mode' : 'Mode terang')); }),
    R(/^((tampilkan|sembunyikan|show|hide|nyalakan|matikan|turn on|turn off|toggle) )?(transliterasi|transliteration|translit|latin|tulisan latin|bacaan latin)$/, () => {
      const b = find(['#tTl', '#tTranslit', '#translitToggle', '#transliterationToggle', '[data-translit]', '[id*="translit" i]:not(style):not(script)']) || (byText(/\b(translit\w*|latin)\b/) || {}).el; if (!b) return false; activate(b); return ok(isEn() ? 'Transliteration' : 'Transliterasi'); }),
    R(/^((tampilkan|sembunyikan|show|hide|nyalakan|matikan|turn on|turn off|toggle) )?(terjemah|terjemahan|translation|translations|arti|artinya|meaning)$/, () => {
      const b = find(['#tTr', '#tTrans', '#translationToggle', '[data-hide-tr]', '[id*="translation" i]:not(style):not(script):not([id*="translit" i])']) || (byText(/\b(terjemah\w*|translation)\b/) || {}).el; if (!b) return false; activate(b); return ok(isEn() ? 'Translation' : 'Terjemahan'); }),
    R(/^(kecepatan|speed|laju|tempo|playback speed)( audio)? (ke |to |jadi |menjadi )?([\d.]+)( ?x| kali| times)?$/, (m, p) => {
      const v = parseFloat(m[4]); const s = find(['select[data-speed]', 'select[id*="speed" i]', 'select[class*="speed" i]', 'select[id*="rate" i]'], e => visible(e)) || find(['select[data-speed]', 'select[id*="speed" i]', 'select[class*="speed" i]']);
      if (s) { const o = [...s.options].find(o => Math.abs(parseFloat(o.value || o.textContent) - v) < .01); if (!o) return false; s.value = o.value; s.dispatchEvent(new Event('change', { bubbles: true })); s.dispatchEvent(new Event('input', { bubbles: true })); flash(s); return ok(`${L().speed} ${v}×`); }
      const b = candidates().find(c => c.n.replace(/\s/g, '') === (v + 'x') || c.n.replace(/\s/g, '') === (v + '×') || c.n === String(v)); if (!b) return false; activate(b.el); return ok(`${L().speed} ${v}×`); }),
    R(/^(cari|carikan|search|search for|find|temukan)\s+(.+)$/, (m) => {
      const inp = SEARCH(); if (!inp) { say(esc(L().noSearch)); return true; }
      const box = inp.closest('.toc-box'); if (box && !visible(inp)) { const h = box.querySelector('.toc-header, [id^="toc-header"]'); if (h) h.click(); }
      const q = m[2].replace(/^(surah|surat|sura)\s+/, '').replace(/^(halaman|page)\s+(?!\d)/, '');
      inp.value = q; inp.dispatchEvent(new Event('input', { bubbles: true })); inp.scrollIntoView({ block: 'center', behavior: 'smooth' }); flash(inp);
      return ok(`${L().search} ${q}`); }),
    R(/^(pilih|pilihan|jawab|jawaban|jawabannya|opsi|answer|choose|option|select|pick)\s+(huruf |letter )?([a-z]{1,3})$/, (m) => {
      const Lt = LETTER[m[3]]; if (!Lt) return false;
      const opts = [...document.querySelectorAll(`[data-pick="${Lt}"], [data-option="${Lt}"], [data-letter="${Lt}"]`)].filter(visible)
        .concat([...document.querySelectorAll('.letter')].filter(e => e.textContent.trim().toUpperCase() === Lt && visible(e)).map(e => e.closest('li, button, label, [role=button]') || e));
      if (!opts.length) { say(`${esc(L().noChoice)} ${Lt}`); return true; }
      const mid = innerHeight / 2; opts.sort((a, b) => Math.abs(a.getBoundingClientRect().top - mid) - Math.abs(b.getBoundingClientRect().top - mid));
      activate(opts[0]); return ok(`${L().choice} ${Lt}`); }),
  ];
  function run(raw) {
    const p = norm(wordsToNum(norm(raw)).replace(/(\d+)\s*(titik|point|dot|koma)\s*(\d+)/g, '$1.$3').replace(/\b(ya|dong|deh|sih|please|tolong)\b/g, '').replace(/\s+/g, ' ').trim());
    if (!p) return false;
    for (const c of COMMANDS) { const m = p.match(c.re); if (m) { if (c.fn(m, p) !== false) return true; } }
    const b = bestMatch(p, candidates());
    if (b) { const label = (b.el.getAttribute('aria-label') || b.el.innerText || b.el.textContent || '').trim().split('\n')[0].replace(/\s+/g, ' ').slice(0, 60); activate(b.el); return ok(label || p); }
    return false;
  }
  window.tiVoiceRun = run;                           // also usable from the console, for testing

  /* ---------- listening ---------- */
  let rec = null;
  function st0stop() { if (rec) { rec.userStop = true; try { rec.r.stop(); } catch (e) {} } }
  function listen() {
    if (rec) { st0stop(); return; }
    // one recogniser for the whole page, shared with the page's own mics: iPhone Safari hears
    // only silence from a second new recogniser, but keeps working when the same one is reused
    const r = (window.__tiSR || (window.__tiSR = new SR())), st = rec = { r, alts: [], got: '', t0: Date.now(), tries: (arguments[0] || 0) }; r.__ti = 1; lg('tap/listen ' + st.tries);
    r.lang = isEn() ? 'en-US' : 'id-ID'; r.continuous = false; r.interimResults = true; r.maxAlternatives = IOS ? 1 : 3;
    btn.classList.add('on'); say(esc(L().listen), 0);
    // Safari's results are array-like but not always iterable, so read them by index
    const alt = (res, k) => { const x = res[k] || (res.item && res.item(k)); return x ? String(x.transcript || '') : ''; };
    r.onresult = e => { if (rec !== st) return; let t = '';
      for (let i = 0; i < e.results.length; i++) t += alt(e.results[i], 0);
      st.got = t;
      try { const last = e.results[e.results.length - 1];
        if (last && last.isFinal) { st.alts = []; for (let k = 0; k < (last.length || 1); k++) { const a = alt(last, k); if (a) st.alts.push(a); } } } catch (x) {}
      if (!isBad(t)) say(`🎤 ${esc(t)}`, 0); };
    st.ev = []; const tm = () => ((Date.now() - st.t0) / 1000).toFixed(1);
    r.onstart = () => { st.started = true; st.ev.push('start@' + tm()); }; r.onaudiostart = () => st.ev.push('audio@' + tm()); r.onspeechstart = () => st.ev.push('speech@' + tm()); r.onaudioend = () => st.ev.push('audioend@' + tm());
    r.onerror = e => { if (rec !== st) return; st.err = e.error || 'error'; st.ev.push('err:' + st.err + '@' + tm() + (e.message ? ' ' + e.message : '')); if (['not-allowed', 'service-not-allowed', 'audio-capture'].includes(e.error)) st.denied = true; };
    r.onend = () => { if (rec !== st || !st.started) return; rec = null;   // an 'end' before our start belongs to the previous use
      clearTimeout(st.t); btn.classList.remove('on');
      if (st.denied) return say(esc(L().denied), 5000);
      const heard = st.got.trim();
      // Safari sometimes drops the first attempt ("aborted") straight away: try once more by itself
      if (!heard && st.err === 'aborted' && !st.userStop && st.tries < 1 && Date.now() - st.t0 < 3000) { lg('retry'); setTimeout(() => listen(st.tries + 1), 250); return; }
      if (!heard) return say(`${esc(L().nothing)} <small style="opacity:.7">(${esc(VER)} · ${esc(r.lang)} · ${esc((st.ev || []).join(', ') || 'no events')} · ${Math.round((Date.now() - st.t0) / 100) / 10}s · ${esc(LOG.slice(-8).join(' | '))})</small>`, 12000);
      if (isBad(heard) || st.alts.some(isBad)) return say(esc(L().bad));
      const tries = [heard].concat(st.alts.filter(a => a.trim() && a.trim() !== heard));
      for (const t of tries) if (run(t)) return;
      say(`${esc(L().unknown)} “${esc(heard)}” — ${isEn() ? 'say “help”' : 'ucapkan “bantuan”'}`, 5000); };
    st.t = setTimeout(() => { if (rec !== st) return; if (!st.started) { rec = null; btn.classList.remove('on'); try { r.abort(); } catch (e) {} say(`${esc(L().nothing)} <small style="opacity:.7">(${esc(VER)} · not started)</small>`, 8000); return; } try { r.stop(); } catch (e) {} }, 8000);
    const go = n => { try { r.start(); } catch (e) { if (n < 6 && rec === st) { setTimeout(() => go(n + 1), 300); return; }
      rec = null; btn.classList.remove('on'); say(`${esc(L().nothing)} <small style="opacity:.7">(${esc(VER)} · start: ${esc(e.name || e.message || e)})</small>`, 8000); } };
    go(0);
  }
  let armT = null, armed = false;
  btn.addEventListener('click', e => { e.preventDefault(); clearTimeout(armT); btn.classList.remove('arm'); armed = true; lg('click'); listen(); });
  if (window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    btn.addEventListener('mouseenter', () => { if (armed || rec) return; btn.classList.add('arm'); armT = setTimeout(() => { btn.classList.remove('arm'); armed = true; if (!rec) listen(); }, 700); });
    btn.addEventListener('mouseleave', () => { clearTimeout(armT); btn.classList.remove('arm'); armed = false; });
  }
  /* keyboard: Alt+V (Option+V on a Mac) starts listening */
  document.addEventListener('keydown', e => { if (e.altKey && !e.ctrlKey && !e.metaKey && (e.code === 'KeyV')) { e.preventDefault(); listen(); } });
  document.addEventListener('visibilitychange', () => lg('visibility ' + document.visibilityState));
})();
