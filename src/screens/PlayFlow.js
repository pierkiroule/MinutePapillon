import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useCallback, useRef, useState } from 'react';
import { GuessStep } from './GuessStep';
import { ContemplateStep } from './ContemplateStep';
import { KeepStep } from './KeepStep';
import { ProlongStep } from './ProlongStep';
import { useMysteryPlayer } from '../lib/useMysteryPlayer';
export function PlayFlow({ mystery, onDiscovery, onExit, onShareMystery, onInvitationOpened, onCreateMystery, onAttempt, onReplay, onListening, onStepChange, startAt = 'guess', }) {
    const [step, setStep] = useState(startAt);
    const [attempts, setAttempts] = useState(1);
    const [replays, setReplays] = useState(0);
    const [contemplativeMs, setContemplativeMs] = useState(0);
    const [shareFeedback, setShareFeedback] = useState(null);
    const headingRef = useRef(null);
    const player = useMysteryPlayer(mystery, {
        onReplay: () => {
            setReplays((value) => value + 1);
            onReplay();
        },
        onListening: (durationMs, range) => {
            if (range === 'contemplation') {
                setContemplativeMs((value) => value + durationMs);
                onListening(durationMs);
            }
        },
    });
    const stop = player.stop;
    const goTo = useCallback((next) => {
        stop();
        setStep(next);
        onStepChange?.(next);
        window.scrollTo({ top: 0, behavior: 'auto' });
    }, [stop, onStepChange]);
    const handleAnswered = ({ attempts: used }) => {
        setAttempts(used);
        onAttempt();
        goTo('contemplate');
    };
    const handleKeep = (word) => {
        onDiscovery({
            word,
            attempts,
            replays,
            listeningMs: contemplativeMs,
        });
        goTo('prolong');
    };
    return (_jsxs("div", { ref: headingRef, children: [step === 'guess' ? (_jsx(GuessStep, { mystery: mystery, playing: player.playing && player.activeRange === 'mystery', analyser: player.analyser, onToggle: () => player.toggle('mystery'), onAnswered: handleAnswered })) : null, step === 'contemplate' ? (_jsx(ContemplateStep, { mystery: mystery, playing: player.playing && player.activeRange === 'contemplation', analyser: player.analyser, onToggle: () => player.toggle('contemplation'), onKeep: () => goTo('keep') })) : null, step === 'keep' ? _jsx(KeepStep, { mystery: mystery, onKeep: handleKeep }) : null, step === 'prolong' ? (_jsx(ProlongStep, { mystery: mystery, onInvitationOpened: onInvitationOpened, onShareMystery: onShareMystery, onCreateMystery: onCreateMystery, onFinish: () => onExit('home'), onOpenHerbarium: () => onExit('herbarium'), shareFeedback: shareFeedback, setShareFeedback: setShareFeedback })) : null] }));
}
