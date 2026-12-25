import { useRef, useState } from 'react';
import { checkSvg, safeFileName, sanitizeSvg, searchCommons } from '../lib/ateliers';
import type { CommonsHit } from '../lib/ateliers';
import { downloadText } from '../lib/studio';

/**
 * L'atelier estampe : on importe un SVG, on le nettoie, on le regarde en petit.
 * L'atelier Commons : on cherche un son libre, on lit sa licence, on l'ouvre.
 * Aucun fichier n'est téléversé : le dessin reste sur l'appareil.
 */
export function StudioAteliers() {
  const [svg, setSvg] = useState<string | null>(null);
  const [svgName, setSvgName] = useState('estampe');
  const [svgNote, setSvgNote] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const [query, setQuery] = useState('rain');
  const [hits, setHits] = useState<CommonsHit[] | null>(null);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  const importSvg = async (file: File | undefined) => {
    if (!file) return;
    const text = await file.text();
    const check = checkSvg(text);
    const clean = sanitizeSvg(text);
    setSvg(clean);
    setSvgName(file.name.replace(/\.svg$/i, ''));
    setSvgNote(check.ok ? 'Dessin accepté et nettoyé.' : `À revoir : ${check.reason}`);
  };

  const runSearch = async () => {
    setSearching(true);
    setSearchError(null);
    try {
      setHits(await searchCommons(query.trim() || 'rain'));
    } catch (error) {
      setSearchError(error instanceof Error ? error.message : 'Recherche impossible.');
      setHits(null);
    } finally {
      setSearching(false);
    }
  };

  return (
    <div className="stack stack--loose">
      <section className="panel stack" aria-labelledby="atelier-estampe">
        <p className="eyebrow">Atelier estampe</p>
        <h2 id="atelier-estampe" className="section-title">
          Importer un dessin
        </h2>
        <p className="muted">
          Le fichier est nettoyé ici : scripts, gestionnaires d’événements et liens externes sont retirés.
          Vérifie ensuite la lisibilité en petit format.
        </p>
        <input
          ref={fileRef}
          type="file"
          accept="image/svg+xml,.svg"
          onChange={(event) => void importSvg(event.target.files?.[0])}
        />
        {svg ? (
          <div className="studio-estampe">
            <img src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`} alt="Aperçu de l’estampe importée" width={160} height={160} />
            <p className="tiny">{svgNote}</p>
            <button
              type="button"
              className="btn btn--ghost"
              onClick={() => downloadText(safeFileName(svgName), svg, 'image/svg+xml')}
            >
              Enregistrer le SVG nettoyé
            </button>
            <p className="tiny">
              Dépose-le dans <code>public/illustrations/</code> sous l’identifiant du mystère, puis relance
              <code> node scripts/build-catalog.mjs</code>.
            </p>
          </div>
        ) : null}
      </section>

      <section className="panel stack" aria-labelledby="atelier-commons">
        <p className="eyebrow">Explorateur Commons</p>
        <h2 id="atelier-commons" className="section-title">
          Chercher un son libre
        </h2>
        <p className="muted">
          Cette recherche est la seule requête réseau de l’application. Elle n’a lieu qu’ici, jamais dans le
          jeu. Vérifie toujours la licence sur la page du fichier avant de l’utiliser.
        </p>
        <div className="actions actions--row">
          <label className="field">
            <span className="tiny">Sujet</span>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') void runSearch();
              }}
            />
          </label>
          <button type="button" className="btn btn--ghost" onClick={() => void runSearch()} disabled={searching}>
            {searching ? 'Recherche…' : 'Chercher'}
          </button>
        </div>
        {searchError ? <p className="tiny">{searchError} Réessaie plus tard : le studio reste utilisable hors ligne.</p> : null}
        {hits ? (
          <ul className="studio__list">
            {hits.map((hit) => (
              <li key={hit.url} className="studio__item">
                <p>
                  <a href={hit.url} target="_blank" rel="noreferrer">
                    {hit.title}
                  </a>
                </p>
                <p className="tiny">
                  {hit.author} · {hit.license} · {Math.round(hit.bytes / 1024)} Ko · {hit.mime}
                </p>
              </li>
            ))}
            {hits.length === 0 ? <li className="tiny">Aucun résultat audio pour cette recherche.</li> : null}
          </ul>
        ) : null}
      </section>
    </div>
  );
}
