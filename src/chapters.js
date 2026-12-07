// Registro de capítulos. Para añadir uno nuevo:
//   1. crea src/data/<capitulo>.js con sus datos;
//   2. crea src/chapters/<Capitulo>.jsx (recibe `switcher` y usa ChapterLayout);
//   3. añade aquí su entrada. El orden es el del selector superior.
import { lazy } from "react";
import { C, DIALECT_COLORS } from "./theme.js";
import { MOSTRAR_AUTOPSIAS } from "./sitio.js";
import { tr } from "./i18n/index.js";

// Etiquetas y orden de las partes de la tesis (CONTENIDO_v13), sin el número de parte.
export const CHAPTERS = [
  { id: "introduccion", label: tr("Introducción", "Introduction"), color: C.blue, Component: lazy(() => import("./chapters/Introduccion.jsx")) },
  { id: "dorico", label: tr("Dialectos dóricos", "Doric dialects"), color: DIALECT_COLORS.dorico, Component: lazy(() => import("./chapters/Dorico.jsx")) },
  { id: "eolicos", label: tr("Dialectos eólicos", "Aeolic dialects"), color: C.tesalio, Component: lazy(() => import("./chapters/Eolicos.jsx")) },
  { id: "jonico-atico", label: tr("Jónico-ático y koiné", "Attic-Ionic and Koine"), color: DIALECT_COLORS.jonicoAtico, Component: lazy(() => import("./chapters/JonicoAtico.jsx")) },
  { id: "mezcla", label: tr("Mezcla dialectal", "Dialectal mixture"), color: DIALECT_COLORS.mezcla,
    Component: lazy(() => import("./chapters/Frontera.jsx").then((m) => ({ default: m.Mezcla }))) },
  { id: "minoritarios", label: tr("Otros dialectos y no jónico-áticas", "Other dialects and non-Attic-Ionic"), color: "#56677a", Component: lazy(() => import("./chapters/Frontera.jsx")) },
  // Las autopsias no se publican: su parte solo puede aparecer en la versión local (MOSTRAR_AUTOPSIAS en sitio.js) y si
  // existen sus datos, fuera del repositorio.
  ...(import.meta.env.MODE !== "publico" && MOSTRAR_AUTOPSIAS && Object.keys(import.meta.glob("./data/autopsias.js")).length > 0
    ? [{ id: "autopsias", label: tr("Autopsias", "Autopsies"), color: C.terra, Component: lazy(() => import("./chapters/Autopsias.jsx")) }]
    : []),
];
