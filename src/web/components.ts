import { COLOR_KEYS, type Code, type CodePurpose, type Color, type GameState, type Peg, type Rules, type Turn } from '../engine/index.ts';
import { h } from './dom.ts';
import { canPlace, isComplete, type Draft } from './draft.ts';

const PEG_LABEL: Record<Peg, string> = {
  exact: 'right color, right spot',
  partial: 'right color, wrong spot',
  none: 'not in the code',
};

const PEG_SHORT_LABEL: Record<Peg, string> = { exact: 'right spot', partial: 'wrong spot', none: 'not in code' };

/** A colored disc with its shortcut letter, so colors can be told apart without color vision. */
export function disc(color: Color | null): HTMLElement {
  return h(
    'span',
    { class: 'disc', 'data-color': color ?? 'empty', 'aria-hidden': 'true' },
    color === null ? '' : COLOR_KEYS[color].toUpperCase(),
  );
}

function peg(value: Peg | null): HTMLElement {
  return h('span', { class: 'peg', 'data-peg': value ?? 'pending', 'aria-hidden': 'true' });
}

function grid(className: string, count: number, items: HTMLElement[]): HTMLElement {
  return h('div', { class: className, style: `--n: ${count}` }, items);
}

/**
 * The slots of one row plus its feedback. Fixed feedback puts each peg under its slot;
 * shuffled feedback groups the pegs to the side so their position means nothing.
 */
function rowBody(rules: Rules, slots: HTMLElement[], pegs: readonly (Peg | null)[]): HTMLElement[] {
  if (!rules.shuffleFeedback) {
    return [grid('cells', rules.codeLength, slots.map((slot, i) => h('div', { class: 'cell' }, slot, peg(pegs[i] ?? null))))];
  }
  return [
    grid('cells', rules.codeLength, slots.map((slot) => h('div', { class: 'cell' }, slot))),
    grid('peg-cluster', Math.ceil(rules.codeLength / 2), pegs.map(peg)),
  ];
}

function rowNumber(index: number): HTMLElement {
  return h('span', { class: 'row-number', 'aria-hidden': 'true' }, String(index + 1));
}

/** A finished code (e.g. the revealed solution). */
export function codeRow(code: Code, rules: Rules): HTMLElement {
  return grid('cells', rules.codeLength, code.map((color) => h('div', { class: 'cell' }, disc(color))));
}

/** The editable row: tap a filled slot to clear it. */
export function draftSlots(draft: Draft, onClear: (index: number) => void): HTMLElement[] {
  const next = draft.indexOf(null);
  return draft.map((color, i) =>
    h(
      'button',
      {
        class: i === next ? 'slot next' : 'slot',
        type: 'button',
        'data-key': `slot-${i}`,
        'aria-label': color === null ? `Slot ${i + 1}: empty` : `Slot ${i + 1}: ${color}. Clear`,
        disabled: color === null,
        onclick: () => onClear(i),
      },
      disc(color),
    ),
  );
}

export function draftRow(draft: Draft, rules: Rules, onClear: (index: number) => void): HTMLElement {
  return grid('cells', rules.codeLength, draftSlots(draft, onClear).map((slot) => h('div', { class: 'cell' }, slot)));
}

function summary(turn: Turn): string {
  return `${turn.feedback.exact} right spot, ${turn.feedback.partial} wrong spot`;
}

export function board(game: GameState, draft: Draft, onClear: (index: number) => void): HTMLElement {
  const { rules, history, phase } = game;
  const pending = Array<null>(rules.codeLength).fill(null);
  const empty = () => pending.map(() => disc(null));

  return h(
    'ol',
    { class: rules.shuffleFeedback ? 'board shuffled' : 'board', 'aria-label': 'Board' },
    Array.from({ length: rules.maxGuesses }, (_, i) => {
      const turn = history[i];
      if (turn) {
        return h(
          'li',
          { class: 'row', 'aria-label': `Guess ${i + 1}: ${turn.guess.join(', ')}. ${summary(turn)}.` },
          rowNumber(i),
          rowBody(rules, turn.guess.map(disc), turn.feedback.pegs),
        );
      }
      if (i === history.length && phase === 'guessing') {
        return h(
          'li',
          { class: 'row current', 'aria-label': `Guess ${i + 1}, in progress` },
          rowNumber(i),
          rowBody(rules, draftSlots(draft, onClear), pending),
        );
      }
      return h('li', { class: 'row future', 'aria-hidden': 'true' }, rowNumber(i), rowBody(rules, empty(), pending));
    }),
  );
}

export function picker(
  draft: Draft,
  rules: Rules,
  purpose: CodePurpose,
  onPick: (color: Color) => void,
): HTMLElement {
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
          disabled: !canPlace(draft, color, rules, purpose),
          onclick: () => onPick(color),
        },
        disc(color),
      ),
    ),
  );
}

export function draftControls(draft: Draft, submitLabel: string, onBackspace: () => void, onSubmit: () => void): HTMLElement {
  return h(
    'div',
    { class: 'button-row' },
    h(
      'button',
      {
        class: 'action',
        type: 'button',
        'data-key': 'backspace',
        'aria-label': 'Delete last color',
        disabled: draft.every((slot) => slot === null),
        onclick: onBackspace,
      },
      '⌫ Delete',
    ),
    h(
      'button',
      { class: 'action primary', type: 'button', 'data-key': 'submit', disabled: !isComplete(draft), onclick: onSubmit },
      submitLabel,
    ),
  );
}

export function legend(): HTMLElement {
  return h(
    'ul',
    { class: 'legend', 'aria-label': 'Feedback key' },
    (['exact', 'partial', 'none'] as const).map((value) =>
      h('li', { title: PEG_LABEL[value] }, peg(value), PEG_SHORT_LABEL[value]),
    ),
  );
}
