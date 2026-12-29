# JardinAi 40 — Arquitetura, integrações e decisões técnicas

**Status:** arquitetura de referência para implementação incremental  
**Versão:** 1.0  
**Última consolidação:** 2026-12-29

Este documento descreve as decisões já tomadas, as propostas técnicas preferidas e os pontos que ainda exigem validação. Uma proposta futura não deve ser descrita como integração já implementada.

---

## Linha de base do produto — 100.0.0

**Identificador:** JardinAi 40 — Frontend 100.0.0  
**Classificação:** baseline inicial de desenvolvimento (não é release de produção).  
**Escopo:** primeira versão da interface Web administrativa, com navegação e componentes visuais iniciais.  
**Estado:** interface demonstrativa; ainda não integrada a banco real, autenticação, motor de escalas ou portal autenticado do motorista.

### Critério desta versão

A versão 100.0.0 identifica o ponto inicial controlado a partir do qual o desenvolvimento será organizado. Ela não significa que o sistema completo esteja funcional ou pronto para uso operacional. Dados apresentados na interface devem ser tratados como demonstrativos até validação e integração com fontes autorizadas.

### Limites conhecidos

- Frontend React + TypeScript + Vite existente em `frontend/`.
- Há telas/componentes iniciais e dados demonstrativos.
- Persistência Supabase/PostgreSQL ainda não conectada.
- Autenticação e autorização ainda não implementadas.
- Portal do motorista ainda não está implementado como fluxo autenticado.
- Motor determinístico de geração de escalas ainda não implementado.
- Importação OneDrive/Excel ainda não implementada.
- Integrações externas e LM Studio permanecem futuras.

### Regra de versionamento daqui em diante

- Manter `100.0.0` como identificação da baseline inicial.
- Não declarar uma versão como pronta sem verificar código, build, testes e critérios de aceite.
- Registrar mudanças relevantes no changelog e atualizar os documentos afetados.
- Distinguir versão de interface, versão do produto e status de implantação; não chamar baseline de produção.
- A próxima versão deve ser definida quando houver um incremento funcional verificável e critérios de aceite aprovados.

---

## 1. Decisões confirmadas

| Tema | Decisão |
|---|---|
| Produto | JardinAi 40 |
| Organização | Uma única empresa |
| Aplicação | Web responsiva |
| Unidade inicial | Realeza–MG |
| Catálogo | Preparado para linhas nacionais |
| Identificador do motorista | Matrícula única, estável e não reutilizável |
| Desligamento | Desativar, preservar histórico e revisar jornadas futuras |
| Interface | Direção corporativa verde/amarelo, escolhida como opção A |
| Ordem de trabalho | Interface primeiro; backend e regras depois, sem apagar o legado |
| Banco oficial | PostgreSQL via Supabase é a opção definida |
| Dados de planilha | Excel/OneDrive como importação/exportação, não como banco oficial |
| Escala | Geração automática com restrições obrigatórias e objetivos de equilíbrio |
| Substituição | Sistema sugere; gestor aprova |
| Publicação | Sempre após revisão/aprovação humana |
| Portal do motorista | Área separada, mobile-first, acesso individual |
| OTP | Nome completo + matrícula para localizar cadastro; código enviado ao telefone previamente vinculado |
| IA | ML/LLM com LM Studio somente como possibilidade futura; não faz parte do núcleo do MVP |

## 2. Arquitetura lógica desejada

A proposta preferida é manter o frontend Web separado da persistência e das regras de negócio:

```text
JardinAi 40
│
├── Área administrativa (React)
│   ├── Dashboard
│   ├── Cadastros
│   ├── Linhas / trechos / rendições
│   ├── Disponibilidade / folgas
│   ├── Gerador de escalas
│   ├── Revisão / aprovação / publicação
│   └── Relatórios
│
├── Portal do motorista (React, área/rotas separadas)
│   ├── Identificação
│   ├── Verificação OTP
│   └── Consulta da própria escala publicada
│
├── Serviços de aplicação (Supabase)
│   ├── PostgreSQL
│   ├── Auth
│   ├── Row Level Security (RLS)
│   ├── Storage (quando necessário)
│   └── Edge Functions / funções server-side
│
├── Motor de escalas (serviço determinístico)
│   ├── Validação de entradas
│   ├── Hard constraints
│   ├── Otimização de soft constraints
│   ├── Explicação de inviabilidade
│   └── Proposta de substituição
│
└── Integrações futuras
    ├── Microsoft Graph / OneDrive / Excel
    ├── ANTT / fontes oficiais de linhas e horários
    └── LM Studio / modelo local (assistente opcional)
```

