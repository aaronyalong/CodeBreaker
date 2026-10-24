# 🎯 CodeBreaker

### [Play it in your browser](https://aaronyalong.github.io/CodeBreaker/)

A terminal version of the classic code-breaking game **Mastermind**, written in Python.

Crack a secret **4-color code in 6 tries**. After each guess you get feedback pegs that
tell you how close you are.

> This README describes the original Python version (tagged `v1.0`). The game is being
> rewritten in TypeScript, and the link above plays the new version.

## Game modes

| Mode | Description |
|------|-------------|
| **(1) Player vs Computer** | The computer picks a random secret code and you try to crack it. |
| **(2) Player vs Player** | Player 1 types a secret code. The screen scrolls it out of view, and Player 2 tries to crack it. |

## Colors

🟡 `yellow` · 🟠 `orange` · 🟢 `green` · 🔵 `blue` · 🟣 `purple` · ⚫ `black`, plus `blank`
(an empty slot) on Medium and above.

## Difficulties

| | 👶🏻 Easy | 🤖 Medium | 👽 Hard | 💀 Expert |
|---|---|---|---|---|
| Options per slot | 6 colors | 6 colors + blank | 6 colors + blank | 6 colors + blank |
| Duplicates in the secret code | No | No | Yes | Yes |
| Feedback | Fixed | Fixed | Fixed | Shuffled |

- **Fixed feedback:** each feedback peg lines up with the guess slot in the same position.
- **Shuffled feedback (Expert):** the pegs come in random order, so you only learn *how many*
  pegs are right, not *which* ones. This is how classic Mastermind works.

## Feedback

| Peg | Meaning |
|-----|---------|
| 🔴 | Right color, right spot |
| ⚪ | Right color, wrong spot |
| `__` | Color not in the code (or already used up by other matches) |

Scoring works in two passes. Exact matches are counted first. The remaining guess pegs are
then matched against the colors left over in the secret code, so a duplicated color in
your guess can never earn more pegs than that color appears in the code. `blank` is scored
like any other color.

## How to play

When prompted, type all 4 colors on one line, separated by spaces, then press Enter:

```
Type ALL 4 guesses separated by 'spaces' then press ENTER:
---> yellow blue green black
```

The board shows every guess so far with its feedback. If you run out of guesses, the
solution is revealed. After each game you can choose to play again.

## Running it

Requires **Python 3.6+** and the [`tabulate`](https://pypi.org/project/tabulate/) package.

```bash
python3 -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install tabulate
python "Code Breaker.py"
```

## Known issues

These bugs exist in this version and are being fixed in the rewrite:

- Guesses typed with capital letters (e.g. `Yellow`) are rejected.
- In Player vs Player, the win message still says "the computer's secret code".
- The loss screen prints the solution as a raw Python list.
