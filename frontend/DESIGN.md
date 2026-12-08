# Descarte Certo — Decisões de design

Referência única para todas as telas. Definido com as skills **ui-ux-pro-max** (design system, tipografia, UX de formulários) e **frontend-design** (direção estética).

## Conceito

**"Placa de circuito que volta para a terra."** O tema é lixo *eletrônico*, então o verde vem do verde de placa de circuito (PCB), e o acento vem do cobre das trilhas. Nada de folhinhas genéricas de "eco". O visual é limpo e funcional (estilo Minimalism/Swiss sugerido pela ui-ux-pro-max): o **mapa é o protagonista** e todo o resto fica quieto ao redor dele.

O único elemento "ousado" é o **marcador do mapa**: um pino verde-placa com um ponto de cobre no centro, como um ponto de solda. O resto da interface não compete com ele.

## Paleta

| Token | Hex | Uso | Contraste |
|---|---|---|---|
| `placa` (primária) | `#166534` | Botões principais, cabeçalho, marcadores, links | Branco sobre ela: 7,1:1 |
| `placa-escura` | `#14532D` | Hover/pressionado da primária | Branco: 9,1:1 |
| `placa-clara` | `#DCEFE1` | Chip selecionado, destaques suaves | Texto `tinta`: > 12:1 |
| `cobre` (acento) | `#B45309` | Status pendente, ponto do marcador, detalhes | Branco sobre ela: 5,0:1 |
| `fundo` | `#F3F7F2` | Fundo da página (verde-acinzentado, não creme) | — |
| `superficie` | `#FFFFFF` | Painéis, formulários, popups | — |
| `tinta` | `#14241B` | Texto principal | Sobre `superficie`: > 15:1 |
| `tinta-suave` | `#4B5E52` | Texto secundário, rótulos auxiliares | Sobre `superficie`: 7,0:1 |
| `borda` | `#D5E2D8` | Bordas de campos e divisórias | — |
| `erro` | `#B91C1C` | Erros, botão Rejeitar | Branco: 6,5:1 |

Regras:
- Cores ficam como tokens no tema do Tailwind (`bg-placa`, `text-tinta` etc.). Não escrever hex direto nos componentes.
- Nunca passar informação só pela cor: status sempre têm texto ("Pendente", "Aprovado").
- Tema claro apenas (protótipo).

## Tipografia

Carregada com `next/font/google` (sem `@import`, sem layout shift).

| Papel | Fonte | Pesos |
|---|---|---|
| Títulos e marca | **Bricolage Grotesque** | 600, 700 |
| Corpo, formulários, UI | **Figtree** | 400, 500, 600 |

Escala (rem): 0,875 (auxiliar) · 1 (corpo, mínimo 16px) · 1,25 (título de painel) · 1,5 (título de página) · 2 (marca no desktop).
- Altura de linha do corpo: 1,5. Títulos: 1,15.
- Linhas de texto com no máximo cerca de 70 caracteres (`max-w-prose`).
- Sentence case em tudo. **Sem** rótulos em CAIXA ALTA, **sem** "eyebrows" acima de títulos e **sem** destacar uma palavra isolada no título.

## Espaçamento e forma

- Base de 4px (escala padrão do Tailwind). Espaçamentos usados: 2, 3, 4, 6 e 8 (8–32px).
- Raios com hierarquia, não um raio único:
  - campos e botões: `rounded-md` (6px);
  - painéis e popups: `rounded-xl` (12px);
  - chips de filtro: `rounded-full`.
- Sombra só no que flutua sobre o mapa (painel no celular, popups). Cartões dentro de painéis usam borda, não sombra.
- Sem gradientes decorativos.

## Layout

Desktop (≥ 1024px): painel lateral fixo à esquerda e mapa ocupando o resto da altura.

```
┌──────────────────────────────────────────────────────────┐
│ ● Descarte Certo                Mapa Sugerir ponto Painel │  cabeçalho, fundo placa
├───────────────┬──────────────────────────────────────────┤
│ título        │                                          │
│ Filtrar por   │                                          │
│ tipo          │                                          │
│ (chips)       │              MAPA                        │
│               │         (marcadores)                     │
│ N pontos      │                                          │
│ encontrados   │                                          │
│               │                                          │
└───────────────┴──────────────────────────────────────────┘
   ~360px
```

