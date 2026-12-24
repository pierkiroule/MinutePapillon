import { useCallback, useEffect, useRef, useState } from 'react';
import type { Mystery, Season } from '../content/types';
import {
  blobToDataUrl,
  buildProposalBundle,
  moderationIssueUrl,
  photoErrorMessage,
  preparePhoto,
} from '../lib/photo';
import type { PreparedPhoto } from '../lib/photo';
import { deleteProposal, listProposals, saveProposal } from '../lib/idb';
import type { StoredProposal } from '../lib/idb';

interface PhotoScreenProps {
  season: Season;
  initialMysteryId?: string;
  onBack: () => void;
  onProposed: () => void;
}

function proposalId(): string {
  return `photo-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function PhotoScreen({ season, initialMysteryId, onBack, onProposed }: PhotoScreenProps) {
  const [mysteryId, setMysteryId] = useState(initialMysteryId ?? season.mysteries[0].id);
  const [photo, setPhoto] = useState<PreparedPhoto | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [caption, setCaption] = useState('');
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState<string | null>(null);
  const [exported, setExported] = useState<{ filename: string; url: string } | null>(null);
  const [proposals, setProposals] = useState<StoredProposal[]>([]);
  const fileInput = useRef<HTMLInputElement>(null);

  const mystery: Mystery =
    season.mysteries.find((item) => item.id === mysteryId) ?? season.mysteries[0];

  const refresh = useCallback(() => {
    void listProposals().then(setProposals);
  }, []);

  useEffect(refresh, [refresh]);

  useEffect(() => {
    if (!photo) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(photo.blob);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [photo]);

  useEffect(() => {
    if (!exported) return;
    return () => URL.revokeObjectURL(exported.url);
  }, [exported]);

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    const message = photoErrorMessage(file);
    if (message) {
      setError(message);
      return;
    }
    setBusy(true);
    setError(null);
    setSaved(null);
    setExported(null);
    try {
      const prepared = await preparePhoto(file);
      setPhoto(prepared);
    } catch {
      setError('Cette image n’a pas pu être lue. Essaie un autre fichier.');
    } finally {
      setBusy(false);
    }
  };

  const proposal = async () => {
    if (!photo) return null;
    return {
      mysteryId: mystery.id,
      mysteryTitle: mystery.title,
      caption,
      createdAt: new Date().toISOString(),
      photo: {
        mime: photo.mime,
        width: photo.width,
        height: photo.height,
        dataUrl: await blobToDataUrl(photo.blob),
      },
    };
  };

  const keep = async () => {
    if (!photo || !consent) return;
    setBusy(true);
    try {
      const id = proposalId();
      await saveProposal({
        id,
        mysteryId: mystery.id,
        mysteryTitle: mystery.title,
        caption: caption.trim(),
        createdAt: new Date().toISOString(),
        mime: photo.mime,
        width: photo.width,
        height: photo.height,
        blob: photo.blob,
        status: 'a-envoyer',
      });
      setSaved(id);
      onProposed();
      refresh();
    } finally {
      setBusy(false);
    }
  };

  const send = async () => {
    const payload = await proposal();
    if (!payload) return;
    const bundle = buildProposalBundle(payload);
    const blob = new Blob([bundle.json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const file = new File([blob], bundle.filename, { type: 'application/json' });

    const shareData = {
      title: `Photo proposée — ${mystery.title}`,
      text: 'Proposition de photo pour La minute du papillon sonore',
      files: [file],
    };
    if (typeof navigator.canShare === 'function' && navigator.canShare(shareData)) {
      try {
        await navigator.share(shareData);
        setExported({ filename: bundle.filename, url });
        return;
      } catch {
        /* partage annulé : on retombe sur le fichier à télécharger */
      }
    }
    setExported({ filename: bundle.filename, url });
    const link = document.createElement('a');
    link.href = url;
    link.download = bundle.filename;
    link.click();
  };

  const issueHref =
    exported && photo
      ? moderationIssueUrl(
          {
            mysteryId: mystery.id,
            mysteryTitle: mystery.title,
            caption,
            createdAt: new Date().toISOString(),
            photo: { mime: photo.mime, width: photo.width, height: photo.height, dataUrl: '' },
          },
          exported.filename,
        )
      : null;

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
          <p className="eyebrow">La base des photos</p>
          <h1 className="brand">Proposer une photo</h1>
          <p className="lead">
            Chaque son peut être accompagné d’une photo de sa source. Les photos sont relues une à
            une avant publication : rien n’est publié automatiquement, et rien ne quitte cet
            appareil sans ton geste.
          </p>
        </header>

        <div className="field">
          <label htmlFor="proposal-mystery">Pour quel son ?</label>
          <select
            id="proposal-mystery"
            className="select"
            value={mystery.id}
            onChange={(event) => setMysteryId(event.target.value)}
          >
            {season.mysteries.map((item) => (
              <option key={item.id} value={item.id}>
                {item.order}. {item.title} — {item.sourceName}
              </option>
            ))}
          </select>
        </div>

        <div className="stack" style={{ gap: '0.5rem' }}>
          <button type="button" className="btn btn--wide" onClick={() => fileInput.current?.click()} disabled={busy}>
            Choisir une photo
          </button>
          <input
            ref={fileInput}
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={(event) => void onFile(event.target.files?.[0])}
          />
          <p className="tiny center">
            Prise avec l’appareil ou choisie dans la galerie. Formats courants, jusqu’à 8 Mo.
          </p>
        </div>

        {error ? (
          <p className="notice" role="status">
            {error}
          </p>
        ) : null}

        {previewUrl ? (
          <figure className="photo-card">
            <img src={previewUrl} alt={`Aperçu de la photo proposée pour ${mystery.sourceName}`} />
            <figcaption className="tiny">
              {photo?.width} × {photo?.height} px · {Math.round((photo?.blob.size ?? 0) / 1024)} Ko
            </figcaption>
          </figure>
        ) : null}

        {photo ? (
          <div className="field">
            <label htmlFor="proposal-caption">Une légende, si tu veux (facultatif)</label>
            <input
              id="proposal-caption"
              className="input"
              type="text"
              maxLength={120}
              value={caption}
              placeholder="Devant ma fenêtre, après l’orage."
              onChange={(event) => setCaption(event.target.value)}
            />
          </div>
        ) : null}

        <label className="checkbox">
          <input
            type="checkbox"
            checked={consent}
            onChange={(event) => setConsent(event.target.checked)}
          />
          <span>
            J’ai pris cette photo moi-même, elle ne montre personne sans accord, et j’accepte son
            examen en vue d’une publication sous licence CC0.
          </span>
        </label>

        <div className="actions">
          <button
            type="button"
            className="btn btn--primary btn--wide"
            onClick={() => void keep()}
            disabled={!photo || !consent || busy}
          >
            Garder sur cet appareil
          </button>
          <button
            type="button"
            className="btn btn--wide"
            onClick={() => void send()}
            disabled={!photo || !consent || busy}
          >
            Préparer l’envoi à la modération
          </button>
        </div>

        {saved ? (
          <p className="tiny center" role="status">
            Photo gardée sur cet appareil, en attente d’envoi. Elle n’a pas été transmise.
          </p>
        ) : null}

        {exported ? (
          <section className="card stack" aria-label="Envoyer la proposition">
            <h2 className="card__title">Le fichier est prêt</h2>
            <p className="muted">
              Il contient la photo et le mystère visé :{' '}
              <a href={exported.url} download={exported.filename}>
                {exported.filename}
              </a>
              . Joins-le à une proposition sur le dépôt du projet, ou envoie-le par le canal de
              l’expérimentation.
            </p>
            {issueHref ? (
              <a className="btn btn--wide" href={issueHref} target="_blank" rel="noreferrer">
                Déposer la proposition
              </a>
            ) : null}
          </section>
        ) : null}

        <hr className="divider" />

        <section className="stack" aria-label="Mes propositions">
          <p className="eyebrow">Sur cet appareil</p>
          {proposals.length === 0 ? (
            <p className="muted">Aucune photo proposée pour le moment.</p>
          ) : (
            <ul className="proposal-list">
              {proposals.map((item) => (
                <li key={item.id} className="proposal-list__item">
                  <span className="proposal-list__text">
                    {item.mysteryTitle}
                    {item.caption ? ` — « ${item.caption} »` : ''}
                  </span>
                  <button
                    type="button"
                    className="linkish"
                    onClick={() => {
                      void deleteProposal(item.id).then(refresh);
                    }}
                  >
                    Retirer
                  </button>
                </li>
              ))}
            </ul>
          )}
          <p className="tiny">
            Ces propositions restent dans le stockage de ce navigateur. Supprimer les données du
            site les efface.
          </p>
        </section>
      </div>
    </div>
  );
}