O diagrama é uma arquitetura-alvo, não uma descrição do estado já implementado.

## 3. Frontend

### Base escolhida

- React.
- TypeScript.
- Vite.
- CSS responsivo; a interface inicial usa CSS próprio.
- Lucide React para ícones.
- GitHub para versionamento.
- Desenvolvimento local inicialmente.
- Vercel pode ser avaliado para hospedagem Web posteriormente, mas não está configurado nem é requisito para o MVP local.

A interface administrativa e o portal do motorista podem compartilhar componentes visuais e autenticação, mas devem ter rotas, layouts, navegação e autorização distintos.

Estrutura de diretórios sugerida para evolução (não obrigatória até revisão do código):
```text
frontend/
  src/
    app/
    components/
    features/
      dashboard/
      drivers/
      routes/
      schedules/
      driver-portal/
      auth/
    lib/
      supabase/
    styles/
```

Evitar transformar `App.tsx` em arquivo monolítico. Extrair módulos à medida que a implementação avançar.

## 4. Backend e persistência

### Supabase / PostgreSQL

Supabase foi escolhido como caminho preferido para reduzir a necessidade de manter servidor, autenticação e banco separados.

Responsabilidades:
- PostgreSQL como fonte oficial.
- Supabase Auth para sessões e autenticação quando adequado.
- RLS para isolamento de dados por usuário/escopo.
- Edge Functions ou serviço server-side para operações privilegiadas.
- Storage apenas para arquivos/documentos quando necessário.

Regras de segurança:
- A chave anon/public pode estar no frontend, com RLS correta.
- A chave service-role e segredos de provedores nunca podem estar no frontend.
- Toda operação sensível deve validar usuário, perfil, escopo e autorização no servidor.
- Não confiar em matrícula ou ID enviado pelo cliente para decidir quais escalas o motorista pode ver.
- O backend deve derivar a identidade autenticada e autorizar a consulta.
- Usar migrations versionadas para alterações de schema.

### Modelo de domínio inicial sugerido

O schema final deve ser desenhado a partir das planilhas e das regras reais. Entidades candidatas:

- `drivers`: ID interno, matrícula UNIQUE, nome, status, telefone protegido/normalizado, timestamps.
- `driver_phone_verifications` ou campos de verificação seguros: estado e data da verificação, sem guardar OTP em texto puro.
- `users/profiles`: identidade autenticada, perfil e vínculo ao motorista quando aplicável.
- `operating_units`: unidade, inicialmente Realeza–MG.
- `commercial_lines`: linha comercial, origem/destino, identificadores, status e origem do dado.
- `line_stops`: pontos/paradas ordenados no itinerário, se necessários.
- `operational_segments`: trechos executáveis, sequência, origem/destino, duração e referências.
- `handoff_points`: pontos de rendição.
- `departures/trips`: partidas em datas/horários.
- `duties/shifts`: jornada de trabalho efetiva do motorista.
- `assignments`: alocação de motorista a jornada/trecho.
- `availability`: disponibilidade e indisponibilidade.
- `days_off/leave_periods`: folgas, férias e afastamentos.
- `work_rules`: regras parametrizadas, vigência, fonte e escopo.
- `hour_bank_entries`: lançamentos de crédito/débito com origem e auditoria.
- `schedule_runs`: execução do gerador, parâmetros e status.
- `schedule_versions`: versões de propostas/publicações.
- `audit_events`: histórico de alterações.
- `imports`: arquivo de origem, hash, usuário, resultado e erros.

Não criar tabelas às cegas. Confirmar cardinalidade, regras e estrutura dos arquivos antes da migration inicial.

### Histórico

- Matrícula deve ter índice/constraint UNIQUE e não deve ser reciclada.
- Preferir desativação lógica para motoristas.
- Não apagar escala publicada para corrigir uma mudança: versionar e auditar.
- Registrar quem alterou, quando, o que mudou e a justificativa nas operações críticas.

## 5. Autenticação do portal do motorista por OTP

### Fluxo pretendido

