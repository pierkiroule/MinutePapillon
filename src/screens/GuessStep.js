import { jsxs as _jsxs, jsx as _jsx } from "react/jsx-runtime";
import { useState } from 'react';
import { Butterfly } from '../components/Butterfly';
import { PlayButton, SoundWave } from '../components/PlayButton';
import { answerQuiz, createQuiz, MAX_ATTEMPTS, shuffleOptions } from '../lib/quiz';
import { CATEGORY_LABELS } from '../content/types';
export function GuessStep({ mystery, playing, analyser, onToggle, onAnswered }) {
    const [quiz, setQuiz] = useState(createQuiz);
    const [message, setMessage] = useState(null);
    const [showHint, setShowHint] = useState(false);
    const [options] = useState(() => shuffleOptions(mystery.options, `${mystery.id}-partie`));
    const handleAnswer = (optionId) => {
        const outcome = answerQuiz(quiz, optionId, mystery.correctOptionId);
        if (outcome.lastOutcome === 'ignored')
            return;
        setQuiz(outcome);
        setMessage(outcome.message);
        if (outcome.revealed) {
            const delay = outcome.found ? 1100 : 1700;
            window.setTimeout(() => onAnswered({ revealed: true, found: outcome.found, attempts: outcome.attempts }), delay);
        }
    };
    return (_jsxs("div", { className: "screen", children: [_jsxs("p", { className: "eyebrow center", children: ["Myst\u00E8re ", mystery.order, " \u00B7 ", CATEGORY_LABELS[mystery.category]] }), _jsx("div", { className: "butterfly-stage", children: _jsx(Butterfly, { analyser: analyser, playing: playing, label: "Papillon qui \u00E9coute le son myst\u00E9rieux" }) }), _jsxs("div", { className: "stack stack--loose", children: [_jsx(PlayButton, { playing: playing, onClick: onToggle }), _jsx(SoundWave, { analyser: analyser, playing: playing }), _jsx("ul", { className: "options", children: options.map((option) => (_jsx("li", { children: _jsx("button", { type: "button", className: `option${quiz.wrongIds.includes(option.id) ? '' : ''}`, disabled: quiz.revealed || quiz.wrongIds.includes(option.id), onClick: () => handleAnswer(option.id), children: option.label }) }, option.id))) }), _jsx("p", { className: "feedback", "aria-live": "polite", children: message }), _jsxs("div", { className: "center stack", style: { gap: '0.25rem' }, children: [_jsx("div", { className: "progress-dots", "aria-label": `${quiz.attempts} essai(s) sur ${MAX_ATTEMPTS}`, children: Array.from({ length: MAX_ATTEMPTS }, (_, index) => (_jsx("span", { "data-done": index < quiz.attempts }, index))) }), _jsx("p", { className: "tiny", children: quiz.attempts === 0
                                    ? 'Trois essais, sans jamais perdre.'
                                    : `${MAX_ATTEMPTS - quiz.attempts} essai(s) restant(s).` })] }), mystery.listeningHint ? (_jsxs("div", { className: "center", children: [_jsx("button", { type: "button", className: "linkish", onClick: () => setShowHint((value) => !value), "aria-expanded": showHint, children: showHint ? 'Masquer l’indice' : 'Je n’entends pas ce son' }), showHint ? (_jsx("p", { className: "muted", style: { marginTop: '0.35rem' }, children: mystery.listeningHint })) : null] })) : null] })] }));
}
