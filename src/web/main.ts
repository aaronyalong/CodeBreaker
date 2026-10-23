import './style.css';
import { colorForKey, isOver, randomSeed } from '../engine/index.ts';
import * as App from './app.ts';
import { view, type Actions } from './view.ts';

const root = document.querySelector<HTMLElement>('#app')!;

let app = App.initialApp();

/** Rebuilds the screen from `app`, keeping keyboard focus on the same control. */
function render(): void {
  const focused = document.activeElement instanceof HTMLElement ? document.activeElement.dataset.key : undefined;
  root.dataset.screen = app.screen.kind;
  root.replaceChildren(...view(app, actions));
  if (focused) root.querySelector<HTMLElement>(`[data-key="${focused}"]`)?.focus();
}

function update(next: App.App): void {
  if (next === app) return;
  const screenChanged = next.screen.kind !== app.screen.kind;
  app = next;
  render();
  if (screenChanged) window.scrollTo(0, 0);
}

const actions: Actions = {
  selectMode: (mode) => update(App.selectMode(app, mode)),
  selectRules: (rules) => update(App.selectRules(app, rules)),
  start: () => update(App.start(app, randomSeed(Math.random))),
  menu: () => {
    if (!App.hasProgress(app) || window.confirm('Leave this game? Your progress will be lost.')) {
      update(App.toMenu(app));
    }
  },
  pick: (color) => update(App.pick(app, color)),
  clearSlot: (index) => update(App.clearSlot(app, index)),
  backspace: () => update(App.backspace(app)),
  submit: () => update(App.submit(app)),
  beginGuessing: () => update(App.beginGuessing(app)),
};

document.addEventListener('keydown', (event) => {
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  // Enter/Space on a focused button already clicks it.
  if (event.target instanceof HTMLButtonElement && (event.key === 'Enter' || event.key === ' ')) return;

  const { screen } = app;
  if (event.key === 'Enter') {
    if (screen.kind === 'handoff') actions.beginGuessing();
    else if (screen.kind === 'menu' || (screen.kind === 'play' && isOver(screen.game))) actions.start();
    else actions.submit();
  } else if (event.key === 'Backspace') {
    event.preventDefault();
    actions.backspace();
  } else {
    const color = colorForKey(event.key);
    if (color) actions.pick(color);
  }
});

render();
