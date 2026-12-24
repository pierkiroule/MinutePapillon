import { useCallback, useEffect, useRef, useState } from 'react';
import { Butterfly } from '../components/Butterfly';
import { buildStandaloneHtml } from '../lib/standalone';
import { blobToDataUrl, canShareFiles, downloadFile } from '../lib/share';

const MAX_RECORDING_SECONDS = 30;
const MAX_IMPORT_BYTES = 8 * 1024 * 1024;
/** Durée lisible à la française : 5,2 s. */
function seconds(value: number): string {
  return `${value.toFixed(1).replace('.', ',')} s`;
}

const MIN_TRIM = 2;

interface Source {
  blob: Blob;
  url: string;
  duration: number;
  origin: 'recorded' | 'imported';
}

interface CreateScreenProps {
  onBack: () => void;
  onCreation: () => void;
  defaultTitle?: string;
  defaultSentence?: string;
  accentColor?: string;
}

function pickMimeType(): string | undefined {
  if (typeof MediaRecorder === 'undefined') return undefined;
  const candidates = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus'];
  return candidates.find((type) => {
    try {
      return MediaRecorder.isTypeSupported(type);
    } catch {
      return false;
    }
  });
}

function Recorder({ onRecorded, onCancel }: { onRecorded: (blob: Blob) => void; onCancel: () => void }) {
  const [recording, setRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const frameRef = useRef(0);
  const timerRef = useRef(0);
  const chunksRef = useRef<Blob[]>([]);

  const cleanup = useCallback(() => {
    cancelAnimationFrame(frameRef.current);
    window.clearInterval(timerRef.current);
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    void ctxRef.current?.close();
    ctxRef.current = null;
  }, []);

  useEffect(() => () => cleanup(), [cleanup]);

  const draw = (analyser: AnalyserNode) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext('2d');
    if (!context) return;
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
        if (event.data.size > 0) chunksRef.current.push(event.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        cleanup();
        setRecording(false);
        if (blob.size > 0) onRecorded(blob);
        else setError('L’enregistrement est resté vide. Réessaie en parlant un peu plus près du micro.');
      };
      const Ctor =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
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
    } catch {
      cleanup();
      setError(
        'L’accès au microphone a été refusé ou interrompu. Autorise-le dans les réglages du navigateur, ou importe un fichier audio.',
      );
    }
  };

  const stop = () => {
    if (recorderRef.current?.state === 'recording') recorderRef.current.stop();
  };

  return (
    <div className="recorder">
      <p className="muted">
        Enregistre un son du quotidien, puis garde-en un court extrait mystérieux.
      </p>
      <canvas ref={canvasRef} className="recorder__wave" width="640" height="120" />
      <p className="center" aria-live="polite">
        {recording ? (
          <>
            <span className="recording-dot" aria-hidden="true" />
            Enregistrement · {elapsed} s / {MAX_RECORDING_SECONDS} s
          </>
        ) : (
          'Prêt à écouter le monde.'
        )}
      </p>
      <div className="actions actions--row">
        {recording ? (
          <button type="button" className="btn btn--primary" onClick={stop}>
            Arrêter et garder
          </button>
        ) : (
          <button type="button" className="btn btn--primary" onClick={start}>
            Enregistrer un son
          </button>
        )}
        <button type="button" className="btn btn--quiet" onClick={onCancel}>
          Retour
        </button>
      </div>
      {error ? (
        <p className="notice" role="alert">
          {error}
        </p>
      ) : null}
      <p className="notice">
        Enregistre seulement des sons, jamais une conversation privée, et jamais une personne sans son
        accord. L’enregistrement reste sur ton appareil.
      </p>
    </div>
  );
}

