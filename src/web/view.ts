import { DIFFICULTIES, guessesLeft, type Color, type GameState, type Mode, type Rules } from '../engine/index.ts';
import type { App, Screen } from './app.ts';
import { board, codeRow, draftControls, draftRow, legend, picker } from './components.ts';
import { h } from './dom.ts';
import { guessCount, modeLabel, resultMessage, rulesSummary, traits } from './text.ts';

export interface Actions {
  selectMode(mode: Mode): void;
  selectRules(rules: Rules): void;
  start(): void;
  menu(): void;
  pick(color: Color): void;
  clearSlot(index: number): void;
  backspace(): void;
  submit(): void;
  beginGuessing(): void;
}

type ScreenOf<K extends Screen['kind']> = Extract<Screen, { kind: K }>;

const MODES: readonly { mode: Mode; icon: string }[] = [
  { mode: 'pvc', icon: '🤖' },
  { mode: 'pvp', icon: '👥' },
];

/** A radio button styled as a card. The input stays focusable for keyboard users. */
function choice(
  name: string,
  value: string,
  checked: boolean,
  onSelect: () => void,
  ...content: (Node | string)[]
): HTMLElement {
  return h(
    'label',
    { class: 'choice' },
    h('input', {
      type: 'radio',
      name,
      value,
      checked,
      'data-key': `${name}-${value}`,
      onchange: onSelect,
    }),
    ...content,
  );
}

function menuScreen(app: App, actions: Actions): HTMLElement[] {
  return [
    h(
      'header',
      { class: 'hero' },
      h('h1', {}, '🎯 CodeBreaker'),
      h('p', {}, `Crack the secret color code.`),
    ),
    h(
      'fieldset',
      { class: 'segmented' },
      h('legend', {}, 'Mode'),
      MODES.map(({ mode, icon }) =>
        choice('mode', mode, app.mode === mode, () => actions.selectMode(mode), `${icon} ${modeLabel(mode)}`),
      ),
    ),
    h(
      'fieldset',
      { class: 'choices' },
      h('legend', {}, 'Difficulty'),
      DIFFICULTIES.map((rules) =>
        choice(
          'difficulty',
          rules.id,
          app.rules === rules,
          () => actions.selectRules(rules),
          h('span', { class: 'choice-icon', 'aria-hidden': 'true' }, rules.icon),
          h('span', { class: 'choice-text' }, h('strong', {}, rules.name), h('small', {}, traits(rules).join(' · '))),
        ),
      ),
    ),
    h(
      'section',
      { class: 'rules-box', 'aria-live': 'polite' },
      h('h2', {}, `How to play: ${app.rules.name}`),
      h('ul', {}, rulesSummary(app.rules, app.mode).map((line) => h('li', {}, line))),
    ),
    h('button', { class: 'action primary start', type: 'button', 'data-key': 'start', onclick: actions.start }, 'Start'),
  ];
}

function gameHeader(game: GameState, actions: Actions): HTMLElement {
  return h(
    'header',
    { class: 'top' },
    h('button', { class: 'back', type: 'button', 'data-key': 'menu', onclick: actions.menu }, '← Menu'),
    h('p', { class: 'meta' }, `${game.rules.icon} ${game.rules.name} · ${modeLabel(game.mode)}`),
  );
}

function setupScreen(screen: ScreenOf<'setup'>, actions: Actions): HTMLElement[] {
  const { game, draft } = screen;
  return [
    gameHeader(game, actions),
    h(
      'section',
      { class: 'setup' },
      h('h2', {}, 'Player 1: make the secret code'),
      h('p', { class: 'hint' }, "Don't let Player 2 see! ", game.rules.secretDuplicates ? 'Colors can repeat.' : 'Each color only once.'),
      draftRow(draft, game.rules, actions.clearSlot),
    ),
    h(
      'section',
      { class: 'input', 'aria-label': 'Secret code' },
      picker(draft, game.rules, 'secret', actions.pick),
      draftControls(draft, '🔒 Lock in code', actions.backspace, actions.submit),
    ),
  ];
}

function handoffScreen(screen: ScreenOf<'handoff'>, actions: Actions): HTMLElement[] {
  return [
    gameHeader(screen.game, actions),
    h(
      'section',
      { class: 'handoff' },
      h('p', { class: 'big-icon', 'aria-hidden': 'true' }, '🔒'),
      h('h2', {}, 'Code locked in'),
      h('p', {}, 'Pass the device to Player 2.'),
      h(
        'button',
        { class: 'action primary', type: 'button', 'data-key': 'begin', onclick: actions.beginGuessing },
        "I'm Player 2, start guessing",
      ),
    ),
  ];
}

function guessInput(screen: ScreenOf<'play'>, actions: Actions): HTMLElement {
  const { game, draft } = screen;
  return h(
    'section',
    { class: 'input', 'aria-label': 'Your guess' },
    h('p', { class: 'status', 'aria-live': 'polite' }, `${guessCount(guessesLeft(game))} left`),
    picker(draft, game.rules, 'guess', actions.pick),
    draftControls(draft, 'Guess', actions.backspace, actions.submit),
    legend(),
  );
}

function result(game: GameState, actions: Actions): HTMLElement {
  const { title, detail } = resultMessage(game);
  return h(
    'section',
    { class: `result ${game.phase}`, 'aria-live': 'polite' },
    h('h2', {}, title),
    h('p', {}, detail),
    game.phase === 'lost' && game.secret ? codeRow(game.secret, game.rules) : null,
    h(
      'div',
      { class: 'button-row' },
      h('button', { class: 'action', type: 'button', 'data-key': 'result-menu', onclick: actions.menu }, 'Menu'),
      h('button', { class: 'action primary', type: 'button', 'data-key': 'again', onclick: actions.start }, 'Play again'),
    ),
  );
}

function playScreen(screen: ScreenOf<'play'>, actions: Actions): HTMLElement[] {
  const { game, draft } = screen;
  return [
    gameHeader(game, actions),
    board(game, draft, actions.clearSlot),
    game.phase === 'guessing' ? guessInput(screen, actions) : result(game, actions),
  ];
}

export function view(app: App, actions: Actions): HTMLElement[] {
  const { screen } = app;
  switch (screen.kind) {
    case 'menu':
      return menuScreen(app, actions);
    case 'setup':
      return setupScreen(screen, actions);
    case 'handoff':
      return handoffScreen(screen, actions);
    case 'play':
      return playScreen(screen, actions);
  }
}
