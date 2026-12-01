import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  formatVisitorDigits,
  setActiveThemeUsed,
  useVisitorCounter,
} from "./visitorTracker";
import "./VisitorCounterWidget.css";

const POSITION_STORAGE_PREFIX = "pruthvios_visitor_widget_pos_";

const PIXEL_FONT_7X9 = {
  "0": [
    ".#####.",
    "##...##",
    "##..###",
    "##.#.##",
    "###..##",
    "##...##",
    "##...##",
    "##...##",
    ".#####.",
  ],
  "1": [
    "...##..",
    "..###..",
    ".####..",
    "...##..",
    "...##..",
    "...##..",
    "...##..",
    "...##..",
    ".######",
  ],
  "2": [
    ".#####.",
    "##...##",
    ".....##",
    "....##.",
    "...##..",
    "..##...",
    ".##....",
    "##...##",
    "#######",
  ],
  "3": [
    ".#####.",
    "##...##",
    ".....##",
    "..####.",
    ".....##",
    ".....##",
    ".....##",
    "##...##",
    ".#####.",
  ],
  "4": [
    "....##.",
    "...###.",
    "..####.",
    ".##.##.",
    "##..##.",
    "#######",
    "....##.",
    "....##.",
    "....##.",
  ],
  "5": [
    "#######",
    "##.....",
    "##.....",
    "######.",
    ".....##",
    ".....##",
    ".....##",
    "##...##",
    ".#####.",
  ],
  "6": [
    "..####.",
    ".##....",
    "##.....",
    "######.",
    "##...##",
    "##...##",
    "##...##",
    "##...##",
    ".#####.",
  ],
  "7": [
    "#######",
    "##...##",
    ".....##",
    "....##.",
    "...##..",
    "..##...",
    "..##...",
    "..##...",
    "..##...",
  ],
  "8": [
    ".#####.",
    "##...##",
    "##...##",
    ".#####.",
    "##...##",
    "##...##",
    "##...##",
    "##...##",
    ".#####.",
  ],
  "9": [
    ".#####.",
    "##...##",
    "##...##",
    "##...##",
    ".######",
    ".....##",
    "....##.",
    "...##..",
    ".####..",
  ],
  "-": [
    ".......",
    ".......",
    ".......",
    ".......",
    ".#####.",
    ".......",
    ".......",
    ".......",
    ".......",
  ],
};

function buildPixelGlyphCells(char) {
  const rows = PIXEL_FONT_7X9[char] || PIXEL_FONT_7X9["-"];
  const height = rows.length;
  const width = rows[0].length;
  const filled = new Set();

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (rows[y][x] === "#") {
        filled.add(`${x},${y}`);
      }
    }
  }

  const outline = new Set();
  for (const key of filled) {
    const [cx, cy] = key.split(",").map(Number);
    for (let dy = -1; dy <= 1; dy += 1) {
      for (let dx = -1; dx <= 1; dx += 1) {
        if (dx === 0 && dy === 0) continue;
        const nKey = `${cx + dx},${cy + dy}`;
        if (!filled.has(nKey)) {
          outline.add(nKey);
        }
      }
    }
  }

  const whiteRects = Array.from(filled, (k) => {
    const [x, y] = k.split(",").map(Number);
    return { x: x + 1, y: y + 1 };
  });
  const blackRects = Array.from(outline, (k) => {
    const [x, y] = k.split(",").map(Number);
    return { x: x + 1, y: y + 1 };
  });

  return { whiteRects, blackRects };
}

const PIXEL_GLYPH_CACHE = Object.fromEntries(
  Object.keys(PIXEL_FONT_7X9).map((ch) => [ch, buildPixelGlyphCells(ch)]),
);

function clampPosition(os, x, y, width, height) {
  if (typeof window === "undefined") return { x, y };
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const minX = 6;
  const minY = os === "macos" ? 44 : 6;
  const bottomReserve = os === "win95" ? 40 : 12;
  const maxX = Math.max(minX, vw - width - 6);
  const maxY = Math.max(minY, vh - height - bottomReserve);
  return {
    x: Math.round(Math.min(Math.max(x, minX), maxX)),
    y: Math.round(Math.min(Math.max(y, minY), maxY)),
  };
}

