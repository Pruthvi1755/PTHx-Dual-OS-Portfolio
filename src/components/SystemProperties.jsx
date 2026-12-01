import React, { useContext, useState } from "react";
import Draggable from "./system/WindowDraggable";
import UseContext from "../Context";
import pcIcon from "../assets/pc.png";
import win95Logo from "../assets/95icon.png";
import { useSounds } from "../hooks/useSounds";
import { PROFILE, SKILL_GROUPS } from "../data/profile";
import { TelemetryOptInControl } from "../shared/TelemetryOptInControl";
import "../css/MyBioFolder.css";

const TABS = [
  { id: "general", label: "General" },
  { id: "devices", label: "Device Manager" },
  { id: "profiles", label: "Hardware Profiles" },
  { id: "performance", label: "Performance" },
];

export default function SystemProperties() {
  const { playDing } = useSounds();
  const {
    themeDragBar,
    SystemPropertiesExpand,
    setSystemPropertiesExpand,
    handleSetFocusItemTrue,
    inlineStyleExpand,
    inlineStyle,
    deleteTap,
    isTouchDevice,
  } = useContext(UseContext);

  const [activeTab, setActiveTab] = useState("general");
  const [selectedProfile, setSelectedProfile] = useState(
    "Original Configuration (Python Backend & Full-Stack)"
  );
  const [helpTip, setHelpTip] = useState(false);

  function handleClose() {
    setHelpTip(false);
    setActiveTab("general");
    deleteTap("System Properties");
  }

  function handleDragStop(_event, data) {
    setSystemPropertiesExpand((prev) => ({
      ...prev,
      x: data.x,
      y: data.y,
    }));
  }

  return (
    <Draggable
      axis="both"
      handle=".sysprop_dragbar"
      grid={[1, 1]}
      scale={1}
      disabled={SystemPropertiesExpand.expand}
      bounds={{ top: 0 }}
      defaultPosition={{
        x: window.innerWidth <= 500 ? 8 : 180,
        y: window.innerWidth <= 500 ? 30 : 70,
      }}
      onStop={handleDragStop}
      onStart={() => handleSetFocusItemTrue("System Properties")}
    >
      <div
        className="bio_folder"
        onClick={(e) => {
          e.stopPropagation();
          handleSetFocusItemTrue("System Properties");
        }}
        style={{
          ...(SystemPropertiesExpand.expand
            ? inlineStyleExpand("System Properties")
            : inlineStyle("System Properties")),
          width: SystemPropertiesExpand.expand
            ? undefined
            : window.innerWidth <= 500
              ? "calc(100vw - 16px)"
              : "430px",
          height: SystemPropertiesExpand.expand ? undefined : "485px",
          background: "#c0c0c0",
        }}
      >
        {/* Title bar matching System Properties screenshot */}
        <div
          className="folder_dragbar sysprop_dragbar"
          style={{
            background: SystemPropertiesExpand.focusItem ? themeDragBar : "#757579",
          }}
        >
          <div className="bio_barname">
            <img src={pcIcon} alt="System Properties" />
            <span>System Properties</span>
          </div>
          <div className="bio_barbtn">
            <div
              title="Help"
              onClick={
                !isTouchDevice
                  ? (e) => {
                      e.stopPropagation();
                      playDing?.();
                      setHelpTip((prev) => !prev);
                    }
                  : undefined
              }
              onTouchEnd={(e) => {
                e.stopPropagation();
                setHelpTip((prev) => !prev);
              }}
            >
              <p
                style={{
                  fontWeight: "bold",
                  fontSize: "12px",
                  lineHeight: "14px",
                  textAlign: "center",
                  margin: 0,
                  color: "#000",
                }}
              >
                ?
              </p>
            </div>
            <div>
              <p
                className="x"
                onClick={!isTouchDevice ? handleClose : undefined}
                onTouchEnd={handleClose}
              >
                ×
              </p>
            </div>
          </div>
        </div>

        {/* Classic Win95 Property Sheet Tabs */}
        <div
          className="file_tap_container-bio"
          style={{
            marginTop: "10px",
            marginLeft: "8px",
            flexWrap: "nowrap",
          }}
        >
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <p
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  fontSize: window.innerWidth <= 500 ? "11px" : "12px",
                  padding: window.innerWidth <= 500 ? "2px 6px" : "3px 8px",
                  background: "#c0c0c0",
                  marginBottom: 0,
                  ...(active
                    ? {
                        bottom: "2px",
                        outline: "1px dotted black",
                        outlineOffset: "-4px",
                        borderBottomColor: "#c0c0c0",
                        zIndex: 3,
                        fontWeight: "bold",
                      }
                    : {}),
                }}
              >
                {tab.label}
              </p>
            );
          })}
        </div>

        {/* Property Sheet Inner Container */}
        <div
          style={{
            position: "relative",
            top: "-2px",
            margin: "0 8px",
            height: "calc(100% - 102px)",
            padding: "16px 14px",
            boxSizing: "border-box",
            background: "#c0c0c0",
            border: "2px solid",
            borderColor: "#ffffff #404040 #404040 #ffffff",
            boxShadow: "inset -1px -1px 0 #808080",
            overflowY: "auto",
            color: "#000000",
            fontSize: "12px",
            lineHeight: 1.45,
          }}
        >
          {helpTip && (
            <div
              style={{
                marginBottom: "10px",
                padding: "6px 8px",
                background: "#ffffe1",
                border: "1px solid #000",
                fontSize: "11px",
              }}
            >
              Displays hardware and software developer profile details for{" "}
              <strong>{PROFILE.name}</strong>.
            </div>
          )}

          {activeTab === "general" && (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: window.innerWidth <= 420 ? "1fr" : "150px 1fr",
                gap: "16px",
                alignItems: "start",
                paddingTop: "6px",
              }}
            >
              {/* Classic Win95 CRT Monitor Illustration */}
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  marginTop: "6px",
                }}
              >
                <div
                  style={{
                    width: "128px",
                    height: "102px",
                    padding: "10px",
                    boxSizing: "border-box",
                    background: "#d4d0c8",
                    border: "2px solid",
                    borderColor: "#ffffff #404040 #404040 #ffffff",
                    boxShadow: "inset 1px 1px 0 #dfdfdf, inset -1px -1px 0 #808080",
                    position: "relative",
                  }}
                >
                  <div
                    style={{
                      width: "100%",
                      height: "100%",
                      background: "#008080",
                      border: "2px solid",
                      borderColor: "#404040 #ffffff #ffffff #404040",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <img
                      src={win95Logo}
                      alt="Windows 95"
                      style={{ width: "54px", height: "54px", objectFit: "contain" }}
                    />
                  </div>
                  <div
                    style={{
                      position: "absolute",
                      right: "10px",
                      bottom: "3px",
                      width: "6px",
                      height: "4px",
                      background: "#00ff00",
                      border: "1px solid #404040",
                    }}
                  />
                </div>
                <div
                  style={{
                    width: "44px",
                    height: "8px",
                    background: "#a0a0a0",
                    borderLeft: "1px solid #fff",
                    borderRight: "1px solid #404040",
                  }}
                />
                <div
                  style={{
                    width: "86px",
                    height: "8px",
                    background: "#d4d0c8",
                    border: "2px solid",
                    borderColor: "#ffffff #404040 #404040 #ffffff",
                  }}
                />
              </div>

              {/* Right Column Details matching Win95 System Properties */}
              <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                <div>
                  <div style={{ marginBottom: "2px" }}>System:</div>
                  <div style={{ paddingLeft: "18px" }}>
                    <div>Microsoft Windows 95</div>
                    <div>4.00.950 C</div>
                    <div>IE 5 5.00.3314.2101</div>
                  </div>
                </div>

                <div>
                  <div style={{ marginBottom: "2px" }}>Registered to:</div>
                  <div style={{ paddingLeft: "18px" }}>
                    <div>{PROFILE.name}</div>
                    <div>{PROFILE.githubUsername}-OEM-202605-BE-CSE</div>
                    <div style={{ fontSize: "11px", color: "#222" }}>{PROFILE.city}</div>
                  </div>
                </div>

                <div style={{ marginTop: "8px" }}>
                  <div style={{ marginBottom: "2px" }}>Computer:</div>
                  <div style={{ paddingLeft: "18px" }}>
                    <div>Pentium Pro(r)</div>
                    <div>64.0MB RAM</div>
                    <div style={{ marginTop: "4px", fontSize: "11px", color: "#000080" }}>
                      {PROFILE.specialization}
                    </div>
                  </div>
                </div>

                <TelemetryOptInControl variant="win95" compact />
              </div>
            </div>
          )}

          {activeTab === "devices" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              <p style={{ margin: 0 }}>
                Installed engineering stack &amp; runtime modules for{" "}
                <strong>{PROFILE.shortName}</strong>:
              </p>
              <div
                style={{
                  background: "#ffffff",
                  border: "2px solid",
                  borderColor: "#808080 #ffffff #ffffff #808080",
                  padding: "8px",
                  maxHeight: "295px",
                  overflowY: "auto",
                }}
              >
                <div style={{ fontWeight: "bold", marginBottom: "6px" }}>
                  Computer — {PROFILE.name} ({PROFILE.title})
                </div>
                {SKILL_GROUPS.map((group) => (
                  <div key={group.category} style={{ marginLeft: "14px", marginBottom: "8px" }}>
                    <div style={{ fontWeight: "bold" }}>[+] {group.category}</div>
                    <div style={{ marginLeft: "16px", color: "#222" }}>
                      {group.items.join(" • ")}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "profiles" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              <p style={{ margin: 0 }}>
                You can set up a different hardware &amp; career configuration profile below:
              </p>
              <div
                style={{
                  background: "#ffffff",
                  border: "2px solid",
                  borderColor: "#808080 #ffffff #ffffff #808080",
                  minHeight: "150px",
                  padding: "4px",
                }}
              >
                {[
                  "Original Configuration (Python Backend & Full-Stack)",
                  "Data Analyst & BI Dashboard Configuration",
                  "QSpiders Campus Connect Internship Environment",
                ].map((profileItem) => {
                  const selected = selectedProfile === profileItem;
                  return (
                    <div
                      key={profileItem}
                      onClick={() => setSelectedProfile(profileItem)}
                      style={{
                        padding: "4px 6px",
                        cursor: "pointer",
                        background: selected ? "#000080" : "transparent",
                        color: selected ? "#ffffff" : "#000000",
                      }}
                    >
                      {profileItem}
                    </div>
                  );
                })}
              </div>
              <p style={{ margin: 0, fontSize: "11px" }}>
                <strong>Selected:</strong> {selectedProfile}
              </p>
              <p style={{ margin: 0, fontSize: "11px" }}>
                <strong>Status:</strong> {PROFILE.availability}
              </p>
            </div>
          )}

          {activeTab === "performance" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              <fieldset
                style={{
                  border: "2px groove #ffffff",
                  padding: "10px",
                  margin: 0,
                }}
              >
                <legend style={{ fontWeight: "bold", padding: "0 4px" }}>
                  Performance status
                </legend>
                <div style={{ display: "grid", gridTemplateColumns: "155px 1fr", gap: "6px" }}>
                  <span>Memory:</span>
                  <span>64.0 MB of RAM (Portfolio OS)</span>
                  <span>System Resources:</span>
                  <span>92% free</span>
                  <span>File System:</span>
                  <span>32-bit (Cached GitHub &amp; LocalStorage)</span>
                  <span>Virtual Memory:</span>
                  <span>32-bit</span>
                  <span>API Engine:</span>
                  <span>FastAPI + PostgreSQL + SQLAlchemy ready</span>
                </div>
                <p style={{ margin: "12px 0 0", fontWeight: "bold" }}>
                  Your system is configured for optimal performance.
                </p>
              </fieldset>
            </div>
          )}
        </div>

        {/* Bottom OK / Cancel matching Win95 */}
        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            gap: "8px",
            padding: "8px",
          }}
        >
          <button
            type="button"
            onClick={handleClose}
            style={{
              minWidth: "74px",
              padding: "3px 12px",
              fontSize: "12px",
              cursor: "pointer",
              background: "#c0c0c0",
              border: "2px solid",
              borderColor: "#ffffff #404040 #404040 #ffffff",
              outline: "1px dotted #000",
              outlineOffset: "-4px",
            }}
          >
            OK
          </button>
          <button
            type="button"
            onClick={handleClose}
            style={{
              minWidth: "74px",
              padding: "3px 12px",
              fontSize: "12px",
              cursor: "pointer",
              background: "#c0c0c0",
              border: "2px solid",
              borderColor: "#ffffff #404040 #404040 #ffffff",
            }}
          >
            Cancel
          </button>
        </div>
      </div>
    </Draggable>
  );
}
