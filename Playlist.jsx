/**
 * Playlist.jsx
 * Lista de canciones cargadas dentro del contenedor
 */
import React from "react";
import { FaTrash, FaSortAlphaDown, FaSortAlphaUp, FaPlay, FaPause } from "react-icons/fa";

function Playlist() {
  return (
    <div className="playlist">
      <div className="actions">
        <button><FaSortAlphaDown /> Ascendente</button>
        <button><FaSortAlphaUp /> Descendente</button>
      </div>

      <ul>
        <li>
          Canción 1 
          <div className="song-actions">
            <button><FaPlay /></button>
            <button><FaTrash /> Eliminar</button>
          </div>
        </li>
        <li>
          Canción 2 
          <div className="song-actions">
            <button><FaPause /></button>
            <button><FaTrash /> Eliminar</button>
          </div>
        </li>
      </ul>
    </div>
  );
}

export default Playlist;