function loadSavedPosition(os) {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(`${POSITION_STORAGE_PREFIX}${os}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      typeof parsed.x === "number" &&
      Number.isFinite(parsed.x) &&
      typeof parsed.y === "number" &&
      Number.isFinite(parsed.y)
    ) {
      return { x: parsed.x, y: parsed.y };
    }
  } catch {
    // Ignore storage read failures
  }
  return null;
}

function savePosition(os, pos) {
  if (typeof window === "undefined" || !pos) return;
  try {
    window.localStorage.setItem(
      `${POSITION_STORAGE_PREFIX}${os}`,
      JSON.stringify(pos),
    );
  } catch {
    // Ignore storage write failures
  }
}

function Win95PixelDigit({ digit }) {
  const [tickState, setTickState] = useState({
    current: digit,
    tickId: 0,
  });

  useEffect(() => {
    setTickState((prev) => {
      if (prev.current === digit) return prev;
      if (prev.current === "-" || digit === "-") {
        return { current: digit, tickId: 0 };
      }
      return { current: digit, tickId: prev.tickId + 1 };
    });
  }, [digit]);

  const glyph = PIXEL_GLYPH_CACHE[tickState.current] || PIXEL_GLYPH_CACHE["-"];

  return (
    <div
      className="win95-pixel-digit"
      data-testid="visitor-digit-panel"
      aria-hidden="true"
    >
      <div
        key={tickState.tickId}
        className={`win95-pixel-digit-inner${
          tickState.tickId > 0 ? " win95-pixel-digit-inner--tick" : ""
        }`}
      >
        <svg
          className="win95-pixel-glyph"
          viewBox="0 0 9 11"
          shapeRendering="crispEdges"
          aria-hidden="true"
        >
          {glyph.blackRects.map((pt, i) => (
            <rect
              key={`b-${i}`}
              x={pt.x}
              y={pt.y}
              width="1"
              height="1"
              fill="#000000"
            />
          ))}
          {glyph.whiteRects.map((pt, i) => (
            <rect
              key={`w-${i}`}
              x={pt.x}
              y={pt.y}
              width="1"
              height="1"
              fill="#ffffff"
            />
          ))}
        </svg>
      </div>
    </div>
  );
}

function SplitFlapDigit({ digit }) {
  const [flapState, setFlapState] = useState({
    current: digit,
    previous: digit,
    flipId: 0,
  });

  useEffect(() => {
    setFlapState((prev) => {
      if (prev.current === digit) return prev;
      if (prev.current === "-" || digit === "-") {
        return {
          current: digit,
          previous: digit,
          flipId: 0,
        };
      }
      return {
        current: digit,
        previous: prev.current,
        flipId: prev.flipId + 1,
      };
    });
  }, [digit]);

  const { current, previous, flipId } = flapState;
  const isAnimating = flipId > 0 && previous !== current;

  return (
    <div
      className="split-flap-digit"
      data-testid="visitor-digit-panel"
      aria-hidden="true"
    >
      <div className="split-flap-half split-flap-half--top">
        <span className="split-flap-digit-char">{current}</span>
      </div>

      <div className="split-flap-half split-flap-half--bottom">
        <span className="split-flap-digit-char">
          {isAnimating ? previous : current}
        </span>
      </div>

      {isAnimating && (
        <React.Fragment key={flipId}>
          <div className="split-flap-leaf split-flap-leaf--top">
            <span className="split-flap-digit-char">{previous}</span>
          </div>
          <div className="split-flap-leaf split-flap-leaf--bottom">
            <span className="split-flap-digit-char">{current}</span>
          </div>
        </React.Fragment>
      )}

      <div className="split-flap-hinge" />
    </div>
  );
}

export function VisitorCounterWidget({ os = "win95" }) {
  const { count } = useVisitorCounter();

  useEffect(() => {
    setActiveThemeUsed(os);
  }, [os]);
  const digits = formatVisitorDigits(count);
  const formattedText =
    typeof count === "number" ? digits.join("") : "Loading";

  const widgetRef = useRef(null);
  const [position, setPosition] = useState(() => loadSavedPosition(os));
  const [isDragging, setIsDragging] = useState(false);
  const dragSessionRef = useRef({
    active: false,
    pointerId: null,
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 0,
    width: 170,
    height: 76,
    moved: false,
  });

  useEffect(() => {
    const saved = loadSavedPosition(os);
    if (!saved) {
      setPosition(null);
      return;
    }
    const el = widgetRef.current;
    const width = el?.offsetWidth || 170;
    const height = el?.offsetHeight || 76;
    setPosition(clampPosition(os, saved.x, saved.y, width, height));
  }, [os]);

  useEffect(() => {
    const handleResize = () => {
      setPosition((prev) => {
        if (!prev) return null;
        const el = widgetRef.current;
        const width = el?.offsetWidth || 170;
        const height = el?.offsetHeight || 76;
        return clampPosition(os, prev.x, prev.y, width, height);
      });
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [os]);

  const handlePointerDown = useCallback((e) => {
    if (e.button !== undefined && e.button !== 0 && e.pointerType === "mouse") {
      return;
    }
    e.stopPropagation();

    const el = widgetRef.current;
    if (!el) return;

    dragSessionRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      origX: el.offsetLeft,
      origY: el.offsetTop,
      width: el.offsetWidth,
      height: el.offsetHeight,
      moved: false,
    };

    setIsDragging(true);
  }, []);

  useEffect(() => {
    if (!isDragging) return undefined;

    const handleWindowPointerMove = (e) => {
      const session = dragSessionRef.current;
      if (!session.active) return;
      if (session.pointerId !== null && e.pointerId !== session.pointerId) return;

      const dx = e.clientX - session.startX;
      const dy = e.clientY - session.startY;
      if (!session.moved && Math.hypot(dx, dy) > 2) {
        session.moved = true;
      }

      if (session.moved) {
        const nextPos = clampPosition(
          os,
          session.origX + dx,
          session.origY + dy,
          session.width,
          session.height,
        );
        setPosition(nextPos);
      }
    };

    const handleWindowPointerEnd = (e) => {
      const session = dragSessionRef.current;
      if (!session.active) return;
      if (
        session.pointerId !== null &&
        e.pointerId !== undefined &&
        e.pointerId !== session.pointerId
      ) {
        return;
      }
      session.active = false;
      setIsDragging(false);

      const el = widgetRef.current;
      if (session.moved && el) {
        const finalPos = clampPosition(
          os,
          el.offsetLeft,
          el.offsetTop,
          el.offsetWidth,
          el.offsetHeight,
        );
        setPosition(finalPos);
        savePosition(os, finalPos);
      }
    };

    window.addEventListener("pointermove", handleWindowPointerMove);
    window.addEventListener("pointerup", handleWindowPointerEnd);
    window.addEventListener("pointercancel", handleWindowPointerEnd);

    return () => {
      window.removeEventListener("pointermove", handleWindowPointerMove);
      window.removeEventListener("pointerup", handleWindowPointerEnd);
      window.removeEventListener("pointercancel", handleWindowPointerEnd);
    };
  }, [isDragging, os]);

  const positionStyle = position
    ? {
        left: `${position.x}px`,
        top: `${position.y}px`,
        right: "auto",
        bottom: "auto",
      }
    : undefined;

  const isWin95 = os === "win95";

  return (
    <aside
      ref={widgetRef}
      className={`visitor-counter-widget visitor-counter-widget--${os}${
        isDragging ? " visitor-counter-widget--dragging" : ""
      }`}
      data-testid="visitor-counter-widget"
      data-os={os}
      data-count={count === null ? "" : String(count)}
      aria-label={`Total unique visitors: ${formattedText}`}
      style={positionStyle}
      onClick={(e) => e.stopPropagation()}
      onPointerDown={handlePointerDown}
    >
      <span className="visitor-counter-label">TOTAL VISITORS</span>
      <div
        className={
          isWin95 ? "win95-pixel-counter-strip" : "visitor-counter-digits"
        }
        aria-hidden="true"
      >
        {digits.map((digit, index) =>
          isWin95 ? (
            <Win95PixelDigit key={`${digits.length}-${index}`} digit={digit} />
          ) : (
            <SplitFlapDigit key={`${digits.length}-${index}`} digit={digit} />
          ),
        )}
      </div>
    </aside>
  );
}

export default VisitorCounterWidget;
