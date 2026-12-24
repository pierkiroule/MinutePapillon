import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { buildShareUrl } from '../lib/share';
export function ProlongStep({ mystery, onInvitationOpened, onShareMystery, onCreateMystery, onFinish, onOpenHerbarium, shareFeedback, setShareFeedback, }) {
    const [invitationOpened, setInvitationOpened] = useState(false);
    const [manualUrl, setManualUrl] = useState(null);
    const share = async () => {
        const outcome = await onShareMystery();
        if (outcome === 'shared')
            setShareFeedback('Le mystère est parti vers quelqu’un.');
        else if (outcome === 'copied')
            setShareFeedback('Le lien est copié. À toi de l’envoyer.');
        else if (outcome === 'cancelled')
            setShareFeedback(null);
        else {
            setShareFeedback('Le partage direct n’est pas disponible : voici le lien à copier.');
            setManualUrl(buildShareUrl(window.location.href, mystery.id));
        }
    };
    return (_jsx("div", { className: "screen", children: _jsxs("div", { className: "stack stack--loose", children: [_jsxs("div", { className: "stack", children: [_jsx("p", { className: "eyebrow", children: "Prolonger" }), _jsx("h1", { className: "tagline", children: "Les petits riens continuent dehors." })] }), _jsxs("section", { className: "card", children: [_jsx("h2", { className: "card__title", children: "Un petit d\u00E9tour dans le r\u00E9el" }), _jsx("p", { className: "lead", children: mystery.realWorldInvitation }), _jsx("button", { type: "button", className: "btn btn--quiet", onClick: () => {
                                if (!invitationOpened) {
                                    setInvitationOpened(true);
                                    onInvitationOpened();
                                }
                            }, "aria-pressed": invitationOpened, children: invitationOpened ? 'Invitation notée pour aujourd’hui' : 'Je garde cette invitation' })] }), _jsxs("section", { className: "card", children: [_jsx("h2", { className: "card__title", children: "Mystifier un proche" }), _jsx("p", { className: "muted", children: "Envoie ce myst\u00E8re sans en r\u00E9v\u00E9ler la r\u00E9ponse. La personne jouera sans toucher \u00E0 sa propre progression quotidienne." }), _jsxs("div", { className: "actions actions--row", style: { marginTop: '0.75rem' }, children: [_jsx("button", { type: "button", className: "btn", onClick: share, children: "Partager ce myst\u00E8re" }), _jsx("button", { type: "button", className: "btn", onClick: onCreateMystery, children: "Cr\u00E9er mon propre myst\u00E8re" })] }), shareFeedback ? (_jsx("p", { className: "tiny", role: "status", style: { marginTop: '0.6rem' }, children: shareFeedback })) : null, manualUrl ? (_jsxs("label", { className: "field", children: [_jsx("span", { children: "Lien du myst\u00E8re" }), _jsx("input", { className: "input", type: "text", readOnly: true, value: manualUrl, "aria-label": "Lien du myst\u00E8re \u00E0 copier", onFocus: (event) => event.currentTarget.select() })] })) : null] }), _jsxs("div", { className: "actions", children: [_jsx("button", { type: "button", className: "btn btn--primary btn--wide", onClick: onFinish, children: "Terminer pour aujourd\u2019hui" }), _jsx("button", { type: "button", className: "btn btn--quiet btn--wide", onClick: onOpenHerbarium, children: "Voir mon herbier sonore" })] })] }) }));
}
