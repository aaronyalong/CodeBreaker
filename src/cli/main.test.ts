import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const MAIN = fileURLToPath(new URL('./main.ts', import.meta.url));

/** Runs the real CLI with piped input, one answer per line. */
function run(...answers: string[]) {
  const { stdout, stderr, status } = spawnSync(process.execPath, [MAIN], {
    input: answers.join('\n') + '\n',
    encoding: 'utf8',
    timeout: 10_000,
  });
  return { stdout, stderr, status };
}

describe('CLI (end to end)', () => {
  it('plays a pvp game to a Player 2 win', () => {
    const { stdout, stderr, status } = run('2', 'expert', 'blue blue blank yellow', '', 'y b - g', 'b b - y', 'n');
    expect(stderr).toBe('');
    expect(status).toBe(0);
    expect(stdout).toContain('EXPERT RULES');
    expect(stdout).toContain('Pass to PLAYER 2');
    expect(stdout).toContain('Guess 2:  🔵 🔵 ⬜ 🟡   |   🔴 🔴 🔴 🔴');
    expect(stdout).toContain("PLAYER 2 WINS! You cracked Player 1's secret code in 2 guesses.");
    expect(stdout).toContain('Thank you for playing');
  });

  it('rejects an invalid pvp secret and asks again', () => {
    const { stdout } = run('2', 'easy', 'yellow yellow green black', 'yellow blue green black', '', 'y b g k', 'n');
    expect(stdout).toContain("The secret code can't repeat colors on Easy (yellow is used more than once).");
    expect(stdout).toContain('PLAYER 2 WINS!');
  });

  it('loses a pvc game and reveals the solution', () => {
    // An Easy secret never repeats a color, so four oranges can never win.
    const { stdout, status } = run('1', '1', ...Array(6).fill('o o o o'), 'n');
    expect(status).toBe(0);
    expect(stdout).toContain("YOU LOSE! You didn't crack the computer's secret code.");
    expect(stdout).toMatch(/SOLUTION -+\n\n {8}(\S+ ){3}\S+\n/u);
    expect(stdout).toContain('Guess 6:');
  });

  it('accepts capitalized guesses (v1 rejected them)', () => {
    const { stdout } = run('2', 'easy', 'yellow blue green black', '', 'Yellow BLUE Green black', 'n');
    expect(stdout).toContain('PLAYER 2 WINS!');
  });

  it('re-asks on invalid menu answers and guesses without using a turn', () => {
    const { stdout } = run('three', '2', 'impossible', 'easy', 'y b g k', '', 'red blue', '- y g b', 'y b g k', 'maybe', 'n');
    expect(stdout.match(/INVALID response/g)).toHaveLength(3);
    expect(stdout).toContain('"red" in slot 1 isn\'t an option on Easy.');
    expect(stdout).toContain('"blank" in slot 1 isn\'t an option on Easy.');
    expect(stdout).toContain('in 1 guess.');
  });

  it('plays again when asked', () => {
    const { stdout } = run('2', 'easy', 'y b g k', '', 'y b g k', 'y', '2', 'hard', 'k k k k', '', 'k k k k', 'n');
    expect(stdout.match(/PLAYER 2 WINS!/g)).toHaveLength(2);
  });

  it('exits cleanly when input ends mid-game', () => {
    const { stdout, stderr, status } = run('1', 'easy');
    expect(stderr).toBe('');
    expect(status).toBe(0);
    expect(stdout).toContain('Thank you for playing');
  });
});
