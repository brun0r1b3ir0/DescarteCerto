"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useEffect, useRef } from "react";
import { MapContainer, Marker, Popup, TileLayer, useMap, useMapEvents } from "react-leaflet";
import { MAPA_INICIAL, TIPOS, type Ponto } from "@/lib/config";

// divIcon com SVG inline: dispensa as imagens padrão do Leaflet, que quebram no bundler.
function icone(corPino: string, corCentro: string) {
  return L.divIcon({
    className: "marcador-ponto",
    html: `<svg viewBox="0 0 32 40" width="32" height="40" aria-hidden="true"><path d="M16 1C7.7 1 1 7.6 1 15.8 1 26.6 16 39 16 39s15-12.4 15-23.2C31 7.6 24.3 1 16 1z" fill="${corPino}" stroke="#fff" stroke-width="2"/><circle cx="16" cy="15.5" r="5.5" fill="${corCentro}" stroke="#fff" stroke-width="2"/></svg>`,
    iconSize: [32, 40],
    iconAnchor: [16, 40],
    popupAnchor: [0, -36],
  });
}
const ICONE_PONTO = icone("#166534", "#b45309");
const ICONE_ESCOLHA = icone("#b45309", "#ffffff");

const semMovimento = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

type Props = {
  pontos: Ponto[];
  rotulo: string;
  /** Ponto para centralizar e abrir o popup (novo objeto a cada pedido). */
  foco?: Ponto | null;
  /** Posição escolhida no modo "sugerir ponto". */
  escolha?: { latitude: number; longitude: number } | null;
  aoEscolher?: (latitude: number, longitude: number) => void;
};

export default function Mapa({ pontos, rotulo, foco, escolha, aoEscolher }: Props) {
  const marcadores = useRef(new Map<number, L.Marker>());

  return (
    <div className="relative h-full w-full" role="region" aria-label={rotulo}>
      <MapContainer
        center={[MAPA_INICIAL.latitude, MAPA_INICIAL.longitude]}
        zoom={MAPA_INICIAL.zoom}
        className={`h-full w-full ${aoEscolher ? "cursor-crosshair" : ""}`}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {pontos.map((p) => (
          <Marker
            key={p.id}
            position={[p.latitude, p.longitude]}
            icon={ICONE_PONTO}
            title={p.nome}
            ref={(m) => {
              if (m) marcadores.current.set(p.id, m);
              else marcadores.current.delete(p.id);
            }}
          >
            <Popup>
              <p className="!m-0 font-titulo text-lg font-semibold leading-tight text-tinta">{p.nome}</p>
              <p className="!mb-0 !mt-1 text-tinta-suave">{p.bairro}</p>
              <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-2 gap-y-0.5 text-tinta">
                <dt className="font-semibold">Endereço</dt>
                <dd>{p.endereco}</dd>
                <dt className="font-semibold">Horário</dt>
                <dd>{p.horario}</dd>
              </dl>
              <p className="!mb-1 !mt-2 font-semibold text-tinta">Aceita</p>
              <ul className="flex flex-wrap gap-1">
                {p.tiposResiduo.map((t) => (
                  <li key={t} className="rounded-full bg-placa-clara px-2 py-0.5 text-sm text-tinta">
                    {TIPOS[t]}
                  </li>
                ))}
              </ul>
            </Popup>
          </Marker>
        ))}

        {escolha && (
          <Marker position={[escolha.latitude, escolha.longitude]} icon={ICONE_ESCOLHA} title="Local escolhido" />
        )}

        <Focar foco={foco} marcadores={marcadores} />
        {aoEscolher && <Escolher aoEscolher={aoEscolher} />}
      </MapContainer>
    </div>
  );
}

function Focar({ foco, marcadores }: { foco?: Ponto | null; marcadores: React.RefObject<Map<number, L.Marker>> }) {
  const mapa = useMap();
  useEffect(() => {
    if (!foco) return;
    const alvo: L.LatLngTuple = [foco.latitude, foco.longitude];
    const abrir = () => marcadores.current.get(foco.id)?.openPopup();
    if (semMovimento()) {
      mapa.setView(alvo, 14);
      abrir();
    } else {
      mapa.once("moveend", abrir);
      mapa.flyTo(alvo, 14, { duration: 0.8 });
    }
  }, [foco, mapa, marcadores]);
  return null;
}

function Escolher({ aoEscolher }: { aoEscolher: (latitude: number, longitude: number) => void }) {
  const mapa = useMap();
  const botao = useRef<HTMLButtonElement>(null);

  useMapEvents({ click: (e) => aoEscolher(e.latlng.lat, e.latlng.lng) });

  // Impede que o clique no botão também conte como clique no mapa.
  useEffect(() => {
    if (botao.current) L.DomEvent.disableClickPropagation(botao.current);
  }, []);

  // Alternativa ao clique para quem usa teclado: mover o mapa com as setas e marcar o centro.
  return (
    <button
      ref={botao}
      type="button"
      onClick={() => {
        const c = mapa.getCenter();
        aoEscolher(c.lat, c.lng);
      }}
      className="absolute bottom-6 left-1/2 z-[1000] min-h-11 -translate-x-1/2 cursor-pointer rounded-md border border-placa bg-superficie px-4 text-base font-medium text-placa shadow-md transition-colors hover:bg-placa-clara focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-placa focus-visible:ring-offset-2"
    >
      Marcar o centro do mapa
    </button>
  );
}
