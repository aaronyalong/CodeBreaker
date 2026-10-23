import './style.css';
import { EASY, colorForKey, newGame, randomSeed, reduce, type Rules } from '../engine/index.ts';
import { clearAt, emptyDraft, isComplete, place, removeLast } from './draft.ts';
import { view, type Actions, type App } from './view.ts';

const root = document.querySelector<HTMLElement>('#app')!;

function start(rules: Rules): App {
  return { game: newGame({ mode: 'pvc', rules, seed: randomSeed(Math.random) }), draft: emptyDraft(rules) };
}

let app = start(EASY);

/** Rebuilds the screen from `app`, keeping keyboard focus on the same control. */
function render(): void {
  const focused = document.activeElement instanceof HTMLElement ? document.activeElement.dataset.key : undefined;
  root.replaceChildren(view(app, actions));
  if (focused) root.querySelector<HTMLElement>(`[data-key="${focused}"]`)?.focus();
}

function update(next: App): void {
  if (next === app) return;
  app = next;
  render();
}

function guessing(): boolean {
  return app.game.phase === 'guessing';
}

const actions: Actions = {
  pick(color) {
    if (guessing() && app.game.rules.colors.includes(color)) update({ ...app, draft: place(app.draft, color) });
  },
  clearSlot(index) {
    if (guessing()) update({ ...app, draft: clearAt(app.draft, index) });
  },
  backspace() {
    if (guessing()) update({ ...app, draft: removeLast(app.draft) });
  },
  submit() {
    if (!guessing() || !isComplete(app.draft)) return;
    const game = reduce(app.game, { type: 'guess', code: app.draft });
    update({ game, draft: emptyDraft(game.rules) });
  },
  restart() {
    update(start(app.game.rules));
  },
};

document.addEventListener('keydown', (event) => {
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  // Enter/Space on a focused button already clicks it.
  if (event.target instanceof HTMLButtonElement && (event.key === 'Enter' || event.key === ' ')) return;

  if (event.key === 'Enter') {
    if (guessing()) actions.submit();
    else actions.restart();
  } else if (event.key === 'Backspace') {
    event.preventDefault();
    actions.backspace();
  } else {
    const color = colorForKey(event.key);
    if (color) actions.pick(color);
  }
});

render();
