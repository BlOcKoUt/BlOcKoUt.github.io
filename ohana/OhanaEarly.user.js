// ==UserScript==
// @name         Ohana Early
// @namespace    OhanaEarly
// @author       NekoNormalan
// @version      0.1.0
// @description  Tiny helper for slow computers: catches the Hero Wars class registry at the very start, so Ohana Generals finds it even when it starts after the game.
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
