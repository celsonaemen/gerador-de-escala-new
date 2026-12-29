# JardinAi 40 — Contexto completo do produto

**Status:** documento de referência do produto  
**Versão:** 1.0  
**Última consolidação:** 2026-12-29  
**Responsável pelas decisões de produto:** responsável humano pelo projeto  
**Branch inicial da nova interface:** `frontend-jardinai40`

Este documento consolida as decisões e requisitos discutidos para que agentes de programação, revisão, arquitetura e produto possam continuar o trabalho sem depender do histórico do chat.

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

## 1. Visão do produto

JardinAi 40 é um sistema Web responsivo para gestão operacional e geração automática de escalas de motoristas de transporte rodoviário.

O objetivo prioritário é produzir escalas viáveis, com cobertura de jornadas/trechos e respeito às regras de trabalho, descanso, disponibilidade e operação. O sistema deve reduzir trabalho manual, identificar lacunas de cobertura e apresentar opções de substituição para análise do gestor.

O produto deve ter duas experiências claramente separadas:

1. **Área administrativa/gestão:** cadastro e importação de dados, configuração de regras, planejamento, geração, revisão, aprovação, publicação e relatórios.
2. **Portal do motorista:** experiência simples, prioritariamente mobile, para autenticação e consulta das próprias escalas e informações que forem autorizadas.

Não é, nesta fase, um produto SaaS para várias empresas. O sistema será utilizado por **uma única empresa**.

## 2. Escopo operacional e geográfico

- A unidade operacional inicial é **Realeza–MG**.
- A unidade inicial não limita o catálogo de linhas: a estrutura deve permitir cadastrar/consultar linhas nacionais da empresa.
- A aplicação deve distinguir o catálogo nacional de linhas da operação efetivamente planejada pela unidade.
- A expansão para outras unidades pode ser considerada futuramente, sem transformar o produto atual em SaaS multiempresa.
- A empresa de referência discutida foi a Viação Gontijo. A identidade visual escolhida é corporativa, inspirada em verde, amarelo e branco; não assumir que os códigos de cor são o manual oficial da empresa.

### Cuidado com o catálogo de linhas

Foi mencionada a informação pública de aproximadamente 282 linhas nacionais e uma internacional, mas a lista integral não foi verificada nem importada. Não criar 282 registros fictícios. O catálogo deverá ser construído a partir de fontes oficiais/confiáveis, com data de consulta, status, origem do dado e processo de validação.

Fontes a investigar quando a integração de dados for iniciada:

- Dados e consultas oficiais da ANTT para linhas/seções e horários de transporte rodoviário interestadual.
- Portal oficial da empresa e seus canais operacionais/comerciais para validação de itinerários e horários.
- Planilhas operacionais fornecidas pela empresa, que devem prevalecer para a escala interna quando forem a fonte autorizada e atualizada.

Dados públicos de linhas comerciais não substituem a informação operacional interna de trechos, rendições, jornadas e motoristas.

## 3. Modelo operacional: linha, trecho, rendição e jornada

Uma linha comercial não é necessariamente executada por um único motorista do início ao fim.

Exemplo conceitual discutido:
- Uma linha comercial parte de Realeza–MG em direção à Paraíba.
- Um motorista pode conduzir o trecho Realeza → Belo Horizonte.
- Outro motorista pode assumir o ônibus em Belo Horizonte e seguir no trecho seguinte.
- Um motorista que chega à unidade pode descansar e, posteriormente, assumir outra jornada/linha.

O sistema deve modelar separadamente:

1. **Linha comercial:** itinerário público/comercial entre origem e destino.
2. **Trecho operacional:** segmento concreto que será executado por um motorista.
3. **Ponto de rendição:** local e momento em que ocorre a troca de motorista.
4. **Jornada do motorista:** período efetivo de trabalho daquele profissional, incluindo os segmentos e atividades aplicáveis.
5. **Viagem/partida:** ocorrência planejada em uma data e horário específicos.