Celular (< 1024px): empilhado. Cabeçalho com a navegação em uma segunda linha, título, chips de filtro (com quebra de linha, sem rolagem horizontal), mapa com cerca de 60vh e a lista abaixo. Na tela de sugerir, o mapa (50vh) vem antes dos campos.

```
┌────────────────────┐
│ ● Descarte Certo   │
│ Mapa Sugerir Painel│
├────────────────────┤
│ título             │
│ (chips em linhas)  │
├────────────────────┤
│       MAPA         │
│      (60vh)        │
├────────────────────┤
│ lista / formulário │
└────────────────────┘
```

A ordem no HTML é a mesma ordem visual do celular. No desktop, um CSS grid põe o mapa na coluna da direita, ocupando todas as linhas, e assim a ordem do teclado acompanha o que se vê.

O conteúdo do painel fica alinhado à esquerda. Nada de texto centralizado, exceto estados vazios curtos.

## Componentes

- **Cabeçalho**: fundo `placa`, marca "Descarte Certo" em Bricolage branca e navegação com links "Mapa", "Sugerir ponto" e "Painel". O link ativo é sublinhado e tem `aria-current="page"`.
- **Botão primário**: `bg-placa text-white`, hover `placa-escura`. Botão secundário: borda `placa`, texto `placa`, fundo branco. Botão perigoso (Rejeitar): `bg-erro text-white`. Altura mínima de 44px.
- **Chips de filtro** (celulares, computadores, pilhas e baterias, eletrodomésticos, cabos, lâmpadas): botões com `aria-pressed`. Quando desligados, têm borda `borda` e texto `tinta`. Quando ligados, `bg-placa-clara`, borda `placa` e um ✓ em SVG. O chip "Todos" limpa o filtro.
- **Marcador**: `L.divIcon` com SVG inline (pino `placa` com centro `cobre`). Isso evita o problema conhecido dos ícones padrão do Leaflet no bundler e dispensa imagens. Tamanho 32×40px.
- **Popup do ponto**: nome (Bricolage, 1,125rem), bairro, endereço, horário e tipos aceitos em uma lista de etiquetas pequenas (`placa-clara`).
- **Campos de formulário**: `<label>` visível sempre (nunca só placeholder), borda `borda`, foco com anel `placa`, erro em `erro` logo abaixo do campo, ligado ao campo por `aria-describedby`. A validação roda no `blur` e no envio. Quando o envio falha, um resumo de erros com `role="alert"` recebe o foco.
- **Seleção da posição**: texto de ajuda "Clique no mapa para marcar o local". Depois do clique, um marcador temporário em `cobre` e as coordenadas exibidas. Para quem usa teclado, o botão "Marcar o centro do mapa" sobre o mapa: o mapa se move com as setas e o botão marca o centro.
- **Status**: etiquetas com texto. Pendente em `cobre`, Aprovado em `placa`, Rejeitado em `erro`.
- **Ícones**: SVG inline, poucos e com `aria-hidden="true"`. Sem emojis e sem biblioteca de ícones.

## Movimento

- Transições de 150–200ms apenas em resposta a ações: hover, foco e abrir/fechar.
- Sem animações de entrada de seção.
- Respeitar `prefers-reduced-motion`: desligar transições e o `flyTo` do mapa.

## Acessibilidade (obrigatório)

- Contraste mínimo de 4,5:1 (todos os pares acima atendem).
- Foco visível em tudo: `focus-visible:ring-2 ring-placa ring-offset-2`. Nunca remover o outline sem um substituto.
- Alvos de toque com no mínimo 44×44px.
- `lang="pt-BR"` no `<html>`, um `<h1>` por página e landmarks (`header`, `main`, `nav`).
- O mapa tem `aria-label` e os pontos ficam acessíveis também fora do mapa (contagem e lista no painel).
- Mensagens de sucesso e erro em região `aria-live`.

## Textos

- Português, voz ativa e frases curtas. Botões dizem o que fazem: "Enviar sugestão", "Aprovar", "Rejeitar", "Entrar".
- A mesma palavra vale por todo o fluxo: o botão "Enviar sugestão" gera a mensagem "Sugestão enviada. Ela aparece no mapa depois de aprovada."
- Erros dizem o que aconteceu e como resolver, sem pedir desculpas ("Informe o endereço do ponto.").
- Estado vazio convida à ação: "Nenhum ponto com esse tipo ainda. Conhece um? Sugira um ponto."
- Apenas a marca Descarte Certo e nomes de bairros e locais inventados.
