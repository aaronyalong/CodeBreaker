import { describe, expect, it } from 'vitest';
import { EASY, EXPERT, HARD, type Code, type Color } from '../engine/index.ts';
import {
  backspace,
  beginGuessing,
  clearSlot,
  hasProgress,
  initialApp,
  pick,
  selectMode,
  selectRules,
  start,
  submit,
  toMenu,
  type App,
} from './app.ts';

const SECRET: Code = ['yellow', 'blue', 'green', 'black'];

function pickAll(app: App, ...colors: Color[]): App {
  return colors.reduce(pick, app);
}

function enter(app: App, code: Code): App {
  return submit(pickAll(app, ...code));
}

/** A pvp game where Player 1 has set SECRET and Player 2 has the device. */
function pvpPlaying(rules = EASY): App {
  const setup = start(selectRules(selectMode(initialApp(), 'pvp'), rules), 1);
  return beginGuessing(enter(setup, SECRET));
}

describe('menu', () => {
  it('starts on the menu with Easy vs Computer selected', () => {
    expect(initialApp()).toMatchObject({ mode: 'pvc', rules: EASY, screen: { kind: 'menu' } });
  });

  it('records mode and difficulty choices', () => {
    expect(selectRules(selectMode(initialApp(), 'pvp'), EXPERT)).toMatchObject({ mode: 'pvp', rules: EXPERT });
  });

  it('ignores menu choices once a game is running', () => {
    const playing = start(initialApp(), 1);
    expect(selectMode(playing, 'pvp')).toBe(playing);
    expect(selectRules(playing, HARD)).toBe(playing);
  });
});

describe('vs Computer', () => {
  it('goes straight to play with an empty draft', () => {
    const { screen } = start(selectRules(initialApp(), HARD), 1);
    expect(screen.kind).toBe('play');
    expect(screen.kind === 'play' && screen.draft).toEqual([null, null, null, null]);
  });

  it('submits a guess, records it and clears the draft', () => {
    const app = enter(start(initialApp(), 1), ['orange', 'orange', 'orange', 'orange']);
    expect(app.screen.kind === 'play' && app.screen.game.history).toHaveLength(1);
    expect(app.screen.kind === 'play' && app.screen.draft).toEqual([null, null, null, null]);
  });

  it('ignores an incomplete guess', () => {
    const app = pickAll(start(initialApp(), 1), 'yellow', 'blue');
    expect(submit(app)).toBe(app);
  });

  it('ignores colors not on the palette', () => {
    const app = start(initialApp(), 1);
    expect(pick(app, 'blank')).toBe(app);
  });
});

describe('2 Players', () => {
  const setup = start(selectMode(initialApp(), 'pvp'), 1);

  it('starts with Player 1 setting the code', () => {
    expect(setup.screen.kind).toBe('setup');
  });

  it("won't let Player 1 repeat a color on Easy", () => {
    const app = pickAll(setup, 'yellow', 'yellow');
    expect(app.screen.kind === 'setup' && app.screen.draft).toEqual(['yellow', null, null, null]);
  });

  it('lets Player 1 repeat colors on Hard', () => {
    const hard = start(selectRules(selectMode(initialApp(), 'pvp'), HARD), 1);
    const app = pickAll(hard, 'yellow', 'yellow');
    expect(app.screen.kind === 'setup' && app.screen.draft).toEqual(['yellow', 'yellow', null, null]);
  });

  it('supports clearing and backspace while setting the code', () => {
    let app = pickAll(setup, 'yellow', 'blue', 'green');
    app = backspace(clearSlot(app, 0));
    expect(app.screen.kind === 'setup' && app.screen.draft).toEqual([null, 'blue', null, null]);
  });

  it('locks the code in and hands off without exposing a draft', () => {
    const handoff = enter(setup, SECRET);
    expect(handoff.screen).toEqual({ kind: 'handoff', game: expect.objectContaining({ secret: SECRET }) });
    expect('draft' in handoff.screen).toBe(false);
  });

  it('ignores picks and submits on the handoff screen', () => {
    const handoff = enter(setup, SECRET);
    expect(pick(handoff, 'orange')).toBe(handoff);
    expect(submit(handoff)).toBe(handoff);
  });

  it('lets Player 2 guess and win', () => {
    const app = enter(pvpPlaying(), SECRET);
    expect(app.screen.kind === 'play' && app.screen.game.phase).toBe('won');
  });

  it('ignores input once the game is over', () => {
    const over = enter(pvpPlaying(), SECRET);
    expect(pick(over, 'yellow')).toBe(over);
    expect(submit(over)).toBe(over);
  });
});

describe('play again and menu', () => {
  it('play again keeps the mode and difficulty', () => {
    const over = enter(pvpPlaying(HARD), SECRET);
    expect(start(over, 2)).toMatchObject({ mode: 'pvp', rules: HARD, screen: { kind: 'setup' } });
  });

  it("can't restart a game that is still in progress", () => {
    const playing = start(initialApp(), 1);
    expect(start(playing, 2)).toBe(playing);
    const handoff = enter(start(selectMode(initialApp(), 'pvp'), 1), SECRET);
    expect(start(handoff, 2)).toBe(handoff);
  });

  it('back to menu keeps the choices', () => {
    expect(toMenu(pvpPlaying(HARD))).toMatchObject({ mode: 'pvp', rules: HARD, screen: { kind: 'menu' } });
  });
});

describe('hasProgress', () => {
  it('is false on the menu, a fresh game and a finished game', () => {
    expect(hasProgress(initialApp())).toBe(false);
    expect(hasProgress(start(initialApp(), 1))).toBe(false);
    expect(hasProgress(enter(pvpPlaying(), SECRET))).toBe(false);
  });

  it('is true mid-game, mid-setup and at handoff', () => {
    expect(hasProgress(enter(pvpPlaying(), ['orange', 'orange', 'orange', 'orange']))).toBe(true);
    expect(hasProgress(pick(start(selectMode(initialApp(), 'pvp'), 1), 'yellow'))).toBe(true);
    expect(hasProgress(enter(start(selectMode(initialApp(), 'pvp'), 1), SECRET))).toBe(true);
  });
});
