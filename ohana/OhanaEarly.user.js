// ==UserScript==
// @name         Ohana Early
// @namespace    OhanaEarly
// @author       NekoNormalan
// @version      0.2.1
// @description  Tiny helper for slow computers: catches the Hero Wars class registry at the very start and makes the game's first login request wait for Ohana Generals (Login As).
// @match        https://apps-1701433570146040.apps.fbsbx.com/*
// @match        http://localhost:8790/*
// @include      http://localhost:8790/*
// @include      http://127.0.0.1:8790/*
// @run-at       document-start
// @grant        none
// ==/UserScript==

// Sends nothing and changes nothing in the game. It only remembers the object in which the game registers its classes (window.GC.exp) —
// the same traps Ohana Generals 0.33.12+ sets itself, but this script is a few lines long, so the browser runs it before the game.
(function () {
    'use strict';
    // 0.2.0 (2026-12-21): Login As works by rewriting the game's first request (flash-vars). When Ohana Generals starts after that request, the game logs in as your own
    //   account. Here that one request waits until Generals says its hooks are in place (window.__ohGenReady, at most 12 s), then it is opened again so Generals sees it.
    //   Nothing is read from it and nothing is changed by this script.
    // 0.2.1 (2026-12-21): what this script saw when it started, for the report Ohana Generals sends when it starts after the game (nothing else is sent)
    try { window.__ohEarlyInfo = { v: '0.2.1', at: Math.round(performance.now()), state: document.readyState, scripts: document.scripts.length, game: !!document.querySelector('script[src*="heroes"]'), canvas: !!document.querySelector('canvas'), lime: typeof window.lime !== 'undefined' }; } catch (e) {}
    try { window.__ohEarly = '0.2.1';
        const P = XMLHttpRequest.prototype, open0 = P.open, send0 = P.send, hdr0 = P.setRequestHeader;
        P.open = function (m, u) { try { this.__oeArgs = Array.prototype.slice.call(arguments); this.__oeH = []; } catch (e) {} return open0.apply(this, arguments); };
        P.setRequestHeader = function (n, v) { try { if (this.__oeH) this.__oeH.push([n, v]); } catch (e) {} return hdr0.apply(this, arguments); };
        P.send = function (body) { const x = this; let hold = false;
            try { hold = !x.__oeDone && !window.__ohGenReady && x.__oeArgs && /\/api\/flash-vars/i.test(String(x.__oeArgs[1])) && x.__oeArgs[2] !== false; } catch (e) { hold = false; }
            if (!hold) return send0.apply(x, arguments);
            x.__oeDone = true; const t0 = Date.now();
            const go = () => { if (!window.__ohGenReady && Date.now() - t0 < 12000) { setTimeout(go, 40); return; }
                try { if (window.__ohGenReady) { const h = x.__oeH || []; x.open.apply(x, x.__oeArgs); for (const p of h) x.setRequestHeader(p[0], p[1]); } } catch (e) {}
                try { x.send(body); } catch (e) { try { send0.call(x, body); } catch (e2) {} } };
            go(); };
    } catch (e) {}
    const w = window, GC = (w.GC && typeof w.GC === 'object' && 'exp' in w.GC) ? w.GC : { exp: null };
    try { w.GC = GC; } catch (e) {}
    ['battle.timeline.BucketTimeline', 'battle.BattleEngine', 'game.battle.controller.BattleController', 'game.battle.gui.BattleGuiMediator',
        'game.battle.controller.instant.BattleInstantPlay', 'game.battle.controller.thread.BattlePresets', 'game.data.storage.DataStorage', 'game.model.GameModel'].forEach(prop => {
        try {
            const prev = Object.getOwnPropertyDescriptor(Object.prototype, prop);
            Object.defineProperty(Object.prototype, prop, {
                set: function (value) { if (!GC.exp) GC.exp = this; if (prev && typeof prev.set === 'function') { try { prev.set.call(this, value); } catch (e) {} } this[prop + '_'] = value; },
                get: function () { return this[prop + '_'] !== undefined ? this[prop + '_'] : (prev && typeof prev.get === 'function' ? prev.get.call(this) : undefined); },
                configurable: true
            });
        } catch (e) {}
    });
})();
