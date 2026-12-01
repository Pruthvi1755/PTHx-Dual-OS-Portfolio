import React, { useState, useEffect, useRef, useContext, useMemo } from "react";
import Draggable from "./system/WindowDraggable";
import UseContext from "../Context";
import "../css/Terminal.css";
import { useSounds } from "../hooks/useSounds";
import terminalIcon from "../assets/Msdos-icon.svg";
import defaultIcon from "../assets/95icon.png";
import {
  PROFILE,
  SKILL_GROUPS,
  EXPERIENCES,
  EDUCATION,
  ACHIEVEMENTS,
} from "../data/profile";
import { PROJECTS } from "../data/projects";
import { formatRepoDate, useGitHubRepos } from "@macos/services/github";

const INITIAL_BANNER = [
  {
    output: "Microsoft(R) MS-DOS(R) Version 6.22",
    kind: "header",
  },
  {
    output: "(C)Copyright Microsoft Corp 1981-1994",
  },
  { output: "" },
  {
    command: "C:\\>",
    input: "ver",
  },
  {
    output: `Windows 95 [Version 4.00.950] — ${PROFILE.name} Workstation`,
  },
  {
    output:
      'Type GUIDE for a complete OS walkthrough, HELP for all commands, or try WHOAMI, SKILLS, PROJECTS, GITHUB.',
  },
  { output: "" },
];

const QUICK_COMMANDS = [
  { label: "Guide", cmd: "guide" },
  { label: "Help", cmd: "help" },
  { label: "Whoami", cmd: "whoami" },
  { label: "Skills", cmd: "skills" },
  { label: "Projects", cmd: "projects" },
  { label: "Experience", cmd: "experience" },
  { label: "GitHub", cmd: "github" },
  { label: "Apps", cmd: "apps" },
  { label: "Clear", cmd: "cls" },
];

const KNOWN_COMMANDS = [
  "guide",
  "help",
  "whoami",
  "about",
  "skills",
  "show tech stack",
  "projects",
  "project",
  "experience",
  "education",
  "achievements",
  "github",
  "socials",
  "contact",
  "leetcode",
  "apps",
  "games",
  "open",
  "macos",
  "dir",
  "ls",
  "cd",
  "type",
  "cat",
  "mkdir",
  "ver",
  "date",
  "time",
  "cls",
  "clear",
  "exit",
];

const LAUNCHABLE_APPS = {
  about: { target: "About", label: "About Pruthvi" },
  bio: { target: "About", label: "About Pruthvi" },
  mycomputer: { target: "MyComputer", label: "My Computer" },
  computer: { target: "MyComputer", label: "My Computer" },
  resume: { target: "Resume", label: "Resume Folder" },
  project: { target: "Project", label: "Projects Folder" },
  projects: { target: "Project", label: "Projects Folder" },
  notepad: { target: "NotePad", label: "NotePad Guestbook" },
  mail: { target: "Mail", label: "Direct Email Client" },
  contact: { target: "Mail", label: "Direct Email Client" },
  system: { target: "System Properties", label: "System Properties" },
  "system properties": { target: "System Properties", label: "System Properties" },
  spotify: { target: "Spotify", label: "Spotify Classic Player" },
  winamp: { target: "Winamp", label: "Winamp Audio Player" },
  paint: { target: "Paint", label: "MS Paint" },
  ie: { target: "Internet Explorer", label: "Internet Explorer" },
  browser: { target: "Internet Explorer", label: "Internet Explorer" },
  github: { target: "Github", label: "GitHub Profile Preview" },
  linkedin: { target: "LinkedIn", label: "LinkedIn Profile Preview" },
  instagram: { target: "Instagram", label: "Instagram Profile Preview" },
  snake: { target: "Snake", label: "Snake Arcade" },
  chess: { target: "Retro Chess", label: "Retro Chess" },
  solitaire: { target: "Retro Solitaire", label: "Retro Solitaire" },
  minesweeper: { target: "MineSweeper", label: "MineSweeper" },
  doom: { target: "DOOM", label: "DOOM" },
  msn: { target: "MSN", label: "MSN Messenger" },
  macos: { target: "Apple macOS", label: "Apple macOS Dual-Boot Dialog" },
};

