# Agendamento Esportivo

Sistema full-stack para gestão de quadras esportivas e agendamento de horários, com cálculo de preço dinâmico no backend, prevenção de conflitos de reserva, política de cancelamento e bloqueios administrativos.

## Tecnologias Utilizadas

### Backend (`AgendamentoEsportivo.Api`)
- **.NET 11** / ASP.NET Core Web API (Controllers + Services)
- **Entity Framework Core 11** + **SQL Server 2022** (Docker)
- **FluentValidation** (validação explícita de payloads)
- **OpenAPI + Scalar** (documentação interativa em desenvolvimento)
- **ProblemDetails (RFC 7807 / RFC 9457)** + `IExceptionHandler` (tratamento global de erros)
- **xUnit** (testes unitários e de integração — planejado nas Sprints 2 e 4)

### Frontend (`AgendamentoEsportivo.Frontend`)
- **React 19** + **TypeScript** + **Vite**
- **React Router** (roteamento SPA)
- **Axios** (cliente HTTP com tratamento centralizado de `ProblemDetails`)
- **React Hook Form** (gerenciamento de formulários)
- **Sonner** (notificações/toasts)
- **CSS Modules** (estilização isolada por componente; Tailwind CSS em aberto para adoção futura)

## Arquitetura e Estrutura do Projeto

```text
AgendamentoEsportivo2/
├── AgendamentoEsportivo.Api/
│   ├── Controllers/          # Camada HTTP (recebe requisições e delega aos serviços)
│   ├── Data/                 # AppDbContext, Configurations/ e Migrations/
│   ├── Exceptions/           # Exceções de domínio (NotFound, Conflict, BusinessRule)
│   ├── Handlers/             # GlobalExceptionHandler (IExceptionHandler + ProblemDetails)
│   └── Program.cs            # Registro de DI e pipeline HTTP
├── AgendamentoEsportivo.Frontend/
│   ├── src/
│   │   ├── components/       # Componentes reutilizáveis (ui/ e por domínio sob demanda)
│   │   ├── hooks/            # Hooks customizados
│   │   ├── layouts/          # Casca da aplicação (Header, Sidebar, Outlet)
│   │   ├── lib/              # Configuração do Axios, helper de ProblemDetails e utilitários
│   │   ├── pages/            # Telas associadas às rotas
│   │   ├── services/         # Chamadas aos endpoints da API
│   │   └── types/            # Contratos e tipagens TypeScript
│   └── .env.example
├── docs/
│   ├── ROADMAP.md            # Visão geral das sprints e decisões arquiteturais
│   └── tasks/                # Especificação detalhada de cada task
└── docker-compose.yml        # Container do SQL Server 2022 com volume persistente
```

### Principais Decisões Arquiteturais
- **Arquitetura em Camadas (Backend):** Controllers lidam apenas com HTTP; regras de negócio ficam isoladas em Services e lançam exceções de domínio (`NotFoundException`, `ConflictException`, `BusinessRuleException`), traduzidas para `ProblemDetails` pelo `GlobalExceptionHandler`.
- **Validação Manual com FluentValidation:** validadores registrados via `AddValidatorsFromAssemblyContaining<Program>()` e disparados explicitamente com `await validator.ValidateAndThrowAsync(request)` nas operações de escrita, garantindo suporte completo a validações assíncronas e fluxo explícito sem reflection.
- **Segurança de Credenciais:** a senha do container fica no `.env` da raiz (fora do Git) e a connection string da API é armazenada via `dotnet user-secrets` em ambiente de desenvolvimento.
- **Fonte Única de Verdade (Preço):** todo cálculo de tarifa acontece exclusivamente no backend.
- **Datas e Fuso Horário:** persistência em UTC com avaliação de regras de negócio no fuso `America/Sao_Paulo`.

## Regras de Negócio

- **Funcionamento e Slots:** grade de horários padrão (07:00 às 23:00) em blocos configuráveis (ex.: 1 hora).
- **Preço Dinâmico:**
  - Tarifa diurna (`DayHourlyRate`) antes das 18h.
  - Tarifa noturna (`NightHourlyRate`) a partir das 18h.
  - Adicional de fim de semana (`WeekendSurchargePercent`) aplicado aos sábados e domingos.