Consequências:
- Não atribuir automaticamente a linha comercial inteira a um motorista.
- Calcular duração de trabalho, intervalos e descanso a partir das jornadas/trechos reais do motorista.
- Permitir mais de um motorista por linha comercial e mais de uma linha por motorista, desde que as regras e horários permitam.
- Representar rendições, conexões e tempo entre jornadas.
- Não inferir que o motorista retorna pela mesma linha ou no mesmo horário. Isso depende dos dados operacionais reais.

## 4. Perfis e áreas da aplicação

### 4.1 Gestor/administrador

A área administrativa deve permitir:
- Consultar indicadores da operação.
- Cadastrar, editar, ativar e desativar motoristas.
- Importar dados autorizados de Excel.
- Cadastrar/editar linhas, trechos, rendições, horários e jornadas.
- Configurar folgas, indisponibilidades, férias e datas especiais.
- Configurar regras de jornada, descanso e limites de acordo com a legislação aplicável, contratos e convenções coletivas pertinentes.
- Gerar escalas automaticamente.
- Visualizar cobertura, conflitos, alertas e justificativas.
- Consultar sugestões de substitutos.
- Aprovar ou rejeitar sugestões.
- Aprovar e publicar escalas.
- Consultar banco de horas e relatórios.
- Consultar histórico e auditoria de alterações.

### 4.2 Portal do motorista

Deve ser uma interface separada da área administrativa, com navegação e permissões próprias. Pode ser uma rota/área independente da mesma aplicação Web, mas não deve expor ferramentas de gestão.

Objetivo inicial do portal:
- O motorista acessa pelo celular.
- Informa nome completo.
- Informa matrícula.
- O sistema localiza o cadastro e confere se o telefone informado no cadastro está disponível.
- O sistema envia um código de uso único (OTP) para o telefone previamente vinculado ao cadastro.
- O motorista informa o código recebido.
- Após validação, recebe uma sessão de acesso e pode consultar apenas a própria escala e os dados expressamente autorizados.
- A experiência desejada é exigir nova verificação por código no máximo uma vez por dia, com sessão segura durante o período definido. A política exata de duração, expiração e renovação deverá ser configurada e validada.
- Não pedir que o motorista informe um telefone livre e aceitar esse número como prova de identidade. O destino do OTP deve ser o telefone previamente verificado e vinculado ao cadastro por um gestor.
- Nome e matrícula são dados de identificação, não fatores secretos de autenticação. A prova de posse do telefone é o OTP.

Dados possíveis na primeira versão do portal:
- Escalas publicadas do próprio motorista.
- Data, horário de apresentação, horário previsto de início/fim e trecho atribuído.
- Local de apresentação, ponto de rendição e orientações autorizadas.
- Avisos/alterações da escala.
- Status da escala (rascunho não deve ser visível; aprovada/publicada pode ser consultada).
- Não expor dados de outros motoristas, relatórios administrativos, banco de horas de terceiros ou informações internas sem autorização.

O portal não deve permitir que o motorista altere a escala. Solicitações de troca/indisponibilidade podem ser avaliadas como funcionalidade posterior, com aprovação do gestor.

## 5. Identificação, matrícula e ciclo de vida do motorista

- A matrícula é o identificador único do motorista.
- A matrícula é obrigatória, única e não reutilizável, inclusive após desligamento.
- Deve ser tratada como identificador estável; alterações excepcionais exigem processo administrativo auditado.
- O nome pode mudar/corrigir sem mudar a identidade interna do registro.
- A chave primária interna do banco deve ser um ID próprio; matrícula é uma chave de negócio com restrição UNIQUE.
- O cadastro deve guardar telefone em formato internacional normalizado (E.164), com status de verificação e histórico de alteração protegido.
- A alteração do telefone deve exigir validação e/ou procedimento administrativo seguro.
- Não excluir um motorista para representar desligamento. Marcar como INATIVO, preservar escalas passadas, apontamentos e histórico de banco de horas.
- Ao desativar, retirar ou reavaliar alocações futuras, localizar jornadas que ficarão sem cobertura e alertar o gestor.
- Não permitir que um motorista inativo seja escalado em novas jornadas, salvo reativação autorizada e auditada.

