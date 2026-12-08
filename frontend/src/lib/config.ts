export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";

/** Centro e zoom iniciais do mapa. */
export const MAPA_INICIAL = { latitude: -22.9, longitude: -43.2, zoom: 9 };

export const TIPOS = {
  CELULARES: "Celulares",
  COMPUTADORES: "Computadores",
  PILHAS_BATERIAS: "Pilhas e baterias",
  ELETRODOMESTICOS: "Eletrodomésticos",
  CABOS: "Cabos",
  LAMPADAS: "Lâmpadas",
} as const;

export type TipoResiduo = keyof typeof TIPOS;

export const LISTA_TIPOS = Object.keys(TIPOS) as TipoResiduo[];

export type Ponto = {
  id: number;
  nome: string;
  bairro: string;
  endereco: string;
  latitude: number;
  longitude: number;
  tiposResiduo: TipoResiduo[];
  horario: string;
  status: "PENDENTE" | "APROVADO" | "REJEITADO";
  criadoEm: string;
};

export type ErroApi = { mensagem: string; erros: Record<string, string> };

/** Chama a API e lança ErroApi (mensagem em português) quando algo falha. */
export async function chamarApi<T>(caminho: string, init?: RequestInit): Promise<T> {
  let resposta: Response;
  try {
    resposta = await fetch(`${API_URL}${caminho}`, init);
  } catch {
    throw { mensagem: "Não foi possível conectar à API. Verifique se o backend está rodando.", erros: {} } satisfies ErroApi;
  }
  const corpo = await resposta.json().catch(() => null);
  if (!resposta.ok) {
    throw {
      mensagem: corpo?.mensagem ?? `Erro inesperado (${resposta.status}).`,
      erros: corpo?.erros ?? {},
    } satisfies ErroApi;
  }
  return corpo as T;
}
