import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
export function KeepStep({ mystery, onKeep }) {
    const [word, setWord] = useState(null);
    const [custom, setCustom] = useState('');
    const chosen = custom.trim() || word;
    return (_jsx("div", { className: "screen", children: _jsxs("div", { className: "stack stack--loose", children: [_jsxs("div", { className: "stack", children: [_jsx("p", { className: "eyebrow", children: "Ton herbier sonore" }), _jsx("h1", { className: "tagline", children: "Quel mot emportes-tu avec toi\u00A0?" }), _jsx("p", { className: "lead", children: "Un seul mot suffit. Il restera attach\u00E9 \u00E0 ce petit rien, dans ton herbier." })] }), _jsx("div", { className: "chips", role: "group", "aria-label": "Mots propos\u00E9s", children: mystery.resonanceWords.map((candidate) => {
                        const selected = !custom.trim() && word === candidate;
                        return (_jsx("button", { type: "button", className: `word-chip${selected ? ' word-chip--selected' : ''}`, "aria-pressed": selected, onClick: () => {
                                setWord(candidate);
                                setCustom('');
                            }, style: selected
                                ? { borderColor: mystery.butterflyColor, background: `${mystery.butterflyColor}22` }
                                : undefined, children: candidate }, candidate));
                    }) }), _jsxs("div", { className: "field", children: [_jsx("label", { htmlFor: "custom-word", children: "Ou un mot \u00E0 toi (facultatif)" }), _jsx("input", { id: "custom-word", className: "input", type: "text", value: custom, maxLength: 40, placeholder: "un mot qui te vient\u2026", onChange: (event) => setCustom(event.target.value) })] }), _jsxs("div", { className: "actions", children: [_jsx("button", { type: "button", className: "btn btn--primary btn--wide", onClick: () => onKeep(chosen ? chosen.slice(0, 40) : null), children: "D\u00E9poser dans mon herbier" }), _jsx("button", { type: "button", className: "btn btn--quiet btn--wide", onClick: () => onKeep(null), children: "Continuer sans mot" })] }), _jsx("p", { className: "tiny center", children: "Une nouvelle nuance se diffuse doucement dans les ailes du papillon." })] }) }));
}