## 6. Regras para geração automática de escalas

A geração automática é o núcleo do MVP funcional.

### 6.1 Entradas necessárias

- Motoristas ativos e suas matrículas.
- Telefones e contatos necessários ao portal, com acesso restrito.
- Linhas comerciais, trechos operacionais e pontos de rendição.
- Partidas, horários e dias de operação.
- Jornadas e duração estimada/real de cada trecho.
- Disponibilidade dos motoristas.
- Folgas, férias, afastamentos e indisponibilidades.
- Histórico recente de jornadas para cálculo de descanso.
- Limites de jornada e descanso aplicáveis, parametrizados por regra vigente, contrato e convenção coletiva.
- Banco de horas/saldo e critérios de compensação.
- Qualificações/restrições operacionais quando existirem.
- Regras de prioridade e parâmetros de balanceamento aprovados pelo gestor.

### 6.2 Restrições obrigatórias (hard constraints)

O motor nunca deve produzir uma escala considerada válida quando viola uma restrição obrigatória configurada, incluindo:
- Conflito de horários ou sobreposição de jornadas.
- Descanso mínimo obrigatório entre jornadas.
- Indisponibilidade, férias, afastamento ou folga aprovada.
- Motorista inativo.
- Limites de jornada e demais regras legais/contratuais configuradas.
- Qualificação ou autorização necessária para determinado serviço, se aplicável.
- Incompatibilidade entre o trecho, a rendição e o horário.
- Ausência de tempo operacional suficiente para deslocamento/posicionamento, quando isso for regra aplicável.

As regras não devem ser inventadas nem codificadas como valores universais sem validação. Devem ser configuráveis e ter fonte, vigência, escopo e responsável pela aprovação.

### 6.3 Preferências e objetivos (soft constraints)

Entre as escalas que já respeitam todas as restrições obrigatórias, o sistema pode otimizar:
- Distribuição equilibrada de jornadas entre motoristas aptos.
- Redução de desequilíbrio no banco de horas.
- Distribuição justa de finais de semana/feriados e jornadas menos desejadas, conforme política definida.
- Redução de deslocamentos improdutivos, quando os dados estiverem disponíveis.
- Continuidade operacional e preferências autorizadas.
- Minimização de alterações em escalas já publicadas.

Uma preferência nunca pode se sobrepor a uma restrição obrigatória.

### 6.4 Resultado do gerador

O sistema deve apresentar:
- Escala proposta por período.
- Motorista e matrícula alocados a cada jornada/trecho.
- Horários, origem/destino e ponto de rendição.
- Cobertura total/parcial/não coberta.
- Conflitos e regras que impediram uma alocação.
- Justificativa legível para cada alocação ou ausência de candidato.
- Sugestões de substituição para lacunas.
- Indicadores de carga horária e banco de horas estimado.

### 6.5 Substituições

Quando um motorista for desativado, ficar indisponível ou não puder cumprir uma jornada:
1. Marcar a alocação futura como pendente de revisão, sem apagar histórico.
2. Detectar a jornada/trecho descoberto.
3. Procurar candidatos aptos.
4. Excluir candidatos que violem qualquer restrição obrigatória.
5. Ordenar os elegíveis por critérios de equilíbrio, disponibilidade, descanso e banco de horas.
6. Apresentar as razões da recomendação.
7. Exigir aprovação do gestor antes de confirmar/publicar a substituição.

Se não houver candidato elegível, informar claramente que a cobertura não foi encontrada. Não forçar uma escala inválida.

