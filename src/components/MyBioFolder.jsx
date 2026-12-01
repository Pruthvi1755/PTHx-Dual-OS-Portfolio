import UseContext from '../Context'
import React, { useContext, useState, useRef, useEffect } from 'react';
import Draggable from './system/WindowDraggable';
import { motion } from 'framer-motion';
import About from '../assets/ipng.png'
import bioPC from '../assets/pruthvi/contact_avatar.jpg'
import tech from '../assets/tech.png'
import hobby from '../assets/hobby.png'
import linux from '../assets/Tux linux.png'
import job from '../assets/job.png'
import {
  PROFILE,
  SKILL_GROUPS,
  EXPERIENCES,
  EDUCATION,
  ACHIEVEMENTS,
} from '../data/profile'
import { TelemetryOptInControl } from '../shared/TelemetryOptInControl'
import '../css/MyBioFolder.css'


function MyBioFolder() {

  const [generalTap, setGenerapTap] = useState(true)
  const [technologyTap, setTechnologyTap] = useState(false)
  const [linuxTap, setLinuxTap] = useState(false)
  const [hobbTap, setHobbTap] = useState(false)
  const [employmentTap, setEmploymentTap] = useState(false)

  // Refs for each tab's scroll container
  const generalScroll = useRef(null)
  const technologyScroll = useRef(null)
  const linuxScroll = useRef(null)
  const hobbyScroll = useRef(null)
  const employmentScroll = useRef(null)

  const { 
    themeDragBar,
    MybioExpand, setMybioExpand,
    minimizeWindow,
    isTouchDevice,
    handleSetFocusItemTrue,
    inlineStyleExpand,
    inlineStyle,
    deleteTap,
   } = useContext(UseContext);

   const technologyText = (
    <div className="technology-content">
      {SKILL_GROUPS.map((group) => (
        <div className="tech_section" key={group.category}>
          <h3 className="tech_header">{group.category}</h3>
          <p className="tech_prose">{group.prose}</p>
          <p className="tech_prose">
            <strong>Core Tools:</strong> {group.items.join(' • ')}
          </p>
        </div>
      ))}
    </div>
  );

  const linuxText = (
    <div className="technology-content">
      <div className="tech_section">
        <h3 className="tech_header">Backend Architecture & API Engineering</h3>
        <p className="tech_prose">
          I focus on building reliable backend services with clean domain modeling, strict schema validation,
          and predictable API contracts. With FastAPI and Pydantic, every request/response boundary stays typed,
          documented via OpenAPI/Swagger, and backed by structured error handling.
        </p>
      </div>

      <div className="tech_section">
        <h3 className="tech_header">Databases, Transactions & Data Integrity</h3>
        <p className="tech_prose">
          I work comfortably across PostgreSQL, SQLAlchemy, Alembic migrations, Oracle SQL, MySQL, and SQLite.
          In transactional workflows like MealLoop&apos;s food rescue claims, I design around concurrency and row-level
          integrity so state transitions remain consistent under load.
        </p>
      </div>

      <div className="tech_section">
        <h3 className="tech_header">Testing, Containerization & AI Pipelines</h3>
        <p className="tech_prose">
          I test endpoints and edge cases using Pytest and Postman, containerize services using Docker, and build
          analytical and ML-assisted pipelines with Pandas, NumPy, and Scikit-learn — from phishing detection in
          PhishGuard to automated profiling and modeling in DataMind AI.
        </p>
      </div>

      <div className="tech_section">
        <h3 className="tech_header">Education</h3>
        {EDUCATION.map((edu) => (
          <p className="tech_prose" key={edu.degree}>
            <strong>{edu.degree}</strong> ({edu.period}) — {edu.institution}
          </p>
        ))}
      </div>
    </div>
  );

  const bioText = (
    <div className="technology-content">
      <div className="tech_section">
        <h3 className="tech_header">Who I Am</h3>
        <p className="tech_prose">
          I&apos;m <strong>{PROFILE.name}</strong>, a {PROFILE.title} based in {PROFILE.city}, graduating with a{' '}
          {PROFILE.educationShort}. {PROFILE.summary}
        </p>
      </div>

      <div className="tech_section">
        <h3 className="tech_header">What I Specialize In</h3>
        <p className="tech_prose">
          My core focus is {PROFILE.specialization}. I enjoy designing clean REST APIs, writing maintainable SQL and
          ORM models, and pairing Python backends with responsive React interfaces.
        </p>
      </div>

      <div className="tech_section">
        <h3 className="tech_header">Hackathons, IEEE & Certifications</h3>
        {ACHIEVEMENTS.map((item) => (
          <p className="tech_prose" key={item.title}>
            <strong>{item.title}:</strong> {item.detail}
          </p>
        ))}
      </div>

      <div className="tech_section">
        <h3 className="tech_header">Connect & Profiles</h3>
        <p className="tech_prose">
          <a href={PROFILE.githubUrl} target="_blank" rel="noopener noreferrer">
            GitHub ({PROFILE.githubUsername})
          </a>
          {' • '}
          <a href={PROFILE.linkedinUrl} target="_blank" rel="noopener noreferrer">
            LinkedIn
          </a>
          {' • '}
          <a href={PROFILE.leetcodeUrl} target="_blank" rel="noopener noreferrer">
            LeetCode ({PROFILE.leetcodeHandle})
          </a>
          {' • '}
          <a href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a>
        </p>
        <p className="tech_prose">
          <strong>Status:</strong> {PROFILE.availability}
        </p>
      </div>
    </div>
  );

  const hobbyText = (
    <div className="hobby-content">
      <div className="hobby_section">
        <h3 className="hobby_header hobby_header_intro">Life Beyond Code</h3>
        <p className="hobby_prose">
          Outside of building APIs and web applications, I spend my time on mountains, roads, and football pitches —
          activities that reinforce teamwork, planning, and staying composed under pressure.
        </p>
      </div>

      <div className="hobby_section hobby_section_accented">
        <h3 className="hobby_header">Trekking & Leadership — Sahyadri Sanchara</h3>
        <p className="hobby_prose">
          As a Trek Lead at Sahyadri Sanchara, I plan routes, coordinate expedition logistics, and guide groups safely
          across trails. Leading treks shares a lot with engineering: preparation matters, conditions change fast, and
          clear communication keeps the whole team moving together.
        </p>
      </div>

      <div className="hobby_section hobby_section_accented">
        <h3 className="hobby_header">Football & Team Sports</h3>
        <p className="hobby_prose">
          I&apos;ve served as Football Team Captain, organizing training routines, match tactics, and team coordination.
          Competitive team sport keeps reflexes sharp and carries directly into collaborative software development.
        </p>
      </div>

      <div className="hobby_section hobby_section_accented">
        <h3 className="hobby_header">Motorcycling & Exploration</h3>
        <p className="hobby_prose">
          Long weekend rides and exploring new routes across Karnataka give me space to reset, think through system
          designs away from a screen, and come back with fresh perspective.
        </p>
      </div>

      <div className="hobby_section">
        <h3 className="hobby_header hobby_header_outro">Algorithmic Practice</h3>
        <p className="hobby_prose">
          I also regularly practice data structures and algorithms on{' '}
          <a href={PROFILE.leetcodeUrl} target="_blank" rel="noopener noreferrer">
            LeetCode ({PROFILE.leetcodeHandle})
          </a>{' '}
          to keep problem-solving speed and fundamentals sharp.
        </p>
      </div>
    </div>
  );

  const employmentText = (
    <div className="technology-content">
      {EXPERIENCES.map((exp) => (
        <div className="tech_section" key={`${exp.organization}-${exp.role}`}>
          <h3 className="tech_header">
            {exp.role} — {exp.organization}
          </h3>
          <p className="tech_prose">
            <strong>{exp.period}</strong> | {exp.location}
          </p>
          {exp.highlights.map((point) => (
            <p className="tech_prose" key={point}>
              • {point}
            </p>
          ))}
        </div>
      ))}

      <div className="tech_section">
        <h3 className="tech_header">Education & Availability</h3>
        {EDUCATION.map((edu) => (
          <p className="tech_prose" key={edu.degree}>
            <strong>{edu.degree}</strong> ({edu.period}) — {edu.institution}
          </p>
        ))}
        <p className="tech_prose">
          <strong>Availability:</strong> {PROFILE.availability}. Reach me at{' '}
          <a href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a>.
        </p>
      </div>
    </div>
  );

      function handleDragStop(event, data) {
        const positionX = data.x 
        const positionY = data.y
        setMybioExpand(prev => ({
          ...prev,
          x: positionX,
          y: positionY
        }))

      }


  function handleBiotap(name) {
    setGenerapTap(name === 'general');
    setTechnologyTap(name === 'technology');
    setLinuxTap(name === 'linux');
    setHobbTap(name === 'hobby');
    setEmploymentTap(name === 'employment');
  }

  // Scroll to top when tab changes
  useEffect(() => {
    if (generalTap && generalScroll.current) {
      generalScroll.current.scrollTop = 0;
    }
  }, [generalTap]);

  useEffect(() => {
    if (technologyTap && technologyScroll.current) {
      technologyScroll.current.scrollTop = 0;
    }
  }, [technologyTap]);

  useEffect(() => {
    if (linuxTap && linuxScroll.current) {
      linuxScroll.current.scrollTop = 0;
    }
  }, [linuxTap]);

  useEffect(() => {
    if (hobbTap && hobbyScroll.current) {
      hobbyScroll.current.scrollTop = 0;
    }
  }, [hobbTap]);

  useEffect(() => {
    if (employmentTap && employmentScroll.current) {
      employmentScroll.current.scrollTop = 0;
    }
  }, [employmentTap]);

  const activeBtnStyle = {
    bottom: '2px',
    outline: '1px dotted black',
    outlineOffset: '-5px',
    borderBottomColor: '#c5c4c4',
    zIndex: '3'
  };


  return (
    <>
      <Draggable
        axis="both" 
        handle={'.folder_dragbar'}
        grid={[1, 1]}
        scale={1}
        disabled={MybioExpand.expand}
        bounds={{top: 0}}
        defaultPosition={{ 
          x: window.innerWidth <= 500 ? 8 : 70,
          y: window.innerWidth <= 500 ? 25 : 40,
        }}
        onStop={(event, data) => handleDragStop(event, data)}
        onStart={() => handleSetFocusItemTrue('About')}
      >
        <motion.div className='bio_folder' 
            onClick={(e) => {
              e.stopPropagation();
              handleSetFocusItemTrue('About');
            }}
            style={ MybioExpand.expand ? inlineStyleExpand('About') : inlineStyle('About')}>
          <div className="folder_dragbar"
             style={{ background: MybioExpand.focusItem? themeDragBar : '#757579'}}
          >
            <div className="bio_barname">
              <img src={About} alt="About" />
              <span>About {PROFILE.shortName}</span>
            </div>
            <div className="bio_barbtn">
              <div onClick={ !isTouchDevice ? (e) => {
                e.stopPropagation()
                minimizeWindow(setMybioExpand)
              } : undefined
              }   
                onTouchEnd={(e) => {
                e.stopPropagation()
                minimizeWindow(setMybioExpand)
              }}
              onTouchStart={(e) => e.stopPropagation()}
              >
                <p className='dash'></p>
              </div>

                <div>
                <p className='x'
                  onClick={!isTouchDevice ? () => {
                    deleteTap('About')
                    handleBiotap('general')
                  }: undefined}
                  onTouchEnd={() => {
                    deleteTap('About')
                    handleBiotap('general')
                  }}
                >&times;
                </p>
              </div>
            </div>
          </div>
          <div className="file_tap_container-bio">
          <p  onClick={() => handleBiotap('general')}
              style={generalTap ? activeBtnStyle : {}}
          >Who I Am
          </p>
          <p onClick={() => handleBiotap('technology')}
              style={technologyTap ? activeBtnStyle : {}}
          >Skills
          </p>
          <p onClick={() => handleBiotap('linux')}
              style={linuxTap ? activeBtnStyle : {}}
          >Backend
          </p>
          <p onClick={() => handleBiotap('hobby')}
                  style={hobbTap ? activeBtnStyle : {}}
          >Hobby
          </p>
          <p onClick={() => handleBiotap('employment')}
                  style={employmentTap ? activeBtnStyle : {}}
          >Experience
          </p>
          </div>
          <div className="folder_content">
            {/* Who I Am Tab */}
            <div className={`folder_content-bio who-i-am-tab ${generalTap ? 'active' : ''}`}
              style={{ display: generalTap ? 'flex' : 'none' }}
            >
              <img
                alt="bioPC"
                className="bio_img"
                src={bioPC}
              />
              <div className="bio_text_1 bio-scroll-container" ref={generalScroll}>
                {bioText}
                <TelemetryOptInControl variant="win95" compact />
              </div>   
            </div>

            {/* Technology Tab */}
            <div className={`folder_content-bio technology-tab ${technologyTap ? 'active' : ''}`}
              style={{ display: technologyTap ? 'flex' : 'none' }}
            >
              <img
                alt="tech"
                className="tech_img"
                src={tech}
              />
              <div className="tech_text_container bio-scroll-container" ref={technologyScroll}>
                {technologyText}
              </div>   
            </div>

            {/* Linux Tab */}
            <div className={`folder_content-bio linux-tab ${linuxTap ? 'active' : ''}`}
              style={{ display: linuxTap ? 'flex' : 'none' }}
            >
              <img
                alt="linux"
                className="tech_img"
                src={linux}
              />
              <div className="tech_text_container bio-scroll-container" ref={linuxScroll}>
                {linuxText}
              </div>   
            </div>

            {/* Hobby Tab */}
            <div className={`folder_content-bio hobby-tab ${hobbTap ? 'active' : ''}`}
              style={{ display: hobbTap ? 'flex' : 'none' }}
            >
              <img
                alt="hobby"
                className="hobby_img"
                src={hobby}
              />
              <div className="hobby_text_container bio-scroll-container" ref={hobbyScroll}>
                {hobbyText}
              </div>   
            </div>

            {/* Employment Tab */}
            <div className={`folder_content-bio MyBioFolderEmploymentTap ${employmentTap ? 'active' : ''}`}
              style={{ display: employmentTap ? 'flex' : 'none' }}
            >
              <img
                alt="job"
                className="tech_img"
                src={job}
              />
              <div className="tech_text_container bio-scroll-container" ref={employmentScroll}>
                {employmentText}
              </div>   
            </div>
            <div className="bio_btn_container">
              <div className="bio_btn_ok"
              onClick={!isTouchDevice ? () => {
                deleteTap('About')
                handleBiotap('general')
              } : undefined}
              onTouchEnd={() => {
                deleteTap('About')
                handleBiotap('general')
              }}
              >
                <span>
                  OK
                </span>
              </div>
              <div className="bio_btn_cancel"
              onClick={!isTouchDevice ? () => {
                deleteTap('About')
                handleBiotap('general')
              } : undefined}
              onTouchEnd={() => {
                deleteTap('About')
                handleBiotap('general')
              }}
              ><span>Cancel</span></div>
            </div>
          </div>
        </motion.div>
      </Draggable>
    </>
  )
}          

export default MyBioFolder
