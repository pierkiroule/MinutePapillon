import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useRef } from 'react';
export function PlayButton({ playing, onClick, label, hint }) {
    const text = label ?? (playing ? 'Mettre le son en pause' : 'Écouter le son');
    return (_jsxs("div", { className: "play", children: [_jsx("button", { type: "button", className: "play__button", onClick: onClick, "aria-label": text, "aria-pressed": playing, title: text, children: playing ? (_jsxs("svg", { viewBox: "0 0 24 24", "aria-hidden": "true", fill: "currentColor", children: [_jsx("rect", { x: "6.5", y: "5", width: "4", height: "14", rx: "1.2" }), _jsx("rect", { x: "13.5", y: "5", width: "4", height: "14", rx: "1.2" })] })) : (_jsx("svg", { viewBox: "0 0 24 24", "aria-hidden": "true", fill: "currentColor", children: _jsx("path", { d: "M8.4 5.6c0-.8.9-1.3 1.6-.9l8 6.4c.6.4.6 1.3 0 1.8l-8 6.4c-.7.5-1.6 0-1.6-.9V5.6z" }) })) }), _jsx("span", { className: "play__hint", "aria-hidden": "true", children: hint ?? (playing ? 'Le son joue…' : 'Touchez pour écouter') })] }));
}
const BARS = 29;
/** Onde organique alimentée par le signal réel, silencieuse quand le son s'arrête. */
export function SoundWave({ analyser, playing }) {
    const refs = useRef([]);
    useEffect(() => {
        const reset = () => {
            refs.current.forEach((line, index) => {
                if (!line)
                    return;
                const idle = 1.2 + Math.sin(index * 0.8) * 0.5;
                line.setAttribute('y1', String(20 - idle));
                line.setAttribute('y2', String(20 + idle));
                line.setAttribute('opacity', '0.22');
            });
        };
        if (!analyser || !playing) {
            reset();
            return;
        }
        const data = new Uint8Array(analyser.frequencyBinCount);
        let frame = 0;
        let smooth = new Array(BARS).fill(0);
        const tick = () => {
            if (document.hidden) {
                frame = requestAnimationFrame(tick);
                return;
            }
            analyser.getByteFrequencyData(data);
            smooth = smooth.map((value, index) => {
                const from = Math.floor(Math.pow(index / BARS, 1.6) * (data.length * 0.6));
                const to = Math.max(from + 1, Math.floor(Math.pow((index + 1) / BARS, 1.6) * (data.length * 0.6)));
                let sum = 0;
                for (let i = from; i < to; i += 1)
                    sum += data[i];
                const level = sum / (to - from) / 255;
                return value + (level - value) * 0.28;
            });
            refs.current.forEach((line, index) => {
                if (!line)
                    return;
                const height = 1.1 + smooth[index] * 16;
                line.setAttribute('y1', String(20 - height));
                line.setAttribute('y2', String(20 + height));
                line.setAttribute('opacity', String(0.25 + smooth[index] * 0.6));
            });
            frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
        return () => {
            cancelAnimationFrame(frame);
            reset();
        };
    }, [analyser, playing]);
    return (_jsx("svg", { className: "wave", viewBox: "0 0 290 40", "aria-hidden": "true", preserveAspectRatio: "none", children: Array.from({ length: BARS }, (_, index) => {
            const x = 5 + index * 10;
            return (_jsx("line", { ref: (element) => {
                    refs.current[index] = element;
                }, x1: x, y1: 19, x2: x, y2: 21, stroke: "#55635b", strokeWidth: "1.6", strokeLinecap: "round", opacity: "0.22" }, index));
        }) }));
}
