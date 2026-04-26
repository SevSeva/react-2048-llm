import { useState, useEffect, useCallback } from 'react';
import './App.css'
import { boardWithRdmCellGen, canPlayerMove, createInitialBoard, didPlayerWin, moveLogic } from './core';
import { algoSuggestion } from './algo';
import { llmSuggetion, loadLlm } from './llm';

const MOVE_MAPPING = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
};

function App() {
  const [board, setBoard] = useState(() => createInitialBoard());
  const [score, setScore] = useState(0);
  const [hint, setHint] = useState(null);
  const [loadingLlm, setLoadingLlm] = useState(false);
  const [firstLlmLoad, setFirstLlmLoad] = useState('')

  const reset = () => {
    setBoard(createInitialBoard());
    setScore(0);
    setHint(null);
  };

  let won = didPlayerWin(board);
  let over = !canPlayerMove(board);

  const handleMove = useCallback((direction) => {
    setBoard((prev) => {
      const { board: next, gains, updated } = moveLogic(prev, direction);
      if (!updated) return prev;
      setScore((s) => s + gains);
      setHint(null);

      return boardWithRdmCellGen(next);
    });
  }, []);

  const handleAlgoSuggestion = () => {
    const direction = algoSuggestion(board);
    setHint({ source: 'Algo Hint', direction });
  };

  const handleLlmSuggestion = async () => {
    setLoadingLlm(true);
    if (firstLlmLoad === '') setFirstLlmLoad('Loading SmolLM Model (first time: 270MB)')

    try {
      await loadLlm();
      const { direction, raw } = await llmSuggetion(board);
      if (direction) {
        setHint({ source: 'SmolLM', direction });
      } else {
        setHint({ source: 'SmolLM', direction: 'No valid direction received..' });
      }
    } finally {
      setLoadingLlm(false);
      setFirstLlmLoad('')
    }
  };

  useEffect(() => {
    const handler = (e) => {
      const direction = MOVE_MAPPING[e.key];
      if (direction) {
        e.preventDefault();
        handleMove(direction);
      }
    };
    window.addEventListener('keydown', handler);

    return () => window.removeEventListener('keydown', handler);
  }, [handleMove]);

  return (
    <div className="app">
      <h1>React 2048 with Algo/LLM Solver</h1>
      <div className="header">
        <span>Score: {score}</span>
        <button onClick={reset}>New Game</button>
      </div>

      <div className="board">
        {board.map((row, index) => (
          <div className="row" key={index}>
            {row.map((cellValue, cIndex) => (
              <div key={cIndex} className={`cell value-${cellValue}`}>
                {cellValue || ''}
              </div>
            ))}
          </div>
        ))}
      </div>

      <div className="solver">
        <div className="buttons">
          <button onClick={handleAlgoSuggestion} disabled={over}>
            Suggest (AI Algo)
          </button>
          <button onClick={handleLlmSuggestion} disabled={over || loadingLlm}>
            Suggest (LLM)
          </button>
        </div>
        {firstLlmLoad && <div className="hint">{firstLlmLoad}</div>}
        {hint && (
          <div className="hint">
            {hint.source}: {String(hint.direction).toUpperCase()}
          </div>
        )}
      </div>

      {won && <div className="won">You won! Rached 2048 - but can keep going</div>}
      {over && <div className="over">GAME OVER!</div>}
      
      <p className="footer">Move ARROW keys to play</p>
    </div>
  );
}

export default App
