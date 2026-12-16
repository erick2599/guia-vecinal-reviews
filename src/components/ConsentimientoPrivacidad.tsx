'use client';

import Link from 'next/link';

interface Props {
  checked: boolean;
  onChange: (valor: boolean) => void;
  textoAntes?: string;
  textoDespues?: string;
}

/**
 * Consentimiento para publicar datos personales o enviarlos al equipo de la
 * guía. El enlace abre la política de privacidad en una pestaña nueva.
 */
export default function ConsentimientoPrivacidad({
  checked,
  onChange,
  textoAntes = 'He leído y acepto la ',
  textoDespues = ', y entiendo que mi reseña quedará pública en el sitio.',
}: Props) {
  return (
    <div className="rounded-lg border border-gray-200 bg-gray-50/60 p-3">
      <label className="flex cursor-pointer items-start gap-2 text-xs leading-relaxed text-gray-700">
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="mt-0.5 h-4 w-4 shrink-0 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
        />
        <span>
          {textoAntes}
          <Link
            href="/privacidad"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-indigo-600 hover:underline"
          >
            política de privacidad
          </Link>
          {textoDespues}
        </span>
      </label>
    </div>
  );
}
