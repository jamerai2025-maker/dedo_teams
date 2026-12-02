import { useState } from 'react';
import Board from './components/Board';
import Status from './components/Status';
import ScoreBoard from './components/ScoreBoard';
import Controls from './components/Controls';
import calculateWinner from './utils/calculateWinner';

const EMPTY = Array(9).fill(null);
const NO_SCORES = { X: 0, O: 0, draw: 0 };

export default function App() {
  const [squares, setSquares] = useState(EMPTY);
  const [scores, setScores] = useState(NO_SCORES);

  const xIsNext = squares.filter(Boolean).length % 2 === 0;
  const result = calculateWinner(squares);
  const isDraw = !result && squares.every(Boolean);

  function handlePlay(i) {
    if (squares[i] || result) return;
    const next = squares.slice();
    next[i] = xIsNext ? 'X' : 'O';
    setSquares(next);

    const win = calculateWinner(next);
    if (win) setScores((s) => ({ ...s, [win.player]: s[win.player] + 1 }));
    else if (next.every(Boolean)) setScores((s) => ({ ...s, draw: s.draw + 1 }));
  }

  return (
    <main className="game">
      <h1>Tic Tac Toe</h1>
      <ScoreBoard scores={scores} />
      <Status winner={result?.player} isDraw={isDraw} next={xIsNext ? 'X' : 'O'} />
      <Board squares={squares} onPlay={handlePlay} winLine={result?.line} />
      <Controls
        onRestart={() => setSquares(EMPTY)}
        onReset={() => { setSquares(EMPTY); setScores(NO_SCORES); }}
      />
    </main>
  );
}
