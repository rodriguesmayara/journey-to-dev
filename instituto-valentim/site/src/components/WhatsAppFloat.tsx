import React from "react";
import { getWhatsAppUrl } from "@/data/instituto";

/**
 * Botão flutuante verde do WhatsApp presente em todas as páginas no canto inferior direito.
 */
export function WhatsAppFloat() {
  return (
    <a
      href={getWhatsAppUrl()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Falar no WhatsApp com o Instituto Valentim"
      className="fixed bottom-4 right-4 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-[#25D366] text-white shadow-xl transition-transform duration-200 hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
    >
      <svg
        viewBox="0 0 32 32"
        className="h-6 w-6 fill-current"
        aria-hidden="true"
      >
        <path d="M16.002 3.2c-7.06 0-12.8 5.74-12.8 12.8 0 2.26.59 4.46 1.71 6.4L3.1 28.8l6.58-1.72a12.76 12.76 0 0 0 6.32 1.66h.01c7.06 0 12.8-5.74 12.8-12.8 0-3.42-1.33-6.63-3.75-9.05A12.72 12.72 0 0 0 16.002 3.2zm7.47 18.23c-.31.88-1.82 1.68-2.52 1.79-.64.1-1.45.14-2.34-.15-.54-.17-1.24-.4-2.13-.79-3.75-1.62-6.2-5.4-6.39-5.65-.19-.25-1.53-2.03-1.53-3.88 0-1.85.97-2.76 1.31-3.13.34-.37.75-.46 1-.46h.72c.23 0 .54-.09.84.64.31.75 1.06 2.59 1.15 2.78.09.19.16.41.03.66-.13.25-.19.41-.38.63-.19.22-.4.49-.57.66-.19.19-.39.39-.17.77.22.37.98 1.62 2.11 2.63 1.45 1.29 2.67 1.69 3.05 1.88.38.19.6.16.82-.09.22-.25.94-1.1 1.19-1.48.25-.37.5-.31.84-.19.34.13 2.19 1.03 2.56 1.22.38.19.63.28.72.44.09.16.09.92-.22 1.8z" />
      </svg>
    </a>
  );
}
