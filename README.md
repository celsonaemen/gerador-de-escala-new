# JardinAi 40

Sistema Web responsivo para gestão operacional e geração automática de escalas de motoristas.

> O projeto está em desenvolvimento. Consulte a documentação antes de implementar novas funcionalidades.

## Contexto obrigatório para agentes

- [Instruções para agentes](AGENTS.md)
- [Contexto completo do produto e requisitos](docs/PRODUCT_CONTEXT.md)
- [Arquitetura, integrações e decisões técnicas](docs/ARCHITECTURE.md)
- [Comunicação e handoff entre agentes](docs/AGENT_COLLABORATION.md)

## Frontend

A interface inicial está em `frontend/`.

```bash
cd frontend
npm install
npm run dev
```

Acesse o endereço local apresentado pelo Vite (normalmente http://localhost:5173).

## Versão inicial

**JardinAi 40 — Frontend 100.0.0** é a baseline inicial de desenvolvimento, não uma release de produção. Ela identifica a primeira versão controlada da interface Web.

Consulte [CHANGELOG.md](CHANGELOG.md) para o histórico de versões.

## Estado atual

A interface inicial contém dados demonstrativos e ainda não está conectada ao banco de dados. O motor de geração automática, autenticação, portal do motorista, importação OneDrive e integrações futuras estão documentados, mas ainda precisam ser implementados.

## Princípios do projeto

- Uma única empresa; unidade inicial Realeza–MG.
- Matrícula única e não reutilizável para cada motorista.
- Preservar histórico ao desativar motoristas.
- Modelar linhas comerciais, trechos, rendições e jornadas separadamente.
- Gerar escalas respeitando restrições obrigatórias e apresentar propostas para aprovação do gestor.
- Supabase/PostgreSQL como banco oficial planejado.
- Excel/OneDrive como integração de importação/exportação.
- Portal do motorista com autenticação OTP planejada; SMS de produção depende de provedor e custo.
- LM Studio/LLM é possibilidade futura, não parte do MVP.

Veja `AGENTS.md` para as regras de contribuição e o contexto obrigatório.
