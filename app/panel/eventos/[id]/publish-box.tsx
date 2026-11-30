import Link from "next/link";
import { buttonClass } from "@/components/ui";

// Lo que ves mientras el evento es un borrador (issue #27): qué falta
// para publicarlo y el botón "Publicar". El link y el código aparecen
// hasta que lo publicas (share-box.tsx).
export function PublishBox({
  eventId,
  hasDate,
  giftCount,
  publish,
}: {
  eventId: string;
  hasDate: boolean;
  giftCount: number;
  publish: () => Promise<void>;
}) {
  // Solo la fecha es obligatoria; los regalos son opcionales.
  const ready = hasDate;

  return (
    <section className="flex flex-col gap-4 rounded-lg border border-gray-300 bg-gray-50 p-4 dark:border-gray-700 dark:bg-gray-900/50">
      <div className="flex flex-col gap-1">
        <h2 className="text-lg font-semibold">📝 Tu evento es un borrador</h2>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Termina de configurarlo con calma. Cuando lo publiques, aquí aparecerán el link y el
          código para compartir. Mientras tanto, si alguien abre el link solo verá “Muy pronto”.
        </p>
      </div>

      <ul className="flex flex-col gap-1 text-sm">
        <li>{hasDate ? "✅" : "⬜"} Fecha y hora del evento</li>
        <li>
          ➖ Opcional: regalos en la lista{" "}
          {giftCount > 0 ? (
            <span className="text-gray-500">({giftCount})</span>
          ) : (
            <Link href={`/panel/eventos/${eventId}/regalos`} className="underline">
              Agregar regalos
            </Link>
          )}
        </li>
        <li>
          ➖ Opcional: revisa la{" "}
          <Link href={`/panel/eventos/${eventId}/configuracion`} className="underline">
            configuración
          </Link>{" "}
          (mensaje de bienvenida, acompañantes, sugerencias)
        </li>
      </ul>

      <form action={publish}>
        <button type="submit" disabled={!ready} className={`${buttonClass} w-full sm:w-auto`}>
          Publicar evento
        </button>
        {!ready && (
          <p className="mt-2 text-xs text-gray-600 dark:text-gray-400">
            Elige la fecha y hora del evento para poder publicarlo.
          </p>
        )}
      </form>
    </section>
  );
}