export function CreateScreen({
  onBack,
  onCreation,
  defaultTitle = 'Mon petit rien',
  defaultSentence = 'Un son du quotidien, devenu mystère le temps d’un instant.',
  accentColor = '#8FA78D',
}: CreateScreenProps) {
  const [stage, setStage] = useState<'choose' | 'record' | 'trim' | 'details' | 'share'>('choose');
  const [source, setSource] = useState<Source | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [trim, setTrim] = useState({ start: 0, end: 5 });
  const [options, setOptions] = useState(['', '', '', '']);
  const [correct, setCorrect] = useState(0);
  const [title, setTitle] = useState(defaultTitle);
  const [sentence, setSentence] = useState(defaultSentence);
  const [feedback, setFeedback] = useState<string | null>(null);
  const previewRef = useRef<HTMLAudioElement | null>(null);
  const [previewing, setPreviewing] = useState(false);
  const [progress, setProgress] = useState(0);
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (source) URL.revokeObjectURL(source.url);
    };
  }, [source]);

  useEffect(() => () => previewRef.current?.pause(), []);

  const acceptBlob = async (blob: Blob, origin: 'recorded' | 'imported') => {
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
    const duration = await new Promise<number>((resolve) => {
      const done = (value: number) => resolve(Number.isFinite(value) && value > 0 ? value : 0);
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

  const onFile = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('audio/')) {
      setError('Ce fichier ne semble pas être un fichier audio.');
      return;
    }
    void acceptBlob(file, 'imported');
  };

  const preview = (start: number, end: number) => {
    if (!source) return;
    const audio = previewRef.current ?? new Audio();
    previewRef.current = audio;
    if (audio.src !== source.url) audio.src = source.url;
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

  const validateDetails = (): string | null => {
    const cleaned = options.map((value) => value.trim());
    if (cleaned.some((value) => value.length === 0)) return 'Les quatre propositions doivent être remplies.';
    if (new Set(cleaned.map((value) => value.toLowerCase())).size !== 4) {
      return 'Les quatre propositions doivent être différentes.';
    }
    if (trim.end - trim.start < MIN_TRIM) return 'L’extrait mystérieux doit durer au moins deux secondes.';
    return null;
  };

  const buildHtml = async (): Promise<{ html: string; filename: string } | null> => {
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
      creditsLine: 'Mystère créé avec La minute du papillon sonore. Enregistrement personnel, partagé par son auteur.',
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
    if (!built) return;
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
      } catch (shareError) {
        if (shareError instanceof DOMException && shareError.name === 'AbortError') return;
      }
    }
    downloadFile(file);
    setFeedback('Fichier téléchargé. Tu peux l’envoyer à qui tu veux.');
  };

  const download = async () => {
    const built = await buildHtml();
    if (!built) return;
    onCreation();
    downloadFile(new File([built.html], built.filename, { type: 'text/html' }));
    setFeedback('Fichier téléchargé.');
  };

  const reset = () => {
    previewRef.current?.pause();
    if (source) URL.revokeObjectURL(source.url);
    setSource(null);
    setOptions(['', '', '', '']);
    setCorrect(0);
    setStage('choose');
    setFeedback(null);
    setError(null);
  };

  return (
    <div className="screen">
      <div className="topbar">
        <button type="button" className="linkish" onClick={onBack}>
          ← Retour
        </button>
        <p className="topbar__brand">La minute du papillon sonore</p>
      </div>

      <div className="stack stack--loose">
        <header className="stack" style={{ gap: '0.4rem' }}>
          <p className="eyebrow">Mystifier un proche</p>
          <h1 className="brand">Créer mon mystère</h1>
          <p className="lead">
            À ton tour de cacher un son du quotidien derrière quatre propositions. Tout reste sur ton
            appareil.
          </p>
        </header>

        <div className="butterfly-stage" style={{ minHeight: '5rem' }}>
          <Butterfly small breathing label="Petit papillon" />
        </div>

        {stage === 'choose' ? (
          <div className="stack">
            <button type="button" className="btn btn--wide" onClick={() => setStage('record')}>
              Enregistrer avec le microphone
            </button>
            <button type="button" className="btn btn--wide" onClick={() => fileInput.current?.click()}>
              Importer un fichier audio
            </button>
            <input
              ref={fileInput}
              type="file"
              accept="audio/*"
              className="sr-only"
              onChange={(event) => onFile(event.target.files?.[0])}
            />
            <p className="tiny center">
              Formats courants acceptés (MP3, M4A, OGG, WAV, WebM), jusqu’à 8 Mo.
            </p>
          </div>
        ) : null}

        {stage === 'record' ? (
          <Recorder onRecorded={(blob) => void acceptBlob(blob, 'recorded')} onCancel={() => setStage('choose')} />
        ) : null}

        {stage === 'trim' && source ? (
          <div className="stack">
            <div className="preview">
              <button
                type="button"
                className="btn"
                aria-pressed={previewing}
                onClick={() => (previewing ? stopPreview() : preview(trim.start, trim.end))}
              >
                {previewing ? 'Pause' : 'Écouter l’extrait'}
              </button>
              <div className="preview__bar" aria-hidden="true">
                <span style={{ width: `${Math.round(progress * 100)}%` }} />
              </div>
            </div>
            <p className="muted">
              Extrait mystérieux : {seconds(trim.start)} → {seconds(trim.end)} ·{' '}
              {seconds(trim.end - trim.start)} d’écoute.
            </p>
            <div className="field">
              <label htmlFor="trim-start">Début</label>
              <input
                id="trim-start"
                type="range"
                min={0}
                max={Math.max(0, source.duration - MIN_TRIM)}
                step={0.1}
                value={trim.start}
                onChange={(event) => {
                  const start = Number(event.target.value);
                  setTrim((value) => ({ start, end: Math.max(start + MIN_TRIM, value.end) }));
                }}
              />
            </div>
            <div className="field">
              <label htmlFor="trim-end">Fin</label>
              <input
                id="trim-end"
                type="range"
                min={MIN_TRIM}
                max={source.duration}
                step={0.1}
                value={trim.end}
                onChange={(event) =>
                  setTrim((value) => ({
                    start: value.start,
                    end: Math.max(value.start + MIN_TRIM, Number(event.target.value)),
                  }))
                }
              />
            </div>
            <div className="actions actions--row">
              <button type="button" className="btn btn--primary" onClick={() => setStage('details')}>
                Choisir les propositions
              </button>
              <button type="button" className="btn btn--quiet" onClick={reset}>
                Recommencer
              </button>
            </div>
          </div>
        ) : null}

        {stage === 'details' ? (
          <div className="stack">
            <p className="muted">Quatre propositions, dont la vraie réponse.</p>
            {options.map((value, index) => (
              <div className="field" key={index}>
                <label htmlFor={`option-${index}`}>
                  Proposition {index + 1}
                  <span className="tiny"> {correct === index ? '· bonne réponse' : ''}</span>
                </label>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <input
                    id={`option-${index}`}
                    className="input"
                    type="text"
                    maxLength={60}
                    value={value}
                    placeholder={
                      ['Ce que c’est vraiment', 'Une autre possibilité', 'Une troisième piste', 'Une dernière piste'][index]
                    }
                    onChange={(event) => {
                      const next = [...options];
                      next[index] = event.target.value;
                      setOptions(next);
                    }}
                  />
                  <button
                    type="button"
                    className="btn btn--quiet"
                    aria-pressed={correct === index}
                    onClick={() => setCorrect(index)}
                  >
                    {correct === index ? 'Vraie' : 'Choisir'}
                  </button>
                </div>
              </div>
            ))}
            <div className="field">
              <label htmlFor="mystery-title">Titre poétique (facultatif)</label>
              <input
                id="mystery-title"
                className="input"
                type="text"
                maxLength={80}
                value={title}
                onChange={(event) => setTitle(event.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="mystery-sentence">Phrase poétique (facultatif)</label>
              <textarea
                id="mystery-sentence"
                className="textarea"
                maxLength={200}
                value={sentence}
                onChange={(event) => setSentence(event.target.value)}
              />
            </div>
            <div className="actions actions--row">
              <button type="button" className="btn" onClick={() => setStage('trim')}>
                Revenir à l’extrait
              </button>
              <button
                type="button"
                className="btn btn--primary"
                onClick={() => {
                  const problem = validateDetails();
                  if (problem) {
                    setError(problem);
                    return;
                  }
                  setError(null);
                  setStage('share');
                }}
              >
                Prévisualiser
              </button>
            </div>
          </div>
        ) : null}

        {stage === 'share' ? (
          <div className="stack">
            <div className="card">
              <h2 className="card__title">{title.trim() || defaultTitle}</h2>
              <p className="muted">C’était : {options[correct].trim()}</p>
              <p className="poem">{sentence.trim() || defaultSentence}</p>
              <button
                type="button"
                className="btn btn--quiet"
                style={{ marginTop: '0.75rem' }}
                onClick={() => preview(trim.start, trim.end)}
              >
                Écouter l’extrait
              </button>
            </div>
            <div className="actions">
              <button type="button" className="btn btn--primary btn--wide" onClick={() => void share()}>
                Partager le mystère
              </button>
              <button type="button" className="btn btn--wide" onClick={() => void download()}>
                Télécharger le fichier
              </button>
              <button type="button" className="btn btn--quiet btn--wide" onClick={reset}>
                Créer un autre mystère
              </button>
            </div>
            <p className="notice">
              Le mystère est un fichier HTML autonome : il contient le son, se joue sans réseau, et ne
              promet aucun lien public. Selon les messageries et iOS, l’ouverture directe d’un fichier
              HTML peut être limitée : dans ce cas, le destinataire peut l’ouvrir depuis Fichiers ou le
              télécharger puis l’ouvrir dans un navigateur.
            </p>
          </div>
        ) : null}

        {feedback ? (
          <p className="tiny center" role="status">
            {feedback}
          </p>
        ) : null}
        {error ? (
          <p className="notice" role="alert">
            {error}
          </p>
        ) : null}
      </div>
    </div>
  );
}
