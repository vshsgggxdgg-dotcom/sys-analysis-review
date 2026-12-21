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
        var empty = { v: { kind: 'home' }, best: {}, prog: {}, streak: {}, theme: 'light' };
        try {
            var raw = readRaw();
            if (!raw) return empty;
            var p = JSON.parse(raw);
            if (!p || typeof p !== 'object' || !p.v) return empty;
            p.best = p.best || {};
            p.prog = p.prog || {};
            p.streak = p.streak || {};
            p.theme = p.theme === 'dark' ? 'dark' : 'light';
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

    function questionsOf(c, round) { return round === 1 ? c.round1 : c.round2; }
    function rk(id, round) { return id + '-' + round; }

    function totalQuestions() {
        var t = 0;
        for (var i = 0; i < CH.length; i++) t += CH[i].round1.length + CH[i].round2.length;
        return t;
    }

    function roundCount() { return CH.length * 2; }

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
            [1, 2].forEach(function (round) {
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
        [1, 2].forEach(function (round) {
            if (round === 2) wrap.appendChild(el('span', 'sep'));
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
        root.textContent = '';
        var v = store.v || { kind: 'home' };
        if (v.kind === 'quiz') return renderQuiz(v);
        if (v.kind === 'result') return renderResult(v);
        if (v.kind === 'chapter') return renderChapter(v);
        return renderHome();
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
            [1, 2].forEach(function (round) {
                if (resume) return;
                var pr = store.prog[rk(CH[i].id, round)];
                if (pr && pr.idx > 0 && !pr.finished) resume = { id: CH[i].id, round: round, prog: pr };
            });
        }
        if (resume) {
            var go = el('button', 'hero-go');
            go.type = 'button';
            go.appendChild(svg('bolt'));
            go.appendChild(el('span', null, 'كمّل جولة ' + resume.round + ' · سؤال ' + (resume.prog.idx + 1)));
            go.addEventListener('click', function () {
                setView({ kind: 'quiz', id: resume.id, round: resume.round, idx: resume.prog.idx,
                    picked: resume.prog.picked, score: resume.prog.score, streak: resume.prog.streak || 0 });
            });
            hero.appendChild(go);
        } else if (roundsDone() === 0) {
            var start = el('button', 'hero-go');
            start.type = 'button';
            start.appendChild(el('span', null, 'ابدأ أول جولة'));
            start.appendChild(svg('arrow'));
            start.addEventListener('click', function () {
                setView({ kind: 'quiz', id: CH[0].id, round: 1, idx: 0, picked: null, score: 0, streak: 0 });
            });
            hero.appendChild(start);
        }
        main.appendChild(hero);

        /* ---- stat tiles ---- */
        var stats = el('section', 'stats');
        [
            ['xp', String(xp), 'نقطة'],
            ['star', totalStars() + '/' + maxStars(), 'نجوم'],
            ['layers', String(roundsDone()) + '/' + roundCount(), 'جولة']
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
            body.appendChild(el('span', 'ch-meta', (c.round1.length + c.round2.length) + ' سؤال · جولتين'));
            body.appendChild(starGroups(c));
            card.appendChild(body);

            var chev = el('span', 'level-chev');
            chev.appendChild(svg('chevron'));
            card.appendChild(chev);

            card.addEventListener('click', function () { setView({ kind: 'chapter', id: c.id }); });
            list.appendChild(card);
        });

        main.appendChild(list);
        screen.appendChild(main);
        app.appendChild(screen);
        root.appendChild(app);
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
            body.appendChild(el('p', null, e.p));
            box.appendChild(body);
            timeline.appendChild(box);
        });
        main.appendChild(timeline);

        var roundsLabel = el('p', 'section-label');
        roundsLabel.appendChild(el('span', null, 'الجولات'));
        roundsLabel.appendChild(el('span', null, 'اختبر نفسك'));
        main.appendChild(roundsLabel);

        var rounds = el('section', 'rounds');
        [1, 2].forEach(function (round) {
            var qs = questionsOf(c, round);
            var bestScore = store.best[rk(c.id, round)];
            var prog = store.prog[rk(c.id, round)];
            var inProgress = prog && prog.idx > 0 && !prog.finished;

            var card = el('div', 'round-card');
            var top = el('div', 'round-top');
            top.appendChild(el('span', 'round-name', 'جولة ' + round));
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
            cta.textContent = inProgress ? 'كمّل من سؤال ' + (prog.idx + 1)
                : bestScore !== undefined ? 'أعد الجولة' : 'ابدأ الجولة';
            cta.addEventListener('click', function () {
                if (inProgress) {
                    setView({ kind: 'quiz', id: c.id, round: round, idx: prog.idx, picked: prog.picked,
                        score: prog.score, streak: prog.streak || 0 });
                } else {
                    delete store.prog[rk(c.id, round)];
                    save();
                    setView({ kind: 'quiz', id: c.id, round: round, idx: 0, picked: null, score: 0, streak: 0 });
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
        if (v.idx >= qs.length) return setView({ kind: 'result', id: v.id, round: v.round, score: v.score });

        var q = qs[v.idx];
        var picked = v.picked;
        var answered = picked !== null && picked !== undefined;
        var correct = answered && picked === q.a;
        var streak = v.streak || 0;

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
            title: 'جولة ' + v.round,
            fact: 'جولة ' + v.round + ' · سؤال ' + (v.idx + 1) + ' من ' + qs.length,
            extra: [hud, bar]
        }));

        var screen = el('main', 'screen');
        var main = el('div', 'main q-wrap');

        var card = el('section', 'q-card' + (answered && !correct ? ' is-shake' : ''));
        card.appendChild(el('p', 'sr-question', q.q));

        var opts = el('div', 'sr-opts');
        q.o.forEach(function (opt, k) {
            var cls = 'sr-opt';
            if (answered) {
                if (k === q.a) cls += ' is-ok';
                else if (k === picked) cls += ' is-bad';
                else cls += ' is-dim';
            }
            var b = el('button', cls);
            b.type = 'button';
            b.appendChild(el('span', 'sr-key', LETTERS[k] || ''));
            b.appendChild(el('span', 'opt-text', opt));
            b.addEventListener('click', function () { pick(v, q, k); });
            opts.appendChild(b);
        });
        card.appendChild(opts);
        main.appendChild(card);

        if (answered) {
            var fb = el('div', 'sr-fb ' + (correct ? 'is-ok' : 'is-bad'));
            var icon = el('span', 'fb-icon');
            icon.appendChild(svg(correct ? 'check' : 'cross'));
            fb.appendChild(icon);

            var body = el('div', 'fb-body');
            body.appendChild(el('div', 'fb-head', correct ? 'إجابة صحيحة' : 'الصح: ' + q.o[q.a]));
            body.appendChild(el('span', 'fb-label', 'ليه؟'));
            body.appendChild(el('div', 'sr-why', q.why));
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
        v.picked = k;
        if (k === q.a) {
            v.score += 1;
            v.streak = (v.streak || 0) + 1;
        } else {
            v.streak = 0;
        }
        var key = rk(v.id, v.round);
        var prevBest = store.streak[key] || 0;
        if ((v.streak || 0) > prevBest) store.streak[key] = v.streak;
        store.prog[key] = { idx: v.idx, picked: v.picked, score: v.score, streak: v.streak, finished: false };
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
            store.prog[rk(v.id, v.round)] = { idx: v.idx, picked: null, score: v.score,
                streak: v.streak || 0, finished: false };
            save();
            render();
            window.scrollTo(0, 0);
        } else {
            finish(v, qs);
        }
    }

    function finish(v, qs) {
        var k = rk(v.id, v.round);
        var prev = store.best[k];
        if (prev === undefined || v.score > prev) store.best[k] = v.score;
        store.prog[k] = { idx: 0, picked: null, score: 0, finished: true, last: v.score, at: Date.now() };
        setView({ kind: 'result', id: v.id, round: v.round, score: v.score });
    }

    function renderResult(v) {
        var c = chapterById(v.id);
        if (!c) return setView({ kind: 'home' });
        var qs = questionsOf(c, v.round);
        var pct = Math.round((v.score / qs.length) * 100);
        var stars = starsFor(v.score, qs.length);
        var verdict = pct >= 90 ? 'ممتاز، إنت جاهز للفصل ده'
            : pct >= 70 ? 'كويس جدًا، راجع اللي غلطت فيه وبقى تمام'
            : pct >= 50 ? 'أساس كويس، ارجع للشرح مرة كمان'
            : 'متقلقش، اقرأ الشرح تاني وجرب الجولة دي تاني';

        var nextRound = v.round === 1 ? 2 : null;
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
        ringText.appendChild(el('div', 'sr-big', v.score + ' من ' + qs.length));
        ringText.appendChild(el('div', 'result-pct', pct + '%'));
        ringBox.appendChild(ringText);
        result.appendChild(ringBox);

        result.appendChild(el('p', null, verdict));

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
            chip.appendChild(el('span', null, 'أفضل نتيجة ' + bestScore + '/' + qs.length));
            chips.appendChild(chip);
        }
        result.appendChild(chips);
        main.appendChild(result);

        var actions = el('div', 'result-actions');

        var primary = el('button', 'sr-btn sr-btn-main');
        primary.type = 'button';
        if (nextRound) {
            primary.appendChild(el('span', null, 'الجولة التالية'));
            primary.appendChild(svg('arrow'));
            primary.addEventListener('click', function () {
                delete store.prog[rk(c.id, nextRound)];
                save();
                setView({ kind: 'quiz', id: c.id, round: nextRound, idx: 0, picked: null, score: 0, streak: 0 });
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
        again.appendChild(el('span', null, 'أعد الجولة'));
        again.addEventListener('click', function () {
            delete store.prog[rk(c.id, v.round)];
            save();
            setView({ kind: 'quiz', id: c.id, round: v.round, idx: 0, picked: null, score: 0, streak: 0 });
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
    render();
})();
