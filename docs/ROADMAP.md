# Agendamento Esportivo — Roadmap do Projeto

## Legenda de Status

- ⬜ **Não completo** (`- [ ]`)
- ✅ **Finalizado** (`- [x]`)

---

## Stack e Decisões Arquiteturais

- **Backend (`AgendamentoEsportivo.Api/`)**: ASP.NET Core Web API (.NET 11) com **Controllers + Services** (arquitetura em camadas), Entity Framework Core + **SQL Server** (Docker), FluentValidation, OpenAPI + Scalar, xUnit.
- **Estrutura de Pastas da API**: `Controllers/` (HTTP), `Services/` (regras de negócio), `Entities/` (modelos do banco), `DTOs/` (contratos de entrada/saída), `Validators/` (FluentValidation), `Data/` (`AppDbContext`, `Configurations/`, `Migrations/`), `Exceptions/` (exceções de domínio) e `Handlers/` (`GlobalExceptionHandler`).
- **Frontend (`AgendamentoEsportivo.Frontend/`)**: React 19 + Vite + TypeScript, React Router, Axios, React Hook Form *(Zod opcional no futuro)*, Sonner (toasts) e **CSS Modules** *(Tailwind CSS v4 em aberto para o futuro)*.
- **Estrutura de Pastas do Frontend (`src/`)**: `components/` (criar subpastas sob demanda separando `components/ui/` para UI genérica e `components/<domínio>/` como `courts/` e `bookings/` para componentes de negócio), `layouts/` (Header, Sidebar, `<Outlet />` e menus por perfil), `pages/` (telas/rotas), `services/` (chamadas à API), `hooks/` (hooks customizados), `types/` (tipagens/DTOs) e `lib/` (`api.ts`, utilitários).
- **Padronização de Datas/Fuso**: Persistir datas em UTC (`DateTimeOffset` ou `DateTime` UTC) e converter para `America/Sao_Paulo` ao avaliar regras de negócio (horário noturno, fim de semana e janela de 24h).
- **Fonte Única de Verdade (Preço)**: Todo cálculo de preço acontece no backend. O endpoint de disponibilidade retorna o valor de cada slot para o frontend exibir no resumo antes da confirmação.
- **Tratamento de Erros**: Middleware global na API retornando `ProblemDetails` padronizado (`400`, `404`, `409`, `422`).

---

## Regras de Negócio Definidas

- **Funcionamento e Slots**: Horário padrão de funcionamento (ex: `07:00` às `23:00`) com blocos de duração (ex: slots de 1 hora).
- **Preço Dinâmico**:
  - **Diurno**: `DayHourlyRate` (antes das 18h).
  - **Noturno**: `NightHourlyRate` (a partir das 18h).
  - **Fim de Semana**: adicional configurado na quadra (`WeekendSurchargePercent`, ex: +20% sobre a tarifa do horário aos sábados e domingos).
- **Conflito de Horário**: Não permitir reservas sobrepostas na mesma quadra para reservas ativas ou bloqueios administrativos (retornar `409 Conflict` + proteção contra concorrência via transação/lock).
- **Cancelamento**: **Impedir** cancelamento quando faltar menos de **24 horas** para o início da reserva (retornar `422 Unprocessable Entity` ou `400 Bad Request`).
- **Exclusão de Quadras**: Usar **soft delete** (`IsActive = false`) para preservar o histórico de reservas.

---

## Sprint 0: Setup do Projeto

- [x] **0.1** `[SETUP]` [Inicializar Git, `.gitignore` e solution (`.sln` / `.slnx`)](./tasks/0.1.md) — ✅ Finalizado
- [x] **0.2** `[API]` [Configurar Entity Framework Core com SQL Server](./tasks/0.2.md) — ✅ Finalizado
- [x] **0.3** `[API]` [Configurar OpenAPI + Scalar (ou SwaggerUI)](./tasks/0.3.md) — ✅ Finalizado
- [x] **0.4** `[API]` [Configurar política de CORS](./tasks/0.4.md) — ✅ Finalizado
- [x] **0.5** `[API]` [Configurar FluentValidation e tratamento global de erros (`ProblemDetails`)](./tasks/0.5.md) — ✅ Finalizado
- [x] **0.6** `[WEB]` [Configurar Stack Base do Frontend](./tasks/0.6.md) — ✅ Finalizado

---

## Sprint 1: Gestão de Quadras (CRUD Base)