### 6.6 Aprovação e publicação

- Gerar é diferente de publicar.
- A escala gerada inicia como RASCUNHO/PROPOSTA.
- O gestor revisa conflitos, cobertura e recomendações.
- Somente um usuário autorizado pode aprovar e publicar.
- Mudanças após publicação devem gerar nova versão e trilha de auditoria.
- O portal do motorista deve exibir somente a versão publicada/aprovada.

## 7. Módulos previstos

1. Dashboard/visão geral.
2. Motoristas.
3. Linhas comerciais.
4. Trechos operacionais e pontos de rendição.
5. Horários/partidas/jornadas.
6. Disponibilidade, folgas, férias e datas especiais.
7. Gerador automático de escalas.
8. Cobertura e substituições inteligentes baseadas em regras.
9. Banco de horas.
10. Relatórios.
11. Usuários, perfis e permissões.
12. Portal do motorista.
13. Auditoria e histórico.
14. Importação/exportação de dados.

A prioridade é entregar primeiro o fluxo funcional de cadastro/importação mínima → geração automática → revisão/aprovação → consulta da escala no portal. Não desenvolver todos os módulos avançados antes desse fluxo vertical funcionar.

## 8. Importação e exportação de dados

### Fonte atual conhecida

As planilhas operacionais atuais estão armazenadas no OneDrive. Os arquivos Excel contêm informações de motoristas, horários/jornadas e rotas.

### Estratégia inicial

- Permitir importação de um arquivo Excel com várias abas.
- As abas sugeridas inicialmente são:
  - `Motoristas`: matrícula, nome, telefone (se autorizado), situação e demais campos aprovados.
  - `Linhas`: identificador/prefixo, origem, destino, itinerário e situação.
  - `Trechos`: linha, sequência, origem/destino do trecho, ponto de rendição.
  - `Horários`: referência do trecho/partida, data ou dias de operação, início, fim e duração.
  - `Disponibilidade` / `Folgas`: matrícula, período e tipo de indisponibilidade.
- Os nomes e colunas finais das planilhas ainda precisam ser conferidos nos arquivos reais. Não presumir que o esquema acima corresponde exatamente ao Excel atual.
- Importação deve validar cabeçalhos, tipos, campos obrigatórios, matrícula duplicada, referências inexistentes e conflitos.
- Mostrar prévia e erros antes de gravar.
- Registrar origem, data, usuário e resultado da importação.
- Não sobrescrever arquivos de origem no OneDrive.
- Exportar escalas aprovadas para Excel quando solicitado.

### Integração futura com OneDrive

Planejar Microsoft Graph API com autorização concedida pela empresa:
- Selecionar/ler arquivos permitidos.
- Baixar arquivo Excel.
- Validar e apresentar prévia.
- Importar para o banco oficial.
- Exportar arquivo de resultado para local autorizado.
- Não guardar tokens em frontend ou no repositório.
- Usar escopos mínimos e trilha de auditoria.

## 9. Fontes externas de dados a investigar

- ANTT: dados abertos e consultas de linhas/seções/horários interestaduais.
- Site oficial e canais autorizados da transportadora: validação comercial de itinerários/partidas.
- Excel/OneDrive da operação: informação real e autorizada sobre motoristas, jornadas, trechos, rendições e regras internas.
- Regras legais, contratos e convenções coletivas aplicáveis: somente após validação com responsável competente.

Não assumir que um cadastro público de linha contém os detalhes internos de escala, motorista, rendição, jornada ou descanso. Não realizar scraping agressivo, contornar autenticação ou importar dados pessoais sem autorização e base adequada.

## 10. Segurança, privacidade e LGPD

Nome, matrícula e telefone associados a uma pessoa são dados pessoais ou identificadores que devem ser tratados com proteção adequada. Não classificá-los automaticamente como públicos.

