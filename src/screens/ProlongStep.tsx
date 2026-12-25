import { useState } from 'react';
import type { Mystery } from '../content/types';
import { buildShareUrl } from '../lib/share';

interface ProlongStepProps {
  mystery: Mystery;
  remaining: number;
  onNextMystery: () => void;
  onInvitationOpened: () => void;
  onShareMystery: () => Promise<'shared' | 'copied' | 'unavailable' | 'cancelled' | 'downloaded'>;
  onCreateMystery: () => void;
  onFinish: () => void;
  onOpenHerbarium: () => void;
  shareFeedback: string | null;
  setShareFeedback: (value: string | null) => void;
}

export function ProlongStep({
  mystery,
  remaining,
  onNextMystery,
  onInvitationOpened,
  onShareMystery,
  onCreateMystery,
  onFinish,
  onOpenHerbarium,
  shareFeedback,
  setShareFeedback,
}: ProlongStepProps) {
  const [invitationOpened, setInvitationOpened] = useState(false);
  const [manualUrl, setManualUrl] = useState<string | null>(null);

  const share = async () => {
    const outcome = await onShareMystery();
    if (outcome === 'shared') setShareFeedback('Le mystère est parti vers quelqu’un.');
    else if (outcome === 'copied') setShareFeedback('Le lien est copié. À toi de l’envoyer.');
    else if (outcome === 'cancelled') setShareFeedback(null);
    else {
      setShareFeedback('Le partage direct n’est pas disponible : voici le lien à copier.');
      setManualUrl(buildShareUrl(window.location.href, mystery.id));
    }
  };

  return (
    <div className="screen">
      <div className="stack stack--loose">
        <div className="stack">
          <p className="eyebrow">Prolonger</p>
          <h1 className="tagline">Les petits riens continuent dehors.</h1>
        </div>

        <section className="card">
          <h2 className="card__title">Un petit détour dans le réel</h2>
          <p className="lead">{mystery.realWorldInvitation}</p>
          <button
            type="button"
            className="btn btn--quiet"
            onClick={() => {
              if (!invitationOpened) {
                setInvitationOpened(true);
                onInvitationOpened();
              }
            }}
            aria-pressed={invitationOpened}
          >
            {invitationOpened ? 'Invitation notée pour aujourd’hui' : 'Je garde cette invitation'}
          </button>
        </section>

        <section className="card">
          <h2 className="card__title">Mystifier un proche</h2>
          <p className="muted">
            Envoie ce mystère sans en révéler la réponse. La personne jouera sans toucher à sa propre
            progression quotidienne.
          </p>
          <div className="actions actions--row" style={{ marginTop: '0.75rem' }}>
            <button type="button" className="btn" onClick={share}>
              Partager ce mystère
            </button>
            <button type="button" className="btn" onClick={onCreateMystery}>
              Créer mon propre mystère
            </button>
          </div>
          {shareFeedback ? (
            <p className="tiny" role="status" style={{ marginTop: '0.6rem' }}>
              {shareFeedback}
            </p>
          ) : null}
          {manualUrl ? (
            <label className="field">
              <span>Lien du mystère</span>
              <input
                className="input"
                type="text"
                readOnly
                value={manualUrl}
                aria-label="Lien du mystère à copier"
                onFocus={(event) => event.currentTarget.select()}
              />
            </label>
          ) : null}
        </section>

        <div className="actions">
          {remaining > 0 ? (
            <button type="button" className="btn btn--primary btn--wide" onClick={onNextMystery}>
              Un autre son au hasard
            </button>
          ) : null}
          <button
            type="button"
            className={remaining > 0 ? 'btn btn--quiet btn--wide' : 'btn btn--primary btn--wide'}
            onClick={onFinish}
          >
            Terminer
          </button>
          <button type="button" className="btn btn--quiet btn--wide" onClick={onOpenHerbarium}>
            Voir mon herbier sonore
          </button>
        </div>
      </div>
    </div>
  );
}
