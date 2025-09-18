
// src/main.jsx
import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./styles/styles.css";

/**
 * main.jsx
 * Punto de entrada principal de la aplicación React con Vite.
 */
const container = document.getElementById("root");
const root = createRoot(container);
root.render(<App />);
