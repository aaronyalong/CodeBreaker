import { DIFFICULTIES, isOver, newGame, reduce, type Color, type GameState, type Mode, type Rules } from '../engine/index.ts';
import { canPlace, clearAt, emptyDraft, isComplete, place, removeLast, type Draft } from './draft.ts';

/**
 * Which screen is showing. Each screen carries only the data it may display,
 * so the handoff screen has no draft and cannot show Player 1's code.
 */
export type Screen =
  | { readonly kind: 'menu' }
  | { readonly kind: 'setup'; readonly game: GameState; readonly draft: Draft }
  | { readonly kind: 'handoff'; readonly game: GameState }
  | { readonly kind: 'play'; readonly game: GameState; readonly draft: Draft };

export interface App {
  /** The menu choices, kept so "Play again" reuses them. */
  readonly mode: Mode;
  readonly rules: Rules;
  readonly screen: Screen;
}

export function initialApp(): App {
  return { mode: 'pvc', rules: DIFFICULTIES[0]!, screen: { kind: 'menu' } };
}

export function selectMode(app: App, mode: Mode): App {
  return app.screen.kind === 'menu' ? { ...app, mode } : app;
}

export function selectRules(app: App, rules: Rules): App {
  return app.screen.kind === 'menu' ? { ...app, rules } : app;
}

/** Starts a game with the menu choices, from the menu or as "Play again" after a game ends. */
export function start(app: App, seed: number): App {
  const { screen } = app;
  if (screen.kind !== 'menu' && !(screen.kind === 'play' && isOver(screen.game))) return app;

  const game = newGame({ mode: app.mode, rules: app.rules, seed });
  const draft = emptyDraft(app.rules);
  return {
    ...app,
    screen: game.phase === 'setting' ? { kind: 'setup', game, draft } : { kind: 'play', game, draft },
  };
}

export function toMenu(app: App): App {
  return { ...app, screen: { kind: 'menu' } };
}

/** True once guesses have been made in a game that isn't over, i.e. leaving would lose progress. */
export function hasProgress(app: App): boolean {
  const { screen } = app;
  return (
    screen.kind === 'handoff' ||
    (screen.kind === 'setup' && screen.draft.some((slot) => slot !== null)) ||
    (screen.kind === 'play' && screen.game.phase === 'guessing' && screen.game.history.length > 0)
  );
}

/** Applies `edit` to the draft if one is being built right now. Returns `app` itself if nothing changed. */
function editDraft(app: App, edit: (draft: Draft, game: GameState, purpose: 'secret' | 'guess') => Draft): App {
  const { screen } = app;
  if (screen.kind === 'setup') {
    const draft = edit(screen.draft, screen.game, 'secret');
    return draft === screen.draft ? app : { ...app, screen: { ...screen, draft } };
  }
  if (screen.kind === 'play' && screen.game.phase === 'guessing') {
    const draft = edit(screen.draft, screen.game, 'guess');
    return draft === screen.draft ? app : { ...app, screen: { ...screen, draft } };
  }
  return app;
}

export function pick(app: App, color: Color): App {
  return editDraft(app, (draft, game, purpose) =>
    canPlace(draft, color, game.rules, purpose) ? place(draft, color) : draft,
  );
}

export function clearSlot(app: App, index: number): App {
  return editDraft(app, (draft) => clearAt(draft, index));
}

export function backspace(app: App): App {
  return editDraft(app, removeLast);
}

/** Locks in Player 1's code (setup) or submits a guess (play). */
export function submit(app: App): App {
  const { screen } = app;
  if ((screen.kind !== 'setup' && screen.kind !== 'play') || !isComplete(screen.draft)) return app;

  if (screen.kind === 'setup') {
    const game = reduce(screen.game, { type: 'setSecret', code: screen.draft });
    return game === screen.game ? app : { ...app, screen: { kind: 'handoff', game } };
  }

  const game = reduce(screen.game, { type: 'guess', code: screen.draft });
  return game === screen.game ? app : { ...app, screen: { kind: 'play', game, draft: emptyDraft(game.rules) } };
}

/** Player 2 has the device: show the board. */
export function beginGuessing(app: App): App {
  const { screen } = app;
  return screen.kind === 'handoff'
    ? { ...app, screen: { kind: 'play', game: screen.game, draft: emptyDraft(screen.game.rules) } }
    : app;
}
