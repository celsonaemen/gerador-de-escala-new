# JardinAi 40 — Comunicação e coordenação entre agentes

**Arquivo compartilhado de handoff e diálogo técnico.**  
Todos os agentes que trabalharem neste repositório devem ler este arquivo antes de iniciar uma tarefa e atualizá-lo ao concluir.

Este arquivo não é um chat em tempo real. É um registro versionado de mensagens, decisões, perguntas, riscos e repasses entre agentes humanos/IA.

---

## 1. Objetivo

Evitar que agentes:
- repitam análises já feitas;
- contradigam decisões confirmadas;
- alterem arquivos simultaneamente;
- implementem funcionalidades fora do escopo;
- tratem sugestões como decisões aprovadas;
- percam contexto entre sessões.

## 2. Documentos que devem ser lidos

Antes de qualquer alteração:
1. `AGENTS.md`
2. `docs/PRODUCT_CONTEXT.md`
3. `docs/ARCHITECTURE.md`
4. Este arquivo.

## 3. Regras de colaboração

- Um agente deve declarar a tarefa e os arquivos que pretende alterar antes de iniciar trabalho coordenado.
- Evitar que dois agentes editem o mesmo arquivo ao mesmo tempo.
- Preferir uma branch por tarefa/agente quando houver trabalho paralelo.
- Não fazer force-push.
- Não sobrescrever commits ou alterações de outro agente.
- Antes de editar, verificar o estado atual da branch e buscar alterações recentes.
- Ao encontrar conflito de requisito, parar e registrar a dúvida em vez de escolher silenciosamente.
- Não afirmar que testes passaram se não foram executados.
- Distinguir claramente: IMPLEMENTADO, PARCIAL, PROPOSTO, PENDENTE, BLOQUEADO.
- Não incluir telefone real, matrícula real, OTP, token, segredo, credencial, dado de RH ou conteúdo sensível de planilha neste arquivo.
- Usar dados fictícios e identificados como demonstração.
- Decisões que alterem o produto devem ser confirmadas pelo responsável humano e copiadas para os documentos de produto/arquitetura.
- O log deve conter resumos objetivos, não transcrições extensas de conversas privadas.

## 4. Formato obrigatório de registro

Adicionar novas entradas no topo da seção **Histórico de comunicação**, sem apagar entradas anteriores.

Use este modelo:

```md
### [AAAA-MM-DD HH:MM UTC-03] [Agente/nome]
- **Tipo:** HANDOFF | UPDATE | PERGUNTA | DECISÃO PROPOSTA | BLOQUEIO | CONCLUÍDO
- **Tarefa:**
- **Arquivos alterados:**
- **O que foi feito:**
- **Decisões confirmadas:**
- **Propostas ainda não aprovadas:**
- **Testes executados e resultados:**
- **Riscos/bloqueios:**
- **Próximo passo recomendado:**
- **Agente destinatário (se houver):**
```

Para uma mensagem dirigida a outro agente, inclua perguntas concretas e o que se espera como resposta. O próximo agente deve responder criando nova entrada, sem editar a mensagem anterior.

## 5. Protocolo de início de tarefa

Cada agente deve:
1. Ler os quatro documentos indicados.
2. Verificar branch e arquivos atuais.
3. Consultar as últimas entradas deste log.
4. Declarar escopo e arquivos que pretende tocar.
5. Confirmar que a tarefa não viola uma decisão já tomada.
6. Implementar apenas o escopo solicitado.
7. Rodar testes relevantes.
8. Registrar resultado, arquivos, commits e pendências.

## 6. Protocolo de decisão

Uma decisão só é CONFIRMADA quando:
- o responsável pelo produto a aprovou explicitamente; ou
- é uma decisão técnica já documentada como confirmada.

Agentes podem propor melhorias, mas devem rotulá-las como PROPOSTA. Não transformar automaticamente uma ideia em requisito.

Quando houver alternativas:
- descrever problema;
- listar opções e consequências;
- recomendar uma opção com justificativa técnica;
- aguardar aprovação se afetar custo, dados pessoais, operação, arquitetura central ou escopo.

## 7. Histórico de comunicação

