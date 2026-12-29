# Instruções para agentes — JardinAi 40

Este repositório contém o projeto JardinAi 40. Antes de propor ou alterar código, leia obrigatoriamente:

1. [Contexto do produto](docs/PRODUCT_CONTEXT.md)
2. [Arquitetura e decisões](docs/ARCHITECTURE.md)
3. [Protocolo de colaboração entre agentes](docs/AGENT_COLLABORATION.md)

## Baseline de versão

- A baseline inicial é **JardinAi 40 — Frontend 100.0.0**.
- Essa identificação é de desenvolvimento e não representa release de produção ou sistema operacionalmente pronto.
- Antes de afirmar que uma versão está concluída, verificar build, testes e critérios de aceite; registrar o que foi realmente executado.
- Consultar e atualizar `CHANGELOG.md` em mudanças relevantes de versão.

## Regras obrigatórias

- O produto é uma aplicação para **uma única empresa**, não um SaaS multiempresa.
- O nome oficial é **JardinAi 40**.
- A aplicação será Web responsiva, com áreas distintas para administração/gestão e para motoristas.
- A unidade operacional inicial é Realeza–MG. O catálogo de linhas poderá contemplar linhas nacionais; não limite o catálogo à unidade inicial.
- A matrícula é o identificador único, estável e não reutilizável do motorista.
- Não apagar motoristas para resolver desligamentos: desativar, preservar histórico e reavaliar alocações futuras.
- Uma linha comercial pode conter vários trechos operacionais e diferentes motoristas. Nunca presumir que um motorista percorre a linha comercial inteira.
- A geração automática deve respeitar restrições obrigatórias de descanso, disponibilidade, conflitos, folgas, jornada e regras trabalhistas/contratuais configuradas. Preferências de balanceamento são objetivos secundários, nunca podem violar restrições obrigatórias.
- O sistema sugere substitutos e sinaliza falta de cobertura; um gestor deve aprovar a escala antes da publicação.
- PostgreSQL/Supabase será a fonte oficial dos dados. Excel/OneDrive é uma origem de importação e destino de exportação, não o banco principal.
- Não inventar dados reais de motoristas, horários, linhas ou regras trabalhistas. Dados de demonstração devem estar identificados como fictícios.
- Não incluir credenciais, tokens, códigos OTP, telefones reais ou dados pessoais em commits, logs de agentes, fixtures ou documentação.
- Não conectar serviços pagos nem publicar dados reais sem autorização explícita.
- Não introduzir ML/LLM no núcleo de cálculo da escala nesta fase. LM Studio é uma possibilidade futura, documentada em [Arquitetura](docs/ARCHITECTURE.md).
- Não sobrescrever ou remover o legado sem análise e autorização. A interface nova está na pasta `frontend/` e foi iniciada em branch separada.
- Antes de encerrar uma tarefa, atualizar o registro de colaboração em `docs/AGENT_COLLABORATION.md`, registrar testes executados e pendências, e fazer commit na branch de trabalho.

## Escopo imediato

O primeiro produto funcional deve permitir ao gestor cadastrar/importar os dados necessários, gerar uma escala automaticamente, revisar cobertura e conflitos, aprovar/publicar a escala e permitir que cada motorista consulte sua própria escala em um portal separado.

A autenticação OTP por celular faz parte do desenho do portal, mas o envio real de SMS depende da escolha e configuração de um provedor. Enquanto isso não estiver aprovado/configurado, utilizar somente números e códigos de teste em ambiente de desenvolvimento, nunca um código fixo em produção.

## Como resolver divergências

Se código antigo contradisser estes documentos, não presuma que o código representa a decisão mais recente. Registre a divergência, explique o impacto e solicite decisão antes de alterar requisitos centrais. Atualize os documentos quando uma decisão for confirmada pelo responsável pelo produto.
