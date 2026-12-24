import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import { Butterfly } from '../components/Butterfly';
import { PlayButton } from '../components/PlayButton';
export function ContemplateStep({ mystery, playing, analyser, onToggle, onKeep }) {
    const [ready, setReady] = useState(false);
    const [revealed, setRevealed] = useState(1);
    useEffect(() => {
        const timer = window.setTimeout(() => setReady(true), 1500);
        return () => window.clearTimeout(timer);
    }, []);
    // Les fragments du monde sonore s'ouvrent un à un, comme une écoute lente.
    useEffect(() => {
        const lines = mystery.sonicWorld;
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            setRevealed(lines.length);
            return;
        }
        const timers = lines
            .slice(1)
            .map((_, index) => window.setTimeout(() => setRevealed(index + 2), 1600 * (index + 1)));
        return () => timers.forEach((timer) => window.clearTimeout(timer));
    }, [mystery.sonicWorld]);
    return (_jsxs("div", { className: "screen", children: [_jsx("div", { className: "butterfly-stage", children: _jsx(Butterfly, { analyser: analyser, playing: playing, coloring: [{ zone: mystery.butterflyZone, color: mystery.butterflyColor, mysteryId: mystery.id }], label: "Papillon qui \u00E9coute la source r\u00E9v\u00E9l\u00E9e" }) }), _jsxs("div", { className: "reveal stack stack--loose", children: [_jsxs("div", { className: "reveal__line reveal__line--1", children: [_jsx("p", { className: "eyebrow", children: "C\u2019\u00E9tait" }), _jsx("h1", { className: "source-name", children: mystery.sourceName })] }), _jsxs("div", { className: "reveal__line reveal__line--2", children: [_jsx("p", { className: "muted", children: mystery.title }), _jsx("p", { className: "poem", children: mystery.poeticSentence })] }), _jsxs("div", { className: "reveal__line reveal__line--3 stack", children: [_jsx("p", { className: "lead", children: "Et si tu l\u2019\u00E9coutais autrement, maintenant ?" }), _jsx(PlayButton, { playing: playing, onClick: onToggle, label: playing ? 'Interrompre l’écoute' : 'Réécouter ce son, en sachant ce qu’il est', hint: playing ? 'Le son se déploie…' : 'Une réécoute de quelques secondes, si tu le souhaites' })] }), _jsxs("section", { className: "sonic-world reveal__line reveal__line--4", "aria-label": "Le monde sonore", children: [_jsx("p", { className: "eyebrow", children: "Le monde sonore" }), _jsx("ul", { className: "sonic-world__lines", children: mystery.sonicWorld.map((line, index) => (_jsx("li", { "data-visible": index < revealed, children: line }, line))) })] }), _jsxs("div", { className: "reveal__line reveal__line--5 stack", children: [_jsx("button", { type: "button", className: "btn btn--primary btn--wide", onClick: onKeep, disabled: !ready, children: "Garder cet instant" }), _jsxs("p", { className: "tiny center", children: [mystery.credits.title, " \u2014 ", mystery.credits.author, " \u00B7 ", mystery.credits.license, " \u00B7", ' ', mystery.credits.source] })] })] })] }));
}