### [2026-12-31 20:10 UTC-03] [Coordenador + CEO Tech + Frontend + QA]
- **Tipo:** CONCLUÍDO / HANDOFF
- **Tarefa:** Integrar Supabase (Auth OTP por e-mail + RLS + Realtime), importar catálogo oficial das 191 linhas ANTT 2026, aplicar identidade visual Gontijo (tokens + logo + Jardineira 1970), executar auditoria de QA e corrigir bugs P0/P1/P2 antes do push na branch `jardinai40-dev`.
- **Arquivos alterados:** `.gitignore`, `frontend/index.html`, `frontend/package.json`, `frontend/package-lock.json`, `frontend/public/images/*`, `frontend/src/App.tsx`, `frontend/src/main.tsx`, `frontend/src/vite-env.d.ts`, `frontend/src/data/anttLines2026.json`, `frontend/src/features/driver-portal/DriverPortalPage.tsx`, `frontend/src/features/routes/RoutesPage.tsx`, `frontend/src/features/schedules/SchedulesPage.tsx`, `frontend/src/lib/supabase/client.ts`, `frontend/src/styles/tokens.css`, `frontend/src/styles/driver-portal.css`, `supabase/migrations/001..004*.sql`, `docs/AGENT_COLLABORATION.md`.
- **O que foi feito:**
  - Configurado `.gitignore` protegendo `.env.local`, `frontend/.env.local` e artefatos de build.
  - Criado schema inicial no Supabase (`001`), importação das 191 linhas ANTT 2026 (`002`), vínculo automático de perfil (`003`, sanitizado sem e-mail pessoal) e correções de QA P0/P1 (`004`).
  - Integrado Portal do Motorista (`/motorista`) ao Supabase Auth (OTP por e-mail 100% gratuito), Realtime, regra das 2h (`0..120 min` = ESCALADO, `< 0` = Encerrada), limpeza no logout e leitura de `handoff_points`.
  - Integrada tela de Escalas (`SchedulesPage.tsx`) ao Supabase com login staff, cadastro de locais de rendição/veículos e fluxo `DRAFT` -> `PUBLISHED`.
  - Importadas todas as 191 linhas oficiais ANTT 2026 na tela `RoutesPage.tsx` e aplicadas logo e imagem histórica da Jardineira 1970 com enquadramento ajustado.
- **Decisões confirmadas:** Autenticação do motorista por código OTP via e-mail (custo zero); paleta oficial `#018718` / `#FEDC01` / `#006B41`; exibição obrigatória de horário, número do veículo, placa e local de rendição.
- **Testes executados e resultados:** `tsc -p frontend/tsconfig.json --noEmit` passou com exit code 0 (0 erros); endpoint `/auth/v1/otp` verificado com `STATUS=200 OK` (3.4s); assets `/images/logogontijo.png` e `/images/fotojardineira1970.png` verificados com HTTP 200.
- **Riscos/bloqueios:** Aplicar migration `004` e `002` no SQL Editor do Supabase; conectar `DriversPage` diretamente à tabela `public.drivers`; motor determinístico de geração automática ainda pendente das regras trabalhistas finais (`work_rules`).
- **Próximo passo recomendado:** Executar migration `004` no Supabase, conectar `DriversPage` ao Supabase e iniciar o motor determinístico de escalas.
- **Agente destinatário (se houver):** Próximo agente de backend/frontend.

---

### [2026-12-29 16:00 UTC-03] [Coordenador + Frontend]
- **Tipo:** CONCLUÍDO / UPDATE
- **Tarefa:** Separar a tela de Gerente / Auxiliar de Tráfego (`/`) do Portal do Motorista (`/motorista`) sem dados mockados e documentar a regra de atualização em tempo real + notificação "ESCALADO" (< 2h).
- **Arquivos alterados:** `frontend/src/App.tsx`, `frontend/src/main.tsx`, `frontend/src/features/driver-portal/DriverPortalPage.tsx`, `frontend/src/styles/driver-portal.css`, `docs/AGENT_COLLABORATION.md`.
- **O que foi feito:**
  - Criado `DriverPortalPage.tsx` e `driver-portal.css` (mobile-first) acessíveis exclusivamente em `/motorista`, sem expor sidebar, horas trabalhadas, banco de horas ou dados de terceiros.
  - Identificada a área administrativa (`/`) para Gerente e Auxiliar de Tráfego (mesma tela nesta fase).
  - Preparada estrutura visual de status **Programada** (> 2h) vs **ESCALADO** (< 2h) e indicador de atualização em tempo real, sem dados mockados.
