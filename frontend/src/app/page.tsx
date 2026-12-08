"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import MapaDinamico from "@/components/MapaDinamico";
import { chamarApi, LISTA_TIPOS, TIPOS, type ErroApi, type Ponto, type TipoResiduo } from "@/lib/config";

export default function PaginaMapa() {
  const [tipo, setTipo] = useState<TipoResiduo | null>(null);
  const [pontos, setPontos] = useState<Ponto[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [foco, setFoco] = useState<Ponto | null>(null);

  useEffect(() => {
    let ativo = true;
    chamarApi<Ponto[]>(tipo ? `/api/pontos?tipo=${tipo}` : "/api/pontos")
      .then((dados) => ativo && (setPontos(dados), setErro(null)))
      .catch((e: ErroApi) => ativo && setErro(e.mensagem))
      .finally(() => ativo && setCarregando(false));
    return () => {
      ativo = false;
    };
  }, [tipo]);

  function filtrar(novo: TipoResiduo | null) {
    setCarregando(true);
    setTipo(novo);
  }

  return (
    // Celular: texto, filtro, mapa, lista. Desktop: painel à esquerda (grid) e mapa ocupando a coluna direita.
    <div className="flex flex-1 flex-col bg-superficie lg:grid lg:min-h-0 lg:grid-cols-[360px_1fr] lg:grid-rows-[auto_auto_minmax(0,1fr)]">
        <div className="border-borda px-4 pt-4 lg:border-r lg:px-6 lg:pt-6">
          <h1 className="font-titulo text-2xl font-bold leading-tight">Onde descartar lixo eletrônico</h1>
          <p className="mt-2 text-tinta-suave">
            Encontre um ponto de coleta perto de você e veja o que cada um aceita.
          </p>
        </div>

        <section aria-labelledby="titulo-filtro" className="border-borda p-4 lg:border-r lg:p-6">
          <h2 id="titulo-filtro" className="font-titulo text-lg font-semibold">
            Filtrar por tipo
          </h2>
          <div className="mt-3 flex flex-wrap gap-2">
            <Chip ativo={tipo === null} aoClicar={() => filtrar(null)}>
              Todos
            </Chip>
            {LISTA_TIPOS.map((t) => (
              <Chip key={t} ativo={tipo === t} aoClicar={() => filtrar(t)}>
                {TIPOS[t]}
              </Chip>
            ))}
          </div>
        </section>

        <div id="mapa" className="h-[60vh] scroll-mt-2 lg:col-start-2 lg:row-span-3 lg:row-start-1 lg:h-auto">
          <MapaDinamico pontos={pontos} foco={foco} rotulo="Mapa dos pontos de coleta" />
        </div>

        <section
          aria-labelledby="titulo-lista"
          className="flex flex-col gap-3 border-borda p-4 lg:overflow-y-auto lg:border-r lg:px-6 lg:pb-6 lg:pt-0"
        >
          <h2 id="titulo-lista" className="font-titulo text-lg font-semibold">
            Pontos de coleta
          </h2>
          <p aria-live="polite" className="text-sm text-tinta-suave">
            {carregando
              ? "Carregando pontos…"
              : erro
                ? ""
                : `${pontos.length} ${pontos.length === 1 ? "ponto encontrado" : "pontos encontrados"}`}
          </p>
          {erro && (
            <p role="alert" className="rounded-md border border-erro bg-white p-3 text-erro">
              {erro}
            </p>
          )}
          {!carregando && !erro && pontos.length === 0 && (
            <p className="text-tinta-suave">
              Nenhum ponto com esse tipo ainda. Conhece um?{" "}
              <Link href="/sugerir" className="font-medium text-placa underline underline-offset-2">
                Sugira um ponto
              </Link>
              .
            </p>
          )}
          <ul className="flex flex-col gap-2">
            {pontos.map((p) => (
              <li key={p.id}>
                <button
                  type="button"
                  onClick={() => {
                    setFoco({ ...p });
                    // No celular o mapa fica acima da lista: rola até ele.
                    document.getElementById("mapa")?.scrollIntoView({ block: "nearest" });
                  }}
                  className="w-full cursor-pointer rounded-md border border-borda p-3 text-left transition-colors hover:border-placa hover:bg-placa-clara/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-placa focus-visible:ring-offset-2"
                >
                  <span className="block font-semibold">{p.nome}</span>
                  <span className="block text-sm text-tinta-suave">{p.bairro}</span>
                  <span className="block text-sm text-tinta-suave">{p.endereco}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
    </div>
  );
}

function Chip({ ativo, aoClicar, children }: { ativo: boolean; aoClicar: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={ativo}
      onClick={aoClicar}
      className={`inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border px-4 font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-placa focus-visible:ring-offset-2 ${
        ativo ? "border-placa bg-placa-clara text-tinta" : "border-borda bg-superficie text-tinta hover:border-placa"
      }`}
    >
      {ativo && (
        <svg aria-hidden="true" viewBox="0 0 20 20" className="h-4 w-4 fill-placa">
          <path d="M7.6 13.2 4.4 10l-1.4 1.4 4.6 4.6 9.4-9.4L15.6 5.2z" />
        </svg>
      )}
      {children}
    </button>
  );
}