- [ ] **1.1** `[API]` [Criar entidade `Court` e gerar a primeira Migration](./tasks/1.1.md) — ⬜ Não completo
- [ ] **1.2** `[API]` [Criar DTOs, validadores e endpoints CRUD de `Court` (com soft delete)](./tasks/1.2.md) — ⬜ Não completo
- [ ] **1.3** `[WEB]` [Criar layout base, rotas e página de listagem de quadras](./tasks/1.3.md) — ⬜ Não completo
- [ ] **1.4** `[WEB]` [Criar formulário/modal de cadastro e edição de quadras](./tasks/1.4.md) — ⬜ Não completo

---

## Sprint 2: Agendamento e Regras de Negócio (Core)

- [ ] **2.1** `[API]` [Criar entidade `Booking` e gerar Migration](./tasks/2.1.md) — ⬜ Não completo
- [ ] **2.2** `[API]` [Implementar serviço de cálculo de preço dinâmico](./tasks/2.2.md) — ⬜ Não completo
- [ ] **2.3** `[API]` [Criar endpoint `GET /courts/{id}/availability`](./tasks/2.3.md) — ⬜ Não completo
- [ ] **2.4** `[API]` [Implementar `POST /bookings` com validação de conflito e concorrência](./tasks/2.4.md) — ⬜ Não completo
- [ ] **2.5** `[API]` [Criar projeto de testes xUnit (preço dinâmico e sobreposição)](./tasks/2.5.md) — ⬜ Não completo
- [ ] **2.6** `[WEB]` [Criar tela de agendamento com grade de horários disponíveis](./tasks/2.6.md) — ⬜ Não completo
- [ ] **2.7** `[WEB]` [Exibir resumo com preço calculado, confirmar reserva e tratar erros (`400`/`409`)](./tasks/2.7.md) — ⬜ Não completo

---

## Sprint 3: Cancelamento e Bloqueios Administrativos

- [ ] **3.1** `[API]` [Criar endpoint `GET /bookings` para listagem de reservas](./tasks/3.1.md) — ⬜ Não completo
- [ ] **3.2** `[API]` [Implementar `PATCH /bookings/{id}/cancel` com regra das 24h](./tasks/3.2.md) — ⬜ Não completo
- [ ] **3.3** `[API]` [Criar entidade `CourtBlock` e endpoints integrados à disponibilidade](./tasks/3.3.md) — ⬜ Não completo
- [ ] **3.4** `[API]` [Adicionar testes xUnit para cancelamento (< 24h) e bloqueios](./tasks/3.4.md) — ⬜ Não completo
- [ ] **3.5** `[WEB]` [Criar tela "Minhas Reservas" com cancelamento e alerta da janela de 24h](./tasks/3.5.md) — ⬜ Não completo
- [ ] **3.6** `[WEB]` [Criar tela/modal administrativo de bloqueio de horários](./tasks/3.6.md) — ⬜ Não completo

---

## Sprint 4: Refinamento, Testes de Integração e UX

- [ ] **4.1** `[API]` [Expandir testes unitários xUnit para cenários de borda](./tasks/4.1.md) — ⬜ Não completo
- [ ] **4.2** `[API]` [Adicionar testes de integração dos endpoints (`WebApplicationFactory`)](./tasks/4.2.md) — ⬜ Não completo
- [ ] **4.3** `[WEB]` [Refinar estados de loading, empty states e responsividade mobile](./tasks/4.3.md) — ⬜ Não completo
- [ ] **4.4** `[WEB]` [Revisar validações de formulário e tratamento amigável de erros](./tasks/4.4.md) — ⬜ Não completo

---

## Sprint 5: Autenticação e Perfis (Fase 2)

- [ ] **5.1** `[API]` [Criar entidade `User` e relacionar `Booking` com `UserId`](./tasks/5.1.md) — ⬜ Não completo
- [ ] **5.2** `[API]` [Implementar `POST /auth/register` e `POST /auth/login` com JWT](./tasks/5.2.md) — ⬜ Não completo
- [ ] **5.3** `[API]` [Proteger rotas por Role (`Admin`) e propriedade da reserva (`Customer`)](./tasks/5.3.md) — ⬜ Não completo
- [ ] **5.4** `[WEB]` [Criar telas de Login e Cadastro e gerenciar estado autenticado](./tasks/5.4.md) — ⬜ Não completo
- [ ] **5.5** `[WEB]` [Configurar interceptor do Axios (`Bearer Token`) e controle de menus por perfil](./tasks/5.5.md) — ⬜ Não completo
