import React, { useCallback, useContext, useEffect, useRef, useState } from "react";
import UseContext from "../../../Context";
import AppWindowShell from "../shared/AppWindowShell";
import { playSnakeCrash, playSnakeEat, playSnakeTurn } from "./gameSounds";

const GRID_COLS = 22;
const GRID_ROWS = 14;
const CELL_PX = 20;
const INITIAL_SNAKE = [
  { x: 11, y: 7 },
  { x: 10, y: 7 },
  { x: 9, y: 7 },
  { x: 8, y: 7 },
];
const SPEED_OPTIONS = {
  Slow: 165,
  Classic: 115,
  Turbo: 75,
};
const BEST_SCORE_KEY = "win95_snake_best_score_v1";

function spawnFood(snake) {
  const occupied = new Set(snake.map((s) => `${s.x},${s.y}`));
  const freeCells = [];
  for (let y = 0; y < GRID_ROWS; y += 1) {
    for (let x = 0; x < GRID_COLS; x += 1) {
      if (!occupied.has(`${x},${y}`)) {
        freeCells.push({ x, y });
      }
    }
  }
  if (freeCells.length === 0) return null;
  return freeCells[Math.floor(Math.random() * freeCells.length)];
}

export default function SnakeGame() {
  const { SnakeExpand, setSnakeExpand } = useContext(UseContext);
  const canvasRef = useRef(null);
  const dirRef = useRef({ x: 1, y: 0 });
  const pendingDirRef = useRef({ x: 1, y: 0 });

  const [snake, setSnake] = useState(INITIAL_SNAKE);
  const [food, setFood] = useState(() => spawnFood(INITIAL_SNAKE));
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(() => {
    const saved = Number.parseInt(localStorage.getItem(BEST_SCORE_KEY) || "0", 10);
    return Number.isFinite(saved) ? saved : 0;
  });
  const [speedLabel, setSpeedLabel] = useState("Classic");
  const [isRunning, setIsRunning] = useState(true);
  const [gameOver, setGameOver] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const resetGame = useCallback(() => {
    dirRef.current = { x: 1, y: 0 };
    pendingDirRef.current = { x: 1, y: 0 };
    const freshSnake = [...INITIAL_SNAKE];
    setSnake(freshSnake);
    setFood(spawnFood(freshSnake));
    setScore(0);
    setGameOver(false);
    setIsRunning(true);
  }, []);

  const changeDirection = useCallback((nextDir) => {
    const cur = dirRef.current;
    if (cur.x + nextDir.x === 0 && cur.y + nextDir.y === 0) return;
    if (pendingDirRef.current.x !== nextDir.x || pendingDirRef.current.y !== nextDir.y) {
      playSnakeTurn(soundEnabled);
    }
    pendingDirRef.current = nextDir;
  }, [soundEnabled]);

  useEffect(() => {
    if (!SnakeExpand?.show || !SnakeExpand?.focusItem) return undefined;
    const handleKey = (e) => {
      const key = e.key;
      if (key === "ArrowUp" || key === "w" || key === "W") {
        e.preventDefault();
        changeDirection({ x: 0, y: -1 });
      } else if (key === "ArrowDown" || key === "s" || key === "S") {
        e.preventDefault();
        changeDirection({ x: 0, y: 1 });
      } else if (key === "ArrowLeft" || key === "a" || key === "A") {
        e.preventDefault();
        changeDirection({ x: -1, y: 0 });
      } else if (key === "ArrowRight" || key === "d" || key === "D") {
        e.preventDefault();
        changeDirection({ x: 1, y: 0 });
      } else if (key === " ") {
        e.preventDefault();
        if (gameOver) resetGame();
        else setIsRunning((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [SnakeExpand?.show, SnakeExpand?.focusItem, changeDirection, gameOver, resetGame]);

  useEffect(() => {
    if (!SnakeExpand?.show || SnakeExpand?.hide || !isRunning || gameOver) {
      return undefined;
    }

    const tickMs = SPEED_OPTIONS[speedLabel] || 115;
    const timer = window.setInterval(() => {
      setSnake((prevSnake) => {
        const nextDir = pendingDirRef.current;
        dirRef.current = nextDir;
        const head = prevSnake[0];
        const nextHead = { x: head.x + nextDir.x, y: head.y + nextDir.y };

        if (
          nextHead.x < 0 ||
          nextHead.x >= GRID_COLS ||
          nextHead.y < 0 ||
          nextHead.y >= GRID_ROWS
        ) {
          playSnakeCrash(soundEnabled);
          setGameOver(true);
          setIsRunning(false);
          return prevSnake;
        }

        const ateFood = food && nextHead.x === food.x && nextHead.y === food.y;
        const bodyToCheck = ateFood ? prevSnake : prevSnake.slice(0, -1);
        if (bodyToCheck.some((seg) => seg.x === nextHead.x && seg.y === nextHead.y)) {
          playSnakeCrash(soundEnabled);
          setGameOver(true);
          setIsRunning(false);
          return prevSnake;
        }

        const nextSnake = [nextHead, ...(ateFood ? prevSnake : prevSnake.slice(0, -1))];
        if (ateFood) {
          playSnakeEat(soundEnabled);
          setScore((prev) => {
            const nextScore = prev + 10;
            setBestScore((prevBest) => {
              const updated = Math.max(prevBest, nextScore);
              try {
                localStorage.setItem(BEST_SCORE_KEY, String(updated));
              } catch {
                // ignore quota
              }
              return updated;
            });
            return nextScore;
          });
          const nextFood = spawnFood(nextSnake);
          if (!nextFood) {
            setGameOver(true);
            setIsRunning(false);
          } else {
            setFood(nextFood);
          }
        }
        return nextSnake;
      });
    }, tickMs);

    return () => window.clearInterval(timer);
  }, [SnakeExpand?.show, SnakeExpand?.hide, isRunning, gameOver, speedLabel, food, soundEnabled]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle pixel grid
    ctx.strokeStyle = "#0c141d";
    ctx.lineWidth = 1;
    for (let x = 0; x <= GRID_COLS; x += 1) {
      ctx.beginPath();
      ctx.moveTo(x * CELL_PX, 0);
      ctx.lineTo(x * CELL_PX, canvas.height);
      ctx.stroke();
    }
    for (let y = 0; y <= GRID_ROWS; y += 1) {
      ctx.beginPath();
      ctx.moveTo(0, y * CELL_PX);
      ctx.lineTo(canvas.width, y * CELL_PX);
      ctx.stroke();
    }

    if (food) {
      ctx.fillStyle = "#ff1e1e";
      ctx.fillRect(food.x * CELL_PX + 2, food.y * CELL_PX + 2, CELL_PX - 4, CELL_PX - 4);
    }

    snake.forEach((seg, idx) => {
      ctx.fillStyle = idx === 0 ? "#4ade80" : "#22c55e";
      ctx.fillRect(seg.x * CELL_PX + 1, seg.y * CELL_PX + 1, CELL_PX - 2, CELL_PX - 2);
      ctx.strokeStyle = "#14532d";
      ctx.strokeRect(seg.x * CELL_PX + 1.5, seg.y * CELL_PX + 1.5, CELL_PX - 3, CELL_PX - 3);
    });
  }, [snake, food]);

  return (
    <AppWindowShell
      title="Snake"
      icon="/icons/snake.png"
      state={SnakeExpand}
      setState={setSnakeExpand}
      stateName="Snake"
      defaultWidth={510}
      defaultHeight={475}
      minWidth={360}
      minHeight={400}
      defaultPosition={{ x: 140, y: 70 }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "8px",
          padding: "8px",
          height: "100%",
          boxSizing: "border-box",
          background: "#c0c0c0",
          color: "#000",
          fontSize: "12px",
        }}
      >
        {/* Controls bar */}
        <div
          style={{
            display: "flex",
            width: "100%",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "6px",
            flexWrap: "wrap",
          }}
        >
          <div style={{ display: "flex", gap: "10px", fontWeight: "bold" }}>
            <span>Score: {score}</span>
            <span>Best: {bestScore}</span>
          </div>
          <div style={{ display: "flex", gap: "4px", alignItems: "center" }}>
            {Object.keys(SPEED_OPTIONS).map((label) => (
              <button
                key={label}
                type="button"
                onClick={() => setSpeedLabel(label)}
                style={{
                  padding: "2px 6px",
                  fontSize: "11px",
                  cursor: "pointer",
                  background: speedLabel === label ? "#dfdfdf" : "#c0c0c0",
                  fontWeight: speedLabel === label ? "bold" : "normal",
                  border: "2px solid",
                  borderColor:
                    speedLabel === label
                      ? "#404040 #fff #fff #404040"
                      : "#fff #404040 #404040 #fff",
                }}
              >
                {label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => (gameOver ? resetGame() : setIsRunning((p) => !p))}
              style={{
                padding: "2px 8px",
                fontSize: "11px",
                cursor: "pointer",
                background: "#c0c0c0",
                border: "2px solid",
                borderColor: "#fff #404040 #404040 #fff",
              }}
            >
              {gameOver ? "Play Again" : isRunning ? "Pause" : "Resume"}
            </button>
            <button
              type="button"
              onClick={resetGame}
              style={{
                padding: "2px 8px",
                fontSize: "11px",
                cursor: "pointer",
                background: "#c0c0c0",
                border: "2px solid",
                borderColor: "#fff #404040 #404040 #fff",
              }}
            >
              Reset
            </button>
            <button
              type="button"
              onClick={() => setSoundEnabled((s) => !s)}
              aria-pressed={soundEnabled}
              style={{
                padding: "2px 8px",
                fontSize: "11px",
                cursor: "pointer",
                background: "#c0c0c0",
                border: "2px solid",
                borderColor: "#fff #404040 #404040 #fff",
              }}
            >
              {soundEnabled ? "SFX: ON" : "SFX: OFF"}
            </button>
          </div>
        </div>

        {/* Classic Navy-Bordered Canvas */}
        <div
          style={{
            position: "relative",
            border: "8px solid #1c3553",
            background: "#000",
            boxShadow: "inset 0 0 0 1px #0f172a",
          }}
        >
          <canvas
            ref={canvasRef}
            width={GRID_COLS * CELL_PX}
            height={GRID_ROWS * CELL_PX}
            style={{ display: "block", maxWidth: "100%", height: "auto" }}
          />
          {gameOver && (
            <div
              style={{
                position: "absolute",
                inset: 0,
                background: "rgba(0,0,0,0.72)",
                color: "#fff",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: "8px",
              }}
            >
              <strong style={{ fontSize: "18px", color: "#4ade80" }}>GAME OVER</strong>
              <span>Final Score: {score}</span>
              <button
                type="button"
                onClick={resetGame}
                style={{
                  padding: "4px 14px",
                  cursor: "pointer",
                  fontWeight: "bold",
                  background: "#c0c0c0",
                  color: "#000",
                  border: "2px solid",
                  borderColor: "#fff #404040 #404040 #fff",
                }}
              >
                Play Again
              </button>
            </div>
          )}
        </div>

        {/* Touch/Click D-Pad + Help */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
            padding: "2px 8px",
          }}
        >
          <span style={{ fontSize: "11px", color: "#333" }}>
            Use Arrow Keys / WASD (Space to pause)
          </span>
          <div style={{ display: "flex", gap: "4px" }}>
            {[
              { label: "◀", dir: { x: -1, y: 0 } },
              { label: "▲", dir: { x: 0, y: -1 } },
              { label: "▼", dir: { x: 0, y: 1 } },
              { label: "▶", dir: { x: 1, y: 0 } },
            ].map((btn) => (
              <button
                key={btn.label}
                type="button"
                onClick={() => changeDirection(btn.dir)}
                style={{
                  width: "26px",
                  height: "24px",
                  cursor: "pointer",
                  background: "#c0c0c0",
                  border: "2px solid",
                  borderColor: "#fff #404040 #404040 #fff",
                }}
              >
                {btn.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </AppWindowShell>
  );
}
