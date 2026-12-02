export default function Status({ winner, isDraw, next }) {
  const text = winner ? `Player ${winner} wins!` : isDraw ? "It's a draw!" : `Next: ${next}`;
  return <p className={`status ${winner || isDraw ? 'done' : ''}`}>{text}</p>;
}
