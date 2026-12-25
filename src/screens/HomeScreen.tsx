import { Logotype } from '../components/Logotype';
import type { Discovery, SeasonStatus, WingColoring } from '../lib/progress';
import type { Mystery, Season } from '../content/types';
import type { Mode } from '../lib/mode';

interface HomeScreenProps {
  season: Season;
  mode: Mode;
  status: SeasonStatus;
  coloring: WingColoring[];
  discoveredCount: number;
  remaining: number;
  introSeen: boolean;
  lastDiscovery: { mystery: Mystery; discovery: Discovery } | null;
  onStart: () => void;
  onOpenHerbarium: () => void;
  onOpenCreate: () => void;
  onOpenFeedback: () => void;
  onOpenStudio: () => void;
  onReplayLast: () => void;
  onRestartDemo: () => void;
  onLeaveDemo: () => void;
}

export function HomeScreen({
  season,
  mode,
  status,
  coloring,
  discoveredCount,
  remaining,
  introSeen,
  lastDiscovery,
  onStart,
  onOpenHerbarium,
  onOpenCreate,
  onOpenFeedback,
  onOpenStudio,
  onReplayLast,
  onRestartDemo,
  onLeaveDemo,
}: HomeScreenProps) {
  const isDemo = mode.kind === 'demo';
  const total = season.mysteries.length;

  return (
    <div className="screen">
      <Logotype coloring={coloring} />

      <div className="stack stack--loose">
        <header className="center stack" style={{ gap: '0.35rem' }}>
          <p className="signature">En quête du merveilleux du quotidien.</p>
        </header>

        <p className="tagline center">
          Une minute pour jouer.
          <br />
          Toute une journée pour s’émerveiller.
        </p>

        {!introSeen ? (
          <p className="lead center">
            Un son du quotidien à reconnaître, puis trois mondes à traverser. Autant de sons que tu
            veux, quand tu veux.
          </p>
        ) : null}

        {isDemo ? (
          <div className="center">
            <span className="badge">Mode démonstration</span>
          </div>
        ) : null}

        <div className="actions">
          {status.kind === 'available' ? (
            <>
              <button type="button" className="btn btn--primary btn--wide" onClick={onStart}>
                {isDemo
                  ? `Mystère ${status.mystery.order} sur ${total}`
                  : discoveredCount === 0
                    ? 'Mon premier son'
                    : 'Un son au hasard'}
              </button>
              {!isDemo && discoveredCount > 0 ? (
                <p className="tiny center">
                  {remaining} son{remaining > 1 ? 's' : ''} encore à découvrir sur {total}.
                </p>
              ) : null}
            </>
          ) : null}

          {status.kind === 'season-complete' ? (
            <>
              <p className="poem center">{season.closingSentence}</p>
              <p className="lead center">
                Les {total} sons sont dans ton herbier, à réécouter quand tu veux.
              </p>
              {lastDiscovery ? (
                <button type="button" className="btn btn--wide" onClick={onReplayLast}>
                  Réécouter « {lastDiscovery.mystery.title} »
                </button>
              ) : null}
            </>
          ) : null}

          <button type="button" className="btn btn--quiet btn--wide" onClick={onOpenHerbarium}>
            Mon herbier sonore
            {discoveredCount > 0 ? ` · ${discoveredCount} petits riens` : ''}
          </button>
          <button type="button" className="btn btn--quiet btn--wide" onClick={onOpenCreate}>
            Mystifier un proche
          </button>
          <button type="button" className="linkish linkish--quiet" onClick={onOpenStudio}>
            Studio
          </button>
        </div>

        {isDemo ? (
          <div className="actions actions--row">
            <button type="button" className="linkish" onClick={onRestartDemo}>
              Recommencer la démonstration
            </button>
            <button type="button" className="linkish" onClick={onLeaveDemo}>
              Revenir au jeu
            </button>
          </div>
        ) : null}

        <footer className="footer">
          <button type="button" className="linkish" onClick={onOpenFeedback}>
            Retour d’expérience
          </button>
          <p className="tiny">Aucun compte, aucun traqueur, tout reste sur cet appareil.</p>
        </footer>
      </div>
    </div>
  );
}
