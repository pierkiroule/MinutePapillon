import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { useCallback, useEffect, useRef, useState } from 'react';
import { Butterfly } from '../components/Butterfly';
import { buildStandaloneHtml } from '../lib/standalone';
import { blobToDataUrl, canShareFiles, downloadFile } from '../lib/share';
const MAX_RECORDING_SECONDS = 30;
const MAX_IMPORT_BYTES = 8 * 1024 * 1024;
/** Durée lisible à la française : 5,2 s. */
function seconds(value) {
    return `${value.toFixed(1).replace('.', ',')} s`;
}
const MIN_TRIM = 2;
function pickMimeType() {
    if (typeof MediaRecorder === 'undefined')
        return undefined;
    const candidates = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus'];
    return candidates.find((type) => {
        try {
            return MediaRecorder.isTypeSupported(type);
        }
        catch {
            return false;
        }
    });
}
function Recorder({ onRecorded, onCancel }) {
    const [recording, setRecording] = useState(false);
    const [elapsed, setElapsed] = useState(0);
    const [error, setError] = useState(null);
    const canvasRef = useRef(null);
    const recorderRef = useRef(null);
    const streamRef = useRef(null);
    const ctxRef = useRef(null);
    const frameRef = useRef(0);
    const timerRef = useRef(0);
    const chunksRef = useRef([]);
    const cleanup = useCallback(() => {
        cancelAnimationFrame(frameRef.current);
        window.clearInterval(timerRef.current);
        streamRef.current?.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
        void ctxRef.current?.close();
        ctxRef.current = null;
    }, []);
    useEffect(() => () => cleanup(), [cleanup]);
    const draw = (analyser) => {
        const canvas = canvasRef.current;
        if (!canvas)
            return;
        const context = canvas.getContext('2d');
        if (!context)
            return;
        const data = new Uint8Array(analyser.frequencyBinCount);
        const bars = 64;
        const step = () => {
            analyser.getByteTimeDomainData(data);
            const width = canvas.width;
            const height = canvas.height;
            context.clearRect(0, 0, width, height);
            context.fillStyle = 'rgba(143,167,141,0.55)';
            const slice = Math.floor(data.length / bars);
            for (let i = 0; i < bars; i += 1) {
                let peak = 0;
                for (let j = 0; j < slice; j += 1) {
                    peak = Math.max(peak, Math.abs(data[i * slice + j] - 128) / 128);
                }
                const barHeight = Math.max(2, peak * height * 0.9);
                const x = (i / bars) * width;
                context.fillRect(x, (height - barHeight) / 2, Math.max(1.5, width / bars - 2), barHeight);
            }
            frameRef.current = requestAnimationFrame(step);
        };
        step();
    };
    const start = async () => {
        setError(null);
        if (typeof MediaRecorder === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
            setError('L’enregistrement n’est pas disponible sur ce navigateur. Tu peux importer un fichier audio.');
            return;
        }
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            streamRef.current = stream;
            const mimeType = pickMimeType();
            const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
            recorderRef.current = recorder;
            chunksRef.current = [];
            recorder.ondataavailable = (event) => {
                if (event.data.size > 0)
                    chunksRef.current.push(event.data);
            };
            recorder.onstop = () => {
                const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
                cleanup();
                setRecording(false);
                if (blob.size > 0)
                    onRecorded(blob);
                else
                    setError('L’enregistrement est resté vide. Réessaie en parlant un peu plus près du micro.');
            };
            const Ctor = window.AudioContext ??
                window.webkitAudioContext;
            if (Ctor) {
                const audioCtx = new Ctor();
                ctxRef.current = audioCtx;
                const analyser = audioCtx.createAnalyser();
                analyser.fftSize = 1024;
                audioCtx.createMediaStreamSource(stream).connect(analyser);
                draw(analyser);
            }
            recorder.start();
            setRecording(true);
            setElapsed(0);
            timerRef.current = window.setInterval(() => {
                setElapsed((value) => {
                    if (value + 1 >= MAX_RECORDING_SECONDS) {
                        recorder.state === 'recording' && recorder.stop();
                        return MAX_RECORDING_SECONDS;
                    }
                    return value + 1;
                });
            }, 1000);
        }
        catch {
            cleanup();
            setError('L’accès au microphone a été refusé ou interrompu. Autorise-le dans les réglages du navigateur, ou importe un fichier audio.');
        }
    };
    const stop = () => {
        if (recorderRef.current?.state === 'recording')
            recorderRef.current.stop();
    };
    return (_jsxs("div", { className: "recorder", children: [_jsx("p", { className: "muted", children: "Enregistre un son du quotidien, puis garde-en un court extrait myst\u00E9rieux." }), _jsx("canvas", { ref: canvasRef, className: "recorder__wave", width: "640", height: "120" }), _jsx("p", { className: "center", "aria-live": "polite", children: recording ? (_jsxs(_Fragment, { children: [_jsx("span", { className: "recording-dot", "aria-hidden": "true" }), "Enregistrement \u00B7 ", elapsed, " s / ", MAX_RECORDING_SECONDS, " s"] })) : ('Prêt à écouter le monde.') }), _jsxs("div", { className: "actions actions--row", children: [recording ? (_jsx("button", { type: "button", className: "btn btn--primary", onClick: stop, children: "Arr\u00EAter et garder" })) : (_jsx("button", { type: "button", className: "btn btn--primary", onClick: start, children: "Enregistrer un son" })), _jsx("button", { type: "button", className: "btn btn--quiet", onClick: onCancel, children: "Retour" })] }), error ? (_jsx("p", { className: "notice", role: "alert", children: error })) : null, _jsx("p", { className: "notice", children: "Enregistre seulement des sons, jamais une conversation priv\u00E9e, et jamais une personne sans son accord. L\u2019enregistrement reste sur ton appareil." })] }));
}
export function CreateScreen({ onBack, onCreation, defaultTitle = 'Mon petit rien', defaultSentence = 'Un son du quotidien, devenu mystère le temps d’un instant.', accentColor = '#8FA78D', }) {
    const [stage, setStage] = useState('choose');
    const [source, setSource] = useState(null);
    const [error, setError] = useState(null);
    const [trim, setTrim] = useState({ start: 0, end: 5 });
    const [options, setOptions] = useState(['', '', '', '']);
    const [correct, setCorrect] = useState(0);
    const [title, setTitle] = useState(defaultTitle);
    const [sentence, setSentence] = useState(defaultSentence);
    const [feedback, setFeedback] = useState(null);
    const previewRef = useRef(null);
    const [previewing, setPreviewing] = useState(false);
    const [progress, setProgress] = useState(0);
    const fileInput = useRef(null);
    useEffect(() => {
        return () => {
            if (source)
                URL.revokeObjectURL(source.url);
        };
    }, [source]);
    useEffect(() => () => previewRef.current?.pause(), []);
    const acceptBlob = async (blob, origin) => {
        setError(null);
        if (blob.size === 0) {
            setError('Ce fichier audio est vide.');
            return;
        }
        if (origin === 'imported' && blob.size > MAX_IMPORT_BYTES) {
            setError('Ce fichier dépasse 8 Mo. Choisis un son plus court.');
            return;
        }
        const url = URL.createObjectURL(blob);
        const audio = new Audio();
        audio.src = url;
        const duration = await new Promise((resolve) => {
            const done = (value) => resolve(Number.isFinite(value) && value > 0 ? value : 0);
            audio.addEventListener('loadedmetadata', () => done(audio.duration), { once: true });
            audio.addEventListener('error', () => done(0), { once: true });
            window.setTimeout(() => done(audio.duration), 4000);
        });
        if (!duration) {
            URL.revokeObjectURL(url);
            setError('Ce format audio n’est pas lisible par ce navigateur. Essaie un MP3, M4A, OGG ou WAV.');
            return;
        }
        setSource({ blob, url, duration, origin });
        const end = Math.min(duration, Math.max(MIN_TRIM, 5));
        setTrim({ start: 0, end });
        setStage('trim');
    };
    const onFile = (file) => {
        if (!file)
            return;
        if (!file.type.startsWith('audio/')) {
            setError('Ce fichier ne semble pas être un fichier audio.');
            return;
        }
        void acceptBlob(file, 'imported');
    };
    const preview = (start, end) => {
        if (!source)
            return;
        const audio = previewRef.current ?? new Audio();
        previewRef.current = audio;
        if (audio.src !== source.url)
            audio.src = source.url;
        audio.currentTime = start;
        const span = Math.max(0.1, end - start);
        setProgress(0);
        const tick = () => {
            if (audio.paused) {
                setPreviewing(false);
                return;
            }
            setProgress(Math.min(1, Math.max(0, (audio.currentTime - start) / span)));
            if (audio.currentTime >= end - 0.02) {
                audio.pause();
                setPreviewing(false);
                return;
            }
            requestAnimationFrame(tick);
        };
        setPreviewing(true);
        void audio
            .play()
            .then(() => requestAnimationFrame(tick))
            .catch(() => setPreviewing(false));
    };
    const stopPreview = () => {
        previewRef.current?.pause();
        setPreviewing(false);
    };
    const validateDetails = () => {
        const cleaned = options.map((value) => value.trim());
        if (cleaned.some((value) => value.length === 0))
            return 'Les quatre propositions doivent être remplies.';
        if (new Set(cleaned.map((value) => value.toLowerCase())).size !== 4) {
            return 'Les quatre propositions doivent être différentes.';
        }
        if (trim.end - trim.start < MIN_TRIM)
            return 'L’extrait mystérieux doit durer au moins deux secondes.';
        return null;
    };
    const buildHtml = async () => {
        const problem = validateDetails();
        if (problem) {
            setError(problem);
            return null;
        }
        if (!source) {
            setError('Aucun son sélectionné.');
            return null;
        }
        const dataUrl = await blobToDataUrl(source.blob);
        const html = buildStandaloneHtml({
            title: title.trim() || defaultTitle,
            sourceName: options[correct].trim(),
            poeticSentence: sentence.trim() || defaultSentence,
            options: options.map((label, index) => ({ id: `option-${index}`, label: label.trim() })),
            correctOptionId: `option-${correct}`,
            audioDataUrl: dataUrl,
            mysteryStart: trim.start,
            mysteryEnd: trim.end,
            contemplationStart: trim.start,
            contemplationEnd: Math.min(source.duration, trim.start + 20),
            creditsLine: 'Mystère créé avec Minute Papillon•°. Enregistrement personnel, partagé par son auteur.',
            accent: accentColor,
        });
        const slug = (title.trim() || 'mystere')
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '')
            .slice(0, 40);
        return { html, filename: `mystere-minute-papillon-${slug || 'perso'}.html` };
    };
    const share = async () => {
        const built = await buildHtml();
        if (!built)
            return;
        const file = new File([built.html], built.filename, { type: 'text/html' });
        onCreation();
        if (canShareFiles() && navigator.canShare({ files: [file] })) {
            try {
                await navigator.share({
                    files: [file],
                    title: title.trim() || defaultTitle,
                    text: 'Un petit mystère sonore, à écouter et à deviner.',
                });
                setFeedback('Le mystère est parti. Il se joue hors connexion.');
                return;
            }
            catch (shareError) {
                if (shareError instanceof DOMException && shareError.name === 'AbortError')
                    return;
            }
        }
        downloadFile(file);
        setFeedback('Fichier téléchargé. Tu peux l’envoyer à qui tu veux.');
    };
    const download = async () => {
        const built = await buildHtml();
        if (!built)
            return;
        onCreation();
        downloadFile(new File([built.html], built.filename, { type: 'text/html' }));
        setFeedback('Fichier téléchargé.');
    };
    const reset = () => {
        previewRef.current?.pause();
        if (source)
            URL.revokeObjectURL(source.url);
        setSource(null);
        setOptions(['', '', '', '']);
        setCorrect(0);
        setStage('choose');
        setFeedback(null);
        setError(null);
    };
    return (_jsxs("div", { className: "screen", children: [_jsxs("div", { className: "topbar", children: [_jsx("button", { type: "button", className: "linkish", onClick: onBack, children: "\u2190 Retour" }), _jsx("p", { className: "topbar__brand", children: "Minute Papillon\u2022\u00B0" })] }), _jsxs("div", { className: "stack stack--loose", children: [_jsxs("header", { className: "stack", style: { gap: '0.4rem' }, children: [_jsx("p", { className: "eyebrow", children: "Mystifier un proche" }), _jsx("h1", { className: "brand", children: "Cr\u00E9er mon myst\u00E8re" }), _jsx("p", { className: "lead", children: "\u00C0 ton tour de cacher un son du quotidien derri\u00E8re quatre propositions. Tout reste sur ton appareil." })] }), _jsx("div", { className: "butterfly-stage", style: { minHeight: '5rem' }, children: _jsx(Butterfly, { small: true, breathing: true, label: "Petit papillon" }) }), stage === 'choose' ? (_jsxs("div", { className: "stack", children: [_jsx("button", { type: "button", className: "btn btn--wide", onClick: () => setStage('record'), children: "Enregistrer avec le microphone" }), _jsx("button", { type: "button", className: "btn btn--wide", onClick: () => fileInput.current?.click(), children: "Importer un fichier audio" }), _jsx("input", { ref: fileInput, type: "file", accept: "audio/*", className: "sr-only", onChange: (event) => onFile(event.target.files?.[0]) }), _jsx("p", { className: "tiny center", children: "Formats courants accept\u00E9s (MP3, M4A, OGG, WAV, WebM), jusqu\u2019\u00E0 8 Mo." })] })) : null, stage === 'record' ? (_jsx(Recorder, { onRecorded: (blob) => void acceptBlob(blob, 'recorded'), onCancel: () => setStage('choose') })) : null, stage === 'trim' && source ? (_jsxs("div", { className: "stack", children: [_jsxs("div", { className: "preview", children: [_jsx("button", { type: "button", className: "btn", "aria-pressed": previewing, onClick: () => (previewing ? stopPreview() : preview(trim.start, trim.end)), children: previewing ? 'Pause' : 'Écouter l’extrait' }), _jsx("div", { className: "preview__bar", "aria-hidden": "true", children: _jsx("span", { style: { width: `${Math.round(progress * 100)}%` } }) })] }), _jsxs("p", { className: "muted", children: ["Extrait myst\u00E9rieux : ", seconds(trim.start), " \u2192 ", seconds(trim.end), " \u00B7", ' ', seconds(trim.end - trim.start), " d\u2019\u00E9coute."] }), _jsxs("div", { className: "field", children: [_jsx("label", { htmlFor: "trim-start", children: "D\u00E9but" }), _jsx("input", { id: "trim-start", type: "range", min: 0, max: Math.max(0, source.duration - MIN_TRIM), step: 0.1, value: trim.start, onChange: (event) => {
                                            const start = Number(event.target.value);
                                            setTrim((value) => ({ start, end: Math.max(start + MIN_TRIM, value.end) }));
                                        } })] }), _jsxs("div", { className: "field", children: [_jsx("label", { htmlFor: "trim-end", children: "Fin" }), _jsx("input", { id: "trim-end", type: "range", min: MIN_TRIM, max: source.duration, step: 0.1, value: trim.end, onChange: (event) => setTrim((value) => ({
                                            start: value.start,
                                            end: Math.max(value.start + MIN_TRIM, Number(event.target.value)),
                                        })) })] }), _jsxs("div", { className: "actions actions--row", children: [_jsx("button", { type: "button", className: "btn btn--primary", onClick: () => setStage('details'), children: "Choisir les propositions" }), _jsx("button", { type: "button", className: "btn btn--quiet", onClick: reset, children: "Recommencer" })] })] })) : null, stage === 'details' ? (_jsxs("div", { className: "stack", children: [_jsx("p", { className: "muted", children: "Quatre propositions, dont la vraie r\u00E9ponse." }), options.map((value, index) => (_jsxs("div", { className: "field", children: [_jsxs("label", { htmlFor: `option-${index}`, children: ["Proposition ", index + 1, _jsxs("span", { className: "tiny", children: [" ", correct === index ? '· bonne réponse' : ''] })] }), _jsxs("div", { style: { display: 'flex', gap: '0.5rem', alignItems: 'center' }, children: [_jsx("input", { id: `option-${index}`, className: "input", type: "text", maxLength: 60, value: value, placeholder: ['Ce que c’est vraiment', 'Une autre possibilité', 'Une troisième piste', 'Une dernière piste'][index], onChange: (event) => {
                                                    const next = [...options];
                                                    next[index] = event.target.value;
                                                    setOptions(next);
                                                } }), _jsx("button", { type: "button", className: "btn btn--quiet", "aria-pressed": correct === index, onClick: () => setCorrect(index), children: correct === index ? 'Vraie' : 'Choisir' })] })] }, index))), _jsxs("div", { className: "field", children: [_jsx("label", { htmlFor: "mystery-title", children: "Titre po\u00E9tique (facultatif)" }), _jsx("input", { id: "mystery-title", className: "input", type: "text", maxLength: 80, value: title, onChange: (event) => setTitle(event.target.value) })] }), _jsxs("div", { className: "field", children: [_jsx("label", { htmlFor: "mystery-sentence", children: "Phrase po\u00E9tique (facultatif)" }), _jsx("textarea", { id: "mystery-sentence", className: "textarea", maxLength: 200, value: sentence, onChange: (event) => setSentence(event.target.value) })] }), _jsxs("div", { className: "actions actions--row", children: [_jsx("button", { type: "button", className: "btn", onClick: () => setStage('trim'), children: "Revenir \u00E0 l\u2019extrait" }), _jsx("button", { type: "button", className: "btn btn--primary", onClick: () => {
                                            const problem = validateDetails();
                                            if (problem) {
                                                setError(problem);
                                                return;
                                            }
                                            setError(null);
                                            setStage('share');
                                        }, children: "Pr\u00E9visualiser" })] })] })) : null, stage === 'share' ? (_jsxs("div", { className: "stack", children: [_jsxs("div", { className: "card", children: [_jsx("h2", { className: "card__title", children: title.trim() || defaultTitle }), _jsxs("p", { className: "muted", children: ["C\u2019\u00E9tait : ", options[correct].trim()] }), _jsx("p", { className: "poem", children: sentence.trim() || defaultSentence }), _jsx("button", { type: "button", className: "btn btn--quiet", style: { marginTop: '0.75rem' }, onClick: () => preview(trim.start, trim.end), children: "\u00C9couter l\u2019extrait" })] }), _jsxs("div", { className: "actions", children: [_jsx("button", { type: "button", className: "btn btn--primary btn--wide", onClick: () => void share(), children: "Partager le myst\u00E8re" }), _jsx("button", { type: "button", className: "btn btn--wide", onClick: () => void download(), children: "T\u00E9l\u00E9charger le fichier" }), _jsx("button", { type: "button", className: "btn btn--quiet btn--wide", onClick: reset, children: "Cr\u00E9er un autre myst\u00E8re" })] }), _jsx("p", { className: "notice", children: "Le myst\u00E8re est un fichier HTML autonome : il contient le son, se joue sans r\u00E9seau, et ne promet aucun lien public. Selon les messageries et iOS, l\u2019ouverture directe d\u2019un fichier HTML peut \u00EAtre limit\u00E9e : dans ce cas, le destinataire peut l\u2019ouvrir depuis Fichiers ou le t\u00E9l\u00E9charger puis l\u2019ouvrir dans un navigateur." })] })) : null, feedback ? (_jsx("p", { className: "tiny center", role: "status", children: feedback })) : null, error ? (_jsx("p", { className: "notice", role: "alert", children: error })) : null] })] }));
}