- **Conflito de Horários:** impede reservas sobrepostas na mesma quadra para reservas ativas ou bloqueios administrativos (`409 Conflict`), com proteção contra concorrência.
- **Cancelamento:** bloqueado quando faltar menos de 24 horas para o início da reserva (`422 Unprocessable Entity`).
- **Exclusão de Quadras:** exclusão lógica (*soft delete* com `IsActive = false`) para preservar o histórico de reservas.

## Pré-requisitos

- [.NET 11 SDK](https://dotnet.microsoft.com/)
- [Node.js](https://nodejs.org/) (com npm)
- [Docker](https://www.docker.com/) e Docker Compose

## Como Executar Localmente

### 1. Subir o banco de dados (SQL Server via Docker)

Crie um arquivo `.env` na raiz do repositório com a senha do usuário `sa`:

```env
MSSQL_SA_PASSWORD=SuaSenhaForte@123
```

Inicie o container (mapeado na porta `1435` para evitar conflito com instâncias locais do SQL Server no Windows):

```powershell
docker compose up -d
```

> **Inicialização automática no build:** em modo `Debug`, o `AgendamentoEsportivo.Api.csproj` executa `docker compose up -d` automaticamente antes de cada compilação. Para isso funcionar, basta estar com o **Docker Desktop aberto**
### 2. Configurar e executar a API

Configure a connection string usando `dotnet user-secrets` (os valores ficam fora do repositório):

```powershell
dotnet user-secrets set "ConnectionStrings:DefaultConnection" "Server=localhost,1435;Database=AgendamentoEsportivoDb;User Id=sa;Password=SuaSenhaForte@123;TrustServerCertificate=True;" --project AgendamentoEsportivo.Api
```

Execute a API:

```powershell
dotnet run --project AgendamentoEsportivo.Api
```

> **Migrations automáticas em Desenvolvimento:** ao iniciar a API em `Development`, o `Program.cs` executa `db.Database.Migrate()` automaticamente — criando o banco de dados (caso ainda não exista) e aplicando todas as migrations pendentes. Não é necessário rodar `dotnet ef database update` manualmente. Ao alterar entidades ou configurações do EF Core, basta gerar a nova migration com:
>
> ```powershell
> dotnet ef migrations add NomeDaMigration --project AgendamentoEsportivo.Api
> ```

- API: `http://localhost:5181`
- Documentação interativa (Scalar): `http://localhost:5181/scalar/v1`
- Schema OpenAPI: `http://localhost:5181/openapi/v1.json`

### 3. Configurar e executar o Frontend

Entre na pasta do frontend, copie o arquivo de ambiente, instale as dependências e inicie o servidor de desenvolvimento:

```powershell
cd AgendamentoEsportivo.Frontend
Copy-Item .env.example .env
npm install
npm run dev
```

- Frontend: `http://localhost:5173`

## Endpoints Disponíveis

| Método | Rota | Descrição |
| :--- | :--- | :--- |
| `GET` | `/health` | Verifica a saúde da API e a conexão com o SQL Server |
| `GET` | `/scalar/v1` | Interface interativa da documentação OpenAPI (apenas em `Development`) |
| `GET` | `/openapi/v1.json` | Especificação OpenAPI em JSON (apenas em `Development`) |

## Progresso do Desenvolvimento

Acompanhamento completo em [docs/ROADMAP.md](./docs/ROADMAP.md).

- **Sprint 0 — Setup do Projeto** *(em andamento)*
  - [ ] 0.1 Inicializar Git, `.gitignore` e solution
  - [x] 0.2 Configurar Entity Framework Core com SQL Server
  - [x] 0.3 Configurar OpenAPI + Scalar
  - [x] 0.4 Configurar política de CORS
  - [x] 0.5 Configurar FluentValidation e tratamento global de erros (`ProblemDetails`)
  - [x] 0.6 Configurar stack base do Frontend
- **Sprint 1 — Gestão de Quadras (CRUD Base):** planejada
- **Sprint 2 — Agendamento e Regras de Negócio:** planejada
- **Sprint 3 — Cancelamento e Bloqueios Administrativos:** planejada
- **Sprint 4 — Refinamento, Testes de Integração e UX:** planejada
- **Sprint 5 — Autenticação e Perfis (JWT):** planejada
