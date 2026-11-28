"use client";

import { useEffect, useState } from "react";

const DURACION_MS = 3500; // entre 3 y 4 segundos (issues #5 y #9)

// Aviso flotante de éxito ("Configuración guardada ✅") que se quita solo.
// Recibe el estado completo de useActionState: cada vez que una acción
// termina, React crea un objeto nuevo, así que aunque el texto sea el mismo
// (guardar dos veces seguidas) el aviso vuelve a salir.
// Los errores NO van aquí: se quedan fijos junto al formulario con
// <FormMessage error={...} /> para que no se pierdan.
export function Aviso({ state }: { state: { message?: string; error?: string } }) {
  const [visible, setVisible] = useState<string | null>(null);
  const [ultimo, setUltimo] = useState(state);

  // Patrón recomendado por React para reaccionar a un cambio de props
  // sin un efecto extra: comparar con el valor anterior durante el render.
  if (state !== ultimo) {
    setUltimo(state);
    setVisible(state.message && !state.error ? state.message : null);
  }

  useEffect(() => {
    if (!visible) return;
    const timer = setTimeout(() => setVisible(null), DURACION_MS);
    return () => clearTimeout(timer); // si llega otro aviso, el reloj empieza de nuevo
  }, [visible, ultimo]);

  if (!visible) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-x-4 bottom-4 z-50 mx-auto flex max-w-sm items-center justify-between gap-3 rounded-lg bg-gray-900 px-4 py-3 text-sm text-white shadow-lg dark:bg-gray-100 dark:text-gray-900"
    >
      <span>{visible}</span>
      <button
        type="button"
        onClick={() => setVisible(null)}
        aria-label="Cerrar aviso"
        className="rounded px-1 text-lg leading-none opacity-70 hover:opacity-100"
      >
        ×
      </button>
    </div>
  );
}
