import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { exportExperiment, setAnswer } from '../lib/experiment';
import { downloadText } from '../lib/share';
/** Accorde un nom commun avec son nombre, sans jamais afficher « 0 seconde(s) ». */
function plural(count, one, many) {
    return `${count} ${count > 1 ? many : one}`;
}
function duration(seconds) {
    if (seconds < 60)
        return plural(seconds, 'seconde', 'secondes');
    const minutes = Math.floor(seconds / 60);
    const rest = seconds % 60;
    const minutesLabel = plural(minutes, 'minute', 'minutes');
    return rest === 0 ? minutesLabel : `${minutesLabel} et ${plural(rest, 'seconde', 'secondes')}`;
}
const QUESTIONS = [
    { key: 'noticedSound', label: 'As-tu remarqué un son inhabituel dans ton quotidien cette semaine ?' },
    { key: 'wantedToShare', label: 'As-tu eu envie de faire découvrir un mystère à quelqu’un ?' },
    { key: 'nextSeason', label: 'Qu’aimerais-tu retrouver dans une prochaine saison ?' },
];
export function FeedbackScreen({ experiment, progress, season, onUpdateExperiment, onDeleteAll, onBack, }) {
    const [confirmDelete, setConfirmDelete] = useState(false);
    const [exported, setExported] = useState(false);
    const discovered = progress.discoveries.length;
    const totalListening = Object.values(experiment.mysteries).reduce((sum, value) => sum + value.listeningMs, 0);
    const attempts = Object.values(experiment.mysteries).reduce((sum, value) => sum + value.attempts, 0);
    const replays = Object.values(experiment.mysteries).reduce((sum, value) => sum + value.replays, 0);
    const exportNow = async () => {
        const json = exportExperiment(experiment, new Date().toISOString());
        await downloadText('minute-papillon-bilan.json', json, 'application/json');
        setExported(true);
    };
    return (_jsxs("div", { className: "screen", children: [_jsxs("div", { className: "topbar", children: [_jsx("button", { type: "button", className: "linkish", onClick: onBack, children: "\u2190 Retour" }), _jsx("p", { className: "topbar__brand", children: "Minute Papillon\u2022\u00B0" })] }), _jsxs("div", { className: "stack stack--loose", children: [_jsxs("header", { className: "stack", style: { gap: '0.4rem' }, children: [_jsx("p", { className: "eyebrow", children: "Exp\u00E9rimentation" }), _jsx("h1", { className: "brand", children: "Retour d\u2019exp\u00E9rience" }), _jsx("p", { className: "lead", children: "Pendant sept jours, ce petit carnet observe seulement ton usage, sur ton appareil. Aucune donn\u00E9e ne part automatiquement, et rien n\u2019est jamais envoy\u00E9 sans ton geste." })] }), _jsxs("section", { className: "card", children: [_jsx("h2", { className: "card__title", children: "Ce qui est gard\u00E9 ici" }), _jsxs("ul", { className: "muted", style: { paddingLeft: '1.1rem', margin: 0 }, children: [_jsx("li", { children: plural(experiment.visitDays.length, 'jour de visite', 'jours de visite') }), _jsxs("li", { children: [plural(discovered, 'mystère découvert', 'mystères découverts'), " sur", ' ', season.mysteries.length] }), _jsxs("li", { children: [plural(attempts, 'essai', 'essais'), ", ", plural(replays, 'réécoute', 'réécoutes')] }), _jsxs("li", { children: [duration(Math.round(totalListening / 1000)), " d\u2019\u00E9coute contemplative"] }), _jsx("li", { children: plural(experiment.invitationsOpened, 'invitation ouverte', 'invitations ouvertes') }), _jsx("li", { children: plural(experiment.sharesTriggered, 'partage déclenché', 'partages déclenchés') }), _jsx("li", { children: plural(experiment.creationsMade, 'création personnelle', 'créations personnelles') })] }), _jsx("p", { className: "tiny", style: { marginTop: '0.6rem' }, children: "Un partage d\u00E9clench\u00E9 n\u2019est pas un partage re\u00E7u : aucune confirmation distante n\u2019est possible sans serveur." })] }), _jsxs("section", { className: "stack", children: [_jsx("p", { className: "eyebrow", children: "Trois questions, si tu veux" }), QUESTIONS.map((question) => (_jsxs("div", { className: "field", children: [_jsx("label", { htmlFor: `answer-${question.key}`, children: question.label }), _jsx("textarea", { id: `answer-${question.key}`, className: "textarea", maxLength: 500, value: experiment.answers[question.key], onChange: (event) => onUpdateExperiment(setAnswer(experiment, question.key, event.target.value)) })] }, question.key)))] }), _jsxs("div", { className: "actions", children: [_jsx("button", { type: "button", className: "btn btn--primary btn--wide", onClick: () => void exportNow(), children: "Exporter mon bilan (JSON)" }), _jsx("button", { type: "button", className: "btn btn--wide", onClick: onBack, children: "Revenir au jeu" })] }), exported ? (_jsx("p", { className: "tiny center", role: "status", children: "Bilan t\u00E9l\u00E9charg\u00E9. Il ne contient ni tes mots personnels, ni tes enregistrements, ni ton nom." })) : null, _jsx("hr", { className: "divider" }), _jsxs("section", { className: "stack", children: [_jsx("p", { className: "eyebrow", children: "Donn\u00E9es locales" }), _jsx("p", { className: "muted", children: "Ta progression et ces mesures vivent dans le stockage de ce navigateur. Effacer les donn\u00E9es du site les supprime d\u00E9finitivement. Tu peux aussi les supprimer ici." }), confirmDelete ? (_jsxs("div", { className: "actions", children: [_jsx("button", { type: "button", className: "btn btn--wide", onClick: () => {
                                            onDeleteAll();
                                            setConfirmDelete(false);
                                        }, children: "Oui, tout effacer" }), _jsx("button", { type: "button", className: "btn btn--quiet btn--wide", onClick: () => setConfirmDelete(false), children: "Annuler" })] })) : (_jsx("button", { type: "button", className: "btn btn--quiet", onClick: () => setConfirmDelete(true), children: "Supprimer mes donn\u00E9es locales" }))] }), _jsx("p", { className: "notice", children: "Cette exp\u00E9rimentation est un simple test d\u2019usage. Elle ne constitue ni une validation scientifique, ni un suivi clinique, ni un programme de d\u00E9veloppement personnel." })] })] }));
}
