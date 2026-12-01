import React, { useContext, useEffect, useMemo, useState } from "react";
import { Chess } from "chess.js";
import UseContext from "../../../Context";
import AppWindowShell from "../shared/AppWindowShell";
import {
  playChessCapture,
  playChessCheck,
  playChessGameOver,
  playChessMove,
  playChessSelect,
} from "./gameSounds";

const FILES = ["a", "b", "c", "d", "e", "f", "g", "h"];
const RANKS = ["8", "7", "6", "5", "4", "3", "2", "1"];

const PIECE_UNICODE = {
  wp: "♙",
  wn: "♘",
  wb: "♗",
  wr: "♖",
  wq: "♕",
  wk: "♔",
  bp: "♟",
  bn: "♞",
  bb: "♝",
  br: "♜",
  bq: "♛",
  bk: "♚",
};

const PIECE_VALUES = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 20000,
};

function evaluateBoard(chess) {
  if (chess.isCheckmate()) {
    return chess.turn() === "w" ? -100000 : 100000;
  }
  if (chess.isDraw()) return 0;

  let score = 0;
  const board = chess.board();
  for (let r = 0; r < 8; r += 1) {
    for (let c = 0; c < 8; c += 1) {
      const sq = board[r][c];
      if (!sq) continue;
      const base = PIECE_VALUES[sq.type] || 0;
      const centerBonus =
        r >= 2 && r <= 5 && c >= 2 && c <= 5 ? 14 : 0;
      score += sq.color === "b" ? base + centerBonus : -(base + centerBonus);
    }
  }
  return score;
}

function chooseAiMove(chess) {
  const moves = chess.moves({ verbose: true });
  if (moves.length === 0) return null;

  let bestMove = moves[0];
  let bestScore = -Infinity;

  for (const move of moves) {
    chess.move(move);
    let score = evaluateBoard(chess);
    // Light lookahead against opponent's best immediate recapture
    const replies = chess.moves({ verbose: true });
    if (replies.length > 0) {
      let worstReply = Infinity;
      for (const reply of replies.slice(0, 20)) {
        chess.move(reply);
        const replyScore = evaluateBoard(chess);
        if (replyScore < worstReply) worstReply = replyScore;
        chess.undo();
      }
      score = worstReply;
    }
    chess.undo();

    // Small tie-breaker noise so games stay varied
    const jitter = Math.random() * 6;
    if (score + jitter > bestScore) {
      bestScore = score + jitter;
      bestMove = move;
    }
  }
  return bestMove;
}

function formatClock(seconds) {
  const s = Math.max(0, seconds);
  const mins = String(Math.floor(s / 60)).padStart(2, "0");
  const secs = String(s % 60).padStart(2, "0");
  return `${mins}:${secs}`;
}

