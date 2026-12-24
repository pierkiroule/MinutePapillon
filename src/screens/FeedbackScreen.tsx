import { useState } from 'react';
import { exportExperiment, setAnswer } from '../lib/experiment';
import type { ExperimentState, SeasonAnswers } from '../lib/experiment';
import { downloadText } from '../lib/share';
import type { ProgressState } from '../lib/progress';
import type { Season } from '../content/types';

interface FeedbackScreenProps {
  experiment: ExperimentState;
  progress: ProgressState;
  season: Season;
  onUpdateExperiment: (next: ExperimentState) => void;
  onDeleteAll: () => void;
  onBack: () => void;
}

/** Accorde un nom commun avec son nombre, sans jamais afficher « 0 seconde(s) ». */
function plural(count: number, one: string, many: string): string {
  return `${count} ${count > 1 ? many : one}`;
}

function duration(seconds: number): string {
  if (seconds < 60) return plural(seconds, 'seconde', 'secondes');
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  const minutesLabel = plural(minutes, 'minute', 'minutes');
  return rest === 0 ? minutesLabel : `${minutesLabel} et ${plural(rest, 'seconde', 'secondes')}`;
}

const QUESTIONS: Array<{ key: keyof SeasonAnswers; label: string }> = [
  { key: 'noticedSound', label: 'As-tu remarqué un son inhabituel dans ton quotidien cette semaine ?' },
  { key: 'wantedToShare', label: 'As-tu eu envie de faire découvrir un mystère à quelqu’un ?' },
  { key: 'nextSeason', label: 'Qu’aimerais-tu retrouver dans une prochaine saison ?' },
];

export function FeedbackScreen({
  experiment,
  progress,
  season,
  onUpdateExperiment,
  onDeleteAll,
  onBack,
}: FeedbackScreenProps) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [exported, setExported] = useState(false);

  const discovered = progress.discoveries.length;
  const totalListening = Object.values(experiment.mysteries).reduce(
    (sum, value) => sum + value.listeningMs,
    0,
  );
  const attempts = Object.values(experiment.mysteries).reduce((sum, value) => sum + value.attempts, 0);
  const replays = Object.values(experiment.mysteries).reduce((sum, value) => sum + value.replays, 0);

  const exportNow = async () => {
    const json = exportExperiment(experiment, new Date().toISOString());
    await downloadText('minute-papillon-bilan.json', json, 'application/json');
    setExported(true);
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
          <p className="eyebrow">Expérimentation</p>
          <h1 className="brand">Retour d’expérience</h1>
          <p className="lead">
            Pendant sept jours, ce petit carnet observe seulement ton usage, sur ton appareil. Aucune
            donnée ne part automatiquement, et rien n’est jamais envoyé sans ton geste.
          </p>
        </header>

        <section className="card">
          <h2 className="card__title">Ce qui est gardé ici</h2>
          <ul className="muted" style={{ paddingLeft: '1.1rem', margin: 0 }}>
            <li>{plural(experiment.visitDays.length, 'jour de visite', 'jours de visite')}</li>
            <li>
              {plural(discovered, 'mystère découvert', 'mystères découverts')} sur{' '}
              {season.mysteries.length}
            </li>
            <li>
              {plural(attempts, 'essai', 'essais')}, {plural(replays, 'réécoute', 'réécoutes')}
            </li>
            <li>{duration(Math.round(totalListening / 1000))} d’écoute contemplative</li>
            <li>{plural(experiment.invitationsOpened, 'invitation ouverte', 'invitations ouvertes')}</li>
            <li>{plural(experiment.sharesTriggered, 'partage déclenché', 'partages déclenchés')}</li>
            <li>{plural(experiment.creationsMade, 'création personnelle', 'créations personnelles')}</li>
            <li>{plural(experiment.photoProposals, 'photo proposée', 'photos proposées')}</li>
          </ul>
          <p className="tiny" style={{ marginTop: '0.6rem' }}>
            Un partage déclenché n’est pas un partage reçu : aucune confirmation distante n’est possible
            sans serveur.
          </p>
        </section>

        <section className="stack">
          <p className="eyebrow">Trois questions, si tu veux</p>
          {QUESTIONS.map((question) => (
            <div className="field" key={question.key}>
              <label htmlFor={`answer-${question.key}`}>{question.label}</label>
              <textarea
                id={`answer-${question.key}`}
                className="textarea"
                maxLength={500}
                value={experiment.answers[question.key]}
                onChange={(event) =>
                  onUpdateExperiment(setAnswer(experiment, question.key, event.target.value))
                }
              />
            </div>
          ))}
        </section>

        <div className="actions">
          <button type="button" className="btn btn--primary btn--wide" onClick={() => void exportNow()}>
            Exporter mon bilan (JSON)
          </button>
          <button type="button" className="btn btn--wide" onClick={onBack}>
            Revenir au jeu
          </button>
        </div>
        {exported ? (
          <p className="tiny center" role="status">
            Bilan téléchargé. Il ne contient ni tes mots personnels, ni tes enregistrements, ni ton nom.
          </p>
        ) : null}

        <hr className="divider" />

        <section className="stack">
          <p className="eyebrow">Données locales</p>
          <p className="muted">
            Ta progression et ces mesures vivent dans le stockage de ce navigateur. Effacer les données du
            site les supprime définitivement. Tu peux aussi les supprimer ici.
          </p>
          {confirmDelete ? (
            <div className="actions">
              <button
                type="button"
                className="btn btn--wide"
                onClick={() => {
                  onDeleteAll();
                  setConfirmDelete(false);
                }}
              >
                Oui, tout effacer
              </button>
              <button type="button" className="btn btn--quiet btn--wide" onClick={() => setConfirmDelete(false)}>
                Annuler
              </button>
            </div>
          ) : (
            <button type="button" className="btn btn--quiet" onClick={() => setConfirmDelete(true)}>
              Supprimer mes données locales
            </button>
          )}
        </section>

        <p className="notice">
          Cette expérimentation est un simple test d’usage. Elle ne constitue ni une validation
          scientifique, ni un suivi clinique, ni un programme de développement personnel.
        </p>
      </div>
    </div>
  );
}
