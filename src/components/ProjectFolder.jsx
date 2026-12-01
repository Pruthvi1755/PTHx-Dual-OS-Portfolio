import UseContext from '../Context';
import React, { useContext, useEffect, useRef, useState } from 'react';
import Draggable from './system/WindowDraggable';
import Project from '../assets/regFolder.png';
import '../css/ProjectFolder.css';
import { useSounds } from '../hooks/useSounds';
import { fetchGitHubRepos, formatRepoDate, GITHUB_USERNAME } from '../services/github';
import { PROJECTS, findProjectByName } from '../data/projects';

function ProjectFolder() {
  const iconRefs = useRef([]);
  const { playWindowMaximize, playWindowMinimize } = useSounds();
  const [viewMode, setViewMode] = useState('featured');
  const [githubState, setGithubState] = useState({
    loading: false,
    repos: [],
    fromCache: false,
    rateLimited: false,
    error: null,
  });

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
    dragging,
    key,
    setDropTargetFolder,
    dropTargetFolder,
    handleDrop,
    handleOnDrag,
    ProjectFolderRef,
    imageMapping,
    desktopIcon,
    themeDragBar,
    ProjectExpand,
    setProjectExpand,
    lastTapTime,
    setLastTapTime,
    minimizeWindow,
    isTouchDevice,
    handleShow,
    handleShowMobile,
    handleSetFocusItemTrue,
    inlineStyleExpand,
    inlineStyle,
    iconFocusIcon,
    deleteTap,
  } = useContext(UseContext);

  async function loadRepos(forceRefresh = false) {
    setGithubState((prev) => ({ ...prev, loading: true }));
    const result = await fetchGitHubRepos(forceRefresh);
    setGithubState({
      loading: false,
      repos: result.repos || [],
      fromCache: Boolean(result.fromCache),
      rateLimited: Boolean(result.rateLimited),
      error: result.error,
    });
  }

  useEffect(() => {
    if (ProjectExpand.show && viewMode === 'github' && githubState.repos.length === 0 && !githubState.loading) {
      loadRepos(false);
    }
  }, [ProjectExpand.show, viewMode]);

  const projectIcons = desktopIcon.filter((icon) => icon.folderId === 'Project');
  const displayIcons =
    projectIcons.length > 0
      ? projectIcons
      : PROJECTS.map((p, idx) => ({
          name: p.iconName,
          pic: p.iconName,
          folderId: 'Project',
          size: 160,
          type: '.exe',
          x: (idx % 3) * 100 + 20,
          y: Math.floor(idx / 3) * 100 + 20,
          focus: false,
        }));

  function handleDragStop(event, data) {
    const { x, y } = data;
    setProjectExpand((prev) => ({
      ...prev,
      x,
      y,
    }));
  }

  function handleExpandStateToggle() {
    setProjectExpand((prevState) => {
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
      setProjectExpand((prevState) => {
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
    setLastTapTime(now);
  }

  return (
    <Draggable
      axis="both"
      handle=".folder_dragbar-project"
      grid={[1, 1]}
      scale={1}
      disabled={ProjectExpand.expand}
      bounds={{ top: 0 }}
      defaultPosition={{
        x: window.innerWidth <= 500 ? 20 : 40,
        y: window.innerWidth <= 500 ? 40 : 160,
      }}
      onStop={handleDragStop}
      onStart={() => handleSetFocusItemTrue('Project')}
    >
      <div
        onContextMenu={() => setCurrentRightClickFolder('Project')}
        onTouchStart={() => setCurrentRightClickFolder('Project')}
        className="folder_folder-project"
        ref={ProjectFolderRef}
        onClick={(e) => {
          e.stopPropagation();
          handleSetFocusItemTrue('Project');
        }}
        style={{
          ...(
            ProjectExpand.expand
              ? inlineStyleExpand('Project')
              : inlineStyle('Project')
          ),
          overflow: dragging ? '' : 'hidden',
        }}
      >
        <div
          className="folder_dragbar-project"
          onDoubleClick={handleExpandStateToggle}
          onTouchStart={handleExpandStateToggleMobile}
          style={{ background: ProjectExpand.focusItem ? themeDragBar : '#757579' }}
        >
          <div className="folder_barname-project">
            <img src={Project} alt="Project" />
            <span>Project</span>
          </div>
          <div className="folder_barbtn-project">
            <div
              onClick={!isTouchDevice ? (e) => {
                e.stopPropagation();
                playWindowMinimize();
                minimizeWindow(setProjectExpand);
              } : undefined}
              onTouchEnd={(e) => {
                e.stopPropagation();
                playWindowMinimize();
                minimizeWindow(setProjectExpand);
              }}
              onTouchStart={(e) => e.stopPropagation()}
            >
              <span className="dash"></span>
            </div>
            <div
              onClick={!isTouchDevice ? handleExpandStateToggle : undefined}
              onTouchEnd={handleExpandStateToggle}
            >
              <div className={`expand ${ProjectExpand.expand ? 'full' : ''}`} />
            </div>
            <div
              onClick={!isTouchDevice ? () => deleteTap('Project') : undefined}
              onTouchEnd={() => deleteTap('Project')}
            >
              <span className="x">×</span>
            </div>
          </div>
        </div>

        <div className="file_edit_container-project">
          <p>File<span style={{ left: '-23px' }}>_</span></p>
          <p>Edit<span style={{ left: '-24px' }}>_</span></p>
          <p>View<span style={{ left: '-32px' }}>_</span></p>
          <p>Help<span style={{ left: '-30px' }}>_</span></p>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '6px',
            padding: '4px 6px',
            background: '#c5c4c4',
            borderTop: '1px solid #fff',
            borderBottom: '1px solid #808080',
            fontSize: '12px',
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', gap: '4px' }}>
            <button
              type="button"
              onClick={() => setViewMode('featured')}
              style={{
                padding: '2px 8px',
                fontSize: '12px',
                cursor: 'pointer',
                background: viewMode === 'featured' ? '#e3e3e3' : '#c5c4c4',
                border: '2px solid',
                borderColor: viewMode === 'featured' ? '#000 #fff #fff #000' : '#fff #000 #000 #fff',
                fontWeight: viewMode === 'featured' ? 'bold' : 'normal',
              }}
            >
              Featured Projects ({displayIcons.length})
            </button>
            <button
              type="button"
              onClick={() => setViewMode('github')}
              style={{
                padding: '2px 8px',
                fontSize: '12px',
                cursor: 'pointer',
                background: viewMode === 'github' ? '#e3e3e3' : '#c5c4c4',
                border: '2px solid',
                borderColor: viewMode === 'github' ? '#000 #fff #fff #000' : '#fff #000 #000 #fff',
                fontWeight: viewMode === 'github' ? 'bold' : 'normal',
              }}
            >
              GitHub Repos ({GITHUB_USERNAME})
            </button>
          </div>
          {viewMode === 'github' && (
            <button
              type="button"
              onClick={() => loadRepos(true)}
              disabled={githubState.loading}
              style={{
                padding: '2px 8px',
                fontSize: '12px',
                cursor: 'pointer',
                background: '#c5c4c4',
                border: '2px solid',
                borderColor: '#fff #000 #000 #fff',
              }}
            >
              {githubState.loading ? 'Refreshing...' : 'Refresh'}
            </button>
          )}
        </div>

        <div
          className="folder_content-project"
          onClick={() => iconFocusIcon('')}
          style={{
            height: ProjectExpand.expand ? 'calc(100svh - 156px)' : 'calc(100% - 108px)',
            overflow: viewMode === 'github' ? 'auto' : (dragging ? '' : 'auto'),
          }}
        >
          {viewMode === 'featured' ? (
          <div className="parent_container-project" key={key}>
            <div
              className="item_container-project"
              style={{ position: dragging ? 'absolute' : '' }}
              onClick={(e) => {
                e.stopPropagation() 
                iconFocusIcon('');
                handleSetFocusItemTrue('Project');
              }}
            >
              {displayIcons.map((icon) => (
                <Draggable
                  axis="both"
                  handle=".icon"
                  grid={[10, 10]}
                  scale={1}
                  bounds={false}
                  onStart={() => {
                    setDropTargetFolder('');
                    handleSetFocusItemTrue('Project');
                  }}
                  onDrag={handleOnDrag(icon.name, iconRefs.current[icon.name])}
                  onStop={(e) => {
                    handleDrop(e, icon.name, dropTargetFolder, icon.folderId)
                    clearTimeout(timerRef.current)
                  }}
                  key={icon.name}
                >
                  <div
                    className="icon"
                    style={iconContainerSize(iconScreenSize)}
                    ref={(el) => (iconRefs.current[icon.name] = el)}
                    onContextMenu={() => {
                      setRightClickIcon(true);
                      iconFocusIcon(icon.name);
                      setIconBeingRightClicked(icon);
                      refBeingClicked.current = iconRefs.current[icon.name]
                    }}
                    onDoubleClick={() => handleShow(icon.name)}
                    onClick={!isTouchDevice ? (e) => {
                      iconFocusIcon(icon.name);
                      e.stopPropagation();
                    } : undefined}
                    onTouchStart={(e) => {
                      e.stopPropagation();
                      handleShowMobile(icon.name);
                      iconFocusIcon(icon.name);
                      handleMobileLongPress(e, icon);
                      refBeingClicked.current = iconRefs.current[icon.name]
                    }}
                  >
                    <img
                      src={imageMapping(icon.pic)}
                      alt={icon.name}
                      className={icon.focus ? 'img_focus' : ''}
                      style={iconImgSize(iconScreenSize)}
                    />
                    <p
                      className={icon.focus ? 'p_focus' : 'p_normal'}
                      style={iconTextSize(iconScreenSize)}
                    >
                      {icon.name}
                    </p>
                  </div>
                </Draggable>
              ))}
            </div>
          </div>
          ) : (
            <div style={{ padding: '8px', fontSize: '12px', color: '#000', background: '#fff', minHeight: '100%' }}>
              {githubState.error && (
                <div
                  style={{
                    background: '#ffffcc',
                    border: '1px solid #808080',
                    padding: '4px 6px',
                    marginBottom: '6px',
                  }}
                >
                  {githubState.error}
                </div>
              )}
              {githubState.loading && githubState.repos.length === 0 ? (
                <p style={{ padding: '12px' }}>Loading repositories from GitHub ({GITHUB_USERNAME})...</p>
              ) : (
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ background: '#c5c4c4', borderBottom: '2px solid #808080' }}>
                      <th style={{ padding: '4px' }}>Repository</th>
                      <th style={{ padding: '4px' }}>Lang</th>
                      <th style={{ padding: '4px' }}>Stars</th>
                      <th style={{ padding: '4px' }}>Updated</th>
                      <th style={{ padding: '4px' }}>Links</th>
                    </tr>
                  </thead>
                  <tbody>
                    {githubState.repos.map((repo) => {
                      const matched = findProjectByName(repo.name);
                      return (
                        <tr key={repo.id || repo.name} style={{ borderBottom: '1px solid #e0e0e0' }}>
                          <td style={{ padding: '5px 4px', verticalAlign: 'top' }}>
                            <strong>{repo.name}</strong>
                            {repo.description && (
                              <div style={{ fontSize: '11px', color: '#444', marginTop: '2px' }}>
                                {repo.description}
                              </div>
                            )}
                          </td>
                          <td style={{ padding: '5px 4px', verticalAlign: 'top', whiteSpace: 'nowrap' }}>
                            {repo.language || '—'}
                          </td>
                          <td style={{ padding: '5px 4px', verticalAlign: 'top' }}>
                            {repo.stargazers_count ?? 0}
                          </td>
                          <td style={{ padding: '5px 4px', verticalAlign: 'top', whiteSpace: 'nowrap' }}>
                            {formatRepoDate(repo.updated_at)}
                          </td>
                          <td style={{ padding: '5px 4px', verticalAlign: 'top', whiteSpace: 'nowrap' }}>
                            <a
                              href={repo.html_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              style={{ marginRight: '6px', color: '#0000ee' }}
                            >
                              Code
                            </a>
                            {repo.homepage && (
                              <a
                                href={repo.homepage}
                                target="_blank"
                                rel="noopener noreferrer"
                                style={{ marginRight: '6px', color: '#0000ee' }}
                              >
                                Live
                              </a>
                            )}
                            {matched && (
                              <button
                                type="button"
                                onClick={() => handleShow(matched.iconName)}
                                style={{
                                  padding: '1px 5px',
                                  fontSize: '11px',
                                  cursor: 'pointer',
                                  background: '#c5c4c4',
                                  border: '1px solid #000',
                                }}
                              >
                                Details
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          )}
        </div>

        <div className="btm_bar_container-project">
          <div className="object_bar-project">
            <p>
              {viewMode === 'github'
                ? `${githubState.repos.length} GitHub repo(s)${githubState.fromCache ? ' (cached)' : ''}`
                : displayIcons.some((icon) => icon.focus)
                  ? '1 object(s) selected — Double-click to inspect'
                  : `${displayIcons.length} object(s) — Double-click to inspect`}
            </p>
          </div>
          <div className="size_bar-project">
            <p>
              {viewMode === 'github'
                ? GITHUB_USERNAME
                : `${displayIcons.reduce((total, icon) => total + (icon.size || 0), 0)} KB`}
            </p>
          </div>
        </div>
      </div>
    </Draggable>
  );
}

export default ProjectFolder;
