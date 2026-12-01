import UseContext from '../Context'
import React, { useContext, useState } from 'react';
import Draggable from './system/WindowDraggable';
import { motion } from 'framer-motion';
import resumefile from '../assets/resume.png'
import backendResumePdf from '../assets/pruthvi/resume.pdf'
import analystResumePdf from '../assets/pruthvi/resume_data_analyst.pdf'
import { PROFILE } from '../data/profile'
import '../css/ResumeFile.css'
import { useSounds } from '../hooks/useSounds';
import { trackResumeDownload } from '../shared/visitorTracker';

const RESUME_OPTIONS = [
  {
    id: 'backend',
    label: 'SDE-1 / Python Backend',
    fileName: 'Pruthvi_TS_Software_Developer_Resume.pdf',
    url: backendResumePdf,
  },
  {
    id: 'analyst',
    label: 'Data Analyst',
    fileName: 'Pruthvi_TS_Data_Analyst_Resume.pdf',
    url: analystResumePdf,
  },
];

function ResumeFile() {

  const { playWindowMaximize, playWindowMinimize } = useSounds();

  const { 
    themeDragBar,
    ResumeFileExpand, setResumeFileExpand,
    lastTapTime, setLastTapTime,
    minimizeWindow,
    isTouchDevice,
    handleSetFocusItemTrue,
    inlineStyleExpand,
    inlineStyle,
    deleteTap,

   } = useContext(UseContext);

   const [activeResumeId, setActiveResumeId] = useState('backend');
   const activeResume = RESUME_OPTIONS.find((item) => item.id === activeResumeId) || RESUME_OPTIONS[0];

      function handleDragStop(event, data) {
        const positionX = data.x 
        const positionY = data.y
        setResumeFileExpand(prev => ({
          ...prev,
          x: positionX,
          y: positionY
        }))

      }

   function handleExpandStateToggle() {
    setResumeFileExpand(prevState => {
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
      setResumeFileExpand(prevState => {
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
        handle={'.folder_dragbar-resumefile'}
        grid={[1, 1]}
        scale={1}
        disabled={ResumeFileExpand.expand}
        bounds={{top: 0}}
        defaultPosition={{ 
          x: window.innerWidth <= 500 ? 5 : 80,
          y: window.innerWidth <= 500 ? 100 : 90,
        }}
        onStop={(event, data) => handleDragStop(event, data)}
        onStart={() => handleSetFocusItemTrue('ResumeFile')}
      >
        <div className='folder_folder-resumefile' 
            onClick={(e) => {
              e.stopPropagation();
              handleSetFocusItemTrue('ResumeFile');
            }}
            style={ ResumeFileExpand.expand ? inlineStyleExpand('ResumeFile') : inlineStyle('ResumeFile')}>
          <div className="folder_dragbar-resumefile"
              onDoubleClick={handleExpandStateToggle}
              onTouchStart={handleExpandStateToggleMobile}
             style={{ background: ResumeFileExpand.focusItem? themeDragBar : '#757579'}}
          >
            <div className="folder_barname-resumefile">
              <img src={resumefile} alt="resumefile" />
              <span>{PROFILE.shortName} - Resume ({activeResume.label})</span>
            </div>
            <div className="folder_barbtn-resumefile">
              <div onClick={ !isTouchDevice? (e) => {
                e.stopPropagation()
                playWindowMinimize();
                minimizeWindow(setResumeFileExpand)
              } : undefined
            }
                   onTouchEnd={(e) => {
                    e.stopPropagation()
                    playWindowMinimize();
                    minimizeWindow(setResumeFileExpand)
                  }}
                  onTouchStart={(e) => e.stopPropagation()}
              >
                <p className='dash-resumefile'></p>
              </div>
              <div
                onClick={ !isTouchDevice ? () => handleExpandStateToggle() : undefined}
                onTouchEnd={handleExpandStateToggle}
              >
                <motion.div className={`expand-resumefile ${ResumeFileExpand.expand ? 'full' : ''}`}>
                </motion.div>
                {ResumeFileExpand.expand ? 
                (
                <div className="expand_2-resumefile"></div>
                )
                :
                (null)}
              </div>
              <div>
                <p className='x-resumefile'
                 onClick={!isTouchDevice ? () => {
                  deleteTap('ResumeFile')
                 }: undefined
                }
                onTouchEnd={() => {
                  deleteTap('ResumeFile')
              }}
                >×</p>
              </div>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '6px',
              padding: '4px 6px',
              background: '#c5c4c4',
              borderBottom: '1px solid #808080',
              flexWrap: 'wrap',
              fontSize: '12px',
            }}
          >
            <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
              {RESUME_OPTIONS.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setActiveResumeId(option.id)}
                  style={{
                    padding: '2px 8px',
                    fontSize: '12px',
                    cursor: 'pointer',
                    background: activeResumeId === option.id ? '#e3e3e3' : '#c5c4c4',
                    border: '2px solid',
                    borderColor: activeResumeId === option.id ? '#000 #fff #fff #000' : '#fff #000 #000 #fff',
                    fontWeight: activeResumeId === option.id ? 'bold' : 'normal',
                  }}
                >
                  {option.label}
                </button>
              ))}
            </div>
            <div style={{ display: 'flex', gap: '4px' }}>
              <a
                href={activeResume.url}
                download={activeResume.fileName}
                onClick={() => trackResumeDownload()}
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
                Download PDF
              </a>
              <a
                href={activeResume.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackResumeDownload()}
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
                Open Tab
              </a>
            </div>
          </div>

          <div className="folder_content-resumefile"
            style={ResumeFileExpand.expand ? 
              { height: 'calc(100svh - 108px)'} /// fullscreen btm nav
              : 
              { height: 'calc(100% - 68px)' }
            }

          >
            {ResumeFileExpand.show ? (
              <iframe
                key={activeResume.id}
                title={activeResume.label}
                src={activeResume.url}
                frameBorder='0'
              />
            ) : null}
            
          </div>
        </div>
      </Draggable>
    </>
  )
}          


export default ResumeFile
