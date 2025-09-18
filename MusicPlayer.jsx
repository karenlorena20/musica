/**
 * MusicPlayer.jsx
 * Reproductor centrado con controles completos
 */
import React from "react";
import {
  FaPlay,
  FaPause,
  FaStepBackward,
  FaStepForward,
  FaVolumeUp,
  FaVolumeMute,
  FaTrash,
} from "react-icons/fa";

function MusicPlayer() {
  return (
    <div className="music-player">
      <h2>🎶 Reproductor</h2>
      <div className="controls">
        <button><FaStepBackward /></button>
        <button><FaPlay /></button>
        <button><FaPause /></button>
        <button><FaStepForward /></button>
        <button><FaTrash /></button>
      </div>

      <div className="volume">
        <FaVolumeMute /> <input type="range" /> <FaVolumeUp /> <span>80%</span>
      </div>

      <div className="progress">
        <span>00:15</span> <input type="range" /> <span>03:40</span>
      </div>
    </div>
  );
}

export default MusicPlayer;
