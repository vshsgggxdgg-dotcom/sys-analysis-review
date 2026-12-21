/* Tiny WebAudio sound engine: no files, works offline, one shared context.
   Every sound is synthesised on demand, so the APK stays small and there is
   nothing to load before the first tap. */
(function () {
    var ctx = null;
    var muted = false;

    function ensure() {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        if (!ctx) {
            try { ctx = new AC(); } catch (e) { return null; }
        }
        if (ctx.state === 'suspended' && ctx.resume) ctx.resume();
        return ctx;
    }

    function tone(freq, at, dur, type, vol, glideTo) {
        var c = ensure();
        if (!c) return;
        var t0 = c.currentTime + at;
        var osc = c.createOscillator();
        var g = c.createGain();
        osc.type = type || 'sine';
        osc.frequency.setValueAtTime(freq, t0);
        if (glideTo) osc.frequency.exponentialRampToValueAtTime(glideTo, t0 + dur);
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(vol || 0.14, t0 + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
        osc.connect(g);
        g.connect(c.destination);
        osc.start(t0);
        osc.stop(t0 + dur + 0.02);
    }

    var SOUNDS = {
        tap: function () { tone(300, 0, 0.06, 'sine', 0.05); },
        correct: function () {
            tone(660, 0, 0.1, 'sine', 0.12);
            tone(880, 0.085, 0.16, 'sine', 0.11);
        },
        wrong: function () {
            tone(200, 0, 0.18, 'triangle', 0.11, 120);
            tone(140, 0.05, 0.2, 'sine', 0.07);
        },
        star: function () {
            tone(1046, 0, 0.09, 'triangle', 0.09);
            tone(1318, 0.07, 0.09, 'triangle', 0.08);
            tone(1568, 0.14, 0.16, 'triangle', 0.07);
        },
        level: function () {
            tone(523, 0, 0.1, 'sine', 0.1);
            tone(659, 0.09, 0.1, 'sine', 0.1);
            tone(784, 0.18, 0.12, 'sine', 0.1);
            tone(1046, 0.29, 0.26, 'sine', 0.09);
        },
        finish: function () {
            tone(784, 0, 0.12, 'triangle', 0.1);
            tone(988, 0.1, 0.12, 'triangle', 0.1);
            tone(1175, 0.2, 0.14, 'triangle', 0.09);
            tone(1568, 0.32, 0.3, 'sine', 0.09);
        }
    };

    window.SFX = {
        play: function (name) {
            if (muted || !SOUNDS[name]) return;
            SOUNDS[name]();
        },
        setMuted: function (v) { muted = !!v; },
        isMuted: function () { return muted; }
    };
})();
