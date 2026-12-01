import UseContext from '../Context'
import emailjs from '@emailjs/browser';
import React, { useContext, useRef, useState } from 'react';
import Draggable from './system/WindowDraggable';
import Mail from '../assets/mail.png'
import '../css/MailFolder.css'
import { useSounds } from '../hooks/useSounds';
import { PROFILE } from '../data/profile';
import { EMAILJS_CONFIG } from '../config/backend';


function MailFolder() {

  const { playWindowMaximize, playWindowMinimize } = useSounds();

  const focusName = useRef();
  const focusEmail = useRef();
  const [statusMessage, setStatusMessage] = useState('');
  const [isSending, setIsSending] = useState(false);

  const { 
    themeDragBar,
    MailExpand, setMailExpand,
    lastTapTime, setLastTapTime,
    minimizeWindow,
    isTouchDevice,
    clippyThanksYouFunction,
    handleSetFocusItemTrue,
    inlineStyleExpand,
    inlineStyle,
    deleteTap,
    iconFocusIcon,
   } = useContext(UseContext);

// ---------------------- EMAIL JS ---------------------------------------

const form = useRef();

  const sendEmail = async (e) => {
    e.preventDefault();
    if (isSending) return;

    const senderName = form.current?.from_name?.value?.trim() || 'Visitor';
    const senderEmail = form.current?.from_email?.value?.trim() || '';
    const messageBody = form.current?.message?.value?.trim() || '';

    if (!messageBody) {
      setStatusMessage('Please enter a message before sending.');
      return;
    }

    const { serviceId, templateId, publicKey } = EMAILJS_CONFIG;
    setIsSending(true);
    setStatusMessage('Sending your message directly...');

    if (serviceId && templateId && publicKey) {
      try {
        await emailjs.sendForm(serviceId, templateId, form.current, {
          publicKey,
        });
        clippyThanksYouFunction();
        setStatusMessage(`Message delivered to ${PROFILE.email}!`);
        form.current.reset();
      } catch (error) {
        console.log('EmailJS FAILED...', error?.text || error);
        setStatusMessage('EmailJS delivery failed. Trying direct web relay...');
      } finally {
        setIsSending(false);
      }
      return;
    }

    try {
      const response = await fetch(`https://formsubmit.co/ajax/${PROFILE.email}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name: senderName,
          email: senderEmail || 'noreply@pruthvi-portfolio.vercel.app',
          message: messageBody,
          _subject: `Portfolio Mail from ${senderName}`,
          _template: 'table',
          _captcha: 'false',
        }),
      });

      const result = await response.json().catch(() => ({}));
      if (response.ok && (result.success === 'true' || result.success === true)) {
        clippyThanksYouFunction();
        setStatusMessage(
          `Sent directly from this website to ${PROFILE.email}! (First-time use: approve the FormSubmit activation email in your inbox once.)`
        );
        form.current.reset();
      } else {
        setStatusMessage(
          result.message ||
            `Could not send right now. Please try again or reach ${PROFILE.email}.`
        );
      }
    } catch {
      setStatusMessage(
        `Network error while sending from browser. Please check connection or reach ${PROFILE.email}.`
      );
    } finally {
      setIsSending(false);
    }
  };

// ------------------------------------------------------------------------------

      function handleDragStop(event, data) {
        const positionX = data.x 
        const positionY = data.y
        setMailExpand(prev => ({
          ...prev,
          x: positionX,
          y: positionY
        }))

      }

   function handleExpandStateToggle() {
    setMailExpand(prevState => {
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
      setMailExpand(prevState => {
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
        handle={'.folder_dragbar-mail'}
        grid={[1, 1]}
        scale={1}
        disabled={MailExpand.expand}
        bounds={{top: 0}}
        defaultPosition={{ 
          x: window.innerWidth <= 500 ? 20 : 50,
          y: window.innerWidth <= 500 ? 40 : 120,
        }}
        onStop={(event, data) => handleDragStop(event, data)}
        onStart={() => handleSetFocusItemTrue('Mail')}
      >
        <div className='folder_folder-mail' 
            onClick={(e) => {
              e.stopPropagation();
              handleSetFocusItemTrue('Mail');
            }}
            style={ MailExpand.expand ? inlineStyleExpand('Mail') : inlineStyle('Mail')}>
          <div className="folder_dragbar-mail"
              onDoubleClick={handleExpandStateToggle}
              onTouchStart={handleExpandStateToggleMobile}
             style={{ background: MailExpand.focusItem? themeDragBar : '#757579'}}
          >
            <div className="folder_barname-mail">
              <img src={Mail} alt="Mail" />
              <span>Mail</span>
            </div>
            <div className="folder_barbtn-mail">
              <div onClick={!isTouchDevice ? (e) => {
                e.stopPropagation();
                playWindowMinimize();
                minimizeWindow(setMailExpand);
              } : undefined}
                onTouchEnd={(e) => {
                  e.stopPropagation();
                  playWindowMinimize();
                  minimizeWindow(setMailExpand);
                }}
                onTouchStart={(e) => e.stopPropagation()}
              >
                <span className="dash"></span>
              </div>
              <div
                onClick={!isTouchDevice ? () => handleExpandStateToggle() : undefined}
                onTouchEnd={handleExpandStateToggle}
              >
                <div className={`expand ${MailExpand.expand ? 'full' : ''}`} />
              </div>
              <div
                onClick={!isTouchDevice ? () => {
                  deleteTap('Mail')
                } : undefined}
                onTouchEnd={() => deleteTap('Mail')}
              >
                <span className="x">×</span>
              </div>
            </div>
          </div>

          <div className="file_edit_container-mail">
              <p>File<span style={{left: '-23px'}}>_</span></p>
              <p>Edit<span style={{left: '-24px'}}>_</span></p>
              <p>View<span style={{left: '-32px'}}>_</span></p>
              <p>Help<span style={{left: '-30px'}}>_</span></p>
          </div>
          <div className="folder_content-mail"
            onClick={() => iconFocusIcon('')}
            style={MailExpand.expand ? 
              { height: 'calc(100svh - 100px)'} 
              : 
              {}
            }>

            {/* ------------------ EMAIL JS -------------------------- */}

            <form ref={form} onSubmit={sendEmail}>

              <div className="form_container">
                <div className="to_container">
                <div className="sendmail_icon">
                  <input
                    className="sendmail_img_container"
                    type="submit"
                    disabled={isSending}
                    value={isSending ? "Sending" : "Send"}
                  />
                </div>
                  <input className="myemail_container" placeholder={PROFILE.email} disabled style={{background: '#d4d1d1'}} />
                </div>
                <div className="to_container">
                  <div className="to_icon" 
                    onClick={() => focusName.current.focus()}
                  
                  >
                    <p>Name</p>
                  </div>
                  <input className="myemail_container" type="text" name="from_name" required ref={focusName} style={{background: 'white'}} />
                </div>
                <div className="to_container" 
                  onClick={() => focusEmail.current.focus()} 
                  
                >
                  <div className="to_icon" >
                    <p>Email</p>
                  </div>
                  <input className="myemail_container" type="email" name="from_email" ref={focusEmail} style={{background: 'white'}}  />
                </div>
              </div>
              {statusMessage && (
                <div
                  style={{
                    margin: '6px 0 4px',
                    padding: '4px 8px',
                    background: '#ffffe1',
                    border: '1px solid #808080',
                    fontSize: '12px',
                    color: '#000080',
                    fontWeight: 'bold',
                  }}
                >
                  {statusMessage}
                </div>
              )}
              <textarea name="message" required placeholder='Enter your message here...'/>
            </form>
          </div>
        </div>
      </Draggable>
    </>
  )
}          

export default MailFolder
