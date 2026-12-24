import { jsxs as _jsxs, jsx as _jsx } from "react/jsx-runtime";
import { useEffect, useMemo, useState } from 'react';
import { Butterfly } from '../components/Butterfly';
import { getAudioEngine } from '../lib/audioEngine';
import { assetUrl } from '../lib/assets';
import { readSignature, writeSignature } from '../lib/idb';
import { decodeEnvelope, envelopeToPath, pseudoEnvelope } from '../lib/signature';
import { formatFrenchDate } from '../lib/dates';
import { discoveredMysteries, discoveryOf, wingColoring } from '../lib/progress';
function Specimen({ mystery, word, dayKey, index, onOpen, }) {
    const [envelope, setEnvelope] = useState(null);
    const engine = getAudioEngine();
    const [playing, setPlaying] = useState(false);
    const src = assetUrl(mystery.audioSrc);
    const cacheKey = `${mystery.id}:${mystery.contemplationStart}-${mystery.contemplationEnd}`;
    useEffect(() => {
        let cancelled = false;
        const load = async () => {
            const cached = await readSignature(cacheKey);
            if (cached && !cancelled) {
                setEnvelope(cached);
                return;
            }
            try {
                const computed = await decodeEnvelope(src, mystery.contemplationStart, mystery.contemplationEnd, 128);
                if (cancelled)
                    return;
                setEnvelope(computed);
                void writeSignature(cacheKey, computed);
            }
            catch {
                if (!cancelled)
                    setEnvelope(pseudoEnvelope(mystery.id, 128));
            }
        };
        void load();
        return () => {
            cancelled = true;
        };
    }, [cacheKey, mystery.contemplationEnd, mystery.contemplationStart, mystery.id, src]);
    useEffect(() => {
        return engine.subscribe(() => {
            setPlaying(engine.isPlaying && engine.currentSource === src);
        });
    }, [engine, src]);
    useEffect(() => {
        return () => {
            if (engine.currentSource === src)
                engine.stop();
        };
    }, [engine, src]);
    const path = useMemo(() => envelopeToPath(envelope ?? pseudoEnvelope(mystery.id, 128), 320, 48, 2), [envelope, mystery.id]);
    const toggle = () => {
        if (playing) {
            engine.pause();
            return;
        }
        void engine.play({
            src,
            start: mystery.contemplationStart,
            end: mystery.contemplationEnd,
        });
    };
    return (_jsxs("li", { className: "specimen", children: [_jsxs("div", { className: "specimen__head", children: [_jsxs("h2", { className: "specimen__title", children: [index, ". ", mystery.title] }), _jsx("span", { className: "specimen__date", children: formatFrenchDate(dayKey) })] }), _jsxs("svg", { className: "specimen__signature", viewBox: "0 0 320 48", role: "img", "aria-label": `Signature acoustique de ${mystery.sourceName}`, preserveAspectRatio: "none", children: [_jsx("line", { x1: "0", y1: "24", x2: "320", y2: "24", stroke: mystery.butterflyColor, strokeWidth: "0.6", opacity: "0.35" }), _jsx("path", { d: path, fill: `${mystery.butterflyColor}66`, stroke: mystery.butterflyColor, strokeWidth: "1.1" })] }), _jsx("p", { className: "muted", children: mystery.sourceName }), _jsx("p", { className: "specimen__word", children: word ? `« ${word} »` : 'Aucun mot gardé, seulement le son.' }), _jsx("p", { className: "muted", children: mystery.poeticSentence }), _jsxs("div", { className: "actions actions--row", style: { justifyContent: 'flex-start' }, children: [_jsx("button", { type: "button", className: "btn btn--quiet", onClick: toggle, "aria-pressed": playing, children: playing ? 'Pause' : 'Réécouter' }), _jsx("button", { type: "button", className: "btn btn--quiet", onClick: onOpen, children: "Rouvrir" })] }), _jsxs("p", { className: "tiny", children: ["Invitation : ", mystery.realWorldInvitation] })] }));
}
export function HerbariumScreen({ season, progress, onBack, onOpenMystery }) {
    const discovered = discoveredMysteries(progress, season);
    return (_jsxs("div", { className: "screen", children: [_jsxs("div", { className: "topbar", children: [_jsx("button", { type: "button", className: "linkish", onClick: onBack, children: "\u2190 Retour" }), _jsx("p", { className: "topbar__brand", children: "Minute Papillon\u2022\u00B0" })] }), _jsxs("div", { className: "stack stack--loose", children: [_jsxs("header", { className: "stack", style: { gap: '0.4rem' }, children: [_jsx("p", { className: "eyebrow", children: "Carnet de curiosit\u00E9s acoustiques" }), _jsx("h1", { className: "brand", children: "Mon herbier sonore" }), _jsx("p", { className: "lead", children: discovered.length === 0
                                    ? 'Il attend ton premier petit rien.'
                                    : `${discovered.length} ${discovered.length > 1 ? 'petits riens' : 'petit rien'} déjà cueilli${discovered.length > 1 ? 's' : ''}.` })] }), _jsx("div", { className: "butterfly-stage", style: { minHeight: '6rem' }, children: _jsx(Butterfly, { coloring: wingColoring(progress, season), small: true, label: "Papillon de ton parcours" }) }), discovered.length === 0 ? (_jsxs("div", { className: "card", children: [_jsx("h2", { className: "card__title", children: "Rien \u00E0 remplir, rien \u00E0 terminer" }), _jsx("p", { className: "muted", children: "Cet espace se remplit au rythme de tes d\u00E9couvertes. Aucune case vide ne t\u2019attend." }), _jsx("button", { type: "button", className: "btn btn--quiet", onClick: onBack, style: { marginTop: '0.75rem' }, children: "Revenir \u00E0 l\u2019accueil" })] })) : (_jsx("ul", { className: "herbarium", children: discovered.map((mystery, index) => {
                            const discovery = discoveryOf(progress, mystery.id);
                            if (!discovery)
                                return null;
                            return (_jsx(Specimen, { mystery: mystery, word: discovery.word, dayKey: discovery.dayKey, index: index + 1, onOpen: () => onOpenMystery(mystery) }, mystery.id));
                        }) })), discovered.length > 0 ? (_jsx("p", { className: "tiny center", children: "Rouvrir un myst\u00E8re permet de le r\u00E9\u00E9couter et de le partager." })) : null] })] }));
}
