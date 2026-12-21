(function () {
    'use strict';

    var CH = window.CHAPTERS || [];
    var LETTERS = ['أ', 'ب', 'ج', 'د'];
    var KEY = 'sysstudy.v2';
    var root = document.getElementById('root');

    var XP_CORRECT = 10;
    var XP_STAR = 10;
    var XP_LEVEL = 250;
    var STARS_PER_ROUND = 3;
    var EXAM_SIZE = 20;
    var EXAM_MS = 15 * 60 * 1000;
    var examTimer = null;

    /* ---------------------------------------------------------- storage */

    var store = readStore();

    function readRaw() {
        try {
            if (window.NativeStore && window.NativeStore.get) {
                var s = window.NativeStore.get();
                if (s) return s;
            }
        } catch (e) {}
        try { return localStorage.getItem(KEY); } catch (e) { return null; }
    }

    function writeRaw(value) {
        try {
            if (window.NativeStore && window.NativeStore.set) window.NativeStore.set(value);
        } catch (e) {}
        try { localStorage.setItem(KEY, value); } catch (e) {}
    }

    function readStore() {
        var empty = { v: { kind: 'home' }, best: {}, prog: {}, streak: {}, theme: 'light', sfx: 'on' };
        try {
            var raw = readRaw();
            if (!raw) return empty;
            var p = JSON.parse(raw);
            if (!p || typeof p !== 'object' || !p.v) return empty;
            p.best = p.best || {};
            p.prog = p.prog || {};
            p.streak = p.streak || {};
            p.theme = p.theme === 'dark' ? 'dark' : 'light';
            p.sfx = p.sfx === 'off' ? 'off' : 'on';
            if (p.v.kind === 'result') p.v = { kind: 'chapter', id: p.v.id };
            return p;
        } catch (e) {
            return empty;
        }
    }

    function save() { writeRaw(JSON.stringify(store)); }

    function applyTheme() {
        document.documentElement.setAttribute('data-theme', store.theme === 'dark' ? 'dark' : 'light');
    }

    function applySfx() {
        if (window.SFX) window.SFX.setMuted(store.sfx === 'off');
    }

    function sfx(name) {
        if (window.SFX) window.SFX.play(name);
    }

    /* ---------------------------------------------------------- helpers */

    function el(tag, cls, text) {
        var n = document.createElement(tag);
        if (cls) n.className = cls;
        if (text !== undefined && text !== null) n.textContent = text;
        return n;
    }

    function trimCoverage(text) {
        var s = String(text).trim();
        var m = /^الفصل\s+(?:الأول|الثاني|الثالث|الرابع|الخامس|السادس|\d+)/.exec(s);
        if (!m) return s;
        var colon = s.indexOf(':', m[0].length);
        if (colon === -1 || colon > 48) return s;
        return s.slice(colon + 1).trim();
    }

    var ICONS = {
        clock: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/></svg>',
        sound: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 6a9 9 0 0 1 0 12"/></svg>',
        mute: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="m16 9 5 6"/><path d="m21 9-5 6"/></svg>',
        back: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>',
        chevron: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>',
        check: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12.5l5 5L20 6.5"/></svg>',
        cross: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
        book: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5A1.5 1.5 0 015.5 4H10a2 2 0 012 2v13a2 2 0 00-2-2H4z"/><path d="M20 5.5A1.5 1.5 0 0018.5 4H14a2 2 0 00-2 2v13a2 2 0 012-2h6z"/></svg>',
        retry: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 11-2.6-5.9"/><path d="M20 4v5h-5"/></svg>',
        home: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 11l8-7 8 7"/><path d="M6 10v9h12v-9"/></svg>',
        target: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.2"/></svg>',
        bolt: '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M13.5 2L4 13.2h6.1L9.4 22 20 10.4h-6.4z"/></svg>',
        star: '<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M12 2.6l2.9 5.9 6.5.95-4.7 4.6 1.1 6.45L12 17.45 6.2 20.5l1.1-6.45L2.6 9.45l6.5-.95z"/></svg>',
        starBig: '<svg viewBox="0 0 24 24" width="34" height="34" fill="currentColor"><path d="M12 2.6l2.9 5.9 6.5.95-4.7 4.6 1.1 6.45L12 17.45 6.2 20.5l1.1-6.45L2.6 9.45l6.5-.95z"/></svg>',
        starOutline: '<svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M12 2.6l2.9 5.9 6.5.95-4.7 4.6 1.1 6.45L12 17.45 6.2 20.5l1.1-6.45L2.6 9.45l6.5-.95z"/></svg>',
        sun: '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4"/></svg>',
        moon: '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8.2 8.2 0 019.5 4 8.5 8.5 0 1020 14.5z"/></svg>',
        arrow: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5"/><path d="M11 6l-6 6 6 6"/></svg>',
        trophy: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M8 4h8v5a4 4 0 01-8 0z"/><path d="M8 5H5.5A2.5 2.5 0 008 9.5"/><path d="M16 5h2.5A2.5 2.5 0 0116 9.5"/><path d="M12 13v4"/><path d="M9 20h6"/></svg>',
        layers: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l9 5-9 5-9-5 9-5z"/><path d="M3 13l9 5 9-5"/></svg>',
        xp: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l2.6 6.4 6.4.6-4.8 4.4 1.4 6.6L12 16.6 6.4 20l1.4-6.6L3 9l6.4-.6z"/></svg>'
    };

    function svg(name, cls) {
        var span = el('span', 'ic' + (cls ? ' ' + cls : ''));
        span.innerHTML = ICONS[name] || '';
        return span;
    }

    function chapterById(id) {
        for (var i = 0; i < CH.length; i++) if (CH[i].id === id) return CH[i];
        return null;
    }

    var LEVEL_NAMES = ['سهل', 'متوسط', 'صعب'];

    // Difficulty is read off the question itself (length, distractor spread,
    // comparison wording, numbers, negation, long rationales), so the bank keeps
    // its exact wording and only the order changes.
    function diffScore(q) {
        var s = Math.min(q.q.length, 180) * 0.05;
        var maxo = 0, mino = 999, i;
        for (i = 0; i < q.o.length; i++) {
            if (q.o[i].length > maxo) maxo = q.o[i].length;
            if (q.o[i].length < mino) mino = q.o[i].length;
        }
        s += maxo * 0.045;
        if (/الفرق|مقارنة|مقابل|بينما|على عكس|الأصح|أفضل/.test(q.q)) s += 2.2;
        if (/مش|لا |إلا|غير|خطأ|مين/.test(q.q)) s += 1.4;
        if (/[0-9\u0660-\u0669]/.test(q.q)) s += 1.2;
        if ((q.why || '').length > 190) s += 1.6;
        if (maxo - mino < 18) s += 0.9;
        return s;
    }

    var LEVELS = {};

    function levelsOf(c) {
        if (LEVELS[c.id]) return LEVELS[c.id];
        var all = [];
        c.round1.concat(c.round2).forEach(function (q, i) { all.push({ q: q, i: i, s: diffScore(q) }); });
        all.sort(function (a, b) { return a.s - b.s || a.i - b.i; });
        var n = all.length;
        var cut1 = Math.round(n / 3), cut2 = Math.round((2 * n) / 3);
        var out = [all.slice(0, cut1), all.slice(cut1, cut2), all.slice(cut2, n)].map(function (chunk) {
            return chunk.map(function (x) { return x.q; });
        });
        LEVELS[c.id] = out;
        return out;
    }

    function questionsOf(c, level) { return levelsOf(c)[level - 1] || []; }
    function rk(id, level) { return id + '-L' + level; }

    function mulberry(seed) {
        return function () {
            seed |= 0;
            seed = seed + 0x6D2B79F5 | 0;
            var t = Math.imul(seed ^ seed >>> 15, 1 | seed);
            t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
            return ((t ^ t >>> 14) >>> 0) / 4294967296;
        };
    }

    var PAPERS = {};

    // The same bank, but the four options are re-ordered for every attempt, and
    // the right answer never lands in the same slot two questions in a row.
    function shuffleOpts(q, rand, prevA) {
        var idx = [], i, j, k, t;
        for (i = 0; i < q.o.length; i++) idx.push(i);
        for (j = idx.length - 1; j > 0; j--) {
            k = Math.floor(rand() * (j + 1));
            t = idx[j]; idx[j] = idx[k]; idx[k] = t;
        }
        var o = idx.map(function (n) { return q.o[n]; });
        var a = idx.indexOf(q.a);
        if (o.length > 1 && a === prevA) {
            var sw = (a + 1) % o.length;
            var tmp = o[a]; o[a] = o[sw]; o[sw] = tmp;
            a = sw;
        }
        return { o: o, a: a };
    }

    function paper(id, level, seed) {
        var key = id + ':' + level + ':' + seed;
        if (PAPERS[key]) return PAPERS[key];
        var rand = mulberry(seed || 1);
        var prevA = -1;
        var out = questionsOf(chapterById(id), level).map(function (q) {
            var sh = shuffleOpts(q, rand, prevA);
            prevA = sh.a;
            return { q: q.q, o: sh.o, a: sh.a, why: q.why };
        });
        PAPERS[key] = out;
        return out;
    }

    // A hint nudges without handing over the answer: it is the first line of the
    // written rationale that does not contain the right option in words.
    function hintOf(item) {
        var ans = item.o[item.a] || '';
        var parts = String(item.why || '').split(/\.\s+/).map(function (x) { return x.trim(); }).filter(Boolean);
        var pick = '';
        for (var i = 0; i < parts.length; i++) {
            if (ans && parts[i].indexOf(ans) >= 0) continue;
            pick = parts[i];
            break;
        }
        if (!pick) pick = parts[0] || '';
        if (pick.length > 150) pick = pick.slice(0, 148) + '…';
        return pick;
    }

    function cutIndex(item, avoid) {
        for (var i = 0; i < item.o.length; i++) if (i !== item.a && i !== avoid) return i;
        return -1;
    }

    function totalQuestions() {
        var t = 0;
        for (var i = 0; i < CH.length; i++) t += CH[i].round1.length + CH[i].round2.length;
        return t;
    }

    function roundCount() { return CH.length * 3; }

    function roundsDone() {
        var n = 0;
        for (var k in store.best) if (store.best[k] !== undefined) n++;
        return n;
    }

    function bestSum() {
        var t = 0;
        for (var k in store.best) if (typeof store.best[k] === 'number') t += store.best[k];
        return t;
    }

    /* ---- score economy: stars and XP are derived from the saved bests ---- */

    function starsFor(score, total) {
        if (!total) return 0;
        var pct = (score / total) * 100;
        if (pct >= 90) return 3;
        if (pct >= 70) return 2;
        if (pct >= 50) return 1;
        return 0;
    }

    function roundStars(id, round) {
        var best = store.best[rk(id, round)];
        if (best === undefined) return 0;
        return starsFor(best, questionsOf(chapterById(id), round).length);
    }

    function roundXp(id, round) {
        var best = store.best[rk(id, round)];
        if (best === undefined) return 0;
        return best * XP_CORRECT + roundStars(id, round) * XP_STAR;
    }

    function totalXp() {
        var t = 0;
        for (var i = 0; i < CH.length; i++) {
            t += roundXp(CH[i].id, 1) + roundXp(CH[i].id, 2);
        }
        return t;
    }

    function totalStars() {
        var t = 0;
        for (var i = 0; i < CH.length; i++) {
            t += roundStars(CH[i].id, 1) + roundStars(CH[i].id, 2);
        }
        return t;
    }

    function maxStars() { return roundCount() * STARS_PER_ROUND; }

    function playerLevel() { return 1 + Math.floor(totalXp() / XP_LEVEL); }

    function levelProgress() { return totalXp() % XP_LEVEL; }

    function bestStreak() {
        var t = 0;
        for (var k in store.streak) if (typeof store.streak[k] === 'number' && store.streak[k] > t) t = store.streak[k];
        return t;
    }

    function bestRound() {
        var pick = null;
        for (var i = 0; i < CH.length; i++) {
            [1, 2, 3].forEach(function (round) {
                var best = store.best[rk(CH[i].id, round)];
                if (best === undefined) return;
                var total = questionsOf(CH[i], round).length;
                if (!pick || best / total > pick.score / pick.total) pick = { score: best, total: total };
            });
        }
        return pick;
    }

    function levelState(c) {
        var b1 = store.best[rk(c.id, 1)];
        var b2 = store.best[rk(c.id, 2)];
        if (b1 !== undefined && b2 !== undefined) return 'done';
        var p1 = store.prog[rk(c.id, 1)];
        var p2 = store.prog[rk(c.id, 2)];
        if ((p1 && p1.idx > 0 && !p1.finished) || (p2 && p2.idx > 0 && !p2.finished)) return 'live';
        if (b1 !== undefined || b2 !== undefined) return 'live';
        return 'idle';
    }

    function starRow(score, total, big) {
        var got = starsFor(score, total);
        var row = el('span', 'round-stars');
        for (var i = 0; i < STARS_PER_ROUND; i++) {
            var s = el('span', 'star' + (i < got ? ' on' : ''));
            s.innerHTML = big ? ICONS.starBig : ICONS.star;
            row.appendChild(s);
        }
        return row;
    }

    function starGroups(c) {
        var wrap = el('span', 'stars');
        [1, 2, 3].forEach(function (round) {
            if (round > 1) wrap.appendChild(el('span', 'sep'));
            var group = el('span', 'star-group');
            var best = store.best[rk(c.id, round)];
            var got = best === undefined ? 0 : starsFor(best, questionsOf(c, round).length);
            for (var i = 0; i < STARS_PER_ROUND; i++) {
                var s = el('span', 'star' + (i < got ? ' on' : ''));
                s.innerHTML = ICONS.star;
                group.appendChild(s);
            }
            wrap.appendChild(group);
        });
        return wrap;
    }

    function ring(pct, cls) {
        var r = 52;
        var c = 2 * Math.PI * r;
        var off = c - (Math.max(0, Math.min(100, pct)) / 100) * c;
        var wrap = el('span', cls || 'hero-ring');
        wrap.innerHTML =
            '<svg viewBox="0 0 120 120" aria-hidden="true">' +
            '<circle class="ring-track" cx="60" cy="60" r="' + r + '"></circle>' +
            '<circle class="ring-fill" cx="60" cy="60" r="' + r + '" ' +
            'style="stroke-dasharray:' + c.toFixed(1) + ' ' + c.toFixed(1) + ';stroke-dashoffset:' + off.toFixed(1) + '"></circle>' +
            '</svg>';
        return wrap;
    }

    /* ---------------------------------------------------------- chrome */

    function appBar(opts) {
        var bar = el('header', 'appbar');
        var row = el('div', 'appbar-row');
        if (opts.back) {
            var b = el('button', 'appbar-back');
            b.type = 'button';
            b.setAttribute('aria-label', 'رجوع');
            b.appendChild(svg('back'));
            b.addEventListener('click', opts.back);
            row.appendChild(b);
        } else {
            var brand = el('span', 'brand');
            brand.appendChild(svg('book'));
            row.appendChild(brand);
        }
        var titles = el('div', 'appbar-titles');
        titles.appendChild(el('h1', 'appbar-title', opts.title));
        if (opts.fact) titles.appendChild(el('p', 'sr-fact', opts.fact));
        row.appendChild(titles);

        var theme = el('button', 'theme-btn');
        theme.type = 'button';
        theme.setAttribute('aria-label', store.theme === 'dark' ? 'الوضع الفاتح' : 'الوضع الليلي');
        theme.appendChild(svg(store.theme === 'dark' ? 'sun' : 'moon'));
        theme.addEventListener('click', function () {
            store.theme = store.theme === 'dark' ? 'light' : 'dark';
            save();
            applyTheme();
            render();
        });
        row.appendChild(theme);

        var sound = el('button', 'theme-btn');
        sound.type = 'button';
        sound.setAttribute('aria-label', store.sfx === 'off' ? 'تشغيل الأصوات' : 'كتم الأصوات');
        sound.appendChild(svg(store.sfx === 'off' ? 'mute' : 'sound'));
        sound.addEventListener('click', function () {
            store.sfx = store.sfx === 'off' ? 'on' : 'off';
            save();
            applySfx();
            render();
        });
        row.appendChild(sound);
        bar.appendChild(row);

        if (opts.extra) {
            opts.extra.forEach(function (node) { bar.appendChild(node); });
        }

        setTimeout(function () {
            if (window.scrollY > 4) bar.classList.add('is-scrolled');
        }, 0);
        window.onscroll = function () {
            if (window.scrollY > 4) bar.classList.add('is-scrolled');
            else bar.classList.remove('is-scrolled');
        };
        return bar;
    }

    function setView(v) {
        store.v = v;
        save();
        render();
        window.scrollTo(0, 0);
    }

    /* ---------------------------------------------------------- screens */

    function render() {
        if (examTimer) { clearInterval(examTimer); examTimer = null; }
        root.textContent = '';
        var v = store.v || { kind: 'home' };
        if (v.kind === 'build') return renderBuild(v);
        if (v.kind === 'exam') return renderExam(v);
        if (v.kind === 'examResult') return renderExamResult(v);
        if (v.kind === 'quiz') return renderQuiz(v);
        if (v.kind === 'result') return renderResult(v);
        if (v.kind === 'chapter') return renderChapter(v);
        return renderHome();
    }



    /* --------------------------------------------------------- 3d depth */

    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;

    function tilt(node, max) {
        if (!node || reduced || coarse) return;
        var limit = max || 6;
        var raf = null;
        function move(e) {
            var r = node.getBoundingClientRect();
            var px = (e.clientX - r.left) / r.width - 0.5;
            var py = (e.clientY - r.top) / r.height - 0.5;
            if (raf) cancelAnimationFrame(raf);
            raf = requestAnimationFrame(function () {
                node.style.transform = 'perspective(900px) rotateY(' + (px * limit).toFixed(2) +
                    'deg) rotateX(' + (-py * limit).toFixed(2) + 'deg) translateZ(6px)';
            });
        }
        function leave() {
            if (raf) cancelAnimationFrame(raf);
            node.style.transform = '';
        }
        node.addEventListener('pointermove', move);
        node.addEventListener('pointerleave', leave);
        node.addEventListener('pointercancel', leave);
    }


    /* ------------------------------------------------------- build a system */

    var BUILDS = [
        {
            title: 'مكونات نظم المعلومات',
            hint: 'ستة مكونات بيقوم عليها أي نظام معلومات',
            slots: ['الأجهزة', 'البرمجيات', 'البيانات', 'الشبكات والاتصالات', 'الأفراد', 'الإجراءات'],
            items: [
                { t: 'حاسبات وخوادم وطابعات وأجهزة استشعار', s: 'الأجهزة' },
                { t: 'نظام تشغيل وتطبيقات شؤون الطلاب والاختبارات', s: 'البرمجيات' },
                { t: 'بيانات الطلاب والمقررات والنتائج', s: 'البيانات' },
                { t: 'إنترنت وشبكة محلية وسحابة', s: 'الشبكات والاتصالات' },
                { t: 'مطورون ومحللون وفنيو دعم وطلاب وأعضاء تدريس', s: 'الأفراد' },
                { t: 'سياسات وقواعد وأدلة استخدام', s: 'الإجراءات' }
            ]
        },
        {
            title: 'مكونات النظام الثمانية',
            hint: 'الثمانية اللي بيقوم عليهم تعريف النظام',
            slots: ['المدخلات', 'العمليات', 'المخرجات', 'التغذية الراجعة', 'البيئة الخارجية', 'الحدود', 'الهدف', 'العلاقات والترابط'],
            items: [
                { t: 'طلاب ومناهج وبيانات تدخل النظام', s: 'المدخلات' },
                { t: 'التسجيل وعرض المحتوى وإدارة الأنشطة', s: 'العمليات' },
                { t: 'درجات وتقارير وخريجون', s: 'المخرجات' },
                { t: 'معلومات ترجع من المخرجات لتصحيح المسار', s: 'التغذية الراجعة' },
                { t: 'كل اللي حوالين النظام ويأثر فيه ويتأثر بيه', s: 'البيئة الخارجية' },
                { t: 'الفواصل بين اللي جوّه النظام واللي برّه', s: 'الحدود' },
                { t: 'الغاية اللي النظام اتبني عشانها', s: 'الهدف' },
                { t: 'الروابط اللي بتخلي المكونات وحدة واحدة', s: 'العلاقات والترابط' }
            ]
        }
    ];

    function startBuild(which) {
        setView({ kind: 'build', which: which || 0, placed: {}, sel: null, checked: false });
    }

    function renderBuild(v) {
        var b = BUILDS[v.which] || BUILDS[0];
        var placed = v.placed || {};
        var placedCount = Object.keys(placed).length;

        var app = el('div', 'app');
        app.appendChild(appBar({
            back: function () { setView({ kind: 'home' }); },
            title: 'ابنِ النظام بنفسك',
            fact: b.title
        }));

        var screen = el('main', 'screen');
        var main = el('div', 'main');

        main.appendChild(el('p', 'build-hint', b.hint));

        var slots = el('div', 'build-slots');
        b.slots.forEach(function (name, si) {
            var itemIdx = null;
            Object.keys(placed).forEach(function (k) { if (Number(k) === si) itemIdx = placed[k]; });
            var filled = itemIdx !== null && itemIdx !== undefined;
            var cls = 'build-slot' + (filled ? ' is-filled' : '');
            if (v.checked && filled) cls += (b.items[itemIdx].s === name ? ' is-ok' : ' is-bad');
            var slot = el('div', cls);
            var head = el('div', 'slot-head');
            head.appendChild(el('span', 'slot-name', name));
            if (v.checked && filled) {
                var mark = el('span', 'slot-mark');
                mark.appendChild(svg(b.items[itemIdx].s === name ? 'check' : 'cross'));
                head.appendChild(mark);
            }
            slot.appendChild(head);
            var body = el('div', 'slot-body');
            if (filled) body.textContent = b.items[itemIdx].t;
            else body.textContent = 'اختار كارت وحطه هنا';
            slot.appendChild(body);
            slot.addEventListener('click', function () {
                if (v.checked) return;
                if (v.sel === null || v.sel === undefined) {
                    if (filled) { delete placed[si]; v.placed = placed; save(); render(); }
                    return;
                }
                Object.keys(placed).forEach(function (k) {
                    if (placed[k] === v.sel) delete placed[k];
                });
                placed[si] = v.sel;
                v.placed = placed;
                v.sel = null;
                save();
                render();
            });
            slots.appendChild(slot);
        });
        main.appendChild(slots);

        var poolItems = b.items.map(function (it, i) { return i; }).filter(function (i) {
            return Object.keys(placed).every(function (k) { return placed[k] !== i; });
        });

        if (!v.checked && poolItems.length) {
            var pool = el('div', 'build-pool');
            poolItems.forEach(function (i) {
                var chip = el('button', 'build-chip' + (v.sel === i ? ' is-sel' : ''));
                chip.type = 'button';
                chip.textContent = b.items[i].t;
                chip.addEventListener('click', function () {
                    v.sel = v.sel === i ? null : i;
                    save();
                    render();
                });
                pool.appendChild(chip);
            });
            main.appendChild(pool);
        }

        if (v.checked) {
            var right = 0;
            Object.keys(placed).forEach(function (k) {
                if (b.items[placed[k]].s === b.slots[Number(k)]) right += 1;
            });
            var fb = el('div', 'sr-fb ' + (right === b.slots.length ? 'is-ok' : 'is-bad'));
            var icon = el('span', 'fb-icon');
            icon.appendChild(svg(right === b.slots.length ? 'check' : 'cross'));
            fb.appendChild(icon);
            var body = el('div', 'fb-body');
            body.appendChild(el('div', 'fb-head', right + ' من ' + b.slots.length + ' صح'));
            body.appendChild(el('div', 'sr-why', right === b.slots.length
                ? 'النظام كامل. جرّب التاني أو ارجع للمستويات.'
                : 'شوف الكروت المعلّمة بالأحمر وحاول تاني.'));
            fb.appendChild(body);
            main.appendChild(fb);
        }

        screen.appendChild(main);
        app.appendChild(screen);

        var action = el('div', 'action-bar');
        if (!v.checked) {
            var check = el('button', 'sr-btn sr-btn-main');
            check.type = 'button';
            check.textContent = 'خلّص واعرض النتيجة';
            check.disabled = placedCount < b.slots.length;
            check.addEventListener('click', function () {
                v.checked = true;
                var right = 0;
                Object.keys(placed).forEach(function (k) {
                    if (b.items[placed[k]].s === b.slots[Number(k)]) right += 1;
                });
                if (right === b.slots.length) sfx('finish'); else sfx('wrong');
                save();
                render();
            });
            action.appendChild(check);
        } else {
            var again = el('button', 'sr-btn sr-btn-main');
            again.type = 'button';
            again.textContent = 'جرّبه تاني';
            again.addEventListener('click', function () { startBuild(v.which); });
            action.appendChild(again);
            var other = el('button', 'sr-btn sr-btn-ghost');
            other.type = 'button';
            other.textContent = v.which === 0 ? 'النظام الثمانية' : 'مكونات نظم المعلومات';
            other.addEventListener('click', function () { startBuild(v.which === 0 ? 1 : 0); });
            action.appendChild(other);
        }
        app.appendChild(action);

        root.appendChild(app);
    }

    /* ------------------------------------------------------- final exam */

    function examPaper() {
        var pool = [];
        CH.forEach(function (c) {
            [1, 2, 3].forEach(function (level) {
                questionsOf(c, level).forEach(function (q, i) {
                    pool.push({ c: c.id, r: level, i: i, q: q });
                });
            });
        });
        for (var i = pool.length - 1; i > 0; i--) {
            var j = Math.floor(Math.random() * (i + 1));
            var t = pool[i]; pool[i] = pool[j]; pool[j] = t;
        }
        var rand = mulberry((Date.now() % 900000) + 7);
        var prevA = -1;
        return pool.slice(0, EXAM_SIZE).map(function (ref) {
            var sh = shuffleOpts(ref.q, rand, prevA);
            prevA = sh.a;
            return { c: ref.c, r: ref.r, i: ref.i, q: ref.q.q, why: ref.q.why, o: sh.o, a: sh.a };
        });
    }

    function examQuestion(ref) { return ref && ref.q ? ref : null; }

    function examLeft(v) { return Math.max(0, EXAM_MS - (Date.now() - v.started)); }

    function mmss(ms) {
        var t = Math.ceil(ms / 1000);
        var m = Math.floor(t / 60);
        var sec = t % 60;
        return (m < 10 ? '0' : '') + m + ':' + (sec < 10 ? '0' : '') + sec;
    }

    function startExam() {
        setView({ kind: 'exam', idx: 0, picked: null, score: 0, order: examPaper(), started: Date.now() });
    }

    function pickExam(v, q, k) {
        if (v.picked !== null && v.picked !== undefined) return;
        v.picked = k;
        if (k === q.a) { v.score += 1; sfx('correct'); } else { sfx('wrong'); }
        save();
        render();
        var cur = store.v;
        setTimeout(function () {
            if (!store.v || store.v.kind !== 'exam') return;
            var w = store.v;
            if (w.idx < w.order.length - 1) {
                w.idx += 1;
                w.picked = null;
                save();
                render();
            } else {
                finishExam(w);
            }
        }, 780);
    }

    function finishExam(v) {
        var total = v.order.length;
        var pct = Math.round((v.score / total) * 100);
        if (store.examBest === undefined || pct > store.examBest) store.examBest = pct;
        sfx('finish');
        setView({ kind: 'examResult', score: v.score, total: total, used: Date.now() - v.started, pct: pct });
    }

    function renderExam(v) {
        if (!v.order || !v.order.length) return setView({ kind: 'home' });
        if (v.idx >= v.order.length) return finishExam(v);
        var ref = v.order[v.idx];
        var q = examQuestion(ref);
        if (!q) return finishExam(v);
        var cut = v.hint ? cutIndex(q, null) : -1;
        var answered = v.picked !== null && v.picked !== undefined;
        var correct = answered && v.picked === q.a;
        var left = examLeft(v);

        var app = el('div', 'app');

        var hud = el('div', 'quiz-hud');
        var timeEl = el('span', 'streak-chip' + (left < 60000 ? ' is-cold' : ''));
        timeEl.appendChild(svg('clock'));
        timeEl.appendChild(document.createTextNode(' '));
        timeEl.appendChild(el('b', 'exam-clock', mmss(left)));
        hud.appendChild(timeEl);

        var scoreEl = el('span', 'xp-chip');
        scoreEl.appendChild(svg('trophy'));
        scoreEl.appendChild(el('b', null, v.score + '/' + v.order.length));
        hud.appendChild(scoreEl);

        var bar = el('div', 'quiz-bar');
        var fill = el('i');
        fill.style.width = Math.round((v.idx / v.order.length) * 100) + '%';
        bar.appendChild(fill);

        app.appendChild(appBar({
            back: function () { setView({ kind: 'home' }); },
            title: 'الاختبار النهائي',
            fact: 'سؤال ' + (v.idx + 1) + ' من ' + v.order.length,
            extra: [hud, bar]
        }));

        var screen = el('main', 'screen');
        var main = el('div', 'main q-wrap');
        var card = el('section', 'q-card');
        card.appendChild(el('p', 'sr-question', q.q));

        if (!answered) {
            if (v.hint) {
                var hb = el('div', 'sr-hint');
                var tag = el('span', 'hint-tag');
                tag.appendChild(svg('bolt'));
                tag.appendChild(el('span', null, 'تلميح'));
                hb.appendChild(tag);
                var ht = el('span', 'hint-text');
                rich(ht, hintOf(q));
                hb.appendChild(ht);
                card.appendChild(hb);
            } else {
                var hbtn = el('button', 'hint-btn');
                hbtn.type = 'button';
                hbtn.appendChild(svg('bolt'));
                hbtn.appendChild(el('span', null, 'تلميح'));
                hbtn.addEventListener('click', function () { v.hint = true; save(); render(); });
                card.appendChild(hbtn);
            }
        }

        var opts = el('div', 'sr-opts');
        q.o.forEach(function (opt, k) {
            var cls = 'sr-opt';
            if (answered) {
                if (k === q.a) cls += ' is-ok';
                else if (k === v.picked) cls += ' is-bad';
                else cls += ' is-dim';
            } else if (k === cut) {
                cls += ' is-cut';
            }
            var b = el('button', cls);
            b.type = 'button';
            b.setAttribute('data-a', k === q.a ? '1' : '0');
            if (k === cut) b.disabled = true;
            b.appendChild(el('span', 'sr-key', LETTERS[k] || ''));
            b.appendChild(el('span', 'opt-text', opt));
            b.addEventListener('click', function () { pickExam(v, q, k); });
            opts.appendChild(b);
        });
        card.appendChild(opts);
        main.appendChild(card);

        if (answered) {
            main.appendChild(el('p', 'exam-hint', correct ? 'صح، كمّل' : 'الغلط اتسجل، كمّل'));
        }

        screen.appendChild(main);
        app.appendChild(screen);
        root.appendChild(app);

        examTimer = setInterval(function () {
            var node = document.querySelector('.exam-clock');
            if (!node) return;
            var rem = examLeft(store.v || v);
            node.textContent = mmss(rem);
            if (rem <= 0) {
                clearInterval(examTimer);
                examTimer = null;
                finishExam(store.v || v);
            }
        }, 500);
    }

    function renderExamResult(v) {
        var app = el('div', 'app');
        app.appendChild(appBar({
            back: function () { setView({ kind: 'home' }); },
            title: 'نتيجة الاختبار',
            fact: 'الاختبار النهائي'
        }));

        var screen = el('main', 'screen');
        var main = el('div', 'main');

        var rank = v.pct >= 90 ? 'ممتاز' : v.pct >= 75 ? 'جيد جدًا'
            : v.pct >= 50 ? 'ناجح' : 'محتاج مراجعة';

        var stars = starsFor(v.score, v.total);
        if (stars > 0) setTimeout(function () { sfx('star'); }, 220);

        var card = el('section', 'sr-result');

        var starBox = el('div', 'result-stars');
        for (var i = 0; i < STARS_PER_ROUND; i++) {
            var st = el('span', 'star' + (i < stars ? ' on' : ''));
            st.innerHTML = i < stars ? ICONS.starBig : ICONS.starOutline;
            starBox.appendChild(st);
        }
        card.appendChild(starBox);

        var ringBox = ring(v.pct, 'result-ring');
        var ringText = el('span', 'result-ring-text');
        ringText.appendChild(el('div', 'sr-big', v.score + ' من ' + v.total));
        ringText.appendChild(el('div', 'result-pct', v.pct + '%'));
        ringBox.appendChild(ringText);
        card.appendChild(ringBox);

        card.appendChild(el('p', null, 'تقديرك: ' + rank + '. الوقت اللي أخدته ' + mmss(v.used) + '.'));

        var chips = el('div', 'result-chips');
        var xpChip = el('span', 'xp-earned');
        xpChip.appendChild(svg('xp'));
        xpChip.appendChild(el('span', null, '+' + (v.score * XP_CORRECT) + ' XP'));
        chips.appendChild(xpChip);
        if (store.examBest !== undefined) {
            var bestChip = el('span', 'result-best');
            bestChip.appendChild(svg('trophy'));
            bestChip.appendChild(el('span', null, 'أفضل نسبة ' + store.examBest + '%'));
            chips.appendChild(bestChip);
        }
        card.appendChild(chips);
        main.appendChild(card);

        var actions = el('div', 'result-actions');
        var again = el('button', 'sr-btn sr-btn-main');
        again.type = 'button';
        again.textContent = 'اختبار جديد';
        again.addEventListener('click', startExam);
        actions.appendChild(again);
        var home = el('button', 'sr-btn sr-btn-ghost');
        home.type = 'button';
        home.textContent = 'رجوع للمستويات';
        home.addEventListener('click', function () { setView({ kind: 'home' }); });
        actions.appendChild(home);
        main.appendChild(actions);

        screen.appendChild(main);
        app.appendChild(screen);
        root.appendChild(app);
    }

    function renderHome() {
        var app = el('div', 'app');
        app.appendChild(appBar({
            title: 'مذاكرة تحليل النظم',
            fact: CH.length + ' فصول · ' + totalQuestions() + ' سؤال'
        }));

        var screen = el('main', 'screen');
        var main = el('div', 'main');

        var xp = totalXp();
        var lvl = playerLevel();
        var toNext = XP_LEVEL - levelProgress();

        /* ---- player card ---- */
        var hero = el('section', 'hero');

        var top = el('div', 'hero-top');
        var orb = el('span', 'level-orb');
        orb.appendChild(el('b', null, String(lvl)));
        orb.appendChild(el('i', null, 'المستوى'));
        top.appendChild(orb);

        var xpBox = el('div', 'hero-xp');
        xpBox.appendChild(el('p', 'hero-label', 'مجموع النقاط'));
        var xpVal = el('p', 'hero-xp-value', String(xp));
        xpVal.appendChild(el('span', null, 'XP'));
        xpBox.appendChild(xpVal);
        var bar = el('div', 'xp-bar');
        var fill = el('i');
        fill.style.width = Math.round((levelProgress() / XP_LEVEL) * 100) + '%';
        bar.appendChild(fill);
        xpBox.appendChild(bar);
        xpBox.appendChild(el('p', 'hero-xp-next', 'باقي ' + toNext + ' نقطة للمستوى ' + (lvl + 1)));
        top.appendChild(xpBox);
        hero.appendChild(top);

        var chips = el('div', 'hero-chips');
        var best = bestRound();
        var bestChip = el('span', 'chip chip-best sr-best');
        bestChip.appendChild(svg('trophy'));
        bestChip.appendChild(el('span', null, 'أفضل نتيجة ' + (best ? best.score + '/' + best.total : '—')));
        chips.appendChild(bestChip);

        var streakChip = el('span', 'chip chip-streak');
        streakChip.appendChild(svg('bolt'));
        var streakTxt = el('span');
        streakTxt.appendChild(document.createTextNode('أفضل سلسلة '));
        streakTxt.appendChild(el('b', null, String(bestStreak())));
        streakChip.appendChild(streakTxt);
        chips.appendChild(streakChip);
        hero.appendChild(chips);

        var resume = null;
        for (var i = 0; i < CH.length && !resume; i++) {
            [1, 2, 3].forEach(function (round) {
                if (resume) return;
                var pr = store.prog[rk(CH[i].id, round)];
                if (pr && pr.idx > 0 && !pr.finished) resume = { id: CH[i].id, round: round, prog: pr };
            });
        }
        if (resume) {
            var go = el('button', 'hero-go');
            go.type = 'button';
            go.appendChild(svg('bolt'));
            go.appendChild(el('span', null, 'كمّل المستوى ' + resume.round + ' · سؤال ' + (resume.prog.idx + 1)));
            go.addEventListener('click', function () {
                setView({ kind: 'quiz', id: resume.id, round: resume.round, idx: resume.prog.idx,
                    picked: resume.prog.picked, score: resume.prog.score, streak: resume.prog.streak || 0,
                    seed: resume.prog.seed, tries: resume.prog.tries || 0, wrongPick: resume.prog.wrongPick,
                    hint: !!resume.prog.hint, retry: resume.prog.retry || 0 });
            });
            hero.appendChild(go);
        } else if (roundsDone() === 0) {
            var start = el('button', 'hero-go');
            start.type = 'button';
            start.appendChild(el('span', null, 'ابدأ المستوى الأول'));
            start.appendChild(svg('arrow'));
            start.addEventListener('click', function () {
                setView({ kind: 'quiz', id: CH[0].id, round: 1, idx: 0, picked: null, score: 0, streak: 0,
                    seed: (Date.now() % 900000) + 1, tries: 0, wrongPick: null, hint: false, retry: 0 });
            });
            hero.appendChild(start);
        }
        main.appendChild(hero);
        tilt(hero, 7);

        var examCard = el('section', 'exam-card');
        var examIcon = el('span', 'exam-icon');
        examIcon.appendChild(svg('trophy'));
        examCard.appendChild(examIcon);
        var examBody = el('div', 'exam-body');
        examBody.appendChild(el('h2', 'exam-title', 'الاختبار النهائي'));
        examBody.appendChild(el('p', 'exam-sub',
            EXAM_SIZE + ' سؤال من كل الفصول · ' + Math.round(EXAM_MS / 60000) + ' دقيقة' +
            (store.examBest !== undefined ? ' · أفضل نسبة ' + store.examBest + '%' : '')));
        examCard.appendChild(examBody);
        var examGo = el('button', 'sr-btn sr-btn-main exam-go');
        examGo.type = 'button';
        examGo.textContent = 'ابدأ';
        examGo.addEventListener('click', startExam);
        examCard.appendChild(examGo);
        main.appendChild(examCard);
        tilt(examCard, 5);

        var buildCard = el('section', 'exam-card build-card');
        var buildIcon = el('span', 'exam-icon build-icon');
        buildIcon.appendChild(svg('layers'));
        buildCard.appendChild(buildIcon);
        var buildBody = el('div', 'exam-body');
        buildBody.appendChild(el('h2', 'exam-title', 'ابنِ النظام بنفسك'));
        buildBody.appendChild(el('p', 'exam-sub', 'ركّب مكونات النظام في مكانها'));
        buildCard.appendChild(buildBody);
        var buildGo = el('button', 'sr-btn sr-btn-main exam-go');
        buildGo.type = 'button';
        buildGo.textContent = 'ابنِ';
        buildGo.addEventListener('click', function () { startBuild(0); });
        buildCard.appendChild(buildGo);
        main.appendChild(buildCard);
        tilt(buildCard, 5);

        /* ---- stat tiles ---- */
        var stats = el('section', 'stats');
        [
            ['xp', String(xp), 'نقطة'],
            ['star', totalStars() + '/' + maxStars(), 'نجوم'],
            ['layers', String(roundsDone()) + '/' + roundCount(), 'مستوى']
        ].forEach(function (t) {
            var s = el('div', 'stat');
            s.appendChild(svg(t[0], 'stat-ico'));
            s.appendChild(el('div', 'stat-value', t[1]));
            s.appendChild(el('span', 'stat-label', t[2]));
            stats.appendChild(s);
        });
        main.appendChild(stats);

        /* ---- levels ---- */
        var list = el('section', 'levels');
        var label = el('p', 'section-label');
        label.appendChild(el('span', null, 'المستويات'));
        label.appendChild(el('span', null, 'اختر فصلاً وابدأ'));
        list.appendChild(label);

        CH.forEach(function (c) {
            var state = levelState(c);
            var card = el('button', 'sr-card');
            card.type = 'button';

            var badge = el('span', 'level-badge' + (state === 'done' ? ' is-done' : state === 'live' ? ' is-live' : ''));
            if (state === 'done') badge.appendChild(svg('check'));
            else badge.textContent = String(c.id);
            card.appendChild(badge);

            var body = el('span', 'level-body');
            var ltop = el('span', 'level-top');
            ltop.appendChild(el('span', 'ch-title', c.title));
            ltop.appendChild(el('span', 'level-state' + (state === 'done' ? ' is-done' : state === 'live' ? ' is-live' : ''),
                state === 'done' ? 'مكتمل' : state === 'live' ? 'جاري' : 'لم يبدأ'));
            body.appendChild(ltop);
            body.appendChild(el('span', 'ch-en', c.en));
            body.appendChild(el('span', 'ch-meta', (c.round1.length + c.round2.length) + ' سؤال · 3 مستويات'));
            body.appendChild(starGroups(c));
            card.appendChild(body);

            var chev = el('span', 'level-chev');
            chev.appendChild(svg('chevron'));
            card.appendChild(chev);

            card.addEventListener('click', function () { setView({ kind: 'chapter', id: c.id }); });
            list.appendChild(card);
        });

        main.appendChild(list);
        Array.prototype.forEach.call(list.children, function (card) { tilt(card, 5); });
        screen.appendChild(main);
        app.appendChild(screen);
        root.appendChild(app);
    }

    /* ---------------------------------------------------------- content blocks */

    var ENRE = /([A-Za-z][A-Za-z0-9&\/\.\-\+#]*)/g;

    function fmt(s) {
        return String(s).replace(ENRE, '<span class="en" dir="ltr">$1</span>');
    }

    function rich(node, s) { node.innerHTML = fmt(s); return node; }

    function blockTable(spec) {
        var cap = spec[1], head = spec[2], rows = spec[3];
        var box = el('div', 'x-tw');
        var tb = document.createElement('table');
        tb.className = 'x-table' + (head.length > 3 ? ' x-table-wide' : '');
        if (cap) {
            var c = document.createElement('caption');
            c.innerHTML = fmt(cap);
            tb.appendChild(c);
        }
        var th = document.createElement('thead');
        var tr = document.createElement('tr');
        head.forEach(function (h) {
            var t = document.createElement('th');
            t.innerHTML = fmt(h);
            tr.appendChild(t);
        });
        th.appendChild(tr);
        tb.appendChild(th);
        var tbody = document.createElement('tbody');
        rows.forEach(function (r) {
            var row = document.createElement('tr');
            r.forEach(function (cell, i) {
                var td = document.createElement(i === 0 ? 'th' : 'td');
                if (i === 0) td.className = 'x-rowhead';
                if (/^[0-9]+$/.test(cell)) td.className = 'x-num';
                td.innerHTML = fmt(cell);
                row.appendChild(td);
            });
            tbody.appendChild(row);
        });
        tb.appendChild(tbody);
        box.appendChild(tb);
        return box;
    }

    function renderBlocks(host, blocks) {
        var wrap = el('div', 'x-blocks');
        blocks.forEach(function (b) {
            var k = b[0], node = null;
            if (k === 'p') {
                node = el('p', 'x-p');
                rich(node, b[1]);
            } else if (k === 'note') {
                node = el('div', 'x-note');
                node.appendChild(el('span', 'x-note-i'));
                var nb = el('span', 'x-note-t');
                rich(nb, b[1]);
                node.appendChild(nb);
            } else if (k === 'ul') {
                node = el('ul', 'x-ul');
                b[1].forEach(function (it) {
                    var l = el('li');
                    rich(l, it);
                    node.appendChild(l);
                });
            } else if (k === 'st') {
                node = el('ol', 'x-steps');
                b[1].forEach(function (it) {
                    var l = el('li', 'x-step');
                    var tt = el('b', 'x-step-t');
                    rich(tt, it[0]);
                    l.appendChild(tt);
                    if (it[1]) {
                        var dd = el('span', 'x-step-d');
                        rich(dd, it[1]);
                        l.appendChild(dd);
                    }
                    node.appendChild(l);
                });
            } else if (k === 'kv') {
                node = el('div', 'x-kv');
                b[1].forEach(function (r) {
                    var row = el('div', 'x-kv-row');
                    var kk = el('span', 'x-kv-k');
                    rich(kk, r[0]);
                    var vv = el('span', 'x-kv-v');
                    rich(vv, r[1]);
                    row.appendChild(kk);
                    row.appendChild(vv);
                    node.appendChild(row);
                });
            } else if (k === 't') {
                node = blockTable(b);
            } else if (k === 'fl') {
                node = el('div', 'x-flow');
                b[1].forEach(function (it, ix) {
                    if (ix) node.appendChild(el('span', 'x-flow-a', '\u2190'));
                    var chip = el('span', 'x-flow-i');
                    rich(chip, it);
                    node.appendChild(chip);
                });
            } else if (k === 'fig') {
                node = document.createElement('figure');
                node.className = 'x-fig';
                var fn = window.FIG && window.FIG[b[1]];
                if (fn) node.innerHTML = fn();
                var cap = document.createElement('figcaption');
                cap.innerHTML = fmt(b[2] || '');
                node.appendChild(cap);
            } else if (k === 'sum') {
                node = el('div', 'x-sum');
                b[1].forEach(function (r) {
                    var row = el('div', 'x-sum-row');
                    var kk = el('span', 'x-sum-k');
                    rich(kk, r[0]);
                    var vv = el('span', 'x-sum-v');
                    rich(vv, r[1]);
                    row.appendChild(kk);
                    row.appendChild(vv);
                    node.appendChild(row);
                });
            }
            if (node) wrap.appendChild(node);
        });
        host.appendChild(wrap);
    }

    function renderChapter(v) {
        var c = chapterById(v.id);
        if (!c) return setView({ kind: 'home' });
        var count = c.round1.length + c.round2.length;

        var app = el('div', 'app');
        app.appendChild(appBar({
            back: function () { setView({ kind: 'home' }); },
            title: c.title,
            fact: 'الفصل ' + c.id + ' · ' + count + ' سؤال'
        }));

        var screen = el('main', 'screen');
        var main = el('div', 'main');

        var head = el('section', 'ch-head');
        var headTop = el('div', 'ch-head-top');
        var badge = el('span', 'level-badge is-live');
        badge.textContent = String(c.id);
        headTop.appendChild(badge);
        headTop.appendChild(el('span', 'ch-eyebrow', 'المستوى ' + c.id + ' · ' + count + ' سؤال'));
        head.appendChild(headTop);
        head.appendChild(el('h1', null, c.title));
        head.appendChild(el('p', 'ch-en', c.en));
        var cov = el('p', 'coverage');
        cov.appendChild(el('b', null, 'تغطية الفصل: '));
        cov.appendChild(document.createTextNode(trimCoverage(c.coverage)));
        head.appendChild(cov);
        main.appendChild(head);

        var label = el('p', 'section-label');
        label.appendChild(el('span', null, 'الشرح'));
        label.appendChild(el('span', null, c.explain.length + ' نقطة'));
        main.appendChild(label);

        var timeline = el('section', 'timeline');
        c.explain.forEach(function (e, i) {
            var box = el('article', 'sr-exp');
            box.appendChild(el('span', 'sr-exp-index', String(i + 1)));
            var body = el('div', 'sr-exp-body');
            body.appendChild(el('h3', null, e.h));
            var lay = window.LAYOUT && window.LAYOUT[c.id + ':' + i];
            if (lay) {
                renderBlocks(body, lay);
                var det = document.createElement('details');
                det.className = 'x-raw';
                var sm = document.createElement('summary');
                sm.textContent = 'النص الكامل للكارت';
                det.appendChild(sm);
                var rp = el('p', 'x-raw-p');
                rich(rp, e.p);
                det.appendChild(rp);
                body.appendChild(det);
            } else {
                var p0 = el('p', null);
                rich(p0, e.p);
                body.appendChild(p0);
            }
            box.appendChild(body);
            timeline.appendChild(box);
        });
        main.appendChild(timeline);

        var roundsLabel = el('p', 'section-label');
        roundsLabel.appendChild(el('span', null, 'المستويات — من الأسهل للأصعب'));
        roundsLabel.appendChild(el('span', null, 'اختبر نفسك'));
        main.appendChild(roundsLabel);

        var rounds = el('section', 'rounds');
        [1, 2, 3].forEach(function (round) {
            var qs = questionsOf(c, round);
            var bestScore = store.best[rk(c.id, round)];
            var prog = store.prog[rk(c.id, round)];
            var inProgress = prog && prog.idx > 0 && !prog.finished;

            var card = el('div', 'round-card');
            var top = el('div', 'round-top');
            top.appendChild(el('span', 'round-name', 'المستوى ' + round + ' · ' + LEVEL_NAMES[round - 1]));
            top.appendChild(starRow(bestScore === undefined ? 0 : bestScore, qs.length, false));

            var state = el('span', 'round-state');
            if (bestScore !== undefined) {
                state.className = 'round-state is-done';
                state.textContent = 'أفضل ' + bestScore + '/' + qs.length;
            } else if (inProgress) {
                state.className = 'round-state is-live';
                state.textContent = 'واقف عند ' + (prog.idx + 1);
            } else {
                state.textContent = 'لسه ما بدأتش';
            }
            top.appendChild(state);
            card.appendChild(top);

            var bar = el('div', 'round-bar');
            var fill = el('i');
            var fillPct = bestScore !== undefined ? Math.round((bestScore / qs.length) * 100)
                : inProgress ? Math.round((prog.idx / qs.length) * 100) : 0;
            fill.style.width = fillPct + '%';
            if (bestScore !== undefined) fill.className = 'is-done';
            bar.appendChild(fill);
            card.appendChild(bar);

            var meta = el('p', 'round-meta');
            meta.textContent = qs.length + ' سؤال' + (bestScore !== undefined ? ' · آخر نتيجة ' + bestScore : '');
            card.appendChild(meta);

            var cta = el('button', 'sr-btn ' + (inProgress ? 'sr-btn-main' : 'sr-btn-quiet'));
            cta.type = 'button';
            cta.setAttribute('data-round', String(round));
            cta.setAttribute('data-level', String(round));
            cta.textContent = inProgress ? 'كمّل من سؤال ' + (prog.idx + 1)
                : bestScore !== undefined ? 'أعد المستوى' : 'ابدأ المستوى';
            cta.addEventListener('click', function () {
                if (inProgress) {
                    setView({ kind: 'quiz', id: c.id, round: round, idx: prog.idx, picked: prog.picked,
                        score: prog.score, streak: prog.streak || 0, seed: prog.seed,
                        tries: prog.tries || 0, wrongPick: prog.wrongPick, hint: !!prog.hint,
                        retry: prog.retry || 0 });
                } else {
                    delete store.prog[rk(c.id, round)];
                    save();
                    setView({ kind: 'quiz', id: c.id, round: round, idx: 0, picked: null, score: 0, streak: 0,
                        seed: (Date.now() % 900000) + 1, tries: 0, wrongPick: null, hint: false, retry: 0 });
                }
            });
            card.appendChild(cta);

            if (inProgress) {
                var restart = el('button', 'sr-btn sr-btn-ghost');
                restart.type = 'button';
                restart.textContent = 'ابدأ من الأول';
                restart.addEventListener('click', function () {
                    delete store.prog[rk(c.id, round)];
                    save();
                    setView({ kind: 'quiz', id: c.id, round: round, idx: 0, picked: null, score: 0, streak: 0 });
                });
                card.appendChild(restart);
            }

            rounds.appendChild(card);
        });
        main.appendChild(rounds);

        screen.appendChild(main);
        app.appendChild(screen);
        root.appendChild(app);
    }

    function renderQuiz(v) {
        var c = chapterById(v.id);
        if (!c) return setView({ kind: 'home' });
        var qs = questionsOf(c, v.round);
        if (!v.seed) v.seed = (Date.now() % 900000) + 1;
        var items = paper(v.id, v.round, v.seed);
        if (v.idx >= items.length) {
            return setView({ kind: 'result', id: v.id, round: v.round, score: v.score, retry: v.retry || 0 });
        }

        var q = items[v.idx];
        var picked = v.picked;
        var answered = picked !== null && picked !== undefined;
        var correct = answered && picked === q.a;
        var streak = v.streak || 0;
        var wrongPick = (v.wrongPick === undefined) ? null : v.wrongPick;
        var cut = v.hint ? cutIndex(q, wrongPick) : -1;

        var app = el('div', 'app');

        var hud = el('div', 'quiz-hud');
        var streakEl = el('span', 'streak-chip' + (streak > 0 ? '' : ' is-cold'));
        streakEl.appendChild(svg('bolt'));
        streakEl.appendChild(document.createTextNode('سلسلة '));
        streakEl.appendChild(el('b', null, String(streak)));
        hud.appendChild(streakEl);

        var xpEl = el('span', 'xp-chip');
        xpEl.appendChild(svg('xp'));
        xpEl.appendChild(el('b', null, String(v.score * XP_CORRECT)));
        xpEl.appendChild(document.createTextNode('XP'));
        hud.appendChild(xpEl);

        var bar = el('div', 'quiz-bar');
        var fill = el('i');
        fill.style.width = Math.round((v.idx / qs.length) * 100) + '%';
        bar.appendChild(fill);

        app.appendChild(appBar({
            back: function () { setView({ kind: 'chapter', id: c.id }); },
            title: 'المستوى ' + v.round + ' · ' + LEVEL_NAMES[v.round - 1],
            fact: 'المستوى ' + v.round + ' · سؤال ' + (v.idx + 1) + ' من ' + items.length,
            extra: [hud, bar]
        }));

        var screen = el('main', 'screen');
        var main = el('div', 'main q-wrap');

        var card = el('section', 'q-card' + (answered && !correct ? ' is-shake' : ''));
        card.appendChild(el('p', 'sr-question', q.q));

        if (!answered) {
            if (v.hint) {
                var hb = el('div', 'sr-hint');
                var tag = el('span', 'hint-tag');
                tag.appendChild(svg('bolt'));
                tag.appendChild(el('span', null, 'تلميح'));
                hb.appendChild(tag);
                var ht = el('span', 'hint-text');
                rich(ht, hintOf(q));
                hb.appendChild(ht);
                card.appendChild(hb);
            } else {
                var hbtn = el('button', 'hint-btn');
                hbtn.type = 'button';
                hbtn.appendChild(svg('bolt'));
                hbtn.appendChild(el('span', null, 'تلميح'));
                hbtn.addEventListener('click', function () { v.hint = true; save(); render(); });
                card.appendChild(hbtn);
            }
        }

        var opts = el('div', 'sr-opts');
        q.o.forEach(function (opt, k) {
            var cls = 'sr-opt';
            if (answered) {
                if (k === q.a) cls += ' is-ok';
                else if (k === picked) cls += ' is-bad';
                else cls += ' is-dim';
            } else if (k === wrongPick) {
                cls += ' is-bad is-locked';
            } else if (k === cut) {
                cls += ' is-cut';
            }
            var b = el('button', cls);
            b.type = 'button';
            b.setAttribute('data-a', k === q.a ? '1' : '0');
            if (k === wrongPick || k === cut) b.disabled = true;
            b.appendChild(el('span', 'sr-key', LETTERS[k] || ''));
            b.appendChild(el('span', 'opt-text', opt));
            b.addEventListener('click', function () { pick(v, q, k); });
            opts.appendChild(b);
        });
        card.appendChild(opts);
        main.appendChild(card);

        if (!answered && v.tries) {
            var tb = el('div', 'sr-fb is-bad is-soft');
            var ti = el('span', 'fb-icon');
            ti.appendChild(svg('cross'));
            tb.appendChild(ti);
            var tbody = el('div', 'fb-body');
            tbody.appendChild(el('div', 'fb-head', 'مش صح — محاولة تانية'));
            tbody.appendChild(el('div', 'sr-why', 'الخيار اللي اخترته اتشال، والاختيار اللي مش صح عليه علامة. جرّب تختار تاني.'));
            tb.appendChild(tbody);
            main.appendChild(tb);
        }

        if (answered) {
            var fb = el('div', 'sr-fb ' + (correct ? 'is-ok' : 'is-bad'));
            var icon = el('span', 'fb-icon');
            icon.appendChild(svg(correct ? 'check' : 'cross'));
            fb.appendChild(icon);

            var body = el('div', 'fb-body');
            body.appendChild(el('div', 'fb-head', correct
                ? (v.tries ? 'صح في المحاولة التانية' : 'إجابة صحيحة')
                : 'الصح: ' + q.o[q.a]));
            body.appendChild(el('span', 'fb-label', 'ليه؟'));
            var whyEl = el('div', 'sr-why');
            rich(whyEl, q.why);
            body.appendChild(whyEl);
            fb.appendChild(body);
            main.appendChild(fb);
        }

        screen.appendChild(main);
        app.appendChild(screen);

        var action = el('div', 'action-bar');
        var next = el('button', 'sr-btn sr-btn-main');
        next.type = 'button';
        next.textContent = v.idx === qs.length - 1 ? 'شوف النتيجة' : 'السؤال التالي';
        next.disabled = !answered;
        next.addEventListener('click', function () { next_(v, qs); });
        action.appendChild(next);
        app.appendChild(action);

        root.appendChild(app);

        if (answered && correct) {
            var chip = document.querySelector('.xp-chip');
            if (chip) {
                chip.classList.add('is-bump');
                var num = chip.querySelector('b');
                if (num) countUp(num, (v.score - 1) * XP_CORRECT, v.score * XP_CORRECT);
            }
        }
    }

    function countUp(node, from, to) {
        var start = 0;
        function step(now) {
            if (!start) start = now;
            var t = Math.min(1, (now - start) / 420);
            var eased = 1 - Math.pow(1 - t, 3);
            node.textContent = String(Math.round(from + (to - from) * eased));
            if (t < 1) requestAnimationFrame(step);
        }
        node.textContent = String(from);
        requestAnimationFrame(step);
    }

    function pick(v, q, k) {
        if (v.picked !== null && v.picked !== undefined) return;
        if (k === v.wrongPick) return;
        if (k === q.a) {
            v.picked = k;
            if (v.tries) {
                v.retry = (v.retry || 0) + 1;
                v.streak = 0;
            } else {
                v.score += 1;
                v.streak = (v.streak || 0) + 1;
            }
            sfx('correct');
        } else if (!v.tries) {
            // one second chance: the wrong option is removed and a hint opens
            v.tries = 1;
            v.wrongPick = k;
            v.hint = true;
            v.streak = 0;
            sfx('wrong');
        } else {
            v.picked = k;
            v.streak = 0;
            sfx('wrong');
        }
        var key = rk(v.id, v.round);
        var prevBest = store.streak[key] || 0;
        if ((v.streak || 0) > prevBest) store.streak[key] = v.streak;
        store.prog[key] = { idx: v.idx, picked: v.picked, wrongPick: v.wrongPick || null,
            tries: v.tries || 0, hint: !!v.hint, retry: v.retry || 0, seed: v.seed,
            score: v.score, streak: v.streak, finished: false };
        save();
        render();
        var fb = document.querySelector('.sr-fb');
        var bar = document.querySelector('.action-bar');
        if (fb) {
            var rect = fb.getBoundingClientRect();
            var head = document.querySelector('.appbar');
            var limit = window.innerHeight - (bar ? bar.offsetHeight : 0) - 12;
            var top = head ? head.getBoundingClientRect().bottom + 10 : 10;
            var dy = 0;
            if (rect.bottom > limit) dy = rect.bottom - limit;
            if (rect.top - dy < top && rect.height <= limit - top) dy = rect.top - top;
            if (dy > 0) window.scrollBy(0, dy);
        }
    }

    function next_(v, qs) {
        if (v.idx < qs.length - 1) {
            v.idx += 1;
            v.picked = null;
            v.wrongPick = null;
            v.tries = 0;
            v.hint = false;
            store.prog[rk(v.id, v.round)] = { idx: v.idx, picked: null, score: v.score,
                retry: v.retry || 0, seed: v.seed, streak: v.streak || 0, finished: false };
            save();
            render();
            window.scrollTo(0, 0);
        } else {
            finish(v, qs);
        }
    }

    function finish(v, qs) {
        var before = playerLevel();
        var k = rk(v.id, v.round);
        var prev = store.best[k];
        if (prev === undefined || v.score > prev) store.best[k] = v.score;
        store.prog[k] = { idx: 0, picked: null, score: 0, finished: true, last: v.score, at: Date.now() };
        sfx('finish');
        if (playerLevel() > before) setTimeout(function () { sfx('level'); }, 620);
        setView({ kind: 'result', id: v.id, round: v.round, score: v.score, retry: v.retry || 0 });
    }

    function renderResult(v) {
        var c = chapterById(v.id);
        if (!c) return setView({ kind: 'home' });
        var total = questionsOf(c, v.round).length;
        var pct = Math.round((v.score / total) * 100);
        var stars = starsFor(v.score, total);
        if (stars > 0) setTimeout(function () { sfx('star'); }, 240);
        var verdict = pct >= 90 ? 'ممتاز، إنت جاهز للفصل ده'
            : pct >= 70 ? 'كويس جدًا، راجع اللي غلطت فيه وبقى تمام'
            : pct >= 50 ? 'أساس كويس، ارجع للشرح مرة كمان'
            : 'متقلقش، اقرأ الشرح تاني وجرب الجولة دي تاني';

        var nextRound = v.round < 3 ? v.round + 1 : null;
        var nextChapter = nextRound ? null : chapterById(c.id + 1);

        var app = el('div', 'app');
        app.appendChild(appBar({
            back: function () { setView({ kind: 'chapter', id: c.id }); },
            title: 'النتيجة',
            fact: c.title
        }));

        var screen = el('main', 'screen');
        var main = el('div', 'main');

        var result = el('section', 'sr-result');

        var starRowEl = el('div', 'result-stars');
        for (var i = 0; i < STARS_PER_ROUND; i++) {
            var s = el('span', 'star' + (i < stars ? ' on' : ''));
            s.innerHTML = i < stars ? ICONS.starBig : ICONS.starOutline;
            starRowEl.appendChild(s);
        }
        result.appendChild(starRowEl);

        var ringBox = ring(pct, 'result-ring');
        var ringText = el('span', 'result-ring-text');
        ringText.appendChild(el('div', 'sr-big', v.score + ' من ' + total));
        ringText.appendChild(el('div', 'result-pct', pct + '%'));
        ringBox.appendChild(ringText);
        result.appendChild(ringBox);

        result.appendChild(el('p', null, verdict));

        if (v.retry) {
            var retryNote = el('p', 'result-note');
            retryNote.textContent = 'و ' + v.retry + ' سؤال جبتهم صح في المحاولة التانية';
            result.appendChild(retryNote);
        }

        var chips = el('div', 'result-chips');
        var xpEarned = v.score * XP_CORRECT + stars * XP_STAR;
        var xpChip = el('span', 'xp-earned');
        xpChip.appendChild(svg('xp'));
        xpChip.appendChild(el('span', null, '+' + xpEarned + ' XP'));
        chips.appendChild(xpChip);

        var bestScore = store.best[rk(c.id, v.round)];
        if (bestScore !== undefined) {
            var chip = el('span', 'result-best');
            chip.appendChild(svg('trophy'));
            chip.appendChild(el('span', null, 'أفضل نتيجة ' + bestScore + '/' + total));
            chips.appendChild(chip);
        }
        result.appendChild(chips);
        main.appendChild(result);

        var actions = el('div', 'result-actions');

        var primary = el('button', 'sr-btn sr-btn-main');
        primary.type = 'button';
        if (nextRound) {
            primary.appendChild(el('span', null, 'المستوى التالي'));
            primary.appendChild(svg('arrow'));
            primary.addEventListener('click', function () {
                delete store.prog[rk(c.id, nextRound)];
                save();
                setView({ kind: 'quiz', id: c.id, round: nextRound, idx: 0, picked: null, score: 0,
                    streak: 0, seed: (Date.now() % 900000) + 1, tries: 0, wrongPick: null, hint: false, retry: 0 });
            });
        } else if (nextChapter) {
            primary.appendChild(el('span', null, 'المستوى التالي'));
            primary.appendChild(svg('arrow'));
            primary.addEventListener('click', function () { setView({ kind: 'chapter', id: nextChapter.id }); });
        } else {
            primary.appendChild(el('span', null, 'رجعت للمستويات'));
            primary.addEventListener('click', function () { setView({ kind: 'home' }); });
        }
        actions.appendChild(primary);

        var row = el('div', 'result-row');
        var again = el('button', 'sr-btn sr-btn-alt');
        again.type = 'button';
        again.appendChild(svg('retry'));
        again.appendChild(el('span', null, 'أعد المستوى'));
        again.addEventListener('click', function () {
            delete store.prog[rk(c.id, v.round)];
            save();
            setView({ kind: 'quiz', id: c.id, round: v.round, idx: 0, picked: null, score: 0, streak: 0,
                seed: (Date.now() % 900000) + 1, tries: 0, wrongPick: null, hint: false, retry: 0 });
        });
        row.appendChild(again);

        var toChapter = el('button', 'sr-btn sr-btn-alt');
        toChapter.type = 'button';
        toChapter.appendChild(svg('book'));
        toChapter.appendChild(el('span', null, 'رجوع للشرح'));
        toChapter.addEventListener('click', function () { setView({ kind: 'chapter', id: c.id }); });
        row.appendChild(toChapter);
        actions.appendChild(row);

        var toHome = el('button', 'sr-btn sr-btn-ghost');
        toHome.type = 'button';
        toHome.appendChild(svg('home'));
        toHome.appendChild(el('span', null, 'كل المستويات'));
        toHome.addEventListener('click', function () { setView({ kind: 'home' }); });
        actions.appendChild(toHome);

        main.appendChild(actions);
        screen.appendChild(main);
        app.appendChild(screen);
        root.appendChild(app);
    }

    /* ---------------------------------------------------------- back */

    window.appBack = function () {
        var v = store.v || { kind: 'home' };
        if (v.kind === 'home') return 'root';
        if (v.kind === 'chapter') { setView({ kind: 'home' }); return 'ok'; }
        setView({ kind: 'chapter', id: v.id });
        return 'ok';
    };

    applyTheme();
    applySfx();
    render();
})();
