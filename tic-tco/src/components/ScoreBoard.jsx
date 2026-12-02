export default function ScoreBoard({ scores }) {
  return (
    <div className="scoreboard">
      <div className="score x"><span>X</span>{scores.X}</div>
      <div className="score draw"><span>Draw</span>{scores.draw}</div>
      <div className="score o"><span>O</span>{scores.O}</div>
    </div>
  );
}
