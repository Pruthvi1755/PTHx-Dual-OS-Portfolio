import React, { useCallback, useContext, useEffect, useRef, useState } from "react";
import UseContext from "../../../Context";
import AppWindowShell from "../shared/AppWindowShell";
import {
  playCardFlip,
  playCardFoundation,
  playCardPlace,
  playSolitaireDeal,
  playSolitaireWin,
} from "./gameSounds";

const SUITS = [
  { key: "S", symbol: "♠", color: "black" },
  { key: "H", symbol: "♥", color: "red" },
  { key: "C", symbol: "♣", color: "black" },
  { key: "D", symbol: "♦", color: "red" },
];
const RANKS = [
  { num: 1, label: "A" },
  { num: 2, label: "2" },
  { num: 3, label: "3" },
  { num: 4, label: "4" },
  { num: 5, label: "5" },
  { num: 6, label: "6" },
  { num: 7, label: "7" },
  { num: 8, label: "8" },
  { num: 9, label: "9" },
  { num: 10, label: "10" },
  { num: 11, label: "J" },
  { num: 12, label: "Q" },
  { num: 13, label: "K" },
];

function createShuffledDeck() {
  const deck = [];
  for (const s of SUITS) {
    for (const r of RANKS) {
      deck.push({
        id: `${r.label}${s.key}`,
        suit: s.key,
        symbol: s.symbol,
        color: s.color,
        rank: r.num,
        label: r.label,
        faceUp: false,
      });
    }
  }
  for (let i = deck.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

function dealInitialGame() {
  const deck = createShuffledDeck();
  const tableau = [[], [], [], [], [], [], []];
  let idx = 0;
  for (let col = 0; col < 7; col += 1) {
    for (let row = 0; row <= col; row += 1) {
      const card = { ...deck[idx], faceUp: row === col };
      tableau[col].push(card);
      idx += 1;
    }
  }
  return {
    stock: deck.slice(idx).map((c) => ({ ...c, faceUp: false })),
    waste: [],
    foundations: [[], [], [], []],
    tableau,
    score: 0,
  };
}

function cloneState(s) {
  return {
    stock: s.stock.map((c) => ({ ...c })),
    waste: s.waste.map((c) => ({ ...c })),
    foundations: s.foundations.map((pile) => pile.map((c) => ({ ...c }))),
    tableau: s.tableau.map((col) => col.map((c) => ({ ...c }))),
    score: s.score,
  };
}

function canPlaceOnFoundation(card, pile) {
  if (!card) return false;
  if (pile.length === 0) return card.rank === 1;
  const top = pile[pile.length - 1];
  return top.suit === card.suit && card.rank === top.rank + 1;
}

function canPlaceOnTableau(card, col) {
  if (!card) return false;
  if (col.length === 0) return card.rank === 13;
  const top = col[col.length - 1];
  return top.faceUp && top.color !== card.color && card.rank === top.rank - 1;
}

export default function RetroSolitaire() {
  const { SolitaireExpand, setSolitaireExpand } = useContext(UseContext);
  const [game, setGame] = useState(dealInitialGame);
  const [history, setHistory] = useState([]);
  const [drawCount, setDrawCount] = useState(1);
  const [selected, setSelected] = useState(null);
  const [seconds, setSeconds] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const winCanvasRef = useRef(null);

  const isWon = game.foundations.every((pile) => pile.length === 13);

  useEffect(() => {
    if (!SolitaireExpand?.show || SolitaireExpand?.hide || isWon) {
      return undefined;
    }
    const timer = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(timer);
  }, [SolitaireExpand?.show, SolitaireExpand?.hide, isWon]);

  // Classic bouncing cards win celebration
  useEffect(() => {
    if (!isWon) return undefined;
    const canvas = winCanvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    let animId = 0;
    const bouncers = [
      { x: 60, y: 40, vx: 3.2, vy: 1.5, suit: "♥", color: "#dc2626" },
      { x: 180, y: 50, vx: -2.9, vy: 2.1, suit: "♠", color: "#111827" },
      { x: 300, y: 35, vx: 2.5, vy: 2.6, suit: "♦", color: "#dc2626" },
      { x: 420, y: 60, vx: -3.4, vy: 1.8, suit: "♣", color: "#111827" },
    ];

    const step = () => {
      ctx.fillStyle = "rgba(20, 83, 45, 0.14)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      bouncers.forEach((b) => {
        b.vy += 0.32;
        b.x += b.vx;
        b.y += b.vy;
        if (b.x < 0 || b.x > canvas.width - 48) b.vx *= -1;
        if (b.y > canvas.height - 64) {
          b.y = canvas.height - 64;
          b.vy = -Math.abs(b.vy) * 0.86;
        }
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(b.x, b.y, 48, 64);
        ctx.strokeStyle = "#000000";
        ctx.strokeRect(b.x, b.y, 48, 64);
        ctx.fillStyle = b.color;
        ctx.font = "bold 22px monospace";
        ctx.fillText(`K${b.suit}`, b.x + 8, b.y + 38);
      });

      animId = window.requestAnimationFrame(step);
    };

    animId = window.requestAnimationFrame(step);
    playSolitaireWin(soundEnabled);
    return () => window.cancelAnimationFrame(animId);
  }, [isWon, soundEnabled]);

  const commitState = useCallback((nextState) => {
    setHistory((prev) => [...prev, cloneState(game)]);
    setGame(nextState);
    setSelected(null);
  }, [game]);

  function handleNewGame() {
    setGame(dealInitialGame());
    setHistory([]);
    setSelected(null);
    setSeconds(0);
    playSolitaireDeal(soundEnabled);
  }

  function handleUndo() {
    if (history.length === 0) return;
    const prev = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setGame(prev);
    setSelected(null);
    playCardFlip(soundEnabled);
  }

  function handleStockClick() {
    const next = cloneState(game);
    if (next.stock.length > 0) {
      const take = Math.min(drawCount, next.stock.length);
      for (let i = 0; i < take; i += 1) {
        const card = next.stock.pop();
        card.faceUp = true;
        next.waste.push(card);
      }
      playCardFlip(soundEnabled);
      commitState(next);
    } else if (next.waste.length > 0) {
      next.stock = next.waste.reverse().map((c) => ({ ...c, faceUp: false }));
      next.waste = [];
      playSolitaireDeal(soundEnabled);
      commitState(next);
    }
  }

  function tryAutoFoundation(source) {
    const next = cloneState(game);
    let movingCard = null;
    if (source.zone === "waste") {
      movingCard = next.waste[next.waste.length - 1];
    } else if (source.zone === "tableau") {
      const col = next.tableau[source.colIndex];
      if (source.cardIndex === col.length - 1) {
        movingCard = col[col.length - 1];
      }
    }
    if (!movingCard) return false;

    const targetIdx = next.foundations.findIndex((pile) =>
      canPlaceOnFoundation(movingCard, pile)
    );
    if (targetIdx === -1) return false;

    if (source.zone === "waste") {
      next.waste.pop();
    } else {
      const col = next.tableau[source.colIndex];
      col.pop();
      if (col.length > 0 && !col[col.length - 1].faceUp) {
        col[col.length - 1].faceUp = true;
        next.score += 5;
      }
    }
    next.foundations[targetIdx].push(movingCard);
    next.score += 10;
    playCardFoundation(soundEnabled);
    commitState(next);
    return true;
  }

  function moveSelectedToFoundation(fIdx) {
    if (!selected) return;
    const next = cloneState(game);
    let movingCard = null;
    if (selected.zone === "waste") {
      movingCard = next.waste[next.waste.length - 1];
    } else if (selected.zone === "tableau") {
      const col = next.tableau[selected.colIndex];
      if (selected.cardIndex === col.length - 1) {
        movingCard = col[col.length - 1];
      }
    }
    if (!movingCard || !canPlaceOnFoundation(movingCard, next.foundations[fIdx])) {
      setSelected(null);
      return;
    }

    if (selected.zone === "waste") {
      next.waste.pop();
    } else {
      const col = next.tableau[selected.colIndex];
      col.pop();
      if (col.length > 0 && !col[col.length - 1].faceUp) {
        col[col.length - 1].faceUp = true;
        next.score += 5;
      }
    }
    next.foundations[fIdx].push(movingCard);
    next.score += 10;
    playCardFoundation(soundEnabled);
    commitState(next);
  }

  function moveSelectedToTableau(targetColIdx) {
    if (!selected) return;
    if (selected.zone === "tableau" && selected.colIndex === targetColIdx) {
      setSelected(null);
      return;
    }

    const next = cloneState(game);
    let stack = [];
    if (selected.zone === "waste") {
      const c = next.waste[next.waste.length - 1];
      if (c) stack = [c];
    } else if (selected.zone === "tableau") {
      stack = next.tableau[selected.colIndex].slice(selected.cardIndex);
    } else if (selected.zone === "foundation") {
      const c = next.foundations[selected.fIndex][next.foundations[selected.fIndex].length - 1];
      if (c) stack = [c];
    }

    if (stack.length === 0 || !canPlaceOnTableau(stack[0], next.tableau[targetColIdx])) {
      setSelected(null);
      return;
    }

    if (selected.zone === "waste") {
      next.waste.pop();
      next.score += 5;
    } else if (selected.zone === "tableau") {
      const fromCol = next.tableau[selected.colIndex];
      fromCol.splice(selected.cardIndex);
      if (fromCol.length > 0 && !fromCol[fromCol.length - 1].faceUp) {
        fromCol[fromCol.length - 1].faceUp = true;
        next.score += 5;
      }
    } else if (selected.zone === "foundation") {
      next.foundations[selected.fIndex].pop();
      next.score = Math.max(0, next.score - 10);
    }

    next.tableau[targetColIdx].push(...stack);
    playCardPlace(soundEnabled);
    commitState(next);
  }

  const formattedTime = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

  return (
    <AppWindowShell
      title="Retro Solitaire"
      icon="/icons/solitaire.png"
      state={SolitaireExpand}
      setState={setSolitaireExpand}
      stateName="Retro Solitaire"
      defaultWidth={590}
      defaultHeight={560}
      minWidth={480}
      minHeight={460}
      defaultPosition={{ x: 110, y: 45 }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          height: "100%",
          background: "#14532d",
          color: "#fde047",
          fontFamily: "'Courier New', monospace",
          position: "relative",
          userSelect: "none",
        }}
      >
        {/* Table felt area */}
        <div
          style={{
            flex: 1,
            padding: "14px",
            overflowY: "auto",
            display: "flex",
            flexDirection: "column",
            gap: "16px",
          }}
        >
          {/* Top Row: Stock + Waste + 4 Foundations */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div style={{ display: "flex", gap: "10px" }}>
              {/* Stock */}
              <div
                onClick={handleStockClick}
                title="Draw card(s)"
                style={{
                  width: "64px",
                  height: "90px",
                  borderRadius: "3px",
                  border: "2px solid #facc15",
                  background: game.stock.length > 0 ? "#8b1e24" : "rgba(0,0,0,0.22)",
                  backgroundImage:
                    game.stock.length > 0
                      ? "repeating-linear-gradient(45deg, #6b1117 0 4px, #9b222a 4px 8px)"
                      : undefined,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                  fontSize: "12px",
                  color: "#fff",
                }}
              >
                {game.stock.length === 0 ? "↻" : `${game.stock.length}`}
              </div>

              {/* Waste */}
              {game.waste.length > 0 ? (
                (() => {
                  const topWaste = game.waste[game.waste.length - 1];
                  const isSel = selected?.zone === "waste";
                  return (
                    <div
                      onClick={() =>
                        setSelected(isSel ? null : { zone: "waste" })
                      }
                      onDoubleClick={() => tryAutoFoundation({ zone: "waste" })}
                      style={{
                        width: "64px",
                        height: "90px",
                        borderRadius: "3px",
                        background: "#fff",
                        border: isSel ? "3px solid #38bdf8" : "2px solid #000",
                        color: topWaste.color === "red" ? "#dc2626" : "#111827",
                        padding: "4px",
                        boxSizing: "border-box",
                        cursor: "pointer",
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "space-between",
                        fontWeight: "bold",
                      }}
                    >
                      <span style={{ fontSize: "13px" }}>
                        {topWaste.label}{topWaste.symbol}
                      </span>
                      <span style={{ fontSize: "24px", textAlign: "center" }}>
                        {topWaste.symbol}
                      </span>
                      <span style={{ fontSize: "11px", textAlign: "right" }}>
                        {topWaste.label}
                      </span>
                    </div>
                  );
                })()
              ) : (
                <div
                  style={{
                    width: "64px",
                    height: "90px",
                    border: "1px dashed #4ade80",
                    borderRadius: "3px",
                  }}
                />
              )}
            </div>

            {/* 4 Foundations */}
            <div style={{ display: "flex", gap: "8px" }}>
              {game.foundations.map((pile, fIdx) => {
                const top = pile[pile.length - 1];
                const isSel = selected?.zone === "foundation" && selected.fIndex === fIdx;
                return (
                  <div
                    key={fIdx}
                    onClick={() => {
                      if (selected) moveSelectedToFoundation(fIdx);
                      else if (top) setSelected({ zone: "foundation", fIndex: fIdx });
                    }}
                    style={{
                      width: "64px",
                      height: "90px",
                      borderRadius: "3px",
                      border: isSel
                        ? "3px solid #38bdf8"
                        : top
                          ? "2px solid #000"
                          : "1px dashed #4ade80",
                      background: top ? "#fff" : "rgba(0,0,0,0.16)",
                      color: top
                        ? top.color === "red"
                          ? "#dc2626"
                          : "#111827"
                        : "#4ade80",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: top ? "space-between" : "center",
                      padding: top ? "4px" : 0,
                      boxSizing: "border-box",
                      cursor: "pointer",
                      fontWeight: "bold",
                    }}
                  >
                    {top ? (
                      <>
                        <span style={{ fontSize: "13px", alignSelf: "flex-start" }}>
                          {top.label}{top.symbol}
                        </span>
                        <span style={{ fontSize: "24px" }}>{top.symbol}</span>
                        <span style={{ fontSize: "11px", alignSelf: "flex-end" }}>
                          {top.label}
                        </span>
                      </>
                    ) : (
                      <span style={{ fontSize: "14px" }}>A</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* 7 Tableau Columns */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "8px" }}>
            {game.tableau.map((col, colIdx) => (
              <div
                key={colIdx}
                onClick={() => {
                  if (col.length === 0 && selected) moveSelectedToTableau(colIdx);
                }}
                style={{
                  position: "relative",
                  minHeight: "260px",
                  border: col.length === 0 ? "1px dashed rgba(74,222,128,0.4)" : "none",
                  borderRadius: "3px",
                }}
              >
                {col.map((card, cardIdx) => {
                  const isSel =
                    selected?.zone === "tableau" &&
                    selected.colIndex === colIdx &&
                    cardIdx >= selected.cardIndex;
                  const topPx = cardIdx * (card.faceUp ? 22 : 12);

                  return (
                    <div
                      key={card.id}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (!card.faceUp) return;
                        if (selected) {
                          if (selected.zone === "tableau" && selected.colIndex === colIdx) {
                            setSelected(null);
                          } else {
                            moveSelectedToTableau(colIdx);
                          }
                        } else {
                          setSelected({ zone: "tableau", colIndex: colIdx, cardIndex: cardIdx });
                        }
                      }}
                      onDoubleClick={(e) => {
                        e.stopPropagation();
                        if (card.faceUp) {
                          tryAutoFoundation({ zone: "tableau", colIndex: colIdx, cardIndex: cardIdx });
                        }
                      }}
                      style={{
                        position: "absolute",
                        top: `${topPx}px`,
                        left: 0,
                        right: 0,
                        height: "88px",
                        borderRadius: "3px",
                        border: isSel ? "3px solid #38bdf8" : "2px solid #000",
                        background: card.faceUp ? "#ffffff" : "#8b1e24",
                        backgroundImage: !card.faceUp
                          ? "repeating-linear-gradient(45deg, #6b1117 0 4px, #9b222a 4px 8px)"
                          : undefined,
                        color: card.color === "red" ? "#dc2626" : "#111827",
                        padding: "3px 4px",
                        boxSizing: "border-box",
                        cursor: card.faceUp ? "pointer" : "default",
                        fontWeight: "bold",
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "space-between",
                      }}
                    >
                      {card.faceUp && (
                        <>
                          <span style={{ fontSize: "12px", lineHeight: 1 }}>
                            {card.label}{card.symbol}
                          </span>
                          <span style={{ fontSize: "20px", textAlign: "center" }}>
                            {card.symbol}
                          </span>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {/* Win Animation Overlay */}
        {isWon && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              zIndex: 5,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <canvas
              ref={winCanvasRef}
              width={580}
              height={460}
              style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
            />
            <div
              style={{
                position: "relative",
                background: "#111827",
                border: "3px solid #fde047",
                padding: "16px 24px",
                textAlign: "center",
                color: "#fde047",
              }}
            >
              <div style={{ fontSize: "20px", fontWeight: "bold", marginBottom: "8px" }}>
                SOLITAIRE COMPLETE!
              </div>
              <div style={{ marginBottom: "10px", color: "#fff" }}>
                Score: {game.score} • Time: {formattedTime}
              </div>
              <button
                type="button"
                onClick={handleNewGame}
                style={{
                  padding: "4px 14px",
                  cursor: "pointer",
                  fontWeight: "bold",
                  background: "#fde047",
                  color: "#000",
                  border: "2px solid #000",
                }}
              >
                Play Again
              </button>
            </div>
          </div>
        )}

        {/* Bottom Bar matching screenshot: SCORE TIME | UNDO DRAW NEW */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "6px 12px",
            background: "#0b2e19",
            borderTop: "2px solid #052e16",
            fontSize: "12px",
            fontWeight: "bold",
          }}
        >
          <div style={{ display: "flex", gap: "14px" }}>
            <span>SCORE {game.score}</span>
            <span>{formattedTime}</span>
          </div>
          <div style={{ display: "flex", gap: "8px" }}>
            <button
              type="button"
              onClick={handleUndo}
              disabled={history.length === 0}
              style={{
                padding: "2px 8px",
                cursor: history.length ? "pointer" : "default",
                background: "#1f2937",
                color: history.length ? "#fde047" : "#6b7280",
                border: "1px solid #4b5563",
                fontFamily: "inherit",
              }}
            >
              UNDO
            </button>
            <button
              type="button"
              onClick={() => setDrawCount((d) => (d === 1 ? 3 : 1))}
              style={{
                padding: "2px 8px",
                cursor: "pointer",
                background: "#1f2937",
                color: "#fde047",
                border: "1px solid #4b5563",
                fontFamily: "inherit",
              }}
            >
              DRAW {drawCount}
            </button>
            <button
              type="button"
              onClick={handleNewGame}
              style={{
                padding: "2px 8px",
                cursor: "pointer",
                background: "#1f2937",
                color: "#fde047",
                border: "1px solid #4b5563",
                fontFamily: "inherit",
              }}
            >
              NEW
            </button>
            <button
              type="button"
              onClick={() => setSoundEnabled((s) => !s)}
              aria-pressed={soundEnabled}
              style={{
                padding: "2px 8px",
                cursor: "pointer",
                background: "#1f2937",
                color: "#fde047",
                border: "1px solid #4b5563",
                fontFamily: "inherit",
              }}
            >
              {soundEnabled ? "SFX: ON" : "SFX: OFF"}
            </button>
          </div>
        </div>
      </div>
    </AppWindowShell>
  );
}
