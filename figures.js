/* SVG figures — drawn in the theme's own colours (classes live in style.css) */
(function () {
    function box(x, y, w, h, label, cls, rx) {
        return '<rect class="fg-box ' + (cls || '') + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (rx === undefined ? 10 : rx) + '"/>' +
            '<text class="fg-lbl" x="' + (x + w / 2) + '" y="' + (y + h / 2) + '" text-anchor="middle" dominant-baseline="central">' + label + '</text>';
    }
    // Arabic is an RTL paragraph, so "start" is the right edge. Callers keep
    // thinking in LTR terms: 'end' means right-aligned, 'start' means left.
    function t(x, y, label, cls, anchor) {
        var a = anchor === 'end' ? 'start' : anchor === 'start' ? 'end' : 'middle';
        return '<text class="fg-lbl ' + (cls || '') + '" x="' + x + '" y="' + y + '" text-anchor="' + a + '" dominant-baseline="central">' + label + '</text>';
    }
    function arrow(x1, y1, x2, y2, cls) {
        return '<line class="fg-line ' + (cls || '') + '" x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" marker-end="url(#ah)"/>';
    }
    function svg(h, inner) {
        return '<svg class="fg" viewBox="0 0 320 ' + h + '" role="img" xmlns="http://www.w3.org/2000/svg">' +
            '<defs><marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">' +
            '<path class="fg-head" d="M0,0 L10,5 L0,10 z"/></marker></defs>' + inner + '</svg>';
    }

    var FIG = {};

    /* 1. system components */
    FIG.syscomp = function () {
        var s = '';
        s += '<rect class="fg-zone" x="6" y="6" width="308" height="176" rx="14"/>';
        s += t(302, 20, 'البيئة الخارجية', 'fg-sm', 'end');
        s += '<rect class="fg-bound" x="26" y="40" width="268" height="108" rx="12"/>';
        s += t(288, 140, 'الحدود', 'fg-xs', 'end');
        s += box(196, 62, 84, 44, 'مدخلات', 'fg-a');
        s += box(112, 62, 72, 44, 'عمليات', 'fg-b');
        s += box(28, 62, 72, 44, 'مخرجات', 'fg-c');
        s += arrow(194, 84, 188, 84);
        s += arrow(110, 84, 104, 84);
        s += '<path class="fg-line" d="M64,110 C64,152 226,152 226,112" marker-end="url(#ah)" fill="none"/>';
        s += t(146, 156, 'تغذية راجعة', 'fg-xs');
        return svg(190, s);
    };

    /* 2. system levels pyramid */
    FIG.pyramid = function () {
        var s = '';
        s += '<path class="fg-box fg-a" d="M160,14 L214,60 L106,60 Z"/>';
        s += t(160, 44, 'استراتيجي', 'fg-xs');
        s += '<path class="fg-box fg-b" d="M104,64 L216,64 L246,112 L74,112 Z"/>';
        s += t(160, 92, 'تكتيكي', 'fg-xs');
        s += '<path class="fg-box fg-c" d="M72,116 L248,116 L278,164 L42,164 Z"/>';
        s += t(160, 144, 'تشغيلي', 'fg-xs');
        s += t(300, 44, 'سنوات', 'fg-xs', 'end');
        s += t(300, 92, 'متوسط', 'fg-xs', 'end');
        s += t(300, 144, 'يومي', 'fg-xs', 'end');
        return svg(176, s);
    };

    /* 3. data -> information -> knowledge */
    FIG.dik = function () {
        var s = '';
        s += box(214, 26, 90, 46, 'بيانات', 'fg-a');
        s += box(114, 26, 90, 46, 'معلومات', 'fg-b');
        s += box(14, 26, 90, 46, 'معرفة', 'fg-c');
        s += arrow(212, 49, 208, 49);
        s += arrow(112, 49, 108, 49);
        s += t(259, 88, 'خام', 'fg-xs');
        s += t(159, 88, 'معالجة', 'fg-xs');
        s += t(59, 88, 'توظيف', 'fg-xs');
        return svg(104, s);
    };

    /* 4. six IS components around a centre */
    FIG.iscomp = function () {
        var s = '';
        s += '<circle class="fg-box fg-b" cx="160" cy="86" r="34"/>';
        s += t(160, 78, 'نظام', 'fg-xs');
        s += t(160, 94, 'معلومات', 'fg-xs');
        s += box(8, 12, 76, 34, 'أجهزة', 'fg-a');
        s += box(122, 4, 76, 34, 'برمجيات', 'fg-a');
        s += box(236, 12, 76, 34, 'بيانات', 'fg-a');
        s += box(8, 128, 76, 34, 'شبكات', 'fg-c');
        s += box(122, 140, 76, 34, 'أفراد', 'fg-c');
        s += box(236, 128, 76, 34, 'إجراءات', 'fg-c');
        return svg(184, s);
    };

    /* 5. IS by management level */
    FIG.islvl = function () {
        var s = '';
        s += t(312, 26, 'استراتيجي', 'fg-xs', 'end');
        s += box(150, 10, 60, 32, 'EIS', 'fg-a');
        s += box(84, 10, 60, 32, 'DSS', 'fg-a');
        s += t(312, 74, 'تكتيكي', 'fg-xs', 'end');
        s += box(150, 58, 60, 32, 'MIS', 'fg-b');
        s += box(84, 58, 60, 32, 'DSS', 'fg-b');
        s += t(312, 122, 'تشغيلي', 'fg-xs', 'end');
        s += box(150, 106, 60, 32, 'TPS', 'fg-c');
        s += t(66, 122, 'الأساس', 'fg-xs');
        return svg(150, s);
    };

    /* 6. SDLC seven stages */
    FIG.sdlc = function () {
        var s = '';
        var top = ['التخطيط', 'التحليل', 'التصميم', 'التنفيذ'];
        var bot = ['الصيانة', 'التشغيل', 'الاختبار'];
        top.forEach(function (n, i) { s += box(248 - i * 76, 16, 68, 38, n, 'fg-a'); });
        s += '<path class="fg-line" d="M250,54 L250,78 L34,78" fill="none" marker-end="url(#ah)"/>';
        bot.forEach(function (n, i) { s += box(10 + i * 76, 84, 68, 38, n, 'fg-b'); });
        s += '<path class="fg-line" d="M264,122 L286,122 L286,150 L54,150 L54,132" fill="none" marker-end="url(#ah)"/>';
        s += t(160, 160, 'مخرج كل مرحلة = مدخل اللي بعدها', 'fg-xs');
        s += t(160, 174, 'والصيانة بتفتح دورة جديدة', 'fg-xs');
        return svg(186, s);
    };

    /* 7. waterfall */
    FIG.waterfall = function () {
        var s = '';
        var names = ['التخطيط', 'التحليل', 'التصميم', 'التنفيذ', 'الاختبار'];
        names.forEach(function (n, i) {
            s += box(20 + i * 12, 12 + i * 30, 190 - i * 12, 26, n, i % 2 ? 'fg-b' : 'fg-a', 6);
        });
        s += '<path class="fg-line" d="M300,20 L300,164" marker-end="url(#ah)" fill="none"/>';
        s += t(286, 96, 'لتحت', 'fg-xs', 'middle');
        return svg(176, s);
    };

    /* 8. conversion strategies */
    FIG.convert = function () {
        var s = '';
        function lane(y, label, segs) {
            var out = t(312, y + 12, label, 'fg-xs', 'end');
            var x = 190;
            segs.forEach(function (sg) {
                var w = sg.w;
                out += '<rect class="fg-box ' + sg.cls + '" x="' + x + '" y="' + y + '" width="' + w + '" height="24" rx="6"/>';
                if (sg.t) out += t(x + w / 2, y + 12, sg.t, 'fg-xs');
                x -= w + 2;
            });
            return out;
        }
        s += lane(8, 'مباشر', [{ w: 90, cls: 'fg-old', t: 'قديم' }, { w: 96, cls: 'fg-a', t: 'جديد' }]);
        s += lane(52, 'تدريجي', [{ w: 54, cls: 'fg-old', t: 'قديم' }, { w: 36, cls: 'fg-a', t: '1' }, { w: 36, cls: 'fg-a', t: '2' }, { w: 36, cls: 'fg-a', t: '3' }]);
        s += lane(96, 'متوازي', [{ w: 60, cls: 'fg-old' }, { w: 72, cls: 'fg-b', t: 'الاتنين' }, { w: 52, cls: 'fg-a', t: 'جديد' }]);
        s += t(160, 140, 'الزمن ←', 'fg-xs');
        return svg(150, s);
    };

    /* 9. gantt */
    FIG.gantt = function () {
        var s = '';
        var rows = [['جدوى', 2, 'fg-a'], ['تحليل', 3, 'fg-a'], ['تصميم', 3, 'fg-b'], ['تنفيذ', 4, 'fg-b'], ['اختبار', 2, 'fg-c'], ['تشغيل', 1, 'fg-c']];
        var x0 = 30, unit = 22;
        rows.forEach(function (r, i) {
            var y = 12 + i * 22;
            s += t(300, y + 9, r[0], 'fg-xs', 'end');
            var start = 0;
            for (var k = 0; k < i; k++) start += rows[k][1] * 0.6;
            s += '<rect class="fg-box ' + r[2] + '" x="' + (x0 + start * unit * 0.6) + '" y="' + y + '" width="' + (r[1] * unit) + '" height="18" rx="5"/>';
        });
        s += '<line class="fg-line" x1="30" y1="150" x2="300" y2="150"/>';
        s += t(165, 164, 'الأسابيع', 'fg-xs');
        return svg(176, s);
    };

    /* 10. DFD symbols */
    FIG.dfd = function () {
        var s = '';
        s += '<rect class="fg-box fg-a" x="204" y="16" width="92" height="36" rx="2"/>';
        s += t(250, 34, 'كيان خارجي', 'fg-xs');
        s += '<rect class="fg-box fg-b" x="204" y="70" width="92" height="36" rx="18"/>';
        s += t(250, 88, 'عملية', 'fg-xs');
        s += '<rect class="fg-box fg-c" x="204" y="124" width="92" height="34" rx="2"/>';
        s += t(250, 141, 'مخزن بيانات', 'fg-xs');
        s += arrow(196, 141, 120, 141, '');
        s += t(158, 132, 'تدفق', 'fg-xs');
        s += t(250, 176, 'بيتكرر الترقيم لكل عملية', 'fg-xs');
        return svg(186, s);
    };

    /* 11. ERD */
    FIG.erd = function () {
        var s = '';
        s += box(214, 18, 92, 40, 'الطالب', 'fg-a');
        s += box(114, 18, 92, 40, 'التسجيل', 'fg-b');
        s += box(14, 18, 92, 40, 'المقرر', 'fg-a');
        s += box(14, 96, 92, 40, 'المحاضرة', 'fg-c');
        s += '<line class="fg-line" x1="212" y1="38" x2="208" y2="38"/>';
        s += '<line class="fg-line" x1="112" y1="38" x2="108" y2="38"/>';
        s += t(260, 76, 'M:N', 'fg-xs');
        s += t(160, 76, 'M:N', 'fg-xs');
        s += '<path class="fg-line" d="M60,60 L60,92" marker-end="url(#ah)" fill="none"/>';
        s += t(76, 78, '1:N', 'fg-xs', 'start');
        s += t(160, 156, 'العلاقة متعدد لمتعدد بتحتاج جدول وسيط زي التسجيل', 'fg-xs');
        return svg(168, s);
    };

    /* 12. normal forms */
    FIG.nf = function () {
        var s = '';
        s += box(216, 20, 92, 44, '1NF', 'fg-a');
        s += box(114, 20, 92, 44, '2NF', 'fg-b');
        s += box(12, 20, 92, 44, '3NF', 'fg-c');
        s += arrow(214, 42, 210, 42);
        s += arrow(112, 42, 108, 42);
        s += t(262, 80, 'قيم ذرية', 'fg-xs');
        s += t(160, 80, 'لا اعتماد جزئي', 'fg-xs');
        s += t(58, 80, 'لا اعتماد انتقالي', 'fg-xs');
        return svg(96, s);
    };

    /* 13. architecture modules */
    FIG.arch = function () {
        var s = '';
        s += '<rect class="fg-bound" x="8" y="8" width="304" height="120" rx="12"/>';
        s += t(160, 26, 'نظام شؤون الطلاب', 'fg-xs');
        var mods = ['تسجيل', 'حضور', 'درجات', 'تقارير', 'مستخدمون'];
        mods.forEach(function (m, i) { s += box(236 - i * 56, 48, 52, 40, m, i % 2 ? 'fg-b' : 'fg-a'); });
        s += t(160, 106, 'وحدات كبيرة قبل الجداول والحقول', 'fg-xs');
        return svg(136, s);
    };

    /* 14. prototype levels */
    FIG.proto = function () {
        var s = '';
        var lv = [['Sketch', 'fg-old'], ['Wireframe', 'fg-a'], ['Mockup', 'fg-b'], ['Prototype', 'fg-c']];
        lv.forEach(function (l, i) {
            s += box(224 - i * 4, 96 - i * 26, 88, 22, l[0], l[1], 6);
        });
        s += '<path class="fg-line" d="M40,120 L40,10" marker-end="url(#ah)" fill="none"/>';
        s += t(22, 66, 'الدقة', 'fg-xs');
        return svg(130, s);
    };

    /* 15. iterative design loop */
    FIG.loop = function () {
        var s = '';
        s += '<circle class="fg-bound" cx="160" cy="84" r="62"/>';
        s += box(206, 60, 78, 34, 'تصميم', 'fg-a');
        s += box(96, 14, 78, 34, 'اختبار', 'fg-b');
        s += box(36, 60, 78, 34, 'تحسين', 'fg-c');
        s += box(96, 122, 78, 34, 'تكرار', 'fg-a');
        s += arrow(206, 92, 168, 118);
        s += arrow(96, 34, 76, 58);
        s += arrow(78, 92, 116, 116);
        return svg(170, s);
    };

    /* 16. cost of late discovery */
    FIG.cost = function () {
        var s = '';
        var stages = ['متطلبات', 'تصميم', 'برمجة', 'اختبار', 'تشغيل'];
        var hgt = [12, 26, 46, 74, 110];
        stages.forEach(function (n, i) {
            var x = 246 - i * 54;
            s += '<rect class="fg-box ' + (i > 2 ? 'fg-c' : 'fg-b') + '" x="' + x + '" y="' + (132 - hgt[i]) + '" width="38" height="' + hgt[i] + '" rx="5"/>';
            s += t(x + 19, 150, n, 'fg-xs');
        });
        s += '<line class="fg-line" x1="14" y1="132" x2="306" y2="132"/>';
        return svg(164, s);
    };

    /* 17. test levels */
    FIG.testlvl = function () {
        var s = '';
        s += box(186, 12, 118, 32, 'وحدة — المطور', 'fg-a');
        s += box(146, 52, 158, 32, 'تكامل — المطورون/الاختبار', 'fg-a');
        s += box(106, 92, 198, 32, 'نظام — فريق مستقل', 'fg-b');
        s += box(66, 132, 238, 32, 'قبول — المستخدمون', 'fg-c');
        return svg(176, s);
    };

    window.FIG = FIG;
})();
