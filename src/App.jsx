import React, { useEffect, useState, useRef } from "react";
import "./App.css";

const TARGET = 25;

const positions = [
  { top: "11%", left: "20%" },
  { top: "11%", left: "50%" },
  { top: "11%", left: "75%" },

  { top: "28%", left: "20%" },
  { top: "28%", left: "50%" },
  { top: "28%", left: "75%" },

  { top: "45%", left: "20%" },
  { top: "45%", left: "50%" },
  { top: "45%", left: "75%" },

  { top: "62%", left: "20%" },
  { top: "62%", left: "50%" },
  { top: "62%", left: "75%" },
];


function App() {
  const [moleIndex, setMoleIndex] = useState(null);
  const [isBad, setIsBad] = useState(false);
  const [score, setScore] = useState(0);
  const [hasWon, setHasWon] = useState(false);
  const [showRules, setShowRules] = useState(true);

  const [gameOver, setGameOver] = useState(false);
  const [isWin, setIsWin] = useState(false);

  const [prevScore, setPrevScore] = useState(0);
  const [highScore, setHighScore] = useState(0);

  // 🔊 SOUND REFS (NO LAG)
  const hitSound = useRef(new Audio("/hitt.mp3"));
  const boomSound = useRef(new Audio("/boom.mp3"));
  const winSound = useRef(new Audio("/win.mp3"));
  const loseSound = useRef(new Audio("/lose.mp3"));

  // 🔊 Play helper
  const playSound = (soundRef) => {
    const sound = soundRef.current;
    sound.currentTime = 0;
    sound.play().catch(() => {});
  };

  // 🔊 Volume setup
  useEffect(() => {
    hitSound.current.volume = 0.5;
    boomSound.current.volume = 0.6;
    winSound.current.volume = 0.7;
    loseSound.current.volume = 0.6;
  }, []);

  // 🎯 Mole movement
useEffect(() => {
  if (gameOver || showRules) return; // 🔥 block game at start

  const interval = setInterval(() => {
    const random = Math.floor(Math.random() * 12);
    setMoleIndex(random);
    setIsBad(Math.random() < 0.3);
  }, 800);

  return () => clearInterval(interval);
}, [gameOver, showRules]);
const startGame = () => {
  setShowRules(false);
};
const handleClick = (index) => {
  if (gameOver) return;
  if (index !== moleIndex) return;

  // 💣 GAME END HERE
  if (isBad) {
    playSound(boomSound);

    // 🔥 CHECK USING SCORE (NOT hasWon)
    if (score > highScore) {
      playSound(winSound);
      endGame(true, score); // 🎉 WIN
    } else {
      playSound(loseSound);
      endGame(false, score); // 💀 LOSE
    }

    navigator.vibrate?.(200);
    setMoleIndex(null);
    return;
  }

  // 🐰 HIT
  playSound(hitSound);

  const newScore = score + 1;

  // just update score (no flags needed)
  setScore(newScore);
  setMoleIndex(null);
};
const restartGame = () => {
  setGameOver(true);

  setTimeout(() => {
    setScore(0);
    setIsWin(false);
    setGameOver(false);
    setMoleIndex(null);
    setIsBad(false);
  }, 100);
};
const endGame = (win, finalScore) => {
  setGameOver(true);
  setIsWin(win);
  setPrevScore(finalScore);

  setHighScore((prev) =>
    Math.max(prev, finalScore)
  );
};
  return (
    <div className="app">
      <h1 className="title">🐰 Whack Game</h1>

      {/* 🏆 SCORE BOARD */}
      <div className="score-board">
        <span>🎯 {score}</span>
        <span>🏆 {highScore}</span>
      </div>
      {showRules && (
  <div className="rules">
    <h2>🎮 Game Rules</h2>

    <ul>
      <li>🐰 Hit the rabbit → +1 score</li>
      <li>💣 Hit the bomb → Game Over</li>
      <li>🏆 Beat your high score → WIN</li>
      <li>⚡ Be fast and accurate!</li>
    </ul>

    <button onClick={startGame}>Ready 🚀</button>
  </div>
)}

      {/* 💀 GAME OVER */}
      {gameOver && (
        <div className="game-over">
          {isWin ? (
            <>
              <h2>🎉 You Win!</h2>
              <img src="/win.gif" alt="win" width="120" />
            </>
          ) : (
            <>
              <h2>💀 You Lost!</h2>
              <img src="/lose.gif" alt="lose" width="120" />
            </>
          )}

          <p>Last Score: {prevScore}</p>

          {prevScore === highScore && prevScore !== 0 && (
            <p>🔥 New High Score!</p>
          )}

          <button onClick={restartGame}>Play Again</button>
        </div>
      )}

      {/* 🕳️ GRID */}
      <div className="grid">
        {positions.map((pos, index) => (
          <div
            key={index}
            className="hole"
            style={{ top: pos.top, left: pos.left }}
            onClick={() => handleClick(index)}
          >
            {moleIndex === index && (
              <div className="mole">
                {isBad ? "💣" : "🐰"}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;