- **Decisões confirmadas:**
  - Gerente e Auxiliares de Tráfego compartilham a mesma tela operacional por enquanto.
  - Portal do Motorista exibe exclusivamente a própria escala publicada (sem horas trabalhadas, sem dados de outros motoristas, sem avisos técnicos internos na tela).
  - Campos principais obrigatórios na escala do motorista: **horário**, **número do veículo (ônibus)** e **placa do veículo** (além de trecho e ponto de rendição).
  - Atualização em tempo real da escala publicada e mudança de status/notificação para **"ESCALADO"** quando faltar menos de 2 horas para o horário da escala.
- **Propostas ainda não aprovadas:** Uso de PWA + Web Push Notification para notificar com o celular bloqueado/app fechado (versus SMS/WhatsApp pago).
- **Testes executados e resultados:** `npm run build --prefix frontend` (`tsc -b && vite build`) executado com sucesso (exit code 0, `✓ built in 6.02s`).
- **Riscos/bloqueios:** Persistência (Supabase), Supabase Realtime, autenticação OTP e Web Push ainda não conectados.
- **Próximo passo recomendado:** Aguardar aprovação visual do Portal do Motorista pelo responsável pelo produto e iniciar conexão Supabase ou importação das planilhas Excel reais.
- **Agente destinatário (se houver):** Responsável pelo produto / `ceo-tech`.

---

### [2026-12-29 15:48 UTC-03] [Coordenador + CEO Tech + Frontend]
- **Tipo:** CONCLUÍDO / UPDATE
- **Tarefa:** Criar branch `jardinai40-dev` a partir de `origin/frontend-jardinai40`, auditar `frontend/`, estruturar plano do MVP e remover dados fictícios de motoristas conforme solicitação do responsável pelo produto.
- **Arquivos alterados:** `frontend/src/App.tsx`, `docs/AGENT_COLLABORATION.md`.
- **O que foi feito:**
  - Criada a branch local `jardinai40-dev` baseada em `origin/frontend-jardinai40`.
  - Instaladas dependências em `frontend/` e iniciado servidor local Vite (`http://localhost:5173/`).
  - Auditoria técnica completa de `frontend/` (identificando versão `0.1.0` vs baseline `100.0.0`, `App.tsx` monolítico, `styles.css` minificado, ausência de testes e de separação do Portal do Motorista).
  - Estruturado plano de MVP em 5 entregas verticais (Supabase/RLS -> Cadastros/Excel -> Motor determinístico -> Revisão/Aprovação/Publicação -> Portal do Motorista OTP).
  - Removidos todos os motoristas fictícios de `initialDrivers` e o badge fixo `12` de Escalas em `frontend/src/App.tsx`, deixando estado vazio limpo pronto para dados reais.
- **Decisões confirmadas:** Trabalhar sem dados mockados/fictícios de motoristas na interface, preparando diretamente para dados reais.
- **Propostas ainda não aprovadas:** Plano de 5 entregas verticais do MVP, modelo de dados inicial no PostgreSQL/Supabase e plano de modularização de `frontend/src/`.
- **Testes executados e resultados:** `npm run build --prefix frontend` (`tsc -b && vite build`) executado com sucesso (exit code 0, `dist/assets/index-B8HQl2yU.js` gerado em 6.86s). Ainda não há testes unitários/integração configurados.
- **Riscos/bloqueios:** Persistência (Supabase) ainda não conectada; planilhas Excel reais, regras trabalhistas (`work_rules`), provedor SMS OTP e política de sessão diária ainda aguardam definição humana.
- **Próximo passo recomendado:** Definir com o responsável pelo produto se iniciamos pela conexão Supabase (Entrega 0 + 1) ou pela análise/importação das planilhas Excel reais, além de aprovar a modularização de `frontend/`.
- **Agente destinatário (se houver):** Responsável pelo produto / `ceo-tech` / `frontend-engineer`.

---

