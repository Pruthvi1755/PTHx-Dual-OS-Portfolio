import UseContext from '../Context'
import React, { useContext, useEffect, useState } from 'react';
import Draggable from './system/WindowDraggable';
import { motion } from 'framer-motion';
import ie from '../assets/ie.png'
import '../css/OpenProject.css'
import { useSounds } from '../hooks/useSounds';
import { PROJECTS } from '../data/projects';


function OpenProject() {

  const { playWindowMaximize, playWindowMinimize } = useSounds();
  const [activeTab, setActiveTab] = useState('details');

  const { 
    themeDragBar,
    projectname,
    projectUrl,
    selectedProject,
    openProjectExpand, setOpenProjectExpand,
    lastTapTime, setLastTapTime,
    minimizeWindow,
    isTouchDevice,
    handleSetFocusItemTrue,
    inlineStyleExpand,
    inlineStyle,
    iconFocusIcon,
    deleteTap,

   } = useContext(UseContext);

  const matchedProject =
    selectedProject ||
    PROJECTS.find(
      (item) =>
        item.liveUrl === projectUrl ||
        item.githubUrl === projectUrl,
    ) ||
    null;

  useEffect(() => {
    setActiveTab('details');
  }, [matchedProject?.id, projectUrl]);



      function handleDragStop(event, data) {
        const positionX = data.x 
        const positionY = data.y
        setOpenProjectExpand(prev => ({
          ...prev,
          x: positionX,
          y: positionY
        }))

      }

   function handleExpandStateToggle() {
    setOpenProjectExpand(prevState => {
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
      setOpenProjectExpand(prevState => {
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
    <>
      <Draggable
        axis="both" 
        handle={'.folder_dragbar'}
        grid={[1, 1]}
        scale={1}
        disabled={openProjectExpand.expand}
        bounds={{top: 0}}
        defaultPosition={{ 
          x: window.innerWidth <= 500 ? 5 : 80,
          y: window.innerWidth <= 500 ? 100 : 90,
        }}
        onStop={(event, data) => handleDragStop(event, data)}
        onStart={() => handleSetFocusItemTrue('Internet')}
      >
        <div className='folder_folder-open-project' 
            onClick={(e) => {
              e.stopPropagation();
              handleSetFocusItemTrue('Internet');
            }}
            style={ openProjectExpand.expand ? inlineStyleExpand('Internet') : inlineStyle('Internet')}>
          <div className="folder_dragbar"
              onDoubleClick={handleExpandStateToggle}
              onTouchStart={handleExpandStateToggleMobile}
             style={{ background: openProjectExpand.focusItem? themeDragBar : '#757579'}}
          >
            <div className="folder_barname">
              <img src={ie} alt="ie" style={{ width: '20px'}} />
                <span>
                    {projectname()}
                </span>
              </div>
            <div className="folder_barbtn">
              <div onClick={ !isTouchDevice? (e) => {
                e.stopPropagation()
                playWindowMinimize();
                minimizeWindow(setOpenProjectExpand)
              } : undefined
            }
                   onTouchEnd={(e) => {
                    e.stopPropagation()
                    playWindowMinimize();
                    minimizeWindow(setOpenProjectExpand)
                  }}
                    onTouchStart={(e) => e.stopPropagation()}
              >
                <p className='dash'></p>
              </div>
              <div
                onClick={ !isTouchDevice ? () => handleExpandStateToggle() : undefined}
                onTouchEnd={handleExpandStateToggle}
              >
                <motion.div className={`expand ${openProjectExpand.expand ? 'full' : ''}`}>
                </motion.div>
                {openProjectExpand.expand ? 
                (
                <div className="expand_2"></div>
                )
                :
                (null)}
              </div>
              <div>
                <p className='x'
                 onClick={!isTouchDevice ? () => {
                  deleteTap('Internet')
                 }: undefined
                }
                onTouchEnd={() => {
                  deleteTap('Internet')
              }}
                >×</p>
              </div>
            </div>
          </div>

          <div className="file_edit_container">
              <p>File<span style={{left: '-23px'}}>_</span></p>
              <p>Edit<span style={{left: '-24px'}}>_</span></p>
              <p>View<span style={{left: '-32px'}}>_</span></p>
              <p>Help<span style={{left: '-30px'}}>_</span></p>
          </div>
          <div className="address_container">
            <p className='address'>Address:</p>
            <div className="address_box">
                <p>{matchedProject?.liveUrl || matchedProject?.githubUrl || projectUrl}</p>
            </div>
          </div>
          {matchedProject && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '6px',
                padding: '4px 6px',
                background: '#c5c4c4',
                borderBottom: '1px solid #808080',
                fontSize: '12px',
                flexWrap: 'wrap',
              }}
            >
              <div style={{ display: 'flex', gap: '4px' }}>
                <button
                  type="button"
                  onClick={() => setActiveTab('details')}
                  style={{
                    padding: '2px 8px',
                    fontSize: '12px',
                    cursor: 'pointer',
                    background: activeTab === 'details' ? '#e3e3e3' : '#c5c4c4',
                    border: '2px solid',
                    borderColor: activeTab === 'details' ? '#000 #fff #fff #000' : '#fff #000 #000 #fff',
                    fontWeight: activeTab === 'details' ? 'bold' : 'normal',
                  }}
                >
                  Overview & Stack
                </button>
                {matchedProject.liveUrl && (
                  <button
                    type="button"
                    onClick={() => setActiveTab('preview')}
                    style={{
                      padding: '2px 8px',
                      fontSize: '12px',
                      cursor: 'pointer',
                      background: activeTab === 'preview' ? '#e3e3e3' : '#c5c4c4',
                      border: '2px solid',
                      borderColor: activeTab === 'preview' ? '#000 #fff #fff #000' : '#fff #000 #000 #fff',
                      fontWeight: activeTab === 'preview' ? 'bold' : 'normal',
                    }}
                  >
                    Live App Preview
                  </button>
                )}
              </div>
              <div style={{ display: 'flex', gap: '6px' }}>
                <a
                  href={matchedProject.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    padding: '2px 8px',
                    fontSize: '12px',
                    color: '#000',
                    textDecoration: 'none',
                    background: '#c5c4c4',
                    border: '2px solid',
                    borderColor: '#fff #000 #000 #fff',
                  }}
                >
                  GitHub Repo
                </a>
                {matchedProject.liveUrl && (
                  <a
                    href={matchedProject.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      padding: '2px 8px',
                      fontSize: '12px',
                      color: '#000',
                      textDecoration: 'none',
                      background: '#c5c4c4',
                      border: '2px solid',
                      borderColor: '#fff #000 #000 #fff',
                    }}
                  >
                    Open Live Site
                  </a>
                )}
              </div>
            </div>
          )}
          <div className="openproject_content"
            onClick={() => iconFocusIcon('Internet')}
            style={{
              height: openProjectExpand.expand
                ? (matchedProject ? 'calc(100svh - 154px)' : 'calc(100svh - 122px)')
                : (matchedProject ? 'calc(100% - 118px)' : undefined),
              overflowY: activeTab === 'details' && matchedProject ? 'auto' : undefined,
              background: activeTab === 'details' && matchedProject ? '#fff' : undefined,
            }}
          >
        {openProjectExpand.show && (
          activeTab === 'details' && matchedProject ? (
            <div style={{ padding: '14px', color: '#000', fontSize: '13px', lineHeight: 1.5 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', borderBottom: '2px solid #c5c4c4', paddingBottom: '8px', marginBottom: '10px' }}>
                <div>
                  <h2 style={{ margin: 0, fontSize: '16px' }}>{matchedProject.name}</h2>
                  <p style={{ margin: '2px 0 0', color: '#000080', fontWeight: 'bold', fontSize: '12px' }}>
                    {matchedProject.category}
                  </p>
                </div>
              </div>
              <p style={{ margin: '0 0 8px' }}><strong>Summary:</strong> {matchedProject.description}</p>
              <p style={{ margin: '0 0 8px' }}><strong>Problem Solved:</strong> {matchedProject.problemSolved}</p>
              <p style={{ margin: '10px 0 4px' }}><strong>Key Engineering Highlights:</strong></p>
              <ul style={{ margin: '0 0 10px 18px', padding: 0 }}>
                {matchedProject.features.map((feat) => (
                  <li key={feat} style={{ marginBottom: '4px' }}>{feat}</li>
                ))}
              </ul>
              <p style={{ margin: '10px 0 4px' }}><strong>Technology Stack:</strong></p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginBottom: '12px' }}>
                {matchedProject.tech.map((t) => (
                  <span
                    key={t}
                    style={{
                      padding: '2px 6px',
                      background: '#e3e3e3',
                      border: '1px solid #808080',
                      fontSize: '11px',
                    }}
                  >
                    {t}
                  </span>
                ))}
              </div>
              {matchedProject.screenshots.length > 0 && (
                <div>
                  <p style={{ margin: '10px 0 6px' }}><strong>Project Screenshots:</strong></p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {matchedProject.screenshots.map((shot) => (
                      <div key={shot.label} style={{ border: '2px solid #808080', padding: '4px', background: '#f5f5f5' }}>
                        <p style={{ margin: '0 0 4px', fontSize: '11px', fontWeight: 'bold' }}>{shot.label}</p>
                        <img
                          src={shot.url}
                          alt={`${matchedProject.name} - ${shot.label}`}
                          style={{ width: '100%', height: 'auto', display: 'block' }}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : openProjectExpand?.show && projectUrl ? (
            <iframe
              title={matchedProject?.name || 'Project Preview'}
              src={projectUrl}
              width="100%"
              height="100%"
              frameBorder="0"
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              scrolling="yes"
            />
          ) : null
        )}
        
          </div>
          <div className='ifram_text_container'>
            <p>
                {matchedProject?.liveUrl ? (
                  <>Live URL: <a href={matchedProject.liveUrl} target="_blank" rel="noopener noreferrer">{matchedProject.liveUrl}</a></>
                ) : (
                  <>Repository: <a href={matchedProject?.githubUrl || projectUrl} target="_blank" rel="noopener noreferrer">{matchedProject?.githubUrl || projectUrl}</a></>
                )}
            </p>
          </div>
        </div>
      </Draggable>
    </>
  )
}          

export default OpenProject
