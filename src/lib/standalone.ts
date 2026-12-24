export interface StandaloneOption {
  id: string;
  label: string;
}

export interface StandaloneInput {
  title: string;
  sourceName: string;
  poeticSentence: string;
  options: StandaloneOption[];
  correctOptionId: string;
  /** Audio intégral du mystère, encodé en data URL (aucune requête réseau). */
  audioDataUrl: string;
  mysteryStart: number;
  mysteryEnd: number;
  contemplationStart: number;
  contemplationEnd: number;
  creditsLine: string;
  accent?: string;
}

const HTML_ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

export function escapeHtml(value: string): string {
  return String(value).replace(/[&<>"']/g, (char) => HTML_ESCAPES[char]);
}

export function isSafeAudioDataUrl(value: string): boolean {
  return /^data:audio\/[a-z0-9.+-]+;base64,[A-Za-z0-9+/=]+$/i.test(value);
}

/** JSON sûr à l'intérieur d'une balise script. */
export function safeJsonForScript(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

function assertInput(input: StandaloneInput) {
  if (!isSafeAudioDataUrl(input.audioDataUrl)) {
    throw new Error('Données audio invalides pour un mystère autonome.');
  }
  if (input.options.length !== 4) {
    throw new Error('Un mystère autonome exige quatre propositions.');
  }
  if (!input.options.some((option) => option.id === input.correctOptionId)) {
    throw new Error('La bonne réponse doit figurer parmi les propositions.');
  }
  if (
    !(input.mysteryStart >= 0) ||
    !(input.mysteryEnd > input.mysteryStart) ||
    !(input.contemplationStart >= 0) ||
    !(input.contemplationEnd > input.contemplationStart)
  ) {
    throw new Error('Bornes audio incohérentes.');
  }
}

/**
 * Génère un fichier HTML autonome, jouable hors ligne, sans dépendance réseau.
 * Toutes les données saisies sont échappées avant insertion.
 */
export function buildStandaloneHtml(input: StandaloneInput): string {
  assertInput(input);
  const accent = /^#[0-9a-fA-F]{6}$/.test(input.accent ?? '') ? input.accent : '#8FA78D';
  const data = {
    options: input.options.map((option) => ({ id: option.id, label: option.label })),
    correct: input.correctOptionId,
    mystery: [input.mysteryStart, input.mysteryEnd],
    contemplation: [input.contemplationStart, input.contemplationEnd],
    source: input.sourceName,
  };

  return `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${escapeHtml(input.title)} — La minute du papillon sonore</title>
<style>
  :root { --ivory:#F7F3E9; --ink:#303D37; --accent:${accent}; }
  * { box-sizing: border-box; }
  body {
    margin:0; min-height:100vh; background:var(--ivory); color:var(--ink);
    font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
    display:flex; justify-content:center; padding:2rem 1.25rem 3rem;
  }
  main { width:100%; max-width:32rem; }
  .brand { font-family: Georgia, "Times New Roman", serif; letter-spacing:.02em; font-size:.95rem; opacity:.7; margin:0 0 1.5rem; }
  h1 { font-family: Georgia, "Times New Roman", serif; font-weight:400; font-size:1.75rem; line-height:1.25; margin:0 0 .75rem; }
  .lead { margin:0 0 2rem; line-height:1.6; opacity:.8; }
  .butterfly { display:block; margin:0 auto 1.5rem; width:9rem; height:auto; }
  button {
    font:inherit; color:inherit; background:transparent; border:1px solid rgba(48,61,55,.28);
    border-radius:999px; padding:.8rem 1.4rem; cursor:pointer; transition: background .2s, border-color .2s, opacity .2s;
  }
  button:hover:not(:disabled) { background: rgba(143,167,141,.14); border-color: var(--accent); }
  button:focus-visible { outline:2px solid var(--accent); outline-offset:3px; }
  button:disabled { opacity:.38; cursor:default; text-decoration: line-through; }
  #play { display:block; margin:0 auto 2rem; min-width:12rem; }
  #options { display:grid; gap:.65rem; margin:0 0 1.5rem; padding:0; list-style:none; }
  #options button { width:100%; text-align:left; border-radius:.9rem; padding:1rem 1.1rem; }
  .feedback { min-height:1.5rem; font-style:italic; opacity:.75; margin:0 0 1rem; }
  #reveal { border-top:1px solid rgba(48,61,55,.15); padding-top:1.5rem; margin-top:1.5rem; }
  #reveal[hidden] { display:none; }
  .source { font-size:.95rem; letter-spacing:.02em; text-transform:uppercase; opacity:.65; margin:0 0 .75rem; }
  .poem { font-family: Georgia, "Times New Roman", serif; font-size:1.3rem; line-height:1.5; margin:0 0 1.5rem; }
  .credits { font-size:.78rem; opacity:.6; line-height:1.5; margin:2rem 0 0; }
  .footer { font-family: Georgia, "Times New Roman", serif; font-size:.85rem; opacity:.55; margin-top:2.5rem; }
  @media (prefers-reduced-motion: reduce) { * { animation:none !important; transition:none !important; } }
</style>
</head>
<body>
<main>
  <p class="brand">La minute du papillon sonore</p>
  <svg class="butterfly" viewBox="0 0 200 160" role="img" aria-label="Papillon à l'encre">
    <g fill="none" stroke="#303D37" stroke-width="1.4" stroke-linecap="round">
      <path d="M100 62c-6-26-30-42-52-40-18 2-26 18-20 34 5 14 20 22 38 24 14 2 26-2 34-18z" fill="rgba(143,167,141,.16)"/>
      <path d="M100 62c6-26 30-42 52-40 18 2 26 18 20 34-5 14-20 22-38 24-14 2-26-2-34-18z" fill="rgba(155,184,197,.16)"/>
      <path d="M100 70c-8 16-24 30-40 32-14 2-24-6-22-18 2-10 14-18 30-20 12-2 24 0 32 6z" fill="rgba(212,164,95,.16)"/>
      <path d="M100 70c8 16 24 30 40 32 14 2 24-6 22-18-2-10-14-18-30-20-12-2-24 0-32 6z" fill="rgba(191,137,120,.16)"/>
      <path d="M100 46c4 10 4 44 0 58-4-14-4-48 0-58z" fill="rgba(48,61,55,.08)"/>
      <path d="M100 46c-4-12-12-20-20-24M100 46c4-12 12-20 20-24"/>
    </g>
  </svg>
  <h1>${escapeHtml(input.title)}</h1>
  <p class="lead">Un son mystérieux t'attend. Écoute, devine, puis découvre ce qu'il était vraiment. Trois essais, sans jamais perdre.</p>
  <button id="play" type="button">Écouter le son</button>
  <ul id="options"></ul>
  <p class="feedback" id="feedback" aria-live="polite"></p>
  <section id="reveal" hidden aria-live="polite">
    <p class="source">C'était : <strong id="source-name"></strong></p>
    <p class="poem" id="poem"></p>
    <button id="again" type="button">L'écouter autrement</button>
  </section>
  <p class="credits">${escapeHtml(input.creditsLine)}<br />Créé avec La minute du papillon sonore — Posons-nous sur ces ptits riens du quotidien !</p>
  <p class="footer">Les petits riens continuent dehors.</p>
</main>
<audio id="audio" preload="auto" src="${escapeHtml(input.audioDataUrl)}"></audio>
<script>
(function () {
  var DATA = ${safeJsonForScript(data)};
  var POEM = ${safeJsonForScript(input.poeticSentence)};
  var audio = document.getElementById('audio');
  var playButton = document.getElementById('play');
  var list = document.getElementById('options');
  var feedback = document.getElementById('feedback');
  var reveal = document.getElementById('reveal');
  var sourceName = document.getElementById('source-name');
  var poem = document.getElementById('poem');
  var again = document.getElementById('again');
  var tries = 0;
  var revealed = false;
  var stopAt = 0;
  var frame = 0;
  var gentle = ['Et si c\\'était autre chose ?', 'Écoute encore un instant…', 'Un petit indice se cache peut-être dans ce son.'];

  function stopTicker() { if (frame) { cancelAnimationFrame(frame); frame = 0; } }
  function idleLabel() { return revealed ? "L'écouter autrement" : 'Écouter le son'; }
  function tick() {
    if (!audio.paused && stopAt > 0 && audio.currentTime >= stopAt - 0.02) {
      audio.pause();
      try { audio.currentTime = DATA.mystery[0]; } catch (error) {}
      stopTicker();
      playButton.textContent = idleLabel();
      return;
    }
    frame = requestAnimationFrame(tick);
  }
  function playRange(range) {
    try { audio.currentTime = range[0]; } catch (error) {}
    stopAt = range[1];
    var promise = audio.play();
    if (promise && promise.catch) promise.catch(function () {});
    playButton.textContent = 'Pause';
    stopTicker();
    frame = requestAnimationFrame(tick);
  }
  audio.addEventListener('pause', function () {
    stopTicker();
    playButton.textContent = idleLabel();
  });

  playButton.addEventListener('click', function () {
    if (!audio.paused) { audio.pause(); return; }
    playRange(revealed ? DATA.contemplation : DATA.mystery);
  });

  DATA.options.forEach(function (option) {
    var item = document.createElement('li');
    var button = document.createElement('button');
    button.type = 'button';
    button.textContent = option.label;
    button.addEventListener('click', function () {
      if (revealed) return;
      if (option.id === DATA.correct) { show(true); return; }
      tries += 1;
      button.disabled = true;
      if (tries >= 3) { show(false); return; }
      feedback.textContent = gentle[(tries - 1) % gentle.length];
    });
    item.appendChild(button);
    list.appendChild(item);
  });

  function show(found) {
    revealed = true;
    feedback.textContent = found ? "Tu l'as reconnu." : 'Ce son était plus discret que prévu.';
    sourceName.textContent = DATA.source;
    poem.textContent = POEM;
    reveal.hidden = false;
    Array.prototype.forEach.call(list.querySelectorAll('button'), function (button) { button.disabled = true; });
    playButton.textContent = "L'écouter autrement";
    audio.pause();
  }

  again.addEventListener('click', function () { playRange(DATA.contemplation); });
})();
</script>
</body>
</html>`;
}
