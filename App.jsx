import React, { useState, useRef, useEffect } from "react";
import {
  FaPlay,
  FaTrash,
  FaMusic,
  FaStepBackward,
  FaStepForward,
  FaPause,
  FaVolumeMute,
  FaVolumeUp,
  FaRedo, // Repetir
  FaRandom, // Aleatorio
  FaSortAlphaDown, // Orden ascendente
  FaSortAlphaUp, // Orden descendente
} from "react-icons/fa";
import "./styles/styles.css";

/**
 * App.jsx
 * Reproductor de música con:
 *  - Biblioteca en rosa pastel
 *  - Reproductor centrado
 *  - Play/Pausa, Volumen, Progreso
 *  - Siguiente/Anterior
 *  - Repetir canción
 *  - Orden asc/desc y Aleatorio
 *  - Eliminar todo
 *  - Botón de Mute
 */
function App() {
  // 🎵 Estado
  const [songs, setSongs] = useState([]);
  const [currentSong, setCurrentSong] = useState(null);

  //  Reproducción
  const [isPlaying, setIsPlaying] = useState(false);
  const [isRepeat, setIsRepeat] = useState(false);
  const [isShuffle, setIsShuffle] = useState(false);

  // Volumen
  const [volume, setVolume] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);

  // Tiempo
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  // Orden
  const [isAscending, setIsAscending] = useState(true);

  //  Refs
  const audioRef = useRef(new Audio());
  const fileInputRef = useRef(null);

  //  Subir canciones
  const handleFileUpload = (e) => {
    const files = Array.from(e.target.files);
    const newSongs = files.map((file) => ({
      id: Date.now() + Math.random(),
      name: file.name,
      url: URL.createObjectURL(file),
    }));
    setSongs((prev) => [...prev, ...newSongs]);

    // 🔹 limpiar input
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  //  Reproducir
  const playSong = (song) => {
    if (currentSong && currentSong.url === song.url) {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        audioRef.current.play();
        setIsPlaying(true);
      }
    } else {
      setCurrentSong(song);
      audioRef.current.src = song.url;
      audioRef.current.play();
      setIsPlaying(true);
    }
  };

  // Eliminar canción individual
  const removeSong = (id) => {
    const updated = songs.filter((s) => s.id !== id);
    setSongs(updated);
    if (currentSong && currentSong.id === id) {
      audioRef.current.pause();
      setCurrentSong(null);
      setIsPlaying(false);
    }
  };

  // Eliminar todo
  const removeAllSongs = () => {
    setSongs([]);
    audioRef.current.pause();
    setCurrentSong(null);
    setIsPlaying(false);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Volumen
  const handleVolume = (e) => {
    const newVol = parseFloat(e.target.value);
    setVolume(newVol);
    audioRef.current.volume = newVol;
    setIsMuted(newVol === 0);
  };

  // Toggle mute
  const toggleMute = () => {
    if (isMuted) {
      audioRef.current.volume = volume;
      setIsMuted(false);
    } else {
      audioRef.current.volume = 0;
      setIsMuted(true);
    }
  };

  // Anterior
  const playPrevious = () => {
    if (!currentSong) return;
    const index = songs.findIndex((s) => s.id === currentSong.id);
    if (index > 0) {
      playSong(songs[index - 1]);
    }
  };

  //  Siguiente (normal o aleatorio)
  const playNext = () => {
    if (!currentSong) return;
    if (isShuffle) {
      const randomIndex = Math.floor(Math.random() * songs.length);
      playSong(songs[randomIndex]);
    } else {
      const index = songs.findIndex((s) => s.id === currentSong.id);
      if (index < songs.length - 1) {
        playSong(songs[index + 1]);
      }
    }
  };

  //  Tiempo
  useEffect(() => {
    const audio = audioRef.current;

    const updateTime = () => {
      setCurrentTime(audio.currentTime);
      setDuration(audio.duration || 0);
    };

    const handleEnded = () => {
      if (isRepeat) {
        audio.currentTime = 0;
        audio.play();
        setIsPlaying(true);
      } else {
        playNext();
      }
    };

    audio.addEventListener("timeupdate", updateTime);
    audio.addEventListener("loadedmetadata", updateTime);
    audio.addEventListener("ended", handleEnded);

    return () => {
      audio.removeEventListener("timeupdate", updateTime);
      audio.removeEventListener("loadedmetadata", updateTime);
      audio.removeEventListener("ended", handleEnded);
    };
  }, [isRepeat, currentSong, songs, isShuffle]);

  //  Formato mm:ss
  const formatTime = (time) => {
    if (isNaN(time)) return "00:00";
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes.toString().padStart(2, "0")}:${seconds
      .toString()
      .padStart(2, "0")}`;
  };

  // Seek
  const handleSeek = (e) => {
    const newTime = parseFloat(e.target.value);
    audioRef.current.currentTime = newTime;
    setCurrentTime(newTime);
  };

  //  Orden asc/desc
  const toggleOrder = () => {
    const sorted = [...songs].sort((a, b) =>
      isAscending ? b.name.localeCompare(a.name) : a.name.localeCompare(b.name)
    );
    setSongs(sorted);
    setIsAscending(!isAscending);
  };

  return (
    <div className="app-container">
      {/*  Biblioteca */}
      <div className="playlist-box">
        <h2> Biblioteca de música</h2>
        <p className="info-msg">
          {songs.length > 0
            ? `${songs.length} archivo(s) cargado(s)`
            : "No hay archivos cargados"}
        </p>
        <div className="upload-section">
          <label htmlFor="fileInput" className="custom-upload">
           Elegir archivos
          </label>
          <input
            id="fileInput"
            type="file"
            multiple
            accept="audio/*"
            ref={fileInputRef}
            onChange={handleFileUpload}
          />
        </div>

        <ul className="song-list">
          {songs.map((song) => (
            <li key={song.id} className="song-item">
              <span>{song.name}</span>
              <div className="song-actions">
                <button onClick={() => playSong(song)}>
                  {currentSong && currentSong.id === song.id && isPlaying ? (
                    <FaPause />
                  ) : (
                    <FaPlay />
                  )}
                </button>
                <button onClick={() => removeSong(song.id)}>
                  <FaTrash />
                </button>
              </div>
            </li>
          ))}
        </ul>

        {/* Botones de orden, aleatorio y eliminar todo */}
        <div className="playlist-actions">
          <button onClick={toggleOrder}>
            {isAscending ? <FaSortAlphaDown /> : <FaSortAlphaUp />}
          </button>
          <button
            onClick={() => setIsShuffle(!isShuffle)}
            className={isShuffle ? "active" : ""}
          >
            <FaRandom />
          </button>
          <button onClick={removeAllSongs}>
            <FaTrash /> Eliminar todo
          </button>
        </div>
      </div>

      {/*  Reproductor */}
      <div className="music-player">
        <h2>
          <FaMusic /> Reproductor
        </h2>

        {/*  Nombre de la canción actual */}
        <p className="current-song">
          {currentSong
            ? ` Reproduciendo: ${currentSong.name}`
            : "No hay canción en reproducción"}
        </p>
        <div className="controls">
          <button onClick={playPrevious}>
            <FaStepBackward />
          </button>
          <button onClick={() => currentSong && playSong(currentSong)}>
            {isPlaying ? <FaPause /> : <FaPlay />}
          </button>
          <button onClick={playNext}>
            <FaStepForward />
          </button>
          <button
            className={isRepeat ? "active" : ""}
            onClick={() => setIsRepeat(!isRepeat)}
          >
            <FaRedo />
          </button>
        </div>

        {/* Barra de progreso */}
        <div className="progress">
          <span>{formatTime(currentTime)}</span>
          <input
            type="range"
            min="0"
            max={duration || 0}
            step="0.1"
            value={currentTime}
            onChange={handleSeek}
          />
          <span>{formatTime(duration)}</span>
        </div>

        {/* Volumen */}
        <div className="volume">
          <button onClick={toggleMute}>
            {isMuted ? <FaVolumeMute /> : <FaVolumeUp />}
          </button>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={isMuted ? 0 : volume}
            onChange={handleVolume}
          />
          {Math.round((isMuted ? 0 : volume) * 100)}%
        </div>
      </div>
    </div>
  );
}

export default App;