1. O gestor cadastra o motorista e associa um número de celular verificado.
2. O motorista abre o portal mobile.
3. Informa nome completo e matrícula.
4. O servidor localiza o cadastro, normaliza/valida os dados e verifica elegibilidade.
5. O servidor solicita OTP para o número que já está cadastrado e verificado.
6. O motorista informa o código.
7. O servidor valida o OTP e cria sessão.
8. O portal consulta somente a escala do motorista vinculado à identidade autenticada.
9. A política desejada é exigir verificação uma vez por dia, mantendo sessão segura dentro da janela definida. Deve haver expiração, logout e revogação.

O fluxo não deve revelar se determinada matrícula ou telefone existe. Respostas para cadastros não encontrados devem ser genéricas. Aplicar rate limits por IP, matrícula e telefone, CAPTCHA quando apropriado e controles contra enumeração/abuso.

### Possibilidade de custo zero

A integração real por SMS **não deve ser presumida gratuita**.

Supabase Phone Auth exige configurar um provedor de SMS suportado (por exemplo, Twilio, MessageBird ou Vonage). O Supabase fornece a integração de autenticação, mas o envio de mensagens depende do provedor e pode gerar cobrança. A documentação oficial também descreve limites/rate limits e números/códigos de teste para desenvolvimento. Ver:
- [Supabase — Phone Login](https://supabase.com/docs/guides/auth/phone-login)
- [Supabase — Password/Phone Auth](https://supabase.com/docs/guides/auth/passwords)

Opções:
- **Desenvolvimento:** números de teste e OTP fixo configurados no ambiente de teste, sem enviar SMS real. Não usar isso em produção.
- **Produção:** cotar provedores disponíveis no Brasil e estimar custo pelo número de motoristas, acessos e reenvios.
- **WhatsApp:** Supabase documenta canal WhatsApp somente com provedores Twilio/Twilio Verify; não considerar gratuito sem contrato/preço verificado.
- **Alternativa:** avaliar autenticação por link/código de e-mail se a empresa aceitar, mas isso não substitui o requisito de celular sem aprovação do responsável pelo produto.

Não implementar um gerador de OTP próprio no frontend nem enviar código por serviço gratuito não confiável. Não guardar OTP em texto puro, nem colocar segredo de SMS em código cliente.

### Política diária

O pedido de produto é autenticação por código uma vez por dia. A implementação deverá escolher uma política concreta:
- duração da sessão (por exemplo, até o fim do dia operacional ou uma janela de 24h);
- comportamento em outro dispositivo;
- logout e revogação;
- reautenticação após troca de telefone;
- reenvio e bloqueio temporário após tentativas inválidas.

Não presumir que “uma vez por dia” significa expor a escala sem sessão ou manter sessão indefinidamente.

## 6. Motor de geração automática de escalas

O motor deve ser determinístico, testável e independente de LLM.

### Estratégia

- Receber dados normalizados do banco.
- Validar pré-condições e integridade.
- Gerar candidatos para cada jornada/trecho.
- Aplicar primeiro todas as hard constraints.
- Otimizar os candidatos restantes por soft constraints.
- Produzir escala proposta e explicação.
- Registrar parâmetros, versão do algoritmo, entradas relevantes e resultado.
- Nunca publicar diretamente.

Pode-se avaliar algoritmo de constraint programming/otimização (por exemplo, OR-Tools) ou outra solução adequada após mapear o problema real. Não assumir biblioteca ou algoritmo definitivo antes de prototipar com dados e regras reais.

### Testes obrigatórios do motor

- Não alocar motorista inativo.
- Não alocar motorista em folga/indisponibilidade.
- Não permitir sobreposição de jornadas.
- Respeitar descanso mínimo configurado.
- Respeitar limites de jornada configurados.
- Não atribuir motorista a trecho incompatível.
- Não publicar escala com cobertura incompleta sem aviso/decisão explícita.
- Apontar corretamente quando não existe solução.
- Não permitir que objetivo de equilíbrio viole regra obrigatória.
- Reproduzir resultado com a mesma entrada/parâmetros/versão, quando o algoritmo for determinístico.

A legislação, os acordos e as regras internas devem ser validados por responsáveis competentes. O sistema não deve inventar valores legais.

## 7. Integração com Excel e OneDrive

### Importação inicial

- Aceitar workbook Excel com múltiplas abas.
- Identificar e mapear colunas por configuração explícita.
- Mostrar preview.
- Validar matrícula, duplicidades, campos obrigatórios, datas, horas e referências.
- Apresentar erros por linha/célula.
- Permitir corrigir o arquivo ou cancelar.
- Persistir no PostgreSQL somente após confirmação.
- Registrar importação e hash do arquivo.

### Microsoft Graph futuro

A integração com OneDrive deverá usar Microsoft Graph com autorização da organização e escopo mínimo.
- Consentimento/permissão concedida pela empresa.
- Tokens apenas no backend/secret store.
- Seleção explícita de pastas/arquivos permitidos.
- Download e validação de workbook.
- Registro de origem e data.
- Exportação para pasta autorizada sem sobrescrever original.
- Tratamento de conflitos e falhas de rede.
- Auditoria de leitura/importação/exportação.

Não usar credenciais pessoais do responsável pelo desenvolvimento para acessar OneDrive corporativo sem autorização.

## 8. Dados públicos de linhas e horários

Fontes a investigar:
- [ANTT — Dados Abertos](https://dados.antt.gov.br/)
- [ANTT — Portal institucional](https://www.gov.br/antt/pt-br)
- [Gontijo — site oficial](https://www.gontijo.com.br/)

Procedimento:
1. Identificar datasets atuais e seus dicionários.
2. Confirmar campos, licença, atualização e cobertura.
3. Filtrar a empresa por identificador oficial correto.
4. Diferenciar linhas, seções, trechos, horários e autorizações.
5. Deduplicar e validar status/vigência.
6. Registrar fonte e data de extração.
7. Comparar com dados operacionais internos autorizados.
8. Não assumir que um registro da ANTT equivale a uma jornada de motorista.

A quantidade aproximada de linhas mencionada em conversa não é dataset validado. Não gerar registros fictícios para preencher catálogo.

## 9. LM Studio e ML/LLM no futuro

LM Studio foi mencionado como possibilidade futura para executar modelos locais. Não faz parte do MVP e não deve bloquear a geração automática funcional.

### Papel futuro possível

Um modelo local poderia:
- Explicar em linguagem natural por que uma escala ficou sem cobertura.
- Resumir alertas e mudanças.
- Ajudar o gestor a consultar dados autorizados.
- Traduzir pedidos em filtros/consultas estruturadas com validação.
- Sugerir cenários para análise humana.
- Apoiar documentação e atendimento interno.

### Limites obrigatórios

- LLM não decide sozinho se uma escala está legalmente válida.
- LLM não substitui o motor determinístico.
- LLM não deve escrever diretamente no banco sem validação e autorização.
- Toda proposta deve ser validada pelas mesmas hard constraints.
- Respostas devem indicar quando não há dados suficientes.
- Acesso ao modelo deve respeitar a autorização do usuário e RLS.
- Dados pessoais só podem ser enviados ao modelo se a política de privacidade e a arquitetura aprovarem.
- Preferir minimizar/anonimizar dados no contexto do modelo.
- Se LM Studio rodar em máquina local, planejar disponibilidade, autenticação da API, rede, controle de acesso, logs e continuidade do serviço.
- Não expor endpoint local de inferência publicamente sem camada segura.

### Separação recomendada

```text
Pedido em linguagem natural
       |
       v
LLM local (opcional, futuro)
       |
       v
Consulta/ação estruturada e validada
       |
       v
Serviço de aplicação com autorização
       |
       v
Banco / motor determinístico
       |
       v
Validação das regras obrigatórias
       |
       v
Resultado explicado ao usuário
```

ML/otimização pode ser avaliado futuramente para previsão de demanda ou estimativas, mas não se deve usar ML para inferir regras trabalhistas ou decidir alocações sem explicabilidade e validação.

## 10. Hospedagem e ambientes

- Começar em ambiente local.
- Não publicar nem conectar dados reais sem autorização.
- Vercel é opção futura para frontend.
- Supabase é opção definida para banco/autenticação.
- Segredos via variáveis de ambiente e secret manager.
- Manter ambientes de desenvolvimento, teste e produção separados.
- Nunca commitar `.env`, chaves, tokens, arquivos reais de RH ou exports com dados pessoais.

## 11. Fluxo de versionamento

- Branch inicial de trabalho: `frontend-jardinai40`.
- Preservar `main` e o legado até revisão e decisão explícita.
- Fazer commits pequenos e descritivos.
- Agentes não devem trabalhar na mesma branch/arquivo simultaneamente sem coordenação.
- Mudanças de arquitetura devem atualizar este documento e o log de colaboração.
- Usar Pull Request/revisão antes de integrar à `main` quando o fluxo de trabalho estiver definido.
