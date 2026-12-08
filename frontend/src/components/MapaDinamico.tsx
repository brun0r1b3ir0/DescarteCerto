"use client";

import dynamic from "next/dynamic";

// Leaflet acessa `window` ao ser importado: carrega só no navegador.
const MapaDinamico = dynamic(() => import("./Mapa"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center bg-placa-clara text-tinta-suave" role="status">
      Carregando mapa…
    </div>
  ),
});

export default MapaDinamico;
