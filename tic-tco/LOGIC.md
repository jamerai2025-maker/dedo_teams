# How the Tic-Tac-Toe Logic Is Built

This guide walks through the game logic one step at a time, so you can rebuild it yourself.

---

## 1. Represent the board as an array

The 3×3 grid is stored as one array of 9 items. Each item is `null`, `'X'` or `'O'`.

```
 index layout        example state
 0 | 1 | 2           X | O | null
 3 | 4 | 5    →      null | X | null
 6 | 7 | 8           O | null | null

squares = ['X','O',null, null,'X',null, 'O',null,null]
```

```js
const [squares, setSquares] = useState(Array(9).fill(null));
```

> **Why a flat array?** It's the simplest shape: one `map()` draws it, and one index identifies any cell.

---

## 2. Work out whose turn it is (no extra state)

X always moves first, so:
- even number of filled cells → **X's turn**
- odd number → **O's turn**

```js
const xIsNext = squares.filter(Boolean).length % 2 === 0;
```

> **Rule of thumb:** if you can calculate a value from existing state, don't store it in separate state. Values that can be derived never go out of sync.

---

## 3. Check for a winner

There are only **8 ways to win**: 3 rows, 3 columns and 2 diagonals.

```js
const LINES = [
  [0,1,2], [3,4,5], [6,7,8], // rows
  [0,3,6], [1,4,7], [2,5,8], // columns
  [0,4,8], [2,4,6],          // diagonals
];
```

For each line, check that all 3 cells hold the **same, non-empty** value:

```js
for (const [a, b, c] of LINES) {
  if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
    return { player: squares[a], line: [a, b, c] };
  }
}
return null;
```

- `squares[a] &&` → skips empty lines (otherwise `null === null === null` would count as a "win")
- It returns `line` too, so the UI can highlight the winning cells

---

## 4. Detect a draw

It's a draw when **nobody has won** and **every cell is filled**:

```js
const isDraw = !winner && squares.every(Boolean);
```

---

## 5. Handle a click (the core move)

```js
function handlePlay(i) {
  if (squares[i] || winner) return;      // ① ignore filled cells or a finished game

  const next = squares.slice();          // ② copy, never mutate state
  next[i] = xIsNext ? 'X' : 'O';         // ③ place the mark
  setSquares(next);                      // ④ update state → React re-renders
}
```

> **Why `slice()`?** React only notices a change when it gets a *new* array. If you edit the old one with `squares[i] = 'X'`, React won't update the screen.

---

## 6. Keep score

Right after a move, check the **new** board and add 1 to the right counter:

```js
const win = calculateWinner(next);
if (win) setScores(s => ({ ...s, [win.player]: s[win.player] + 1 }));
else if (next.every(Boolean)) setScores(s => ({ ...s, draw: s.draw + 1 }));
```

Update the score here, inside the click handler, not during render, so a single win is never counted twice.

---

## 7. Restart and reset

```js
const restart = () => setSquares(Array(9).fill(null));          // new round
const reset   = () => { restart(); setScores({ X:0, O:0, draw:0 }); }; // clear everything
```

---

## Data flow overview

```mermaid
flowchart TD
  A["App (state: squares, scores)"] -->|squares, onPlay, winLine| B[Board]
  B -->|value, onClick, highlight| C[Square ×9]
  A -->|winner, isDraw, next| D[Status]
  A -->|scores| E[ScoreBoard]
  A -->|onRestart, onReset| F[Controls]
  C -- "click(i)" --> A
```

- **State lives in one place** (`App`).
- **Child components only display things.** They get data and callbacks through props and hold no state of their own.
- A click travels **up** through a callback, the state changes, and the new data flows **down** again.

---

## Practice ideas

1. **Undo:** keep `history = [squares, ...]` and step back through it.
2. **Computer player:** after X moves, pick a random empty index for O.
3. **Bigger board (4×4):** generate `LINES` with code instead of writing them out.
4. **Save scores:** keep `scores` in `localStorage`.
