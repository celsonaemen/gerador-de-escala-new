# JardinAi 40 — Frontend

Interface web inicial do JardinAi 40, construída com React, TypeScript e Vite.

## Requisitos

- Node.js 20.19+ ou 22.12+
- npm

## Executar localmente

No terminal, entre na pasta `frontend` e execute:

```bash
npm install
npm run dev
```

Abra o endereço informado pelo Vite (normalmente http://localhost:5173).

## Gerar build de produção local

```bash
npm run build
npm run preview
```

## Estado desta versão

- Interface responsiva com identidade corporativa verde e amarelo.
- Navegação entre os módulos principais.
- Dashboard com indicadores demonstrativos.
- Listagem, busca, inclusão e ativação/desativação demonstrativa de motoristas.
- Matrícula única validada no estado local da interface.
- Telas iniciais para linhas, rotas, escalas, folgas, banco de horas e relatórios.

Os dados desta versão são temporários e ficam apenas no estado do navegador. Ainda não há conexão com Supabase, autenticação ou persistência. Não utilizar dados pessoais reais nesta demonstração.

## Próximas integrações

1. Configurar Supabase e variáveis de ambiente.
2. Criar o modelo de dados e políticas de acesso.
3. Implementar CRUD persistente de motoristas, linhas, trechos e jornadas.
4. Construir importação validada de arquivos Excel.
5. Desenvolver regras de cobertura, descanso e sugestões de substituição.