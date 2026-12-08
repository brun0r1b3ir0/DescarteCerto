"use client";

import { useRef, useState } from "react";
import MapaDinamico from "@/components/MapaDinamico";
import { chamarApi, LISTA_TIPOS, TIPOS, type ErroApi, type TipoResiduo } from "@/lib/config";

type Campos = { nome: string; bairro: string; endereco: string; horario: string };
type Posicao = { latitude: number; longitude: number };
type Erros = Partial<Record<keyof Campos | "tiposResiduo" | "posicao", string>>;

const VAZIO: Campos = { nome: "", bairro: "", endereco: "", horario: "" };
const MSG_VALIDACAO = "Revise os campos destacados.";

// Mesmas regras e mensagens do backend (NovoPontoRequest).
const REGRAS: Record<keyof Campos, { rotulo: string; max: number; obrigatorio: string; ajuda?: string }> = {
  nome: { rotulo: "Nome do ponto", max: 100, obrigatorio: "Informe o nome do ponto." },
  bairro: { rotulo: "Bairro", max: 80, obrigatorio: "Informe o bairro." },
  endereco: { rotulo: "Endereço", max: 200, obrigatorio: "Informe o endereço do ponto.", ajuda: "Rua, número e complemento." },
  horario: { rotulo: "Horário de funcionamento", max: 100, obrigatorio: "Informe o horário de funcionamento.", ajuda: "Exemplo: Seg a sex, 8h às 17h" },
};

function validarCampo(campo: keyof Campos, valor: string) {
  const regra = REGRAS[campo];
  if (!valor.trim()) return regra.obrigatorio;
  if (valor.length > regra.max) return `${regra.rotulo} deve ter no máximo ${regra.max} caracteres.`;
  return undefined;
}

