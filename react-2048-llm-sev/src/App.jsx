import { useState } from 'react'
import './App.css'

const MOVE_MAPPING = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
};

function App() {
  const [board, setBoard] = useState();
  const [score, setScore] = useState(0);
  const [hint, setHint] = useState(null);

  let won;
  let over;

    return (
    <div className="app">
      <h1>React 2048 with LLM Solver - Sev</h1>
      <div className="header">
        <span>Score: {score}</span>
        <button onClick={reset}>New Game</button>
      </div>

      <div className="board">
        {board.map((row, index) => (
          <div className="row" key={index}>
            {row.map((cellValue, cIndex) => (
              <div key={cIndex} className={`cell value-${v}`}>
                {cellValue || ''}
              </div>
            ))}
          </div>
        ))}
      </div>

      <div className="solver">
        <div className="buttons">
          <button onClick={} disabled={over}>
            Suggest (AI Algo)
          </button>
          <button onClick={} disabled={over}>
            Suggest (LLM)
          </button>
        </div>
        {hint && (
          <div className="hint">
            {hint.source}: {String(hint.dir).toUpperCase()}
          </div>
        )}
      </div>

      <div className="won">You won! Rached 2048 - but can keep going</div>
      <div className="over">GAME OVER!</div>
      <p className="footer">Move ARROW keys to play</p>
    </div>
  );
}

export default App
