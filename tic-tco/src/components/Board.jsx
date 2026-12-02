import Square from './Square';

export default function Board({ squares, onPlay, winLine = [] }) {
  return (
    <div className="board">
      {squares.map((value, i) => (
        <Square
          key={i}
          value={value}
          highlight={winLine.includes(i)}
          onClick={() => onPlay(i)}
        />
      ))}
    </div>
  );
}
