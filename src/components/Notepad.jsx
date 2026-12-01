import React, { useContext, useEffect, useRef, useState } from "react";
import Draggable from "./system/WindowDraggable";
import UseContext from "../Context";
import notepadIcon from "../assets/notepad.png";
import { useSounds } from "../hooks/useSounds";
import { PROFILE } from "../data/profile";
import "../css/MailFolder.css";

const NOTEPAD_MESSAGES_KEY = "win95_notepad_guestbook_v1";
const NOTEPAD_DRAFT_KEY = "win95_notepad_draft_v1";
const NOTEPAD_AUTHOR_KEY = "win95_notepad_author_v1";
const MIN_TEXTAREA_HEIGHT = 54;
const MAX_TEXTAREA_HEIGHT = 135;

function loadSavedMessages() {
  try {
    const raw = localStorage.getItem(NOTEPAD_MESSAGES_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function Notepad() {
  const { playWindowMaximize, playWindowMinimize, playDing } = useSounds();
  const textareaRef = useRef(null);
  const {
    themeDragBar,
    NotePadExpand,
    setNotePadExpand,
    lastTapTime,
    setLastTapTime,
    minimizeWindow,
    isTouchDevice,
    handleSetFocusItemTrue,
    inlineStyleExpand,
    inlineStyle,
    deleteTap,
  } = useContext(UseContext);

  const [author, setAuthor] = useState(
    () => localStorage.getItem(NOTEPAD_AUTHOR_KEY) || ""
  );
  const [draft, setDraft] = useState(
    () => localStorage.getItem(NOTEPAD_DRAFT_KEY) || ""
  );
  const [messages, setMessages] = useState(loadSavedMessages);
  const [savedNotice, setSavedNotice] = useState("");
  const [textareaOverflow, setTextareaOverflow] = useState("hidden");

  useEffect(() => {
    try {
      localStorage.setItem(NOTEPAD_DRAFT_KEY, draft);
    } catch {
      // ignore quota error
    }
  }, [draft]);

  useEffect(() => {
    try {
      localStorage.setItem(NOTEPAD_AUTHOR_KEY, author);
    } catch {
      // ignore quota error
    }
  }, [author]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    const nextHeight = Math.max(
      MIN_TEXTAREA_HEIGHT,
      Math.min(el.scrollHeight, MAX_TEXTAREA_HEIGHT)
    );
    el.style.height = `${nextHeight}px`;
    setTextareaOverflow(el.scrollHeight > MAX_TEXTAREA_HEIGHT ? "auto" : "hidden");
  }, [draft, NotePadExpand.show, NotePadExpand.expand]);

  function handleDragStop(_event, data) {
    setNotePadExpand((prev) => ({
      ...prev,
      x: data.x,
      y: data.y,
    }));
  }

  function handleExpandStateToggle() {
    setNotePadExpand((prevState) => {
      const willExpand = !prevState.expand;
      if (willExpand) {
        playWindowMaximize();
      } else {
        playWindowMinimize();
      }
      return {
        ...prevState,
        expand: willExpand,
      };
    });
  }

  function handleExpandStateToggleMobile() {
    const now = Date.now();
    if (now - lastTapTime < 300) {
      handleExpandStateToggle();
    }
    setLastTapTime(now);
  }

  function handleSaveMessage(e) {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed) return;

    const entry = {
      id: `note-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      author: author.trim() || "Visitor",
      text: trimmed,
      createdAt: new Date().toLocaleString([], {
        dateStyle: "medium",
        timeStyle: "short",
      }),
    };

    const nextMessages = [entry, ...messages];
    setMessages(nextMessages);
    try {
      localStorage.setItem(NOTEPAD_MESSAGES_KEY, JSON.stringify(nextMessages));
      localStorage.setItem(NOTEPAD_DRAFT_KEY, "");
    } catch {
      // ignore quota error
    }
    setDraft("");
    setSavedNotice("Saved! Stays stored after closing or refreshing.");
    playDing?.();
  }

  function handleDeleteMessage(id) {
    const nextMessages = messages.filter((item) => item.id !== id);
    setMessages(nextMessages);
    try {
      localStorage.setItem(NOTEPAD_MESSAGES_KEY, JSON.stringify(nextMessages));
    } catch {
      // ignore quota error
    }
  }

  return (
    <Draggable
      axis="both"
      handle=".folder_dragbar-notepad"
      grid={[1, 1]}
      scale={1}
      disabled={NotePadExpand.expand}
      bounds={{ top: 0 }}
      defaultPosition={{
        x: window.innerWidth <= 500 ? 10 : 125,
        y: window.innerWidth <= 500 ? 28 : 65,
      }}
      onStop={handleDragStop}
      onStart={() => handleSetFocusItemTrue("NotePad")}
    >
      <div
        className="folder_folder-mail"
        onClick={(e) => {
          e.stopPropagation();
          handleSetFocusItemTrue("NotePad");
        }}
        style={{
          ...(NotePadExpand.expand
            ? inlineStyleExpand("NotePad")
            : inlineStyle("NotePad")),
          width: NotePadExpand.expand
            ? undefined
            : window.innerWidth <= 500
              ? "calc(100vw - 20px)"
              : "520px",
          height: NotePadExpand.expand
            ? undefined
            : window.innerWidth <= 500
              ? "460px"
              : "470px",
        }}
      >
        <div
          className="folder_dragbar-mail folder_dragbar-notepad"
          onDoubleClick={handleExpandStateToggle}
          onTouchStart={handleExpandStateToggleMobile}
          style={{
            background: NotePadExpand.focusItem ? themeDragBar : "#757579",
          }}
        >
          <div className="folder_barname-mail">
            <img src={notepadIcon} alt="NotePad" />
            <span>NotePad - Guestbook.txt</span>
          </div>
          <div className="folder_barbtn-mail">
            <div
              onClick={
                !isTouchDevice
                  ? (e) => {
                      e.stopPropagation();
                      playWindowMinimize();
                      minimizeWindow(setNotePadExpand);
                    }
                  : undefined
              }
              onTouchEnd={(e) => {
                e.stopPropagation();
                playWindowMinimize();
                minimizeWindow(setNotePadExpand);
              }}
              onTouchStart={(e) => e.stopPropagation()}
            >
              <span className="dash"></span>
            </div>
            <div
              onClick={!isTouchDevice ? handleExpandStateToggle : undefined}
              onTouchEnd={handleExpandStateToggle}
            >
              <div className={`expand ${NotePadExpand.expand ? "full" : ""}`} />
            </div>
            <div
              onClick={!isTouchDevice ? () => deleteTap("NotePad") : undefined}
              onTouchEnd={() => deleteTap("NotePad")}
            >
              <span className="x">×</span>
            </div>
          </div>
        </div>

        <div className="file_edit_container-mail">
          <p>
            File<span style={{ left: "-23px" }}>_</span>
          </p>
          <p>
            Edit<span style={{ left: "-24px" }}>_</span>
          </p>
          <p>
            Format<span style={{ left: "-38px" }}>_</span>
          </p>
          <p>
            Help<span style={{ left: "-30px" }}>_</span>
          </p>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "6px",
            margin: "0 auto",
            width: "calc(100% - 8px)",
            height: NotePadExpand.expand
              ? "calc(100svh - 92px)"
              : "calc(100% - 58px)",
            padding: "8px",
            background: "#ffffff",
            border: "2px solid",
            borderColor: "#808080 #ffffff #ffffff #808080",
            overflowY: "hidden",
            boxSizing: "border-box",
            color: "#000000",
            fontFamily: "'Courier New', Courier, monospace",
            fontSize: "12.5px",
          }}
        >
          {/* Pinned message from Pruthvi on top — always visible */}
          <div
            style={{
              background: "#ffffe1",
              border: "1px solid #808080",
              padding: "6px 8px",
              lineHeight: 1.35,
              flexShrink: 0,
            }}
          >
            <strong>Message from {PROFILE.name}:</strong> Hey! Welcome to my
            portfolio — drop a message to me here if you want! It stays saved
            even after closing or refreshing.
          </div>

          {/* Visitor note composer — completely visible without scrolling */}
          <form
            onSubmit={handleSaveMessage}
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "5px",
              padding: "7px",
              background: "#f2f2f2",
              border: "1px solid #808080",
              flexShrink: 0,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <label
                htmlFor="notepad-author-input"
                style={{ fontWeight: "bold", whiteSpace: "nowrap", fontSize: "12px" }}
              >
                Your Name:
              </label>
              <input
                id="notepad-author-input"
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="Visitor / Recruiter"
                maxLength={50}
                style={{
                  flex: 1,
                  padding: "2px 6px",
                  border: "2px solid",
                  borderColor: "#808080 #fff #fff #808080",
                  fontFamily: "inherit",
                  fontSize: "12px",
                  background: "#fff",
                }}
              />
            </div>

            <textarea
              ref={textareaRef}
              aria-label="Write a message for Pruthvi"
              value={draft}
              onChange={(e) => {
                setDraft(e.target.value);
                if (savedNotice) setSavedNotice("");
              }}
              placeholder="Write a message for Pruthvi here..."
              rows={2}
              required
              style={{
                width: "100%",
                minHeight: `${MIN_TEXTAREA_HEIGHT}px`,
                maxHeight: `${MAX_TEXTAREA_HEIGHT}px`,
                padding: "5px 6px",
                boxSizing: "border-box",
                border: "2px solid",
                borderColor: "#808080 #fff #fff #808080",
                fontFamily: "inherit",
                fontSize: "12.5px",
                lineHeight: 1.35,
                resize: "none",
                overflowY: textareaOverflow,
                background: "#fff",
              }}
            />

            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "8px",
                flexWrap: "wrap",
              }}
            >
              <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
                <button
                  type="submit"
                  style={{
                    padding: "3px 12px",
                    fontSize: "12px",
                    fontWeight: "bold",
                    cursor: "pointer",
                    background: "#c5c4c4",
                    border: "2px solid",
                    borderColor: "#fff #000 #000 #fff",
                  }}
                >
                  Save Message
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDraft("");
                    setSavedNotice("");
                  }}
                  style={{
                    padding: "3px 10px",
                    fontSize: "12px",
                    cursor: "pointer",
                    background: "#c5c4c4",
                    border: "2px solid",
                    borderColor: "#fff #000 #000 #fff",
                  }}
                >
                  Clear
                </button>
              </div>
              <span style={{ fontSize: "11px", color: "#444" }}>
                {messages.length} saved note(s)
              </span>
            </div>

            {savedNotice && (
              <div style={{ fontSize: "11px", color: "#006400", fontWeight: "bold" }}>
                {savedNotice}
              </div>
            )}
          </form>

          {/* Saved messages list — grows and scrolls independently only when needed */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "6px",
              flex: 1,
              minHeight: 0,
              overflowY: "auto",
              paddingRight: "2px",
            }}
          >
            <div
              style={{
                fontWeight: "bold",
                borderBottom: "1px dashed #808080",
                paddingBottom: "2px",
                flexShrink: 0,
              }}
            >
              Saved Messages ({messages.length})
            </div>
            {messages.length === 0 ? (
              <p style={{ margin: "2px 0", color: "#555", fontSize: "12px" }}>
                No messages left yet. Write your note above!
              </p>
            ) : (
              messages.map((item) => (
                <div
                  key={item.id}
                  style={{
                    borderBottom: "1px dashed #c0c0c0",
                    paddingBottom: "5px",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      fontSize: "11px",
                      color: "#000080",
                      marginBottom: "2px",
                    }}
                  >
                    <strong>
                      {item.author} — {item.createdAt}
                    </strong>
                    <button
                      type="button"
                      onClick={() => handleDeleteMessage(item.id)}
                      title="Delete message"
                      style={{
                        padding: "0 5px",
                        fontSize: "11px",
                        cursor: "pointer",
                        background: "#c5c4c4",
                        border: "1px solid #808080",
                      }}
                    >
                      ×
                    </button>
                  </div>
                  <div style={{ whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
                    {item.text}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </Draggable>
  );
}
