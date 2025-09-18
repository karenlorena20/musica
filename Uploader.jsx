import React from 'react';
import { FaUpload } from 'react-icons/fa';

/**
 * Uploader.jsx
 *
 * Input de archivos que acepta solo audio, validación básica y soporte multi-select.
 *
 * Props:
 * - onAdd(filesArray) : función que recibe Array<File> validados.
 * - setError(msg) : función para setear errores en el padre.
 * - processing : booleano para indicar procesamiento.
 */
export default function Uploader({ onAdd, setError, processing }){
  const handleFiles = (e)=>{
    setError(null);
    const files = Array.from(e.target.files || []);
    if(files.length === 0){
      setError('No se seleccionaron archivos.');
      return;
    }
    const valid = [];
    const allowedExt = ['mp3','wav','ogg','m4a','aac','flac'];
    for(const f of files){
      const ext = f.name.split('.').pop().toLowerCase();
      if(!allowedExt.includes(ext) || !f.type.startsWith('audio/')){
        setError(`El archivo "${f.name}" no es un audio válido.`);
        continue;
      }
      valid.push(f);
    }
    if(valid.length>0) onAdd(valid);
    e.target.value = ''; // reset
  };

  return (
    <div className="uploader">
      <label style={{display:'flex',gap:8,alignItems:'center',cursor:'pointer'}}>
        <FaUpload />
        <div>
          <div style={{fontWeight:600}}>Subir archivos de audio</div>
          <div className="badge">Formatos: .mp3 .wav .ogg .m4a</div>
        </div>
      </label>
      <input type="file" accept="audio/*" multiple onChange={handleFiles} style={{marginTop:8}} />
      {processing && <div className="info">Procesando archivos...</div>}
    </div>
  );
}
