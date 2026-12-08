# Descarte Certo

Mapa colaborativo de pontos de descarte de lixo eletrônico.

Protótipo do projeto de extensão universitária "Mapa Colaborativo de Descarte de Lixo Eletrônico" (Ciência da Computação), ligado aos ODS 11 (Cidades e comunidades sustentáveis) e 12 (Consumo e produção responsáveis), em parceria com um centro comunitário de bairro.

> Todos os pontos, bairros e endereços são **fictícios**. Este projeto não tem vínculo com nenhum órgão público ou empresa. Roda apenas localmente.

![Mapa com os pontos de coleta](docs/prints/01-mapa.png)

## O que dá para fazer

- **Mapa** (`/`): ver os pontos de coleta aprovados, filtrar por tipo de resíduo (celulares, computadores, pilhas e baterias, eletrodomésticos, cabos, lâmpadas) e clicar em um ponto para ver nome, bairro, endereço, horário e tipos aceitos.
- **Sugerir ponto** (`/sugerir`): enviar um novo ponto. A posição é escolhida clicando no mapa, e o ponto entra como pendente.
- **Painel** (`/admin`): o centro comunitário entra com uma senha e aprova ou rejeita as sugestões pendentes.

## Pré-requisitos

- **Java 21** (JDK). Confira com `java -version`.
- **Maven**: não precisa instalar. O backend usa o Maven Wrapper (`mvnw.cmd`), que baixa o Maven na primeira execução.
- **Node.js 20 ou mais novo**, com npm. Confira com `node -v`.

Se você tiver vários JDKs instalados, aponte o `JAVA_HOME` para o 21 antes de rodar o backend.

## Como rodar

Use dois terminais, um para cada parte.

### 1. Backend (API em http://localhost:8080)

```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

No Linux/macOS, use `./mvnw spring-boot:run`.

Na primeira execução, o banco H2 é criado em `backend/data/` e recebe 15 pontos fictícios aprovados. Para voltar ao estado inicial, pare a API e apague a pasta `backend/data/`.

### 2. Frontend (http://localhost:3000)

```powershell
cd frontend
npm install
npm run dev
```

Depois, abra http://localhost:3000.

## Senha de teste do painel

| Ambiente | Senha |
|---|---|
| Desenvolvimento (padrão) | `descarte-dev` |

Para usar outra senha, defina a variável `ADMIN_SENHA` antes de subir o backend:

```powershell
$env:ADMIN_SENHA = "minha-senha"; .\mvnw.cmd spring-boot:run
```

## Variáveis de ambiente

| Variável | Onde | Padrão | Para que serve |
|---|---|---|---|
| `ADMIN_SENHA` | backend | `descarte-dev` | Senha do painel `/admin` |
| `FRONTEND_URL` | backend | `http://localhost:3000` | Origem liberada no CORS |
| `NEXT_PUBLIC_API_URL` | frontend | `http://localhost:8080` | Endereço da API (veja `frontend/.env.example`) |

## API

| Método | Rota | Descrição |
|---|---|---|
| GET | `/api/pontos?tipo=` | Lista os pontos aprovados. `tipo` é opcional: `CELULARES`, `COMPUTADORES`, `PILHAS_BATERIAS`, `ELETRODOMESTICOS`, `CABOS` ou `LAMPADAS` |
| POST | `/api/pontos` | Cria um ponto como pendente |
| GET | `/api/admin/pontos/pendentes` | Lista os pendentes (header `X-Admin-Senha`) |
| PATCH | `/api/admin/pontos/{id}/aprovar` | Aprova um ponto (header `X-Admin-Senha`) |
| PATCH | `/api/admin/pontos/{id}/rejeitar` | Rejeita um ponto (header `X-Admin-Senha`) |

Os erros voltam em português, no formato `{ "mensagem": "...", "erros": { "campo": "..." } }`.

Exemplo de POST:

```json
{
  "nome": "Ponto Verde Recanto Novo",
  "bairro": "Recanto Novo",
  "endereco": "Rua das Bromélias, 88",
  "latitude": -22.68,
  "longitude": -43.34,
  "tiposResiduo": ["CELULARES", "CABOS"],
  "horario": "Seg a sex, 9h às 17h"
}
```

## Telas

| Sugerir ponto: validação | Sugerir ponto: preenchido |
|---|---|
| ![Formulário com erros de validação](docs/prints/02-sugerir-erros.png) | ![Formulário preenchido com o local marcado](docs/prints/03-sugerir-preenchido.png) |

| Painel do centro comunitário | Celular |
|---|---|
| ![Painel com uma sugestão pendente](docs/prints/04-painel-admin.png) | ![Mapa no celular](docs/prints/05-mapa-celular.png) |

## Problemas comuns

**Erro `PKIX path building failed` no Maven ou falha ao baixar fontes no `npm run dev`.** Isso acontece quando um antivírus ou proxy inspeciona as conexões HTTPS. O Windows confia no certificado dele, mas o Java e o Node usam listas próprias. Faça os dois usarem os certificados do sistema e reabra o terminal:

```powershell
setx MAVEN_OPTS "-Djavax.net.ssl.trustStoreType=Windows-ROOT"
setx NODE_OPTIONS "--use-system-ca"
```

**O mapa mostra "Não foi possível conectar à API".** O backend não está rodando em http://localhost:8080, ou `NEXT_PUBLIC_API_URL` aponta para outro endereço.

## Estrutura

```
backend/    Java 21 + Spring Boot 3 (Web, Data JPA, Validation) + H2 em arquivo
frontend/   Next.js (App Router) + TypeScript + Tailwind CSS + react-leaflet (OpenStreetMap)
docs/       Prints das telas
```

As decisões de design (paleta, tipografia, componentes e acessibilidade) ficam em [`frontend/DESIGN.md`](frontend/DESIGN.md).
