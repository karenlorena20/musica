import React, { useEffect, useRef, useState } from 'react';
import Uploader from './Uploader';
import Playlist from './Playlist';
import PlayerControls from './PlayerControls';

/**
 * AudioManager.jsx
 *
 * Componente principal que orquesta:
 * - carga de archivos (Uploader)
 * - listado y gestión (Playlist)
 * - reproductor y controles (PlayerControls)
 *
 * Implementa persistencia en localStorage y manejo de URLs temporales.
 */

/* Keys para localStorage */
const STORAGE_KEYS = {
  TRACKS: 'audio_player_tracks_v1',
  LAST_INDEX: 'audio_player_last_index_v1',
  VOLUME: 'audio_player_volume_v1'
};

export default function AudioManager(){
  const [tracks, setTracks] = useState([]); // array de { id, name, size, url, file, artist? }
  const [error, setError] = useState(null);
  const [processing, setProcessing] = useState(false);

  const [currentIndex, setCurrentIndex] = useState(null); // índice de la canción actual
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1); // 0..1
  const [muted, setMuted] = useState(false);

  const [shuffle, setShuffle] = useState(false);
  const [repeatMode, setRepeatMode] = useState(0); // 0: off, 1: repeat one, 2: repeat all

  const audioRef = useRef(new Audio());
  const progressInterval = useRef(null);

  // --- Persistencia: cargar desde localStorage al montar ---
  useEffect(()=>{
    try{
      const raw = localStorage.getItem(STORAGE_KEYS.TRACKS);
      if(raw){
        const saved = JSON.parse(raw);
        // No podemos recrear correctamente archivos binarios desde localStorage,
        // así que recuperamos metadata/url si se guardó durante la sesión.
        setTracks(saved.map(t=> ({ ...t })));
      }
      const last = localStorage.getItem(STORAGE_KEYS.LAST_INDEX);
      if(last !== null) setCurrentIndex(Number(last));
      const vol = localStorage.getItem(STORAGE_KEYS.VOLUME);
      if(vol !== null) setVolume(Number(vol));
      audioRef.current.volume = vol !== null ? Number(vol) : 1;
    }catch(err){
      // antes catch(e){} vacío provocaba warning; ahora se muestra el error
      console.error('Error leyendo localStorage', err);
    }
  }, []);

  // Guardar tracks cambios
  useEffect(()=>{
    try{
      // Guardamos solo metadata y url (object URLs son válidas para la sesión)
      const copy = tracks.map(t=>({
        id:t.id,
        name:t.name,
        size:t.size,
        url:t.url
      }));
      localStorage.setItem(STORAGE_KEYS.TRACKS, JSON.stringify(copy));
    }catch(err){
      // antes catch(e){} vacío --> ahora lo logueamos para evitar warning de ESLint
      console.error('Error guardando tracks en localStorage', err);
    }
  }, [tracks]);

  // Guardar volumen y last index
  useEffect(()=>{
    try{
      localStorage.setItem(STORAGE_KEYS.VOLUME, String(volume));
    }catch(err){
      console.error('Error guardando volumen', err);
    }
  }, [volume]);

  useEffect(()=>{
    try{
      if(currentIndex !== null) localStorage.setItem(STORAGE_KEYS.LAST_INDEX, String(currentIndex));
    }catch(err){
      console.error('Error guardando last index', err);
    }
  }, [currentIndex]);

  // Manejo del elemento audio: listeners y limpieza
  useEffect(()=>{
    const audio = audioRef.current;
    function onTimeUpdate(){ setCurrentTime(audio.currentTime); }
    function onLoadedMeta(){ setDuration(audio.duration); }
    function onEnded(){
      setIsPlaying(false);
      // comportamiento según repeat/shuffle
      if(repeatMode === 1){
        // repetir misma pista
        audio.currentTime = 0;
        audio.play();
        setIsPlaying(true);
      } else {
        handleNext();
      }
    }
    function onError(e){
      console.error('audio error', e);
      setError('Error al reproducir el archivo');
    }

    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('loadedmetadata', onLoadedMeta);
    audio.addEventListener('ended', onEnded);
    audio.addEventListener('error', onError);

    return ()=>{
      audio.pause();
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('loadedmetadata', onLoadedMeta);
      audio.removeEventListener('ended', onEnded);
      audio.removeEventListener('error', onError);
      if(progressInterval.current) clearInterval(progressInterval.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [repeatMode, tracks, currentIndex, shuffle]);

  // Actualizar volumen en el elemento audio
  useEffect(()=>{
    audioRef.current.volume = volume;
  }, [volume]);

  // Actualizar mute
  useEffect(()=>{
    audioRef.current.muted = muted;
  }, [muted]);

  // Función para recibir archivos validados desde Uploader
  const handleAddFiles = async (filesArray) => {
    setProcessing(true);
    setError(null);
    try{
      const newTracks = [];
      for(const file of filesArray){
        // Validamos tipo MIME y extensión en el uploader; aquí duplicamos seguridad
        if(!file.type.startsWith('audio/')){
          setError('Uno o más archivos no son de audio.');
          continue;
        }
        const url = URL.createObjectURL(file);
        const id = `${Date.now()}_${Math.random().toString(36).slice(2,9)}`;
        newTracks.push({
          id, name: file.name, size: file.size, url, file
        });
      }
      setTracks(prev => [...prev, ...newTracks]);
    }catch(err){
      console.error(err);
      setError('Error procesando archivos.');
    }finally{
      setProcessing(false);
    }
  };

  // Eliminar pista individual y revoke URL
  const removeTrack = (id) => {
    // localizamos índice en el estado actual antes de actualizar
    const indexToRemove = tracks.findIndex(p => p.id === id);

    // revoke URL si aplica y crear nuevo array sin el elemento
    setTracks(prev => {
      const t = prev.find(p=>p.id===id);
      if(t && t.url && t.url.startsWith('blob:')) URL.revokeObjectURL(t.url);
      const filtered = prev.filter(p=>p.id!==id);
      return filtered;
    });

    // Ajustar currentIndex si es necesario usando indexToRemove (usamos el índice obtenido antes)
    if(indexToRemove !== -1 && currentIndex !== null){
      if(indexToRemove < currentIndex){
        // una pista previa fue borrada -> decrementamos el índice actual
        setCurrentIndex(ci => Math.max(0, ci - 1));
      } else if(indexToRemove === currentIndex){
        // se borró la pista que estaba sonando -> reiniciamos reproductor
        stopAndReset();
      }
    }

    // Si tras la eliminación la lista queda vacía, reiniciar reproductor
    if(tracks.length <= 1){
      stopAndReset();
    }
  };

  const clearAll = ()=>{
    tracks.forEach(t=>{ if(t.url && t.url.startsWith('blob:')) URL.revokeObjectURL(t.url); });
    setTracks([]);
    stopAndReset();
    try{
      localStorage.removeItem(STORAGE_KEYS.TRACKS);
      localStorage.removeItem(STORAGE_KEYS.LAST_INDEX);
    }catch(err){
      console.error('Error limpiando localStorage', err);
    }
  };

  const stopAndReset = ()=>{
    audioRef.current.pause();
    audioRef.current.src = '';
    setIsPlaying(false);
    setCurrentIndex(null);
    setCurrentTime(0);
    setDuration(0);
  };

  const playTrackAt = (index)=>{
    if(index < 0 || index >= tracks.length) return;
    const audio = audioRef.current;
    // Pausar si ya hay otra pista sonando
    audio.pause();
    const track = tracks[index];
    audio.src = track.url;
    audio.load();
    audio.play().then(()=>{
      setCurrentIndex(index);
      setIsPlaying(true);
    }).catch(err=>{
      console.error('play error', err);
      setError('No se pudo reproducir la pista.');
    });
  };

  const togglePlayPause = ()=>{
    const audio = audioRef.current;
    if(!audio.src){
      if(currentIndex === null && tracks.length>0){
        playTrackAt(0);
        return;
      }
    }
    if(isPlaying){
      audio.pause();
      setIsPlaying(false);
    } else {
      audio.play().then(()=> setIsPlaying(true)).catch(e=> setError('Error al reproducir.'));
    }
  };

  // Siguiente y Anterior con shuffle/repeat
  const handleNext = ()=>{
    if(tracks.length === 0) return;
    let nextIndex = null;
    if(shuffle){
      nextIndex = Math.floor(Math.random()*tracks.length);
    } else {
      nextIndex = (currentIndex === null ? 0 : currentIndex + 1);
      if(nextIndex >= tracks.length){
        if(repeatMode === 2){
          nextIndex = 0;
        } else {
          // detener
          stopAndReset();
          return;
        }
      }
    }
    playTrackAt(nextIndex);
  };
  const handlePrev = ()=>{
    if(tracks.length === 0) return;
    let prevIndex = null;
    if(shuffle){
      prevIndex = Math.floor(Math.random()*tracks.length);
    } else {
      prevIndex = (currentIndex === null ? 0 : currentIndex - 1);
      if(prevIndex < 0){
        if(repeatMode === 2){
          prevIndex = tracks.length - 1;
        } else {
          prevIndex = 0;
        }
      }
    }
    playTrackAt(prevIndex);
  };

  // Seek (porcentaje 0..1)
  const seekTo = (fraction)=>{
    const audio = audioRef.current;
    if(!audio.duration) return;
    audio.currentTime = fraction * audio.duration;
    setCurrentTime(audio.currentTime);
  };

  // Toggle repeat mode (0->1->2->0)
  const toggleRepeat = ()=>{ setRepeatMode((r)=> (r+1)%3); };

  // Toggle shuffle
  const toggleShuffle = ()=> setShuffle(s=>!s);

  return (
    <div>
      <div className="controls">
        <Uploader onAdd={handleAddFiles} setError={setError} processing={processing} />
        <div style={{marginLeft:'auto'}}>
          <div className="note">Volumen: {(volume*100).toFixed(0)}%</div>
        </div>
      </div>

      <Playlist
        tracks={tracks}
        removeTrack={removeTrack}
        playTrackAt={playTrackAt}
        currentIndex={currentIndex}
        isPlaying={isPlaying}
        formatSize={(n)=>formatBytes(n)}
      />

      <div className="footer">
        <PlayerControls
          isPlaying={isPlaying}
          togglePlayPause={togglePlayPause}
          handleNext={handleNext}
          handlePrev={handlePrev}
          currentTime={currentTime}
          duration={duration}
          seekTo={seekTo}
          setVolume={(v)=>setVolume(v)}
          volume={volume}
          muted={muted}
          setMuted={setMuted}
          shuffle={shuffle}
          toggleShuffle={toggleShuffle}
          repeatMode={repeatMode}
          toggleRepeat={toggleRepeat}
          clearAll={clearAll}
        />
        <div style={{textAlign:'right'}}>
          <div className="badge">Estado: {error ? <span style={{color:'crimson'}}>{error}</span> : 'OK'}</div>
          <div className="info">Pistas: {tracks.length}</div>
        </div>
      </div>
    </div>
  );
}

/* Util - formateo bytes */
function formatBytes(bytes, decimals = 2) {
  if (bytes === 0) return '0 KB';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}
