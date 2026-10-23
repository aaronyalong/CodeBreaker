import { COLOR_KEYS, guessesLeft, type Color, type GameState, type Peg, type Rules, type Turn } from '../engine/index.ts';
import { h } from './dom.ts';
import { isComplete, type Draft } from './draft.ts';

export interface App {
  readonly game: GameState;
  /** The row being built. Only meaningful while the game is in the guessing phase. */
  readonly draft: Draft;
}

export interface Actions {
  pick(color: Color): void;
  clearSlot(index: number): void;
  backspace(): void;
  submit(): void;
  restart(): void;
}

const PEG_LABEL: Record<Peg, string> = {
  exact: 'right color, right spot',
  partial: 'right color, wrong spot',
  none: 'not in the code',
};

/** A colored disc with its shortcut letter, so colors can be told apart without color vision. */
function disc(color: Color | null): HTMLElement {
  return h(
    'span',
    { class: 'disc', 'data-color': color ?? 'empty', 'aria-hidden': 'true' },
    color === null ? '' : COLOR_KEYS[color].toUpperCase(),
  );
}

function peg(value: Peg | null): HTMLElement {
  return h('span', { class: 'peg', 'data-peg': value ?? 'pending', 'aria-hidden': 'true' });
}

function rowNumber(index: number): HTMLElement {
  return h('span', { class: 'row-number', 'aria-hidden': 'true' }, String(index + 1));
}

function cells(rules: Rules, render: (i: number) => HTMLElement[]): HTMLElement {
  return h(
    'div',
    { class: 'cells', style: `--n: ${rules.codeLength}` },
    Array.from({ length: rules.codeLength }, (_, i) => h('div', { class: 'cell' }, render(i))),
  );
}

function summary(turn: Turn): string {
  return `${turn.feedback.exact} right spot, ${turn.feedback.partial} wrong spot`;
}

function pastRow(turn: Turn, index: number, rules: Rules): HTMLElement {
  return h(
    'li',
    { class: 'row', 'aria-label': `Guess ${index + 1}: ${turn.guess.join(', ')}. ${summary(turn)}.` },
    rowNumber(index),
    cells(rules, (i) => [disc(turn.guess[i]!), peg(turn.feedback.pegs[i]!)]),
  );
}

function draftRow(draft: Draft, index: number, rules: Rules, actions: Actions): HTMLElement {
  const next = draft.indexOf(null);
  return h(
    'li',
    { class: 'row current', 'aria-label': `Guess ${index + 1}, in progress` },
    rowNumber(index),
    cells(rules, (i) => {
      const color = draft[i] ?? null;
      return [
        h(
          'button',
          {
            class: i === next ? 'slot next' : 'slot',
            type: 'button',
            'data-key': `slot-${i}`,
            'aria-label': color === null ? `Slot ${i + 1}: empty` : `Slot ${i + 1}: ${color}. Clear`,
            disabled: color === null,
            onclick: () => actions.clearSlot(i),
          },
          disc(color),
        ),
        peg(null),
      ];
    }),
  );
}

function emptyRow(index: number, rules: Rules): HTMLElement {
  return h(
    'li',
    { class: 'row future', 'aria-hidden': 'true' },
    rowNumber(index),
    cells(rules, () => [disc(null), peg(null)]),
  );
}

function board(app: App, actions: Actions): HTMLElement {
  const { rules, history, phase } = app.game;
  return h(
    'ol',
    { class: 'board', 'aria-label': 'Board' },
    Array.from({ length: rules.maxGuesses }, (_, i) => {
      const turn = history[i];
      if (turn) return pastRow(turn, i, rules);
      if (i === history.length && phase === 'guessing') return draftRow(app.draft, i, rules, actions);
      return emptyRow(i, rules);
    }),
  );
}

function picker(app: App, actions: Actions): HTMLElement {
  const { rules } = app.game;
  const full = isComplete(app.draft);
  return h(
    'div',
    { class: 'picker', role: 'group', 'aria-label': 'Colors', style: `--n: ${rules.colors.length}` },
    rules.colors.map((color) =>
      h(
        'button',
        {
          class: 'swatch',
          type: 'button',
          'data-key': `pick-${color}`,
          'aria-label': `${color} (key ${COLOR_KEYS[color].toUpperCase()})`,
          disabled: full,
          onclick: () => actions.pick(color),
        },
        disc(color),
      ),
    ),
  );
}

function controls(app: App, actions: Actions): HTMLElement {
  return h(
    'div',
    { class: 'controls' },
    h(
      'button',
      {
        class: 'action',
        type: 'button',
        'data-key': 'backspace',
        'aria-label': 'Delete last color',
        disabled: app.draft.every((slot) => slot === null),
        onclick: actions.backspace,
      },
      '⌫ Delete',
    ),
    h(
      'button',
      {
        class: 'action primary',
        type: 'button',
        'data-key': 'submit',
        disabled: !isComplete(app.draft),
        onclick: actions.submit,
      },
      'Guess',
    ),
  );
}

const PEG_SHORT_LABEL: Record<Peg, string> = { exact: 'right spot', partial: 'wrong spot', none: 'not in code' };

function legend(): HTMLElement {
  return h(
    'ul',
    { class: 'legend', 'aria-label': 'Feedback key' },
    (['exact', 'partial', 'none'] as const).map((value) =>
      h('li', { title: PEG_LABEL[value] }, peg(value), PEG_SHORT_LABEL[value]),
    ),
  );
}

function gameOver(app: App, actions: Actions): HTMLElement {
  const { phase, history, secret, rules } = app.game;
  const message =
    phase === 'won'
      ? `🎉 You cracked it in ${history.length} ${history.length === 1 ? 'guess' : 'guesses'}!`
      : '❌ Out of guesses. The code was:';
  return h(
    'section',
    { class: 'game-over', 'aria-label': 'Result' },
    h('p', { class: 'status' }, message),
    phase === 'lost' && secret
      ? cells(rules, (i) => [disc(secret[i]!)])
      : null,
    h(
      'button',
      { class: 'action primary', type: 'button', 'data-key': 'restart', onclick: actions.restart },
      'New game',
    ),
  );
}

export function view(app: App, actions: Actions): DocumentFragment {
  const { game } = app;
  const left = guessesLeft(game);
  const fragment = document.createDocumentFragment();
  fragment.append(
    h(
      'header',
      { class: 'top' },
      h('h1', {}, '🎯 CodeBreaker'),
      h('p', { class: 'meta' }, `${game.rules.name} · vs Computer`),
    ),
    board(app, actions),
    game.phase === 'guessing'
      ? h(
          'section',
          { class: 'input', 'aria-label': 'Your guess' },
          h('p', { class: 'status', 'aria-live': 'polite' }, `${left} ${left === 1 ? 'guess' : 'guesses'} left`),
          picker(app, actions),
          controls(app, actions),
          legend(),
        )
      : gameOver(app, actions),
  );
  return fragment;
}
