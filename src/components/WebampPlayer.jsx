import React, { useEffect, useRef, useContext, useState } from 'react';
import UseContext from '../Context';
import Webamp from 'webamp';
import { PROFILE } from '../data/profile';

const WEBAMP_DEFAULT_VOLUME = Math.round((200 / 255) * 100 * 0.5);

function createRetroChiptuneBlobUrl() {
    const sampleRate = 22050;
    const durationSeconds = 12;
    const numSamples = sampleRate * durationSeconds;
    const buffer = new ArrayBuffer(44 + numSamples * 2);
    const view = new DataView(buffer);

    const writeString = (offset, str) => {
        for (let i = 0; i < str.length; i += 1) {
            view.setUint8(offset + i, str.charCodeAt(i));
        }
    };

    writeString(0, 'RIFF');
    view.setUint32(4, 36 + numSamples * 2, true);
    writeString(8, 'WAVE');
    writeString(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeString(36, 'data');
    view.setUint32(40, numSamples * 2, true);

    const notes = [261.63, 329.63, 392.0, 523.25, 392.0, 329.63, 293.66, 349.23, 440.0, 587.33, 440.0, 349.23];
    const samplesPerNote = Math.floor(sampleRate / 4);

    for (let i = 0; i < numSamples; i += 1) {
        const noteIdx = Math.floor(i / samplesPerNote) % notes.length;
        const bassFreq = notes[noteIdx] / 2;
        const leadFreq = notes[noteIdx];
        const env = 1 - ((i % samplesPerNote) / samplesPerNote) * 0.65;
        const lead = Math.sin(2 * Math.PI * leadFreq * (i / sampleRate)) >= 0 ? 0.16 : -0.16;
        const bass = Math.sin(2 * Math.PI * bassFreq * (i / sampleRate)) * 0.12;
        const sample = Math.max(-1, Math.min(1, (lead + bass) * env));
        view.setInt16(44 + i * 2, sample * 32767, true);
    }

    const blob = new Blob([buffer], { type: 'audio/wav' });
    return {
        url: URL.createObjectURL(blob),
        duration: durationSeconds,
    };
}

const WebampPlayer = () => {

    const [focus, setFocus] = useState(false)

    const { 
        ObjectState,
        maxZindexRef,
        WinampExpand, setWinampExpand,

        deleteTap,
      } = useContext(UseContext);

    const appRef = useRef(null);

    useEffect(() => {
        let webampInstance;
        let disposed = false;
        let trackBlobUrl = null;
    
        const startWebamp = () => {
            if (Webamp.browserIsSupported()) {
                const track = createRetroChiptuneBlobUrl();
                trackBlobUrl = track.url;
                const options = {
                    initialTracks: [{
                        metaData: {
                            artist: PROFILE.name,
                            title: "Chiptune 95 (Demo)"
                        },
                        url: track.url,
                        duration: track.duration
                    }],
                    zIndex: 999
                };
                const webamp = new Webamp(options);
                webampInstance = webamp;
                webamp.store.dispatch({ type: 'SET_VOLUME', volume: WEBAMP_DEFAULT_VOLUME });
    
                const handleClose = () => {
                    if (!disposed) {
                        disposed = true; 
                        webamp.dispose();
                        deleteTap('Winamp')
                    }
                };
    
                webamp.onClose(handleClose);
    
                webamp.onMinimize(() => {
                    const webampElement = document.querySelector('#webamp');
      
                    if (webampElement) {
                        webampElement.style.opacity = 0;
                        webampElement.style.pointerEvent = 'none'
                        webampElement.style.touchAction = 'none'
                        webampElement.style.zIndex = -1
                        setWinampExpand(prev => ({...prev, hide: true, focusItem: false}));
                        setFocus(false)
                    }
                });
    
                webamp.renderWhenReady(appRef.current);
            }
        };
    
        startWebamp();
    
        return () => {
            if (webampInstance && !disposed) {
                disposed = true; 
                webampInstance.dispose();
            }
            if (trackBlobUrl) {
                URL.revokeObjectURL(trackBlobUrl);
            }
        };
    }, []);


    useEffect(() => {
        const webampElement = document.querySelector('#webamp');
    
        if (webampElement) {

            if (WinampExpand.focusItem) {
                webampElement.style.zIndex = 999;
            } 

            // if(WinampExpand.focusItem && WinampExpand.hide) {
            //     webampElement.style.touchAction = 'none'
            //     webampElement.style.zIndex = -1;
            // }
            
            if(!WinampExpand.focusItem && !WinampExpand.hide) {
                const maxZindex = (maxZindexRef.current || 0 ) + 1;
                webampElement.style.zIndex = maxZindex;
                maxZindexRef.cururent = maxZindex;
            }
               
        } 
    }, [WinampExpand.focusItem]);
    
    useEffect(() => {
        
        const handleFocusWinamp = (event) => {

            if (event.target.closest('#webamp' || event.target.closest('#winamp-container')) && !focus) {
                const allState = ObjectState()
                allState.forEach(item => {
                    item.setter(prev => ({...prev, focusItem: item.name === 'Winamp'}))
                })
            }
        };
    
        document.addEventListener('click', () => {
            handleFocusWinamp()
            setFocus(true)
        });
        document.addEventListener('touchstart', handleFocusWinamp);
        document.addEventListener('mousedown', handleFocusWinamp);
    
        return () => {
            document.removeEventListener('click', handleFocusWinamp);
            document.removeEventListener('touchstart', handleFocusWinamp);
            document.removeEventListener('mousedown', handleFocusWinamp);
        };
    }, []);
    
    
    

    return(   
        <div ref={appRef} className='winampRef'></div>
    );
};

export default WebampPlayer;