export default function PaginaSugerir() {
  const [campos, setCampos] = useState<Campos>(VAZIO);
  const [tipos, setTipos] = useState<TipoResiduo[]>([]);
  const [posicao, setPosicao] = useState<Posicao | null>(null);
  const [erros, setErros] = useState<Erros>({});
  const [resumo, setResumo] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [sucesso, setSucesso] = useState(false);
  const resumoRef = useRef<HTMLDivElement>(null);

  function validarTudo(): Erros {
    const novos: Erros = {};
    (Object.keys(REGRAS) as (keyof Campos)[]).forEach((c) => {
      const e = validarCampo(c, campos[c]);
      if (e) novos[c] = e;
    });
    if (tipos.length === 0) novos.tiposResiduo = "Escolha pelo menos um tipo de resíduo.";
    if (!posicao) novos.posicao = "Clique no mapa para marcar o local.";
    return novos;
  }

  function mostrarErros(novos: Erros, mensagem: string) {
    setErros(novos);
    setResumo(mensagem);
    // Espera o resumo aparecer na tela antes de mover o foco.
    requestAnimationFrame(() => resumoRef.current?.focus());
  }

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setSucesso(false);
    const novos = validarTudo();
    if (Object.keys(novos).length > 0) {
      mostrarErros(novos, MSG_VALIDACAO);
      return;
    }
    setEnviando(true);
    try {
      await chamarApi("/api/pontos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...campos, tiposResiduo: tipos, ...posicao }),
      });
      setCampos(VAZIO);
      setTipos([]);
      setPosicao(null);
      setErros({});
      setResumo(null);
      setSucesso(true);
      window.scrollTo({ top: 0 });
    } catch (falha) {
      const { mensagem, erros: doServidor } = falha as ErroApi;
      const { latitude, longitude, ...outros } = doServidor;
      mostrarErros({ ...outros, posicao: latitude ?? longitude }, mensagem);
    } finally {
      setEnviando(false);
    }
  }

  function alternarTipo(t: TipoResiduo) {
    const novos = tipos.includes(t) ? tipos.filter((x) => x !== t) : [...tipos, t];
    setTipos(novos);
    if (erros.tiposResiduo && novos.length > 0) setErros({ ...erros, tiposResiduo: undefined });
  }

  function escolher(latitude: number, longitude: number) {
    setPosicao({ latitude, longitude });
    setErros((atual) => ({ ...atual, posicao: undefined }));
  }

  const listaErros = Object.entries(erros).filter(([, msg]) => msg) as [string, string][];

  return (
    // Celular: texto, mapa, formulário. Desktop: coluna do formulário à esquerda e mapa à direita.
    <div className="flex flex-1 flex-col bg-superficie lg:grid lg:min-h-0 lg:grid-cols-[400px_1fr] lg:grid-rows-[auto_minmax(0,1fr)]">
      <div className="border-borda p-4 lg:border-r lg:px-6 lg:pt-6">
        <h1 className="font-titulo text-2xl font-bold leading-tight">Sugerir ponto de coleta</h1>
        <p className="mt-2 text-tinta-suave">
          Conhece um lugar que recebe lixo eletrônico? Envie os dados. O ponto aparece no mapa depois que o centro
          comunitário aprovar.
        </p>

        <div aria-live="polite">
          {sucesso && (
            <p className="mt-4 rounded-md border border-placa bg-placa-clara p-3 text-tinta">
              Sugestão enviada. Ela aparece no mapa depois de aprovada.
            </p>
          )}
        </div>

        {resumo && (listaErros.length > 0 || resumo !== MSG_VALIDACAO) && (
          <div
            ref={resumoRef}
            tabIndex={-1}
            role="alert"
            aria-labelledby="titulo-erros"
            className="mt-4 rounded-md border border-erro p-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-erro"
          >
            <h2 id="titulo-erros" className="font-semibold text-erro">
              {resumo}
            </h2>
            {listaErros.length > 0 && (
              <ul className="mt-1 list-disc pl-5 text-erro">
                {listaErros.map(([campo, msg]) => (
                  <li key={campo}>
                    <a href={`#${campo === "tiposResiduo" ? "tipo-CELULARES" : campo}`} className="underline underline-offset-2">
                      {msg}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      <div className="h-[50vh] lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:h-auto">
        <MapaDinamico pontos={[]} escolha={posicao} aoEscolher={escolher} rotulo="Mapa para escolher o local do ponto" />
      </div>

      <div className="border-borda p-4 lg:overflow-y-auto lg:border-r lg:px-6 lg:pb-6 lg:pt-0">
        <form onSubmit={enviar} noValidate className="flex flex-col gap-5">
          {(Object.keys(REGRAS) as (keyof Campos)[]).map((c) => (
            <div key={c}>
              <label htmlFor={c} className="block font-medium">
                {REGRAS[c].rotulo}
              </label>
              {REGRAS[c].ajuda && (
                <p id={`${c}-ajuda`} className="text-sm text-tinta-suave">
                  {REGRAS[c].ajuda}
                </p>
              )}
              <input
                id={c}
                name={c}
                value={campos[c]}
                maxLength={REGRAS[c].max}
                autoComplete="off"
                onChange={(e) => setCampos({ ...campos, [c]: e.target.value })}
                onBlur={(e) => setErros({ ...erros, [c]: validarCampo(c, e.target.value) })}
                aria-invalid={!!erros[c]}
                aria-describedby={[REGRAS[c].ajuda && `${c}-ajuda`, erros[c] && `${c}-erro`].filter(Boolean).join(" ") || undefined}
                className={`mt-1 min-h-11 w-full rounded-md border bg-superficie px-3 text-tinta focus:outline-none focus-visible:ring-2 focus-visible:ring-placa focus-visible:ring-offset-1 ${
                  erros[c] ? "border-erro" : "border-borda"
                }`}
              />
              {erros[c] && (
                <p id={`${c}-erro`} className="mt-1 text-sm text-erro">
                  {erros[c]}
                </p>
              )}
            </div>
          ))}

          <fieldset aria-describedby={erros.tiposResiduo ? "tipos-erro" : undefined}>
            <legend className="font-medium">Tipos aceitos</legend>
            <div className="mt-2 grid grid-cols-1 gap-1 sm:grid-cols-2">
              {LISTA_TIPOS.map((t) => (
                <label key={t} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-md px-1 hover:bg-placa-clara/50">
                  <input
                    id={`tipo-${t}`}
                    type="checkbox"
                    checked={tipos.includes(t)}
                    onChange={() => alternarTipo(t)}
                    className="h-5 w-5 cursor-pointer accent-placa"
                  />
                  {TIPOS[t]}
                </label>
              ))}
            </div>
            {erros.tiposResiduo && (
              <p id="tipos-erro" className="mt-1 text-sm text-erro">
                {erros.tiposResiduo}
              </p>
            )}
          </fieldset>

          <div id="posicao" tabIndex={-1} className="rounded-md focus:outline-none">
            <p className="font-medium">Local no mapa</p>
            <p className={`text-sm ${erros.posicao ? "text-erro" : "text-tinta-suave"}`} aria-live="polite">
              {erros.posicao ??
                (posicao
                  ? `Local marcado: ${posicao.latitude.toFixed(5)}, ${posicao.longitude.toFixed(5)}. Clique de novo para mudar.`
                  : "Clique no mapa para marcar o local.")}
            </p>
          </div>

          <button
            type="submit"
            disabled={enviando}
            className="min-h-11 cursor-pointer rounded-md bg-placa px-4 font-semibold text-white transition-colors hover:bg-placa-escura focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-placa focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-70"
          >
            {enviando ? "Enviando…" : "Enviar sugestão"}
          </button>
        </form>
      </div>
    </div>
  );
}
