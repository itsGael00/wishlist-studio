// Estilos compartidos de formularios, para no repetir clases de Tailwind.
// Diseño neutro (grises y botones negros): es el estilo del panel del anfitrión.
// La vista del invitado tomará los colores del estilo de su evento (PR 3 del diseño).
const inputBase = "w-full rounded-lg border bg-transparent px-3 py-2 outline-none focus:ring-2";

export const inputClass = `${inputBase} border-gray-300 focus:border-gray-900 focus:ring-gray-900/15 dark:border-gray-700 dark:focus:border-gray-100 dark:focus:ring-gray-100/20`;

// Igual que inputClass, pero con borde rojo si el campo tiene un error.
export function fieldClass(error?: string) {
  return error ? `${inputBase} border-red-500 focus:border-red-500 focus:ring-red-500/30` : inputClass;
}

// El mensaje de error debajo de un campo (issues #14, #29, #33).
export function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <span className="text-sm text-red-600 dark:text-red-400">{message}</span>;
}

export const buttonClass =
  "rounded-lg bg-gray-900 px-4 py-2 font-medium text-white hover:bg-gray-700 disabled:opacity-60 dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200";

export function FormMessage({ error, message }: { error?: string; message?: string }) {
  if (error) {
    return (
      <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
        {error}
      </p>
    );
  }
  if (message) {
    return (
      <p role="status" className="rounded-lg bg-green-50 p-3 text-sm text-green-800 dark:bg-green-950 dark:text-green-300">
        {message}
      </p>
    );
  }
  return null;
}