Requisitos:
- Coletar apenas o necessário.
- Definir finalidade e acesso por perfil.
- Restringir telefone e dados de autenticação.
- Aplicar políticas de acesso no banco (RLS no Supabase).
- O motorista consulta somente seus próprios registros.
- Gestores veem somente o necessário para sua função.
- Nunca colocar chave privilegiada/service-role no frontend.
- Não registrar OTP, tokens, credenciais ou números completos em logs de agentes.
- Aplicar rate limiting, proteção contra enumeração de matrícula/telefone, CAPTCHA quando adequado e expiração de OTP.
- Auditar alterações de matrícula, telefone, situação, escala e permissões.
- Definir retenção e descarte com orientação da empresa e responsável de privacidade.
- Obter autorização da empresa antes de conectar OneDrive e importar dados reais.

## 11. Identidade visual e experiência

Direção escolhida: **A — Corporativo**.

Características:
- Sidebar verde escuro.
- Acentos amarelos.
- Conteúdo central claro e organizado.
- Cartões brancos, bordas discretas, tipografia legível.
- Responsividade real em desktop e celular.
- Aparência profissional de sistema operacional/administrativo.

Paleta de referência inicial (não é manual oficial):
- Verde escuro: `#173B2D`
- Verde principal: `#176B42`
- Verde secundário: `#8DBB42`
- Amarelo: `#F5C400`
- Branco: `#FFFFFF`
- Fundo claro: `#F3F5F2`

O portal do motorista deve reaproveitar a identidade, mas priorizar leitura rápida, poucos passos e uso com uma mão em celular.

## 12. Estado atual do código

A branch `frontend-jardinai40` contém a fundação inicial da interface:
- React + TypeScript + Vite.
- Navegação dos módulos.
- Dashboard demonstrativo.
- Tela de motoristas com busca, inclusão e ativação/desativação em estado local.
- Telas iniciais/placeholder para linhas, escalas e outros módulos.
- Layout responsivo e identidade visual inicial.

Limitações atuais:
- Dados de motoristas são fictícios e hardcoded para demonstração.
- Estado não persiste após recarregar a página.
- Não há backend conectado.
- Não há Supabase configurado.
- Não há login de gestor.
- Não há portal de motorista.
- Não há envio OTP real.
- Não há importação OneDrive/Excel funcional.
- Não há algoritmo de geração de escalas.
- Não há testes automatizados ou build confirmado nesta consolidação.

Não apresentar funcionalidades de demonstração como concluídas em produção.

## 13. Escopo de entrega prioritário (MVP)

O MVP deve ser considerado funcional quando o fluxo abaixo estiver implementado e testado com dados fictícios autorizados e, posteriormente, dados reais aprovados:

1. Gestor autorizado entra na área administrativa.
2. Cadastra/importa motoristas e matrícula única.
3. Cadastra/importa linhas, trechos, rendições e horários.
4. Registra folgas, férias e indisponibilidades.
5. Configura as regras operacionais aplicáveis.
6. Solicita geração automática para um período.
7. Motor gera proposta sem violar hard constraints.
8. Sistema aponta jornadas sem cobertura e explica por quê.
9. Sistema sugere substitutos elegíveis.
10. Gestor revisa, aprova e publica.
11. Motorista autentica no portal e vê somente sua escala publicada.

O primeiro MVP deve privilegiar geração automática correta e consulta da escala, não dashboards sofisticados, relatórios extensos, integração de IA ou automações não essenciais.

## 14. Fora do escopo imediato

- SaaS multiempresa.
- Aplicativo nativo Android/iOS.
- Integração real com OneDrive antes de autorização e definição das planilhas.
- Catálogo nacional completo sem fonte e validação.
- LLM/ML decidindo alocações ou regras trabalhistas.
- Publicação automática sem aprovação humana.
- Alterações de escala pelo motorista sem fluxo de aprovação.
- Exclusão física de motoristas e histórico.
