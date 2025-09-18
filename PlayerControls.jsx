import React from 'react';
import { FaStepForward, FaStepBackward, FaRandom, FaRedoAlt, FaVolumeMute, FaVolumeUp, FaPlay, FaPause, FaTimes } from 'react-icons/fa';

/**
 * PlayerControls.jsx
 *
 * Controles globales: play/pause, prev/next, shuffle, repeat, progress, volume, clear playlist.
 *
 * Props:
 * - isPlaying, togglePlayPause, handleNext, handlePrev
 * - currentTime, duration, seekTo
 * - setVolume, volume, muted, setMuted
 * - shuffle, toggleShuffle, repeatMode, toggleRepeat
 * - clearAll
 */
export default function PlayerControls({
  isPlaying, togglePlayPause, handleNext, handlePrev,
  currentTime, duration, seekTo,
  setVolume, volume, muted, setMuted,
  shuffle, toggleShuffle, repeatMode, toggleRepeat,
  clearAll
}){
  const format = (s)=>{
    if(!s || isNaN(s)) return '00:00';
    const mm = Math.floor(s/60).toString().padStart(2,'0');
    const ss = Math.floor(s%60).toString().padStart(2,'0');
    return `${mm}:${ss}`;
  };
  const pct = (duration && !isNaN(duration)) ? (currentTime/duration)*100 : 0;

  return (
    <div style={{display:'flex', gap:12, alignItems:'center'}}>
      <div style={{display:'flex', alignItems:'center', gap:8}}>
        <button className="icon-btn" onClick={handlePrev} title="Anterior"><FaStepBackward /></button>
        <button onClick={togglePlayPause} className="small" title="Play/Pause">{isPlaying ? <FaPause /> : <FaPlay />}</button>
        <button className="icon-btn" onClick={handleNext} title="Siguiente"><FaStepForward /></button>
      </div>

      <div style={{width:300}}>
        <div className="progress" onClick={(e)=>{
          const rect = e.currentTarget.getBoundingClientRect();
          const x = e.clientX - rect.left;
          const fraction = x / rect.width;
          seekTo(fraction);
        }}>
          <i style={{width: `${pct}%`}}></i>
        </div>
        <div style={{display:'flex', justifyContent:'space-between', fontSize:12}}>
          <div>{format(currentTime)}</div>
          <div>{format(duration)}</div>
        </div>
      </div>

      <div style={{display:'flex', alignItems:'center', gap:8}}>
        <button className="icon-btn" onClick={toggleShuffle} title="Shuffle">
          <FaRandom style={{color: shuffle ? 'var(--accent)' : undefined}} />
        </button>
        <button className="icon-btn" onClick={toggleRepeat} title="Repeat">
          <FaRedoAlt style={{color: repeatMode ? 'var(--accent)' : undefined}} />
        </button>

        <div style={{display:'flex', alignItems:'center', gap:6}}>
          <button className="icon-btn" onClick={()=>setMuted(!muted)} title="Silenciar">
            {muted ? <FaVolumeMute /> : <FaVolumeUp />}
          </button>
          <input type="range" min="0" max="1" step="0.01" value={muted ? 0 : volume} onChange={(e)=>setVolume(Number(e.target.value))} />
        </div>

        <button className="ghost small" onClick={clearAll} title="Limpiar playlist">
          <FaTimes /> Limpiar
        </button>
      </div>
    </div>
  );
}