export default function RetroChess() {
  const { ChessExpand, setChessExpand } = useContext(UseContext);
  const [fen, setFen] = useState(() => new Chess().fen());
  const [selectedSquare, setSelectedSquare] = useState(null);
  const [lastMove, setLastMove] = useState(null);
  const [aiThinking, setAiThinking] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const [playerSeconds, setPlayerSeconds] = useState(600);
  const [aiSeconds, setAiSeconds] = useState(600);
  const [playerElo, setPlayerElo] = useState(247);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const game = useMemo(() => new Chess(fen), [fen]);
  const isPlayerTurn = game.turn() === "w" && !game.isGameOver();
  const legalTargets = useMemo(() => {
    if (!selectedSquare || !isPlayerTurn) return new Set();
    const moves = game.moves({ square: selectedSquare, verbose: true });
    return new Set(moves.map((m) => m.to));
  }, [game, selectedSquare, isPlayerTurn]);

  useEffect(() => {
    if (!ChessExpand?.show || ChessExpand?.hide || game.isGameOver()) {
      return undefined;
    }
    const timer = window.setInterval(() => {
      if (game.turn() === "w") {
        setPlayerSeconds((s) => Math.max(0, s - 1));
      } else {
        setAiSeconds((s) => Math.max(0, s - 1));
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [ChessExpand?.show, ChessExpand?.hide, game]);

  useEffect(() => {
    if (!ChessExpand?.show || game.turn() !== "b" || game.isGameOver()) {
      return undefined;
    }

    setAiThinking(true);
    const timeoutId = window.setTimeout(() => {
      const clone = new Chess(fen);
      const aiMove = chooseAiMove(clone);
      if (aiMove) {
        const applied = clone.move(aiMove);
        setFen(clone.fen());
        setLastMove({ from: applied.from, to: applied.to });
        if (clone.isCheckmate() || clone.isDraw()) {
          playChessGameOver(false, soundEnabled);
        } else if (clone.inCheck()) {
          playChessCheck(soundEnabled);
        } else if (applied.captured) {
          playChessCapture(soundEnabled);
        } else {
          playChessMove(soundEnabled);
        }
        if (clone.isCheckmate()) {
          setPlayerElo((e) => Math.max(100, e - 12));
        }
      }
      setAiThinking(false);
    }, 380);

    return () => window.clearTimeout(timeoutId);
  }, [ChessExpand?.show, fen, game, soundEnabled]);

  function handleReset() {
    setFen(new Chess().fen());
    setSelectedSquare(null);
    setLastMove(null);
    setAiThinking(false);
    setPlayerSeconds(600);
    setAiSeconds(600);
  }

  function handleSquareClick(square) {
    if (!isPlayerTurn || aiThinking) return;

    const piece = game.get(square);
    if (selectedSquare && legalTargets.has(square)) {
      const clone = new Chess(fen);
      const moved = clone.move({
        from: selectedSquare,
        to: square,
        promotion: "q",
      });
      if (moved) {
        setFen(clone.fen());
        setSelectedSquare(null);
        setLastMove({ from: moved.from, to: moved.to });
        if (clone.isCheckmate() || clone.isDraw()) {
          playChessGameOver(clone.isCheckmate(), soundEnabled);
        } else if (clone.inCheck()) {
          playChessCheck(soundEnabled);
        } else if (moved.captured) {
          playChessCapture(soundEnabled);
        } else {
          playChessMove(soundEnabled);
        }
        if (clone.isCheckmate()) {
          setPlayerElo((e) => e + 18);
        }
        return;
      }
    }

    if (piece && piece.color === "w") {
      if (square !== selectedSquare) {
        playChessSelect(soundEnabled);
      }
      setSelectedSquare(square === selectedSquare ? null : square);
    } else {
      setSelectedSquare(null);
    }
  }

  let statusBanner = "YOUR TURN";
  if (game.isCheckmate()) {
    statusBanner = game.turn() === "w" ? "MR_DOOM WINS!" : "CHECKMATE — YOU WIN!";
  } else if (game.isDraw()) {
    statusBanner = "DRAW";
  } else if (aiThinking) {
    statusBanner = "MR_DOOM THINKING...";
  } else if (game.inCheck()) {
    statusBanner = "CHECK!";
  }

  const displayRanks = flipped ? [...RANKS].reverse() : RANKS;
  const displayFiles = flipped ? [...FILES].reverse() : FILES;

  return (
    <AppWindowShell
      title="Retro Chess"
      icon="/icons/chess.png"
      state={ChessExpand}
      setState={setChessExpand}
      stateName="Retro Chess"
      defaultWidth={470}
      defaultHeight={605}
      minWidth={380}
      minHeight={540}
      defaultPosition={{ x: 180, y: 40 }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "8px",
          padding: "10px",
          height: "100%",
          boxSizing: "border-box",
          background: "#3b3728",
          color: "#f8fafc",
          fontFamily: "'Courier New', monospace",
          overflowY: "auto",
        }}
      >
        {/* Top Retro HUD matching screenshot */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr auto 1fr",
            width: "100%",
            alignItems: "center",
            gap: "8px",
            background: "#2d1b15",
            border: "2px solid #8c5a3c",
            padding: "6px 8px",
            fontSize: "12px",
          }}
        >
          <div>
            <div style={{ fontWeight: "bold", color: "#93c5fd" }}>YOU (WHITE)</div>
            <div>ELO {playerElo} • {formatClock(playerSeconds)}</div>
          </div>
          <div style={{ fontWeight: "bold", fontSize: "16px", color: "#fbbf24" }}>VS</div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontWeight: "bold", color: "#f9a8d4" }}>MR_DOOM (AI)</div>
            <div>427 ELO • {formatClock(aiSeconds)}</div>
          </div>
        </div>

        {/* Status Banner */}
        <div
          style={{
            fontSize: "18px",
            fontWeight: "bold",
            letterSpacing: "1px",
            color: game.isCheckmate() ? "#fde047" : "#38bdf8",
            textShadow: "2px 2px 0 #000",
          }}
        >
          {statusBanner}
        </div>

        {/* Pixel Chess Board */}
        <div
          style={{
            padding: "10px",
            background: "#6e2c1b",
            border: "3px solid #230e08",
            boxShadow: "0 4px 10px rgba(0,0,0,0.45)",
          }}
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(8, 42px)",
              gridTemplateRows: "repeat(8, 42px)",
              border: "2px solid #1e293b",
            }}
          >
            {displayRanks.map((rank, rIdx) =>
              displayFiles.map((file, fIdx) => {
                const square = `${file}${rank}`;
                const isLight = (rIdx + fIdx) % 2 === 0;
                const piece = game.get(square);
                const isSelected = selectedSquare === square;
                const isLegal = legalTargets.has(square);
                const isLast =
                  lastMove && (lastMove.from === square || lastMove.to === square);

                let bg = isLight ? "#e5ead7" : "#6f8d6d";
                if (isLast) bg = isLight ? "#fef08a" : "#ca8a04";
                if (isSelected) bg = "#7dd3fc";

                return (
                  <button
                    key={square}
                    type="button"
                    onClick={() => handleSquareClick(square)}
                    style={{
                      position: "relative",
                      width: "42px",
                      height: "42px",
                      border: 0,
                      padding: 0,
                      background: bg,
                      cursor: isPlayerTurn ? "pointer" : "default",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "28px",
                      lineHeight: 1,
                    }}
                    title={square}
                  >
                    {isLegal && !piece && (
                      <span
                        style={{
                          width: "12px",
                          height: "12px",
                          background: "#ffffff",
                          border: "2px solid #facc15",
                          boxShadow: "0 0 6px #fef08a",
                          display: "block",
                        }}
                      />
                    )}
                    {isLegal && piece && (
                      <span
                        style={{
                          position: "absolute",
                          inset: "2px",
                          border: "3px solid #ef4444",
                          pointerEvents: "none",
                        }}
                      />
                    )}
                    {piece && (
                      <span
                        style={{
                          color: piece.color === "w" ? "#f8fafc" : "#111827",
                          textShadow:
                            piece.color === "w"
                              ? "0 1px 0 #000, 1px 0 0 #000, -1px 0 0 #000, 0 -1px 0 #000"
                              : "0 1px 0 #94a3b8",
                          userSelect: "none",
                        }}
                      >
                        {PIECE_UNICODE[`${piece.color}${piece.type}`]}
                      </span>
                    )}
                    {fIdx === 0 && (
                      <span
                        style={{
                          position: "absolute",
                          top: "1px",
                          left: "2px",
                          fontSize: "9px",
                          color: isLight ? "#334155" : "#e2e8f0",
                          fontWeight: "bold",
                        }}
                      >
                        {rank}
                      </span>
                    )}
                    {rIdx === 7 && (
                      <span
                        style={{
                          position: "absolute",
                          bottom: "1px",
                          right: "2px",
                          fontSize: "9px",
                          color: isLight ? "#334155" : "#e2e8f0",
                          fontWeight: "bold",
                        }}
                      >
                        {file}
                      </span>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Bottom Controls */}
        <div style={{ display: "flex", gap: "8px" }}>
          <button
            type="button"
            onClick={handleReset}
            style={{
              padding: "4px 12px",
              cursor: "pointer",
              fontWeight: "bold",
              background: "#c0c0c0",
              color: "#000",
              border: "2px solid",
              borderColor: "#fff #404040 #404040 #fff",
            }}
          >
            New Game
          </button>
          <button
            type="button"
            onClick={() => setFlipped((f) => !f)}
            style={{
              padding: "4px 12px",
              cursor: "pointer",
              background: "#c0c0c0",
              color: "#000",
              border: "2px solid",
              borderColor: "#fff #404040 #404040 #fff",
            }}
          >
            Flip Board
          </button>
          <button
            type="button"
            onClick={() => setSoundEnabled((s) => !s)}
            aria-pressed={soundEnabled}
            style={{
              padding: "4px 12px",
              cursor: "pointer",
              background: "#c0c0c0",
              color: "#000",
              border: "2px solid",
              borderColor: "#fff #404040 #404040 #fff",
            }}
          >
            {soundEnabled ? "SFX: ON" : "SFX: OFF"}
          </button>
        </div>
      </div>
    </AppWindowShell>
  );
}