const GUIDE_TEXT = [
  "=== PTHX OS WINDOWS 95 EXPLORER GUIDE ===",
  "",
  "1. PORTFOLIO ESSENTIALS",
  "   * About          -> Developer bio, summary & career focus",
  "   * Resume         -> Download SDE-1 Backend & Data Analyst PDF resumes",
  "   * Project        -> Interactive case studies with screenshots & links",
  "   * System Props   -> Hardware specs, tech stack, Education & GitHub links",
  "   * Mail           -> Send email directly to Pruthvi without opening Outlook",
  "   * Social Icons   -> Github, LinkedIn, Instagram previews in IE browser",
  "",
  "2. INTERACTIVE APPS & EXTRAS",
  "   * NotePad        -> Read & write persistent visitor messages for Pruthvi",
  "   * Spotify        -> Play 25 curated English hits with retro controls",
  "   * Games          -> Snake, Retro Chess, Retro Solitaire, MineSweeper, DOOM,",
  "                       Quake, Space Cadet Pinball, Commander Keen, N64/GBA/NES",
  "   * Desktop Tricks -> Right-click the desktop background -> Properties to",
  "                       customize wallpapers, colors & CRT filter effects",
  "",
  "3. DUAL-BOOT SWITCHING (PTHX OS)",
  '   * Double-click "Apple macOS" on the Desktop (or type MACOS here) to',
  "     restart smoothly via PTHX OS BOOT MANAGER into the macOS Desktop.",
  "",
  "Quick tip: You can open any app straight from this terminal using:",
  "   C:\\> open notepad   |   C:\\> open spotify   |   C:\\> open snake",
].join("\n");

