import { useMemo, useState } from 'react';
import { assetUrl } from '../lib/assets';
import { exportCatalog, downloadText, effectiveStatus, toggleMystery, setStatus } from '../lib/studio';
import type { StudioState } from '../lib/studio';
import { StudioAteliers } from './StudioAteliers';
import type { Season } from '../content/types';

interface StudioScreenProps {
  season: Season;
  studio: StudioState;
  onUpdate: (next: StudioState) => void;
  onBack: () => void;
  onPreview: (mysteryId: string, mode: 'jeu' | 'resonance') => void;
}

/**
 * Studio administrateur, entièrement local : on écoute, on lit les licences,
 * on écarte ou on valide un mystère, on prévisualise les deux expériences et
 * on exporte le catalogue. Aucune publication automatique.
 */
export function StudioScreen({ season, studio, onUpdate, onBack, onPreview }: StudioScreenProps) {
  const [openId, setOpenId] = useState<string | null>(null);
  const totals = useMemo(() => {
    const valid = season.mysteries.filter((m) => effectiveStatus(m, studio) === 'valide' && !studio.disabled.includes(m.id));
    return { valid: valid.length, total: season.mysteries.length, off: studio.disabled.length };
  }, [season.mysteries, studio]);

  return (
    <div className="screen studio">
      <div className="stack">
        <p className="eyebrow">Studio</p>
        <h1 className="tagline">Le contrôle humain</h1>
        <p className="lead">
          {totals.valid} mystères jouables sur {totals.total}, {totals.off} écartés. Tout se règle sur cet
          appareil : rien n’est publié, rien n’est envoyé.
        </p>
        <div className="actions">
          <button
            type="button"
            className="btn btn--primary"
            onClick={() => downloadText('catalogue-resonances.json', exportCatalog(season, studio))}
          >
            Exporter le catalogue
          </button>
          <button type="button" className="linkish" onClick={onBack}>
            Retour
          </button>
        </div>
      </div>

      <ul className="studio__list">
        {season.mysteries.map((mystery) => {
          const status = effectiveStatus(mystery, studio);
          const off = studio.disabled.includes(mystery.id);
          const open = openId === mystery.id;
          return (
            <li key={mystery.id} className={`studio__item${off ? ' studio__item--off' : ''}`}>
              <button
                type="button"
                className="studio__head"
                aria-expanded={open}
                onClick={() => setOpenId(open ? null : mystery.id)}
              >
                <span className="studio__order">{String(mystery.order).padStart(2, '0')}</span>
                <span className="studio__title">
                  {mystery.title}
                  <span className="studio__source">{mystery.sourceName}</span>
                </span>
                <span className={`pill pill--${status}${off ? ' pill--off' : ''}`}>
                  {off ? 'écarté' : status === 'valide' ? 'validé' : 'à valider'}
                </span>
              </button>

              {open ? (
                <div className="studio__body">
                  <audio controls preload="none" src={assetUrl(mystery.audioSrc)} />
                  {mystery.illustration ? (
                    <figure className="studio-estampe">
                      <img
                        src={assetUrl(mystery.illustration.src)}
                        alt={mystery.illustration.alt}
                        loading="lazy"
                        decoding="async"
                      />
                      <figcaption className="tiny">{mystery.illustration.credit}</figcaption>
                    </figure>
                  ) : null}
                  <dl className="studio__credits">
                    <dt>Son</dt>
                    <dd>
                      {mystery.credits.title} · {mystery.credits.author} · {mystery.credits.license} ·{' '}
                      <a href={mystery.credits.url} target="_blank" rel="noreferrer">
                        source
                      </a>{' '}
                      ·{' '}
                      <a href={mystery.credits.licenseUrl} target="_blank" rel="noreferrer">
                        licence
                      </a>
                    </dd>
                    <dt>Licence</dt>
                    <dd>
                      {mystery.audioMetadata?.licenseClass === 'CC0'
                        ? 'CC0 — réutilisation libre'
                        : 'Domaine public — pas du CC0, cité tel quel'}
                      {mystery.audioMetadata
                        ? ` · ${mystery.audioMetadata.durationSeconds.toFixed(1)} s · ${mystery.audioMetadata.loudnessLufs ?? '—'} LUFS · crête ${mystery.audioMetadata.truePeakDbtp ?? '—'} dBTP`
                        : ''}
                    </dd>
                    <dt>Question</dt>
                    <dd>{mystery.resonanceQuestion ?? '—'}</dd>
                    <dt>Vérifié le</dt>
                    <dd>{mystery.verifiedAt ?? '—'}</dd>
                  </dl>
                  <div className="studio__mondes">
                    <p className="eyebrow">Les trois mondes</p>
                    {(mystery.resonanceQuestions ?? []).map((question, index) => (
                      <section key={question.id} className="studio-monde">
                        <p className="tiny">
                          {index + 1} · {question.domains.join(' · ')} · {question.verificationStatus}
                        </p>
                        <p>
                          <strong>{question.question}</strong>
                        </p>
                        <p className="tiny">
                          Réponse :{' '}
                          {question.options.find((option) => option.id === question.correctAnswerId)?.text ?? '—'}
                        </p>
                        <p className="muted">{question.revelation}</p>
                        <ul className="studio-monde__sources">
                          {question.sources.map((source) => (
                            <li key={`${source.title}-${source.date}`}>
                              {source.title} — {source.author}, {source.date}. {source.reference}
                            </li>
                          ))}
                        </ul>
                      </section>
                    ))}
                    {(mystery.resonanceQuestions ?? []).length === 0 ? (
                      <p className="tiny">Aucune énigme : ce mystère ne peut pas être publié.</p>
                    ) : null}
                    <p className="tiny">Invitation finale : {mystery.finalInvitation ?? '—'}</p>
                  </div>
                  <div className="actions actions--wrap">
                    <button type="button" className="btn btn--ghost" onClick={() => onPreview(mystery.id, 'jeu')}>
                      Prévisualiser le jeu
                    </button>
                    <button type="button" className="btn btn--ghost" onClick={() => onPreview(mystery.id, 'resonance')}>
                      Prévisualiser la résonance
                    </button>
                    <button
                      type="button"
                      className="btn btn--ghost"
                      onClick={() => onUpdate(setStatus(studio, mystery.id, status === 'valide' ? 'a-valider' : 'valide'))}
                    >
                      {status === 'valide' ? 'Remettre à valider' : 'Valider'}
                    </button>
                    <button type="button" className="btn btn--ghost" onClick={() => onUpdate(toggleMystery(studio, mystery.id))}>
                      {off ? 'Réintégrer' : 'Écarter du tirage'}
                    </button>
                  </div>
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>

      <StudioAteliers />
    </div>
  );
}
