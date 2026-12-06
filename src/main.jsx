import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/dm-sans/wght.css";
import "@fontsource-variable/dm-sans/wght-italic.css";
import "@fontsource-variable/playfair-display/wght.css";
import "@fontsource-variable/playfair-display/wght-italic.css";
import "./index.css";
import App from "./App.jsx";
import { cargarMemoria } from "./i18n/index.js";

// En la página inglesa, la memoria de traducción de los textos de los capítulos se carga antes de mostrar el atlas.
await cargarMemoria();

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
