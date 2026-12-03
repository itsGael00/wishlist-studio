"use client";

import { useActionState, useState } from "react";
import type { SettingsFormState } from "./actions";
import { buttonClass, FormMessage, FieldError, fieldClass } from "@/components/ui";
import { conservarDatos } from "@/lib/conservar-datos";
import { Aviso } from "@/components/aviso";

export type Settings = {
  require_access_code: boolean;
  show_reserver_names: boolean;
  show_prices: boolean;
  allow_companions: boolean;
  max_companions: number | null;
  allow_suggestions: boolean;
  suggestion_min_price: number | null;
  suggestion_max_price: number | null;
  welcome_message: string | null;
};

// Un interruptor (como los del celular). Por dentro es un checkbox normal,
// así el formulario funciona igual, pero todos miden lo mismo: antes el
// cuadrito se encogía cuando el texto de ayuda era largo.
function Toggle({
  name,
  label,
  help,
  checked,
  onChange,
}: {
  name: string;
  label: string;
  help: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-4">
      <span className="flex flex-col">
        <span className="font-medium">{label}</span>
        <span className="text-sm text-gray-600 dark:text-gray-400">{help}</span>
      </span>
      <input
        type="checkbox"
        role="switch"
        name={name}
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="relative mt-0.5 h-7 w-12 shrink-0 cursor-pointer appearance-none rounded-full bg-gray-300 transition-colors before:absolute before:top-0.5 before:left-0.5 before:size-6 before:rounded-full before:bg-white before:shadow before:transition-transform checked:bg-gray-900 checked:before:translate-x-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-900"
      />
    </label>
  );
}

export function SettingsForm({
  action,
  defaults,
}: {
  action: (prev: SettingsFormState, formData: FormData) => Promise<SettingsFormState>;
  defaults: Settings;
}) {
  const [state, formAction, pending] = useActionState(action, {});
  const e = state.fieldErrors ?? {}; // errores por campo
  // Estos interruptores muestran u ocultan campos, por eso viven en el estado.
  const [askCode, setAskCode] = useState(defaults.require_access_code);
  const [showNames, setShowNames] = useState(defaults.show_reserver_names);
  const [showPrices, setShowPrices] = useState(defaults.show_prices);
  const [companions, setCompanions] = useState(defaults.allow_companions);
  const [suggestions, setSuggestions] = useState(defaults.allow_suggestions);

  return (
    <form noValidate action={formAction} onSubmit={conservarDatos(formAction)} className="flex flex-col gap-6">
      <label className="flex flex-col gap-1">
        <span className="font-medium">Mensaje de bienvenida</span>
        <span className="text-sm text-gray-600 dark:text-gray-400">
          Lo verán tus invitados al entrar. Opcional.
        </span>
        <textarea
          name="welcome_message"
          rows={3}
          maxLength={1000}
          defaultValue={defaults.welcome_message ?? ""}
          placeholder="¡Gracias por acompañarme! 💕"
          className={fieldClass(e.welcome_message)}
          aria-invalid={!!e.welcome_message}
        />
        <FieldError message={e.welcome_message} />
      </label>

      <hr className="border-gray-200 dark:border-gray-800" />

      <Toggle
        name="require_access_code"
        label="Pedir código de acceso"
        help={
          askCode
            ? "Tus invitados escriben el código que les mandas junto con el link."
            : "Con el link basta para entrar. Cualquiera que tenga el link podrá ver el evento y apartar regalos."
        }
        checked={askCode}
        onChange={setAskCode}
      />

      <Toggle
        name="show_reserver_names"
        label="Mostrar quién apartó"
        help="Apagado: solo ves “Apartado”, para que los regalos sean sorpresa. Encendido: ves el nombre de quien lo lleva. Puedes cambiarlo cuando quieras."
        checked={showNames}
        onChange={setShowNames}
      />

      <Toggle
        name="show_prices"
        label="Mostrar precios a los invitados"
        help="Si lo apagas, los invitados ven los regalos sin precio."
        checked={showPrices}
        onChange={setShowPrices}
      />

      <div className="flex flex-col gap-3">
        <Toggle
          name="allow_companions"
          label="Permitir acompañantes"
          help="Los invitados pueden decir cuántas personas llevan."
          checked={companions}
          onChange={setCompanions}
        />
        {companions && (
          <label className="flex flex-col gap-1 border-l-2 border-gray-200 pl-4">
            <span className="text-sm font-medium">Máximo de acompañantes por invitado (1 a 20)</span>
            <input
              name="max_companions"
              type="number"
              min={1}
              max={20}
              required
              defaultValue={defaults.max_companions ?? 1}
              className={fieldClass(e.max_companions)}
              aria-invalid={!!e.max_companions}
            />
            <FieldError message={e.max_companions} />
          </label>
        )}
      </div>

      <div className="flex flex-col gap-3">
        <Toggle
          name="allow_suggestions"
          label="Sugerencia de regalo"
          help="Los invitados pueden agregar un regalo que no esté en tu lista. El rango de precio es solo una guía para ellos."
          checked={suggestions}
          onChange={setSuggestions}
        />
        {suggestions && (
          <div className="grid grid-cols-2 gap-3 border-l-2 border-gray-200 pl-4">
            <p className="col-span-2 text-sm text-gray-600 dark:text-gray-400">
              Pon 0 (o déjalo vacío) para no poner límite de ese lado.
            </p>
            <label className="flex flex-col gap-1">
              <span className="text-sm font-medium">Precio mínimo (MXN)</span>
              <input
                name="suggestion_min_price"
                inputMode="decimal"
                defaultValue={defaults.suggestion_min_price ?? ""}
                placeholder="0 = sin mínimo"
                className={fieldClass(e.suggestion_min_price)}
                aria-invalid={!!e.suggestion_min_price}
              />
              <FieldError message={e.suggestion_min_price} />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-sm font-medium">Precio máximo (MXN)</span>
              <input
                name="suggestion_max_price"
                inputMode="decimal"
                defaultValue={defaults.suggestion_max_price ?? ""}
                placeholder="0 = sin máximo"
                className={fieldClass(e.suggestion_max_price)}
                aria-invalid={!!e.suggestion_max_price}
              />
              <FieldError message={e.suggestion_max_price} />
            </label>
          </div>
        )}
      </div>

      <FormMessage error={state.error} />
      <Aviso state={state} />
      <button type="submit" disabled={pending} className={buttonClass}>
        {pending ? "Guardando…" : "Guardar configuración"}
      </button>
    </form>
  );
}
