export default function Controls({ onRestart, onReset }) {
  return (
    <div className="controls">
      <button onClick={onRestart}>New Round</button>
      <button className="secondary" onClick={onReset}>Reset Scores</button>
    </div>
  );
}
