\# ProgammerStore



!\[React](https://img.shields.io/badge/React-19-61DAFB?logo=react\&logoColor=white)

!\[TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript\&logoColor=white)

!\[Node.js](https://img.shields.io/badge/Node.js-339933?logo=nodedotjs\&logoColor=white)

!\[PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql\&logoColor=white)

!\[Prisma](https://img.shields.io/badge/Prisma-6-2D3748?logo=prisma\&logoColor=white)

!\[Docker](https://img.shields.io/badge/Docker-2496ED?logo=docker\&logoColor=white)

!\[Swagger](https://img.shields.io/badge/Swagger-85EA2D?logo=swagger\&logoColor=black)



\## Sobre o projeto



O ProgammerStore é uma aplicação web full stack voltada à comercialização de serviços de desenvolvimento de software e à contratação de projetos personalizados.



A plataforma permite que clientes adquiram serviços disponíveis em um catálogo ou enviem solicitações de projetos específicos, recebam orçamentos e realizem pagamentos via PIX por meio da integração com o gateway Juntos Se Faz.



O projeto foi desenvolvido como parte de um desafio técnico para uma posição de desenvolvimento Full Stack Júnior.



\## Objetivo



Desenvolver uma aplicação funcional que contemple o fluxo de contratação de serviços digitais, desde a criação de uma conta até a confirmação do pagamento, utilizando uma arquitetura modular, persistência de dados e integração com uma API externa de pagamentos por PIX.



A aplicação também disponibiliza um painel administrativo para gerenciamento das operações comerciais.




\## Funcionalidades



\### Área do cliente



\- Cadastro e autenticação de usuários.

\- Consulta ao catálogo de serviços.

\- Carrinho de compras.

\- Checkout e criação de pedidos.

\- Geração de pagamentos via PIX Simulado.

\- Cópia do código PIX Simulado.

\- Consulta e sincronização do status de pagamentos.

\- Histórico de compras e pagamentos.

\- Envio de solicitações de projetos personalizados.

\- Consulta de orçamentos recebidos.

\- Aceitação ou rejeição de propostas comerciais.



\### Área administrativa



\- Dashboard com indicadores operacionais e financeiros.

\- Cadastro e edição de serviços.

\- Ativação e desativação de serviços.

\- Gerenciamento de pedidos.

\- Análise de solicitações de projetos personalizados.

\- Envio de orçamentos.

\- Conversão de solicitações aceitas em pedidos.

\- Consulta e sincronização de pagamentos.

\- Simulação de aprovação, recusa, cancelamento e expiração de pagamentos no ambiente de testes.



\## Tecnologias utilizadas



\### Frontend



\- React

\- TypeScript

\- Vite

\- Tailwind CSS

\- CSS

\- React Router DOM

\- Axios

\- Lucide React



\### Backend



\- Node.js

\- Express

\- TypeScript

\- Prisma ORM

\- PostgreSQL

\- JSON Web Token (JWT)

\- bcrypt

\- dotenv

\- CORS

\- Swagger UI / OpenAPI 3.0



\### Infraestrutura e ferramentas utilizadas



\- Docker

\- Docker Compose

\- Git

\- GitHub

\- Bruno

\- Postman

\- Gateway Juntos Se Faz



\## Arquitetura



A aplicação utiliza uma arquitetura cliente-servidor, com separação entre frontend, backend, banco de dados e integração externa de pagamentos.



O backend é organizado em módulos de domínio, separando rotas, controllers e services.



\- \*\*Routes:\*\* definição dos endpoints e aplicação dos middlewares.

\- \*\*Controllers:\*\* recebimento das requisições, validação dos dados e construção das respostas HTTP.

\- \*\*Services:\*\* implementação das regras de negócio e operações de persistência.

\- \*\*Middlewares:\*\* autenticação e autorização.

\- \*\*Prisma ORM:\*\* comunicação com o banco de dados PostgreSQL.

\- \*\*Gateway Service:\*\* comunicação com a API externa do Juntos Se Faz.



O frontend é organizado em páginas, componentes, contextos, rotas protegidas e serviços de comunicação com a API.



```mermaid

flowchart TD

&#x20;   A\[Frontend - React] <-->|HTTP / JSON / JWT| B\[Backend - Express]

&#x20;   B --> C\[Routes e Middlewares]

&#x20;   C --> D\[Controllers]

&#x20;   D --> E\[Services]

&#x20;   E <--> F\[Prisma ORM]

&#x20;   F <--> G\[(PostgreSQL)]

&#x20;   E <--> H\[Gateway Juntos Se Faz]

```



\## Estrutura do projeto



```text

ProgammerStore/

├── backend/

│   ├── prisma/

│   │   ├── migrations/

│   │   └── schema.prisma

│   ├── src/

│   │   ├── config/

│   │   ├── middlewares/

│   │   ├── modules/

│   │   │   ├── auth/

│   │   │   ├── customers/

│   │   │   ├── orders/

│   │   │   ├── payments/

│   │   │   ├── projectRequests/

│   │   │   └── services/

│   │   ├── routes/

│   │   └── server.ts

│   ├── .env.example

│   ├── docker-compose.yml

│   └── package.json

├── frontend/

│   ├── public/

│   ├── src/

│   │   ├── assets/

│   │   ├── components/

│   │   ├── contexts/

│   │   ├── pages/

│   │   ├── routes/

│   │   ├── services/

│   │   └── App.tsx

│   ├── .env.example

│   └── package.json

├── .gitignore

└── README.md

```



\## Modelagem do banco de dados



O banco de dados é composto por seis entidades principais.



| Entidade | Responsabilidade |

|---|---|

| Customer | Armazenamento de usuários e permissões com cadastro e login. |

| Service | Cadastro dos serviços comercializados |

| ProjectRequest | Solicitações e orçamentos de projetos personalizados |

| Order | Registro dos pedidos |

| OrderItem | Serviços e quantidades associados aos pedidos |

| Payment | Registro das transações e informações do gateway |



```mermaid

erDiagram

&#x20;   CUSTOMER ||--o{ ORDER : realiza

&#x20;   CUSTOMER ||--o{ PROJECT\_REQUEST : solicita

&#x20;   PROJECT\_REQUEST o|--o| ORDER : origina

&#x20;   ORDER ||--o{ ORDER\_ITEM : possui

&#x20;   SERVICE ||--o{ ORDER\_ITEM : compoe

&#x20;   ORDER ||--o{ PAYMENT : recebe

```



Os valores monetários são armazenados como números inteiros em centavos, evitando operações de persistência com valores monetários em ponto flutuante.



Os itens de pedido armazenam o nome e o preço unitário do serviço no momento da compra, preservando as informações comerciais mesmo após alterações no catálogo.



\## Execução local



\### Pré-requisitos



\- Node.js 22.12 ou superior, preferencialmente uma versão LTS recente.

\- npm.

\- Git.

\- Docker com Docker Compose.

\- Credenciais de acesso ao ambiente de testes do gateway Juntos Se Faz.



\### 1. Clonar o repositório



Clone este repositório utilizando a URL disponibilizada pelo GitHub e acesse o diretório do projeto.



```bash

git clone URL\_DO\_REPOSITORIO

cd ProgammerStore

```



\### 2. Configurar o backend



```bash

cd backend

npm ci

```



Crie um arquivo `.env` utilizando o `.env.example` como referência.



Linux ou macOS:



```bash

cp .env.example .env

```



Windows PowerShell:



```powershell

Copy-Item .env.example .env

```



Preencha as variáveis de ambiente com as configurações locais e as credenciais do gateway.



\### Variáveis de ambiente do backend



| Variável | Descrição |

|---|---|

| PORT | Porta do servidor Express |

| NODE\_ENV | Ambiente de execução |

| POSTGRES\_USER | Usuário do PostgreSQL |

| POSTGRES\_PASSWORD | Senha do PostgreSQL |

| POSTGRES\_DB | Nome do banco de dados |

| DATABASE\_URL | URL de conexão utilizada pelo Prisma |

| JWT\_SECRET | Chave utilizada na assinatura dos tokens JWT |

| JUNTOS\_SE\_FAZ\_API\_URL | URL base da API do gateway |

| JUNTOS\_SE\_FAZ\_API\_TOKEN | Token de autenticação do gateway |

| JUNTOS\_SE\_FAZ\_SIMULATIONS\_ENABLED | Habilitação das simulações de pagamento |



As credenciais reais não devem ser versionadas no Git.



\### 3. Inicializar o banco de dados



Dentro do diretório `backend`, execute:



```bash

docker compose up -d

```



Verifique o estado do container:



```bash

docker compose ps

```



Após a inicialização do PostgreSQL, execute:



```bash

npx prisma migrate deploy

npx prisma generate

```



Esses comandos aplicam as migrations existentes e geram o Prisma Client.



O PostgreSQL utiliza a porta local `5434`.



\### 4. Executar o backend



```bash

npm run dev

```



O servidor estará disponível em:



```text

http://localhost:3000

```



A documentação da API estará disponível em:



```text

http://localhost:3000/api/docs

```



\### 5. Configurar o frontend



Em outro terminal, a partir da raiz do projeto:



```bash

cd frontend

npm ci

```



Crie o arquivo `.env` utilizando o `.env.example`.



Linux ou macOS:



```bash

cp .env.example .env

```



Windows PowerShell:



```powershell

Copy-Item .env.example .env

```



Configure a URL da API:



```dotenv

VITE\_API\_URL=http://localhost:3000/api

```



\### 6. Executar o frontend



```bash

npm run dev

```



A aplicação estará disponível, por padrão, em:



```text

http://localhost:5173

```



\## Configuração de um administrador



O cadastro público cria usuários com a permissão `USER`.



Para acessar o painel administrativo em um ambiente local de testes:



1\. Crie uma conta utilizando a página de cadastro.

2\. Acesse o diretório `backend`.

3\. Execute:



```bash

npx prisma studio

```



4\. Localize o registro criado na entidade `Customer`.

5\. Altere o campo `role` de `USER` para `ADMIN`.

6\. Realize novamente o login para obter um token com a permissão atualizada.



Esse procedimento é destinado exclusivamente à configuração inicial do ambiente de desenvolvimento.



Após acessar o painel administrativo, cadastre serviços para disponibilizá-los no catálogo.



\## Integração com o gateway Juntos Se Faz



A integração de pagamentos é realizada exclusivamente pelo backend, utilizando requisições HTTP autenticadas com o token de acesso ao gateway.



O frontend não possui acesso direto às credenciais da integração.



\### Criação de pagamento



1\. O cliente cria um pedido.

2\. O backend valida a propriedade e o status do pedido.

3\. O valor do pagamento é obtido diretamente do pedido persistido.

4\. Um registro local de pagamento é criado.

5\. O backend solicita a criação da transação PIX ao gateway.

6\. O identificador externo, o código PIX e os demais dados retornados são persistidos.

7\. O frontend apresenta as informações do pagamento ao cliente.



\### Sincronização



A aplicação permite consultar o status de uma transação no gateway e atualizar os registros locais.



Os status retornados pela API externa são convertidos para os status utilizados internamente pela aplicação.



| Gateway | Aplicação |

|---|---|

| pending | PENDING |

| approved | APPROVED |

| declined | DECLINED |

| failed | FAILED |

| cancelled | CANCELLED |

| expired | EXPIRED |



Quando um pagamento recebe uma aprovação válida, o pedido correspondente, caso esteja aguardando pagamento, é atualizado para `PAID`.



\### Simulações



O projeto utiliza o ambiente de testes do gateway, sem a necessidade de movimentação financeira real.



As simulações permitem validar diferentes resultados de pagamento:



\- Aprovação.

\- Recusa.

\- Cancelamento.

\- Expiração.



As ações são solicitadas diretamente ao gateway, e o resultado retornado é persistido no banco de dados.



A funcionalidade é restrita a administradores, depende da variável `JUNTOS\_SE\_FAZ\_SIMULATIONS\_ENABLED` e é bloqueada quando `NODE\_ENV` está definido como `production`.



Os códigos PIX simulados não devem ser utilizados para pagamentos reais.



\## Fluxos de negócio



\### Compra de serviços



```mermaid

flowchart TD

&#x20;   A\[Catálogo] --> B\[Carrinho]

&#x20;   B --> C\[Checkout]

&#x20;   C --> D\[Pedido]

&#x20;   D --> E\[Pagamento PIX]

&#x20;   E --> F{Pagamento aprovado?}

&#x20;   F -->|Sim| G\[Pedido pago]

&#x20;   F -->|Pendente| H\[Aguardar e sincronizar]

&#x20;   H --> F

&#x20;   F -->|Recusado ou expirado| I\[Nova tentativa de pagamento]

&#x20;   I --> E

&#x20;   F -->|Cancelado| J\[Pedido cancelado]

```



\### Contratação de projetos personalizados



```mermaid

flowchart TD

&#x20;   A\[Solicitação enviada] --> B\[Análise administrativa]

&#x20;   B --> C\[Envio de orçamento]

&#x20;   C --> D{Resposta do cliente}

&#x20;   D -->|Aceitar| E\[Orçamento aceito]

&#x20;   D -->|Rejeitar| F\[Solicitação rejeitada]

&#x20;   E --> G\[Conversão em pedido]

&#x20;   G --> H\[Pagamento PIX]

```



A conversão de uma solicitação aceita em pedido é realizada dentro de uma transação do banco de dados, com atualização condicional do status da solicitação.



\## Documentação da API



A API possui documentação interativa utilizando Swagger UI e OpenAPI 3.0.



A documentação pode ser acessada com o backend em execução:



\[http://localhost:3000/api/docs](http://localhost:3000/api/docs)



São documentados 23 endpoints distribuídos em seis módulos.



| Módulo | Endpoints |

|---|---:|

| Auth | 2 |

| Customers | 1 |

| Services | 6 |

| Orders | 4 |

| Project Requests | 6 |

| Payments | 4 |

| \*\*Total\*\* | \*\*23\*\* |



\### Endpoints de pagamentos



| Método | Endpoint | Descrição |

|---|---|---|

| POST | /api/payments | Criar pagamento PIX |

| GET | /api/payments | Listar pagamentos |

| GET | /api/payments/:id/sync | Sincronizar pagamento |

| POST | /api/payments/:id/simulate | Simular resultado |



Para utilizar endpoints protegidos no Swagger, realize a autenticação pelo endpoint de login e informe o token JWT na opção \*\*Authorize\*\*.



\## Segurança



O projeto implementa mecanismos de segurança voltados à proteção dos dados e das operações comerciais:



\- Armazenamento de senhas utilizando hash com bcrypt.

\- Autenticação baseada em JWT.

\- Controle de acesso por permissões USER e ADMIN.

\- Validação da propriedade de pedidos, pagamentos e solicitações.

\- Validação dos dados recebidos pelo backend.

\- Utilização de variáveis de ambiente para credenciais.

\- Cálculo dos valores dos pedidos no backend.

\- Validação dos dados essenciais retornados pelo gateway.

\- Restrições para ações de simulação de pagamentos.

\- Atualizações transacionais em operações críticas.

\- Desativação lógica de serviços para preservação do histórico comercial.



Esses mecanismos representam as medidas implementadas no contexto do desafio técnico e não substituem uma auditoria de segurança para utilização em produção.



\## Testes e validação



Durante o desenvolvimento, foram realizados testes manuais utilizando clientes HTTP, incluindo o Bruno, a interface da aplicação e consultas ao banco de dados.



Os testes realizados ao longo do desenvolvimento contemplaram:



\- Cadastro e autenticação de usuários.

\- Criação e consulta de serviços.

\- Criação de pedidos.

\- Fluxo de contratação de projetos personalizados.

\- Envio e aceitação de orçamentos.

\- Conversão de solicitações em pedidos.

\- Criação de pagamentos PIX.

\- Sincronização de pagamentos.

\- Simulação de resultados de pagamento.

\- Atualização do status dos pedidos.

\- Consulta ao histórico de compras.

\- Operações administrativas.



A documentação Swagger também foi configurada para facilitar a consulta e execução dos endpoints.



O projeto não possui uma suíte de testes automatizados implementada nesta versão.



\## Build da aplicação



\### Backend



Dentro do diretório `backend`:



```bash

npm run build

npm start

```



\### Frontend



Dentro do diretório `frontend`:



```bash

npm run build

```



Para visualizar o build localmente:



```bash

npm run preview

```



\## Utilização de inteligência artificial



Durante o desenvolvimento do ProgammerStore, foi utilizado o ChatGPT, da OpenAI, como ferramenta de assistência técnica e apoio ao desenvolvimento.



A utilização ocorreu em diferentes etapas do projeto, incluindo:



| Etapa | Finalidade da assistência |

|---|---|

| Planejamento | Organização do escopo e definição das etapas de desenvolvimento |

| Arquitetura | Estruturação dos módulos e separação de responsabilidades |

| Backend | Geração, revisão e ajustes de rotas, controllers, services e middlewares |

| Banco de dados | Apoio na modelagem, configuração do Prisma e resolução de problemas de conexão |

| Frontend | Geração e revisão de componentes, páginas, contextos e serviços |

| Pagamentos | Implementação e revisão da comunicação com o gateway Juntos Se Faz |

| Depuração | Análise de erros, respostas HTTP e problemas de configuração |

| Segurança | Identificação de riscos e sugestões de validação e controle de acesso |

| Documentação | Elaboração da documentação OpenAPI e do README |



A assistência incluiu sugestões de implementação e geração de trechos de código incorporados ao projeto, além de orientações para correção de erros e organização da aplicação.



O desenvolvimento ocorreu de maneira incremental, com aplicação das alterações, execução local da aplicação, análise das respostas da API, consultas ao banco de dados e testes manuais dos fluxos implementados.



As sugestões da ferramenta foram avaliadas no contexto do projeto, com ajustes realizados durante o desenvolvimento de acordo com os resultados observados.



A utilização de inteligência artificial não substitui a responsabilidade do desenvolvedor pela compreensão, revisão e manutenção do código entregue.



\## Limitações e melhorias futuras



O projeto foi desenvolvido considerando o escopo e o prazo do desafio técnico.



Entre as possíveis evoluções estão:



\- Implementação de testes automatizados unitários e de integração.

\- Processamento de notificações de pagamento por webhooks, conforme disponibilidade do gateway.

\- Ampliação das garantias de idempotência e controle de concorrência na criação de pagamentos.

\- Reconciliação de transações em casos de falha de comunicação com o gateway.

\- Aprimoramento do tratamento de erros externos.

\- Implementação de fluxos de reembolso.

\- Monitoramento e observabilidade.

\- Configuração de integração e entrega contínuas.

\- Publicação em ambiente de hospedagem.



A versão apresentada é destinada à execução local e à avaliação técnica em ambiente de testes.



\## Autor



Igor Brasil



Projeto desenvolvido para fins de avaliação técnica e demonstração de conhecimentos em desenvolvimento Full Stack.