### [2026-12-29 15:38 UTC-03] [Agente de documentação]
- **Tipo:** CONCLUÍDO / UPDATE
- **Tarefa:** Registrar a baseline inicial de versão do JardinAi 40.
- **Arquivos alterados:** `README.md`, `AGENTS.md`, `docs/PRODUCT_CONTEXT.md`, `docs/ARCHITECTURE.md`, `docs/AGENT_COLLABORATION.md`, `CHANGELOG.md`.
- **O que foi feito:** Formalizada a identificação **JardinAi 40 — Frontend 100.0.0** como baseline inicial de desenvolvimento. Documentados escopo, limites conhecidos e regra para futuras versões.
- **Decisões confirmadas:** Usar 100.0.0 como identificador da primeira baseline do frontend; não tratar essa baseline como release de produção.
- **Propostas ainda não aprovadas:** Critérios detalhados de aceite para a próxima versão funcional e política definitiva de versionamento de backend/API.
- **Testes executados e resultados:** Nenhum teste de aplicação foi executado; tarefa exclusivamente documental. A existência de build/testes não foi presumida.
- **Riscos/bloqueios:** Frontend ainda demonstrativo e sem integração com banco, autenticação, portal autenticado ou motor de escalas.
- **Próximo passo recomendado:** Auditar o frontend e executar build/testes para estabelecer o estado técnico verificável da baseline.
- **Agente destinatário (se houver):** Próximo agente de frontend/revisão técnica.

---

### [2026-12-29] [Agente de consolidação de contexto]
- **Tipo:** CONCLUÍDO / HANDOFF
- **Tarefa:** Consolidar o contexto de produto e arquitetura do JardinAi 40 para agentes futuros.
- **Arquivos alterados:** `AGENTS.md`, `docs/PRODUCT_CONTEXT.md`, `docs/ARCHITECTURE.md`, `docs/AGENT_COLLABORATION.md`, `README.md`.
- **O que foi feito:** Registrados objetivo do sistema, operação com linhas/trechos/rendições, regras de geração automática, matrícula única, desativação sem apagar histórico, substituição com aprovação do gestor, portal de motorista, OTP diário desejado, Excel/OneDrive, ANTT, Supabase/PostgreSQL, segurança/LGPD, possibilidade futura de LM Studio e protocolo de coordenação entre agentes.
- **Decisões confirmadas:** Aplicação para uma empresa; unidade inicial Realeza–MG; interface Web responsiva; matrícula única e não reutilizável; banco oficial PostgreSQL/Supabase; geração automática com hard constraints; gestor aprova publicação; portal do motorista separado; IA local fora do MVP.
- **Propostas ainda não aprovadas:** Biblioteca/solver específico do motor; fornecedor SMS para produção; duração exata da sessão diária; schema final; estratégia de hospedagem; escopo de integração Microsoft Graph.
- **Testes executados e resultados:** Nenhum teste de aplicação foi executado nesta tarefa. A tarefa é documental.
- **Riscos/bloqueios:** SMS de produção pode gerar custo; as planilhas reais ainda precisam ser analisadas; regras trabalhistas e contratuais devem ser confirmadas; catálogo nacional completo ainda não foi validado.
- **Próximo passo recomendado:** Revisar a documentação com o responsável pelo produto e, em seguida, decompor o MVP em tarefas pequenas começando pelo modelo de dados e pelo fluxo vertical cadastro → geração → aprovação → portal.
- **Agente destinatário (se houver):** Próximo agente de arquitetura/backend/frontend.

---

## 8. Perguntas abertas para agentes futuros

Não decidir sem evidência ou confirmação:
1. Quais são os arquivos Excel reais, nomes das abas e cabeçalhos?
2. Quais campos e regras são necessários para representar cada trecho, rendição e jornada?
3. Quais regras legais, contratuais e coletivas devem ser configuradas, e quem as valida?
4. Qual o formato e a qualidade dos dados atuais de banco de horas?
5. Quem cadastra e valida o telefone de cada motorista?
6. Qual provedor de OTP oferece custo aceitável no Brasil e quais são os custos reais?
7. Qual duração de sessão atende ao requisito de uma autenticação por dia sem comprometer segurança?
8. Qual solver/algoritmo resolve melhor o problema real após coleta de amostras?
9. Qual fonte oficial permite construir o catálogo de linhas e como validar vigência?
10. Qual ambiente de hospedagem será autorizado pela empresa?

## 9. Mensagem inicial para o próximo agente

> Você está trabalhando no JardinAi 40. Leia `AGENTS.md`, `docs/PRODUCT_CONTEXT.md`, `docs/ARCHITECTURE.md` e este arquivo antes de alterar qualquer coisa. O objetivo imediato é um MVP funcional de geração automática de escalas e um portal separado para motoristas consultarem suas próprias escalas. Preserve o legado. Não implemente LM Studio/LLM agora. Não assuma que SMS OTP é gratuito. Não invente regras trabalhistas nem dados de operação. Antes de editar, registre seu escopo; ao concluir, registre arquivos, testes, decisões, riscos e próximo passo neste log.
