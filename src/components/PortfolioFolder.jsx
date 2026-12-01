import UseContext from "../Context";
import React, { Fragment, useContext, useRef } from "react";
import Draggable from "./system/WindowDraggable";
import { motion } from "framer-motion";
import folderIcon from "../assets/regFolder.png";
import "../css/ResumeFolder.css";
import { useSounds } from "../hooks/useSounds";

function PortfolioFolder() {
  const iconRefs = useRef([]);
  const { playWindowMaximize, playWindowMinimize } = useSounds();

  const {
    setCurrentRightClickFolder,
    refBeingClicked,
    handleMobileLongPress,
    setRightClickIcon,
    setIconBeingRightClicked,
    timerRef,
    iconContainerSize,
    iconImgSize,
    iconTextSize,
    iconScreenSize,
    key,
    dragging,
    handleOnDrag,
    handleDrop,
    PortfolioFolderRef,
    dropTargetFolder,
    setDropTargetFolder,
    imageMapping,
    desktopIcon,
    minimizeWindow,
    themeDragBar,
    PortfolioExpand,
    setPortfolioExpand,
    lastTapTime,
    setLastTapTime,
    isTouchDevice,
    handleShowMobile,
    handleShow,
    handleSetFocusItemTrue,
    inlineStyleExpand,
    inlineStyle,
    iconFocusIcon,
    deleteTap,
  } = useContext(UseContext);

  function handleDragStop(event, data) {
    setPortfolioExpand((prev) => ({
      ...prev,
      x: data.x,
      y: data.y,
    }));
  }

  function handleExpandStateToggle() {
    setPortfolioExpand((prevState) => {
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

  const folderIcons = desktopIcon.filter((icon) => icon.folderId === "Portfolio");
  const hasPortfolioHtml = folderIcons.some((icon) => icon.name === "Portfolio.html");
  const mergedIcons = hasPortfolioHtml
    ? folderIcons
    : [
        {
          name: "Portfolio.html",
          pic: "Internet Explorer",
          folderId: "Portfolio",
          size: 24,
          type: ".exe",
          x: 20,
          y: 20,
          focus: false,
        },
        ...folderIcons,
      ];

  return (
    <Draggable
      axis="both"
      handle={".folder_dragbar"}
      grid={[1, 1]}
      scale={1}
      disabled={PortfolioExpand.expand}
      bounds={{ top: 0 }}
      defaultPosition={{
        x: window.innerWidth <= 500 ? 28 : 96,
        y: window.innerWidth <= 500 ? 40 : 96,
      }}
      onStop={(event, data) => {
        handleDragStop(event, data);
      }}
      onStart={() => {
        handleSetFocusItemTrue("Portfolio");
      }}
    >
      <motion.div
        onContextMenu={() => setCurrentRightClickFolder("Portfolio")}
        onTouchStart={() => setCurrentRightClickFolder("Portfolio")}
        ref={PortfolioFolderRef}
        className="folder_folder"
        onClick={(e) => {
          e.stopPropagation();
          handleSetFocusItemTrue("Portfolio");
        }}
        style={{
          ...(PortfolioExpand.expand
            ? inlineStyleExpand("Portfolio")
            : inlineStyle("Portfolio")),
          overflow: dragging ? "" : "hidden",
        }}
      >
        <div
          className="folder_dragbar"
          onDoubleClick={handleExpandStateToggle}
          onTouchStart={handleExpandStateToggleMobile}
          style={{
            background: PortfolioExpand.focusItem ? themeDragBar : "#757579",
          }}
        >
          <div className="folder_barname">
            <img src={folderIcon} alt="Portfolio" />
            <span>Portfolio</span>
          </div>
          <div className="folder_barbtn">
            <div
              onClick={
                !isTouchDevice
                  ? (e) => {
                      e.stopPropagation();
                      playWindowMinimize();
                      minimizeWindow(setPortfolioExpand);
                    }
                  : undefined
              }
              onTouchEnd={(e) => {
                e.stopPropagation();
                playWindowMinimize();
                minimizeWindow(setPortfolioExpand);
              }}
              onTouchStart={(e) => e.stopPropagation()}
            >
              <p className="dash"></p>
            </div>
            <div
              onClick={!isTouchDevice ? handleExpandStateToggle : undefined}
              onTouchEnd={handleExpandStateToggleMobile}
            >
              <motion.div
                className={`expand ${PortfolioExpand.expand ? "full" : ""}`}
              />
              {PortfolioExpand.expand ? <div className="expand_2"></div> : null}
            </div>
            <div>
              <p
                className="x"
                onClick={!isTouchDevice ? () => deleteTap("Portfolio") : undefined}
                onTouchEnd={() => deleteTap("Portfolio")}
              >
                ×
              </p>
            </div>
          </div>
        </div>

        <div className="file_edit_container">
          <p>
            File<span style={{ left: "-23px" }}>_</span>
          </p>
          <p>
            Edit<span style={{ left: "-24px" }}>_</span>
          </p>
          <p>
            View<span style={{ left: "-32px" }}>_</span>
          </p>
          <p>
            Help<span style={{ left: "-30px" }}>_</span>
          </p>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "6px",
            padding: "4px 6px",
            background: "#c5c4c4",
            borderTop: "1px solid #fff",
            borderBottom: "1px solid #808080",
            fontSize: "12px",
          }}
        >
          <button
            type="button"
            onClick={() => handleShow("Portfolio.html")}
            style={{
              padding: "2px 8px",
              fontSize: "12px",
              cursor: "pointer",
              background: "#c5c4c4",
              border: "2px solid",
              borderColor: "#fff #000 #000 #fff",
              fontWeight: "bold",
            }}
          >
            Open Portfolio.html in Browser
          </button>
        </div>

        <div
          className="folder_content"
          onClick={() => iconFocusIcon("")}
          style={{
            height: PortfolioExpand.expand
              ? "calc(100svh - 156px)"
              : "calc(100% - 108px)",
            overflow: dragging ? "" : "hidden",
          }}
        >
          <div className="parent_item_container" key={key}>
            <div
              className="item_container"
              style={{ position: dragging ? "absolute" : "" }}
              onClick={(e) => {
                e.stopPropagation();
                iconFocusIcon("");
                handleSetFocusItemTrue("Portfolio");
              }}
            >
              {mergedIcons.map((icon) => (
                <Fragment key={icon.name}>
                  <Draggable
                    axis="both"
                    handle={".icon"}
                    grid={[10, 10]}
                    scale={1}
                    bounds={false}
                    onStart={() => {
                      setDropTargetFolder("");
                      handleSetFocusItemTrue("Portfolio");
                    }}
                    onDrag={handleOnDrag(icon.name, iconRefs.current[icon.name])}
                    onStop={(e) => {
                      handleDrop(e, icon.name, dropTargetFolder, icon.folderId);
                      clearTimeout(timerRef.current);
                    }}
                    key={key}
                  >
                    <div
                      className="icon"
                      key={icon.name}
                      style={iconContainerSize(iconScreenSize)}
                      ref={(el) => (iconRefs.current[icon.name] = el)}
                      onContextMenu={() => {
                        setRightClickIcon(true);
                        iconFocusIcon(icon.name);
                        setIconBeingRightClicked(icon);
                        refBeingClicked.current = iconRefs.current[icon.name];
                      }}
                      onDoubleClick={() => handleShow(icon.name)}
                      onClick={
                        !isTouchDevice
                          ? (e) => {
                              iconFocusIcon(icon.name);
                              e.stopPropagation();
                            }
                          : undefined
                      }
                      onTouchStart={(e) => {
                        e.stopPropagation();
                        handleShowMobile(icon.name);
                        iconFocusIcon(icon.name);
                        handleMobileLongPress(e, icon, "Portfolio");
                        refBeingClicked.current = iconRefs.current[icon.name];
                      }}
                    >
                      <img
                        src={imageMapping(icon.pic)}
                        alt={icon.name}
                        className={icon.focus ? "img_focus" : ""}
                        style={iconImgSize(iconScreenSize)}
                      />
                      <p
                        className={icon.focus ? "p_focus" : "p_normal"}
                        style={iconTextSize(iconScreenSize)}
                      >
                        {icon.name}
                      </p>
                    </div>
                  </Draggable>
                </Fragment>
              ))}
            </div>
          </div>
        </div>

        <div className="btm_bar_container">
          <div className="object_bar">
            <p>
              {mergedIcons.some((icon) => icon.focus)
                ? "1 object(s) selected"
                : `${mergedIcons.length} object(s)`}
            </p>
          </div>
          <div className="size_bar">
            <p>
              {mergedIcons.reduce((sum, icon) => sum + (icon.size || 0), 0)} KB
            </p>
          </div>
        </div>
      </motion.div>
    </Draggable>
  );
}

export default PortfolioFolder;
