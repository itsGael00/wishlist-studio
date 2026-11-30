"use client";

import { useEffect } from "react";

// En el celular, el teclado se queda abierto aunque toques otra parte de la
// pantalla (issue #31). Esto lo cierra: si tocas algo que NO es un campo,
// un botón o un link, quitamos el foco del campo activo y el teclado baja.
const INTERACTIVO = "input, textarea, select, button, a, label, [contenteditable]";

export function CerrarTeclado() {
  useEffect(() => {
    function alTocar(event: PointerEvent) {
      const activo = document.activeElement;
      if (!(activo instanceof HTMLInputElement || activo instanceof HTMLTextAreaElement)) return;
      const tocado = event.target;
      if (tocado instanceof Element && tocado.closest(INTERACTIVO)) return;
      activo.blur();
    }
    document.addEventListener("pointerdown", alTocar);
    return () => document.removeEventListener("pointerdown", alTocar);
  }, []);

  return null;
}
