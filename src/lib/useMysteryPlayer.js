import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getAudioEngine } from './audioEngine';
import { assetUrl } from './assets';
export function useMysteryPlayer(mystery, options = {}) {
    const engine = getAudioEngine();
    const [playing, setPlaying] = useState(false);
    const [analyser, setAnalyser] = useState(null);
    const [activeRange, setActiveRange] = useState(null);
    const startedAt = useRef(null);
    const rangeRef = useRef(null);
    const playedOnce = useRef(false);
    const optionsRef = useRef(options);
    optionsRef.current = options;
    const ranges = useMemo(() => ({
        mystery: { start: mystery.mysteryStart, end: mystery.mysteryEnd },
        contemplation: { start: mystery.contemplationStart, end: mystery.contemplationEnd },
    }), [mystery]);
    const flushListening = useCallback(() => {
        if (startedAt.current === null)
            return;
        const elapsed = Date.now() - startedAt.current;
        startedAt.current = null;
        if (elapsed > 400)
            optionsRef.current.onListening?.(elapsed, rangeRef.current);
    }, []);
    useEffect(() => {
        return engine.subscribe(() => {
            setPlaying(engine.isPlaying);
            setAnalyser(engine.getAnalyser());
            if (!engine.isPlaying) {
                flushListening();
                setActiveRange(null);
            }
        });
    }, [engine, flushListening]);
    useEffect(() => {
        return () => {
            flushListening();
            engine.stop();
        };
    }, [engine, flushListening]);
    const play = useCallback(async (name) => {
        const range = ranges[name];
        if (playedOnce.current)
            optionsRef.current.onReplay?.();
        playedOnce.current = true;
        setActiveRange(name);
        rangeRef.current = name;
        startedAt.current = Date.now();
        await engine.play({
            src: assetUrl(mystery.audioSrc),
            start: range.start,
            end: range.end,
            onEnded: () => {
                flushListening();
                setActiveRange(null);
            },
        });
    }, [engine, mystery.audioSrc, ranges, flushListening]);
    const toggle = useCallback((name) => {
        if (engine.isPlaying && engine.currentSource === assetUrl(mystery.audioSrc)) {
            engine.pause();
            return;
        }
        void play(name);
    }, [engine, mystery.audioSrc, play]);
    const stop = useCallback(() => {
        engine.stop();
    }, [engine]);
    return { playing, analyser, activeRange, play, toggle, stop };
}
