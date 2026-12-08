"use client";

import { useState } from "react";
import { chamarApi, TIPOS, type ErroApi, type Ponto } from "@/lib/config";

const BOTAO =
  "min-h-11 cursor-pointer rounded-md px-4 font-semibold text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-70";

export default function PaginaAdmin() {
  const [senha, setSenha] = useState("");
  const [pendentes, setPendentes] = useState<Ponto[] | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [aviso, setAviso] = useState("");
  const [ocupado, setOcupado] = useState<number | "login" | null>(null);

  const cabecalhos = { "X-Admin-Senha": senha };

  async function entrar(e: React.FormEvent) {
    e.preventDefault();
    if (!senha) {
      setErro("Informe a senha do painel.");
      return;
    }
    setOcupado("login");
    try {
      setPendentes(await chamarApi<Ponto[]>("/api/admin/pontos/pendentes", { headers: cabecalhos }));
      setErro(null);
    } catch (falha) {
      setErro((falha as ErroApi).mensagem);
    } finally {
      setOcupado(null);
    }
  }

  async function analisar(ponto: Ponto, acao: "aprovar" | "rejeitar") {
    setOcupado(ponto.id);
    setAviso("");
    try {
      await chamarApi(`/api/admin/pontos/${ponto.id}/${acao}`, { method: "PATCH", headers: cabecalhos });
      setPendentes((lista) => lista?.filter((p) => p.id !== ponto.id) ?? null);
      setAviso(`${ponto.nome}: ${acao === "aprovar" ? "aprovado e já visível no mapa" : "rejeitado"}.`);
      setErro(null);
    } catch (falha) {
      setErro((falha as ErroApi).mensagem);
    } finally {
      setOcupado(null);
    }
  }

  function sair() {
    setSenha("");
    setPendentes(null);
    setAviso("");
    setErro(null);
  }

  return (
    <div className="flex-1 lg:overflow-y-auto">
      <div className="mx-auto w-full max-w-3xl p-4 lg:p-8">
        <h1 className="font-titulo text-2xl font-bold leading-tight">Painel do centro comunitário</h1>

        {pendentes === null ? (
          <form onSubmit={entrar} noValidate className="mt-6 max-w-sm rounded-xl border border-borda bg-superficie p-6">
            <p className="text-tinta-suave">Entre com a senha para analisar as sugestões de pontos.</p>
            <label htmlFor="senha" className="mt-4 block font-medium">
              Senha
            </label>
            <input
              id="senha"
              type="password"
              autoComplete="current-password"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              aria-invalid={!!erro}
              aria-describedby={erro ? "senha-erro" : undefined}
              className={`mt-1 min-h-11 w-full rounded-md border px-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-placa focus-visible:ring-offset-1 ${
                erro ? "border-erro" : "border-borda"
              }`}
            />
            {erro && (
              <p id="senha-erro" role="alert" className="mt-1 text-sm text-erro">
                {erro}
              </p>
            )}
            <button
              type="submit"
              disabled={ocupado === "login"}
              className={`${BOTAO} mt-4 w-full bg-placa hover:bg-placa-escura focus-visible:ring-placa`}
            >
              {ocupado === "login" ? "Entrando…" : "Entrar"}
            </button>
          </form>
        ) : (
          <section aria-labelledby="titulo-pendentes" className="mt-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 id="titulo-pendentes" className="font-titulo text-xl font-semibold">
                Sugestões pendentes ({pendentes.length})
              </h2>
              <button
                type="button"
                onClick={sair}
                className="min-h-11 cursor-pointer rounded-md px-3 font-medium text-placa underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-placa"
              >
                Sair
              </button>
            </div>

            <p aria-live="polite" className="mt-2 text-tinta-suave empty:hidden">
              {aviso}
            </p>
            {erro && (
              <p role="alert" className="mt-2 rounded-md border border-erro p-3 text-erro">
                {erro}
              </p>
            )}

            {pendentes.length === 0 ? (
              <p className="mt-6 text-tinta-suave">Nenhuma sugestão esperando análise.</p>
            ) : (
              <ul className="mt-4 flex flex-col gap-4">
                {pendentes.map((p) => (
                  <li key={p.id} className="rounded-xl border border-borda bg-superficie p-5">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <h3 className="font-titulo text-lg font-semibold leading-tight">{p.nome}</h3>
                        <p className="text-tinta-suave">{p.bairro}</p>
                      </div>
                      <span className="rounded-full border border-cobre px-3 py-0.5 text-sm font-medium text-cobre">
                        Pendente
                      </span>
                    </div>
                    <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
                      <dt className="font-semibold">Endereço</dt>
                      <dd>{p.endereco}</dd>
                      <dt className="font-semibold">Horário</dt>
                      <dd>{p.horario}</dd>
                      <dt className="font-semibold">Aceita</dt>
                      <dd>{p.tiposResiduo.map((t) => TIPOS[t]).join(", ")}</dd>
                      <dt className="font-semibold">Local</dt>
                      <dd>
                        <a
                          href={`https://www.openstreetmap.org/?mlat=${p.latitude}&mlon=${p.longitude}#map=17/${p.latitude}/${p.longitude}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-placa underline underline-offset-2"
                        >
                          Ver no mapa (abre em nova aba)
                        </a>
                      </dd>
                      <dt className="font-semibold">Enviado em</dt>
                      <dd>{new Date(p.criadoEm).toLocaleString("pt-BR")}</dd>
                    </dl>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={ocupado === p.id}
                        onClick={() => analisar(p, "aprovar")}
                        aria-label={`Aprovar ${p.nome}`}
                        className={`${BOTAO} bg-placa hover:bg-placa-escura focus-visible:ring-placa`}
                      >
                        Aprovar
                      </button>
                      <button
                        type="button"
                        disabled={ocupado === p.id}
                        onClick={() => analisar(p, "rejeitar")}
                        aria-label={`Rejeitar ${p.nome}`}
                        className={`${BOTAO} bg-erro hover:brightness-90 focus-visible:ring-erro`}
                      >
                        Rejeitar
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}
      </div>
    </div>
  );
}