function renderTextWithLinks(text) {
  const urlRegex = /(https?:\/\/[^\s)]+)/g;
  const parts = String(text).split(urlRegex);
  return parts.map((part, idx) => {
    if (part.startsWith("http://") || part.startsWith("https://")) {
      return (
        <a
          key={idx}
          href={part}
          target="_blank"
          rel="noopener noreferrer"
          className="terminal_link"
          onClick={(e) => e.stopPropagation()}
        >
          {part}
        </a>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

const Terminal = () => {
  const {
    TerminalExpand,
    setTerminalExpand,
    handleSetFocusItemTrue,
    themeDragBar,
    deleteTap,
    isTouchDevice,
    inlineStyle,
    inlineStyleExpand,
    handleShow,
  } = useContext(UseContext);

  const { playWindowMaximize, playWindowMinimize } = useSounds();
  const { repos, loading: reposLoading, error: reposError } = useGitHubRepos();

  const fileSystem = useMemo(
    () => ({
      "C:": {
        type: "dir",
        children: {
          Users: {
            type: "dir",
            children: {
              Pruthvi: {
                type: "dir",
                children: {
                  Projects: {
                    type: "dir",
                    children: Object.fromEntries(
                      PROJECTS.map((p) => [
                        `${p.id.toLowerCase()}.txt`,
                        {
                          type: "file",
                          content: `${p.name}\nCategory: ${p.category}\nStack: ${p.tech.join(", ")}\nGitHub: ${p.githubUrl}${p.liveUrl ? `\nLive: ${p.liveUrl}` : ""}\n\nProblem Solved:\n${p.problemSolved}\n\nKey Features:\n${p.features.map((f) => ` - ${f}`).join("\n")}`,
                        },
                      ]),
                    ),
                  },
                  "bio.txt": {
                    type: "file",
                    content: `${PROFILE.name}\n${PROFILE.title}\nEducation: ${PROFILE.educationShort}\nLocation: ${PROFILE.city}\nAvailability: ${PROFILE.availability}`,
                  },
                  "skills.txt": {
                    type: "file",
                    content: SKILL_GROUPS.map(
                      (g) => `[${g.category}]\n  ${g.items.join(", ")}`,
                    ).join("\n\n"),
                  },
                  "experience.txt": {
                    type: "file",
                    content: EXPERIENCES.map(
                      (e) =>
                        `${e.role} @ ${e.organization} (${e.period})\n${e.highlights.map((h) => ` - ${h}`).join("\n")}`,
                    ).join("\n\n"),
                  },
                  "achievements.txt": {
                    type: "file",
                    content: ACHIEVEMENTS.map(
                      (a) => `* ${a.title}\n  ${a.detail}`,
                    ).join("\n\n"),
                  },
                  "contact.txt": {
                    type: "file",
                    content: `Email: ${PROFILE.email}\nGitHub: ${PROFILE.githubUrl}\nLinkedIn: ${PROFILE.linkedinUrl}\nInstagram: ${PROFILE.instagramUrl}\nLeetCode: ${PROFILE.leetcodeUrl}`,
                  },
                  "guide.txt": {
                    type: "file",
                    content: GUIDE_TEXT,
                  },
                },
              },
            },
          },
          Windows: {
            type: "dir",
            children: {
              System32: {
                type: "dir",
                children: {},
              },
            },
          },
        },
      },
    }),
    [],
  );

  const [input, setInput] = useState("");
  const [history, setHistory] = useState(INITIAL_BANNER);
  const [cmdHistory, setCmdHistory] = useState([]);
  const [cmdHistIdx, setCmdHistIdx] = useState(-1);
  const [cwd, setCwd] = useState(["C:", "Users", "Pruthvi"]);
  const [crtTheme, setCrtTheme] = useState("green"); // 'green' | 'amber' | 'classic'
  const [textColorOverride, setTextColorOverride] = useState("");

  const inputRef = useRef(null);
  const bottomRef = useRef(null);

  useEffect(() => {
    const initX = window.innerWidth <= 500 ? 5 : 140;
    const initY = window.innerWidth <= 500 ? 48 : 110;
    setTerminalExpand((prev) => ({ ...prev, x: initX, y: initY }));
  }, [setTerminalExpand]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [history]);

  const handleTerminalClick = () => {
    if (!isTouchDevice) {
      inputRef.current?.focus();
    }
  };

  const getPrompt = () => `${cwd.join("\\")}>`;

  const getDirFromPath = (pathArray) => {
    let node = fileSystem;
    for (const part of pathArray) {
      if (node[part]) {
        node = node[part].children;
      } else {
        return null;
      }
    }
    return node;
  };

  const executeCommand = (rawCmd) => {
    const trimmedCmd = rawCmd.trim();
    const lowered = trimmedCmd.toLowerCase();
    const args = trimmedCmd.split(/\s+/);
    const command = (args[0] || "").toLowerCase();
    const param = args[1];
    const restParams = args.slice(1).join(" ").trim();

    const nextEntries = [{ command: getPrompt(), input: rawCmd }];

    if (!trimmedCmd) {
      setHistory((prev) => [...prev, ...nextEntries]);
      setInput("");
      return;
    }

    setCmdHistory((prev) => [trimmedCmd, ...prev.slice(0, 39)]);
    setCmdHistIdx(-1);

    if (lowered === "show tech stack") {
      nextEntries.push({
        kind: "header",
        output: "Technical Stack",
      });
      nextEntries.push({
        output: SKILL_GROUPS.map(
          (g) => `[${g.category.padEnd(28)}] ${g.items.join(", ")}`,
        ).join("\n"),
      });
      setHistory((prev) => [...prev, ...nextEntries]);
      setInput("");
      return;
    }

    switch (command) {
      case "help":
      case "?":
        nextEntries.push({
          kind: "header",
          output: "MS-DOS 6.22 — PruthviOS Developer Command Reference",
        });
        nextEntries.push({
          output: [
            "PORTFOLIO INFO:",
            "  WHOAMI / ABOUT   Developer profile, degree, location & role focus",
            "  SKILLS / STACK   Categorized technical stack (same as macOS Terminal)",
            "  PROJECTS         List all curated projects with GitHub & live links",
            "  PROJECT <name>   Inspect full architecture & features of one project",
            "  EXPERIENCE       Internships, freelance work, education & achievements",
            "  ACHIEVEMENTS     Hackathons, IEEE membership, certifications & leadership",
            "  GITHUB           GitHub profile + live synced public repositories",
            "  SOCIALS/CONTACT  GitHub, LinkedIn, Instagram, LeetCode & direct email",
            "",
            "OS GUIDE & LAUNCHER:",
            "  GUIDE            Complete Windows 95 portfolio walkthrough & shortcuts",
            "  APPS / GAMES     List all desktop apps & playable retro games",
            "  OPEN <app>       Launch any app (e.g. OPEN NOTEPAD, OPEN SNAKE, OPEN MAIL)",
            "  MACOS            Restart cleanly into Apple macOS (Dual-Boot Switch)",
            "",
            "DOS UTILITIES:",
            "  DIR / LS         Browse C:\\Users\\Pruthvi files | CD <dir> | TYPE <file>",
            "  MKDIR / VER / DATE / TIME / COLOR [0-F] / CLS / EXIT",
          ].join("\n"),
        });
        break;

      case "guide":
      case "manual":
      case "tutorial":
        nextEntries.push({ output: GUIDE_TEXT });
        break;

      case "cls":
      case "clear":
        setHistory([]);
        setInput("");
        return;

      case "whoami":
      case "about":
      case "bio":
        nextEntries.push({
          kind: "header",
          output: `${PROFILE.name} — ${PROFILE.title}`,
        });
        nextEntries.push({
          output: [
            `Education:   ${PROFILE.educationShort} (East Point College of Engineering & Technology)`,
            `Location:    ${PROFILE.city}`,
            `Focus:       ${PROFILE.specialization}`,
            `Status:      ${PROFILE.availability}`,
            "",
            PROFILE.summary,
          ].join("\n"),
        });
        break;

      case "skills":
      case "stack":
        nextEntries.push({
          kind: "header",
          output: `Technical Stack (${SKILL_GROUPS.length} Domains)`,
        });
        nextEntries.push({
          output: SKILL_GROUPS.map(
            (g) =>
              `[${g.category}]\n  Skills: ${g.items.join(", ")}\n  Focus:  ${g.prose}`,
          ).join("\n\n"),
        });
        break;

      case "projects":
        nextEntries.push({
          kind: "header",
          output: `Curated Projects (${PROJECTS.length}) — type PROJECT <name> for details`,
        });
        nextEntries.push({
          output: PROJECTS.map(
            (p, idx) =>
              `${idx + 1}. ${p.featured ? "[FEATURED] " : "[MORE]     "}${p.name}\n   Stack: ${p.tech.slice(0, 6).join(", ")}\n   Repo:  ${p.githubUrl}${p.liveUrl ? `\n   Live:  ${p.liveUrl}` : ""}`,
          ).join("\n\n"),
        });
        break;

      case "project": {
        if (!restParams) {
          nextEntries.push({
            output: `Usage: PROJECT <name>\nAvailable: ${PROJECTS.map((p) => p.id).join(", ")}`,
          });
          break;
        }
        const q = restParams.toLowerCase();
        const found = PROJECTS.find(
          (p) =>
            p.id.toLowerCase().includes(q) ||
            p.name.toLowerCase().includes(q) ||
            p.repoName.toLowerCase().includes(q),
        );
        if (!found) {
          nextEntries.push({
            output: `Project '${restParams}' not found.\nTry: ${PROJECTS.map((p) => p.id).join(", ")}`,
          });
          break;
        }
        nextEntries.push({ kind: "header", output: found.name });
        nextEntries.push({
          output: [
            `Category: ${found.category}`,
            `Tagline:  ${found.tagline}`,
            "",
            `Problem Solved:\n  ${found.problemSolved}`,
            "",
            "Key Features:",
            ...found.features.map((f) => `  * ${f}`),
            "",
            `Tech Stack: ${found.tech.join(", ")}`,
            `GitHub:     ${found.githubUrl}`,
            ...(found.liveUrl ? [`Live URL:   ${found.liveUrl}`] : []),
          ].join("\n"),
        });
        break;
      }

      case "experience":
      case "education":
        nextEntries.push({
          kind: "header",
          output: "Experience, Education & Achievements",
        });
        nextEntries.push({
          output: [
            ...EXPERIENCES.map(
              (e) =>
                `* ${e.role} @ ${e.organization} (${e.period} | ${e.location})\n${e.highlights.map((h) => `  - ${h}`).join("\n")}`,
            ),
            "",
            "EDUCATION:",
            ...EDUCATION.map(
              (ed) => `* ${ed.degree} — ${ed.institution} (${ed.period})`,
            ),
            "",
            "ACHIEVEMENTS:",
            ...ACHIEVEMENTS.map((a) => `* ${a.title}: ${a.detail}`),
          ].join("\n"),
        });
        break;

      case "achievements":
        nextEntries.push({ kind: "header", output: "Achievements & Leadership" });
        nextEntries.push({
          output: ACHIEVEMENTS.map(
            (a) => `* ${a.title}\n  ${a.detail}`,
          ).join("\n\n"),
        });
        break;

      case "github":
      case "repos":
        nextEntries.push({
          kind: "header",
          output: `GitHub Live Feed (@${PROFILE.githubUsername})`,
        });
        nextEntries.push({
          output: [
            `Profile: ${PROFILE.githubUrl}`,
            ...(reposLoading ? ["Fetching additional live public repos..."] : []),
            ...(reposError ? [`Note: ${reposError}`] : []),
            "",
            "Featured Repositories:",
            ...PROJECTS.map((p) => `  * ${p.repoName} -> ${p.githubUrl}`),
            ...(repos.length > 0
              ? [
                  "",
                  "Additional Public Repositories:",
                  ...repos.map(
                    (r) =>
                      `  * ${r.name} (${r.language ?? "N/A"}) — updated ${formatRepoDate(r.updated_at)} -> ${r.html_url}`,
                  ),
                ]
              : []),
          ].join("\n"),
        });
        break;

      case "socials":
      case "contact":
      case "leetcode":
        nextEntries.push({ kind: "header", output: "Developer Links & Contact" });
        nextEntries.push({
          output: [
            `GitHub:    ${PROFILE.githubUrl}`,
            `LinkedIn:  ${PROFILE.linkedinUrl}`,
            `Instagram: ${PROFILE.instagramUrl} (@${PROFILE.instagramHandle})`,
            `LeetCode:  ${PROFILE.leetcodeUrl} (${PROFILE.leetcodeHandle})`,
            `Email:     ${PROFILE.email}`,
            "",
            'Tip: Run "OPEN MAIL" to send Pruthvi a direct email right from this site.',
          ].join("\n"),
        });
        break;

      case "apps":
      case "games":
        nextEntries.push({
          kind: "header",
          output: "Installed Windows 95 Applications & Games",
        });
        nextEntries.push({
          output: [
            "PORTFOLIO & TOOLS (launch with OPEN <name>):",
            "  about, mycomputer, resume, project, system properties,",
            "  notepad, mail, spotify, winamp, paint, ie, msn",
            "",
            "RETRO GAMES:",
            "  snake, chess, solitaire, minesweeper, doom",
            "",
            "SYSTEM SWITCH:",
            "  macos  -> Open 'Switch Operating System' dialog to boot Apple macOS",
          ].join("\n"),
        });
        break;

      case "macos":
        if (handleShow) {
          handleShow("Apple macOS");
          nextEntries.push({
            output: "Opening PTHx OS Apple macOS switch confirmation...",
          });
        }
        break;

      case "open": {
        const key = restParams.toLowerCase();
        const match = LAUNCHABLE_APPS[key];
        if (!key || !match) {
          nextEntries.push({
            output: `Usage: OPEN <app>\nExamples: OPEN NOTEPAD, OPEN SPOTIFY, OPEN RESUME, OPEN SNAKE, OPEN MAIL\nType APPS to see all launchable apps.`,
          });
        } else if (handleShow) {
          handleShow(match.target);
          nextEntries.push({ output: `Launching ${match.label}...` });
        }
        break;
      }

      case "ver":
        nextEntries.push({
          output: `Microsoft(R) MS-DOS(R) Version 6.22 / Windows 95 [4.00.950]\nWorkstation: PTHx OS · Personalized for ${PROFILE.name}`,
        });
        break;

      case "date":
        nextEntries.push({
          output: `Current date is ${new Date().toLocaleDateString()}`,
        });
        break;

      case "time":
        nextEntries.push({
          output: `Current time is ${new Date().toLocaleTimeString()}`,
        });
        break;

      case "echo":
        nextEntries.push({ output: restParams });
        break;

      case "exit":
        setTerminalExpand((prev) => ({ ...prev, hide: true, show: false }));
        deleteTap("Terminal");
        return;

      case "dir":
      case "ls": {
        const dir = getDirFromPath(cwd);
        if (dir) {
          const lines = Object.keys(dir).map((name) => {
            const isDir = dir[name].type === "dir";
            return `        ${isDir ? "<DIR>    " : "         "} ${name}`;
          });
          nextEntries.push({
            output: [
              ` Volume in drive C is PTHX`,
              ` Directory of ${cwd.join("\\")}`,
              "",
              ...lines,
              `        ${Object.keys(dir).length} file(s)`,
            ].join("\n"),
          });
        } else {
          nextEntries.push({ output: "Error reading directory." });
        }
        break;
      }

      case "cd":
        if (!param) {
          nextEntries.push({ output: getPrompt() });
        } else if (param === "..") {
          if (cwd.length > 1) {
            setCwd((prev) => prev.slice(0, -1));
          }
        } else {
          const currentDir = getDirFromPath(cwd);
          const matchedKey = currentDir
            ? Object.keys(currentDir).find(
                (k) => k.toLowerCase() === param.toLowerCase(),
              )
            : null;
          if (matchedKey && currentDir[matchedKey].type === "dir") {
            setCwd((prev) => [...prev, matchedKey]);
          } else {
            nextEntries.push({
              output: "The system cannot find the path specified.",
            });
          }
        }
        break;

      case "mkdir":
      case "md":
        if (!param) {
          nextEntries.push({ output: "The syntax of the command is incorrect." });
        } else {
          const currentDir = getDirFromPath(cwd);
          if (currentDir) {
            if (currentDir[param]) {
              nextEntries.push({
                output: "A subdirectory or file already exists.",
              });
            } else {
              currentDir[param] = { type: "dir", children: {} };
            }
          }
        }
        break;

      case "type":
      case "cat": {
        if (!param) {
          nextEntries.push({ output: "The syntax of the command is incorrect." });
        } else {
          const currentDir = getDirFromPath(cwd);
          const matchedKey = currentDir
            ? Object.keys(currentDir).find(
                (k) => k.toLowerCase() === param.toLowerCase(),
              )
            : null;
          if (matchedKey && currentDir[matchedKey].type === "file") {
            nextEntries.push({ output: currentDir[matchedKey].content });
          } else {
            nextEntries.push({ output: `File not found - ${param}` });
          }
        }
        break;
      }

      case "matrix":
        setCrtTheme((prev) => (prev === "green" ? "amber" : "green"));
        setTextColorOverride("");
        nextEntries.push({ output: "Phosphor CRT display mode updated." });
        break;

      case "color": {
        const attr = param ? param.toLowerCase() : "";
        const colorMap = {
          "2": "#3eff6e",
          a: "#3eff6e",
          "6": "#ffb833",
          e: "#fde68a",
          "7": "#e5e5e5",
          f: "#ffffff",
          "9": "#60a5fa",
          c: "#f87171",
        };
        if (!attr) {
          setTextColorOverride("");
          setCrtTheme("green");
        } else if (colorMap[attr]) {
          setTextColorOverride(colorMap[attr]);
        } else {
          nextEntries.push({ output: "Invalid color attribute (try 2, 6, 7, 9, A, E)." });
        }
        break;
      }

      default:
        nextEntries.push({
          output: `Bad command or file name: '${command}'.\nType GUIDE for OS walkthrough or HELP for supported commands.`,
        });
    }

    setHistory((prev) => [...prev, ...nextEntries]);
    setInput("");
  };

  const onKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      executeCommand(input);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (cmdHistory.length === 0) return;
      const nextIdx = Math.min(cmdHistIdx + 1, cmdHistory.length - 1);
      setCmdHistIdx(nextIdx);
      setInput(cmdHistory[nextIdx] || "");
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      const nextIdx = Math.max(cmdHistIdx - 1, -1);
      setCmdHistIdx(nextIdx);
      setInput(nextIdx === -1 ? "" : cmdHistory[nextIdx] || "");
    } else if (e.key === "Tab") {
      e.preventDefault();
      const val = input.trim().toLowerCase();
      if (!val) return;
      const match = KNOWN_COMMANDS.find((c) => c.startsWith(val));
      if (match) setInput(match);
    }
  };

  function handleExpandStateToggle() {
    setTerminalExpand((prevState) => {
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

  const themeClass =
    crtTheme === "amber"
      ? "theme-amber"
      : crtTheme === "classic"
        ? "theme-classic"
        : "";

  return (
    <Draggable
      handle=".folder_dragbar_terminal"
      bounds={{ top: 0 }}
      defaultPosition={{
        x: window.innerWidth <= 500 ? 5 : 140,
        y: window.innerWidth <= 500 ? 48 : 110,
      }}
      disabled={TerminalExpand.expand}
      onStart={() => handleSetFocusItemTrue("Terminal")}
      onStop={(e, data) => {
        setTerminalExpand((prev) => ({ ...prev, x: data.x, y: data.y }));
      }}
    >
      <div
        className="folder_folder_terminal"
        style={
          TerminalExpand.expand
            ? inlineStyleExpand("Terminal")
            : inlineStyle("Terminal")
        }
        onClick={() => {
          handleSetFocusItemTrue("Terminal");
          handleTerminalClick();
        }}
      >
        <div
          className="folder_dragbar_terminal"
          style={{ background: TerminalExpand.focusItem ? themeDragBar : "#757579" }}
          onDoubleClick={handleExpandStateToggle}
        >
          <div className="folder_barname_terminal">
            <img
              src={terminalIcon}
              alt="MS-DOS Prompt"
              style={{ width: "16px", height: "16px" }}
              onError={(e) => {
                e.currentTarget.src = defaultIcon;
              }}
            />
            <span>MS-DOS Prompt — PTHx Terminal</span>
          </div>
          <div className="terminal_barbtn">
            <div
              onClick={(e) => {
                e.stopPropagation();
                setTerminalExpand((prev) => ({
                  ...prev,
                  hide: true,
                  startActive: false,
                }));
                playWindowMinimize();
              }}
            >
              <span className="dash"></span>
            </div>
            <div
              onClick={(e) => {
                e.stopPropagation();
                handleExpandStateToggle();
              }}
            >
              <div className={`expand ${TerminalExpand.expand ? "full" : ""}`} />
            </div>
            <div
              onClick={(e) => {
                e.stopPropagation();
                setTerminalExpand((prev) => ({
                  ...prev,
                  hide: true,
                  show: false,
                }));
                deleteTap("Terminal");
              }}
            >
              <span className="x">×</span>
            </div>
          </div>
        </div>

        {/* Clickable DOS Command Toolbar + Phosphor CRT switcher */}
        <div className="terminal_quickbar" onClick={(e) => e.stopPropagation()}>
          <select
            aria-label="CRT phosphor theme"
            value={crtTheme}
            onChange={(e) => {
              setCrtTheme(e.target.value);
              setTextColorOverride("");
            }}
            style={{ fontSize: "11px", height: "20px", marginRight: "4px" }}
          >
            <option value="green">Green CRT</option>
            <option value="amber">Amber CRT</option>
            <option value="classic">Classic DOS</option>
          </select>

          {QUICK_COMMANDS.map((item) => (
            <button
              key={item.cmd}
              type="button"
              className="terminal_quick_btn"
              onClick={() => {
                executeCommand(item.cmd);
                if (!isTouchDevice) inputRef.current?.focus();
              }}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Vintage Monitor Bezel & Glowing Phosphor CRT Glass */}
        <div className="terminal_crt_bezel">
          <div className="terminal_crt_housing">
            <div
              className={`terminal_content ${themeClass}`}
              style={textColorOverride ? { color: textColorOverride } : undefined}
            >
              {history.map((line, i) => (
                <div key={i} className="terminal_line">
                  {line.command && (
                    <span className="terminal_prompt">{line.command}</span>
                  )}
                  {line.input && <span>{line.input}</span>}
                  {line.output !== undefined && line.output !== "" && (
                    <div
                      className={`terminal_output_block ${
                        line.kind === "header" ? "terminal_output_header" : ""
                      }`}
                    >
                      {renderTextWithLinks(line.output)}
                    </div>
                  )}
                </div>
              ))}

              <div className="terminal_input_line">
                <span className="terminal_prompt">{getPrompt()}</span>
                <div className="terminal_input_shell">
                  <input
                    ref={inputRef}
                    type="text"
                    aria-label="MS-DOS command input"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={onKeyDown}
                    className="terminal_input"
                    autoFocus={!isTouchDevice}
                    autoComplete="off"
                    spellCheck="false"
                  />
                  <div className="terminal_cursor_measure" aria-hidden="true">
                    <span className="terminal_cursor_ghost">{input}</span>
                    <span className="terminal_block_cursor">█_</span>
                  </div>
                </div>
              </div>
              <div ref={bottomRef} />
            </div>
          </div>

          <div className="terminal_crt_bezel_footer">
            <span>IBM/MS-DOS CRT · Type GUIDE or click a toolbar command</span>
            <div className="terminal_crt_led_wrap">
              <span>POWER</span>
              <span className="terminal_crt_led" aria-hidden="true" />
            </div>
          </div>
        </div>
      </div>
    </Draggable>
  );
};

export default Terminal;
