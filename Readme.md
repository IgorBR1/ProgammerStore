# ProgammerStore

## Sobre o projeto

O ProgammerStore é uma aplicação web full stack desenvolvida
como parte de um desafio técnico, com o objetivo de
disponibilizar uma plataforma de comercialização de serviços
de desenvolvimento de software.

A aplicação permite que clientes consultem serviços, realizem
pedidos, efetuem pagamentos via PIX em ambiente simulado e
solicitem projetos personalizados.

Também disponibiliza uma área administrativa para gerenciamento
dos principais recursos da plataforma.

## Funcionalidades

### Cliente

- Cadastro e autenticação de usuários.
- Consulta ao catálogo de serviços.
- Carrinho de compras.
- Finalização de pedidos.
- Geração de pagamentos via PIX.
- Sincronização do status de pagamentos.
- Histórico de compras e pagamentos.
- Solicitação de projetos personalizados.

### Administrador

- Gerenciamento de clientes.
- Gerenciamento de serviços.
- Gerenciamento de pedidos.
- Gerenciamento de pagamentos.
- Gerenciamento de solicitações de projetos.
- Alteração de status dos registros.
- Simulação de operações de pagamento em ambiente de testes.

## Tecnologias utilizadas

### Backend

- Node.js
- TypeScript
- Express
- Prisma ORM
- PostgreSQL
- JWT
- Swagger
- Docker
- Docker Compose

### Frontend

- React
- TypeScript
- Vite
- Tailwind CSS
- CSS
- Axios
- React Router DOM
- Lucide React

### Integrações

- Gateway de pagamentos Juntos Se Faz.

## Estrutura do projeto

```text
ProgammerStore/
├── backend/
│   ├── prisma/
│   │   ├── migrations/
│   │   └── schema.prisma
│   ├── src/
│   │   ├── config/
│   │   ├── middlewares/
│   │   └── modules/
│   ├── docker-compose.yml
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── contexts/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── routes/
│   │   ├── services/
│   │   └── types/
│   ├── package.json
│   └── vite.config.ts
└── README.md
```

## Pré-requisitos

Antes de executar o projeto, é necessário possuir:

- Node.js
- npm
- Docker
- Docker Compose
- Git
- Credenciais de acesso ao gateway Juntos Se Faz.

## Instalação e execução

### 1. Clonar o repositório

```bash
git clone <URL_DO_REPOSITORIO>
cd ProgammerStore
```

### 2. Configurar o backend

Acesse o diretório do backend:

```bash
cd backend
```

Instale as dependências:

```bash
npm install
```

### 3. Configurar as variáveis de ambiente

Crie um arquivo `.env` no diretório `backend`:

```env
PORT=3000

DATABASE_URL="postgresql://progammerstore:SUA_SENHA@localhost:5434/progammerstore_db?schema=public"

JWT_SECRET=SUA_CHAVE_SECRETA

JUNTOS_SE_FAZ_API_URL=https://www.juntosefaz.com.br/gateway/api/v1
JUNTOS_SE_FAZ_API_TOKEN=SEU_TOKEN

NODE_ENV=development

JUNTOS_SE_FAZ_SIMULATIONS_ENABLED=true
```

As credenciais do banco de dados devem corresponder às
configurações definidas no Docker Compose.

O token do gateway deverá ser fornecido separadamente.

Por questões de segurança, o arquivo `.env` não deve ser
versionado no repositório.

### 4. Inicializar o banco de dados

Execute o Docker Compose no diretório do backend:

```bash
docker compose up -d
```

Verifique se o container está em execução:

```bash
docker compose ps
```

### 5. Configurar o Prisma

Execute as migrations existentes:

```bash
npx prisma migrate deploy
```

Gere o Prisma Client:

```bash
npx prisma generate
```

Opcionalmente, para visualizar os registros do banco:

```bash
npx prisma studio
```

### 6. Executar o backend

```bash
npm run dev
```

O backend estará disponível em:

```text
http://localhost:3000
```

A URL base da API será:

```text
http://localhost:3000/api
```

### 7. Configurar o frontend

Em outro terminal, acesse o diretório do frontend:

```bash
cd frontend
```

Instale as dependências:

```bash
npm install
```

Crie um arquivo `.env` no diretório `frontend`:

```env
VITE_API_URL=http://localhost:3000/api
```

Execute a aplicação:

```bash
npm run dev
```

O frontend estará disponível, por padrão, em:

```text
http://localhost:5173
```

## Variáveis de ambiente

### Backend

| Variável | Descrição |
| --- | --- |
| PORT | Porta de execução da API. |
| DATABASE_URL | String de conexão com o PostgreSQL. |
| JWT_SECRET | Chave utilizada na autenticação JWT. |
| JUNTOS_SE_FAZ_API_URL | URL base do gateway de pagamentos. |
| JUNTOS_SE_FAZ_API_TOKEN | Token de autenticação do gateway. |
| NODE_ENV | Ambiente de execução da aplicação. |
| JUNTOS_SE_FAZ_SIMULATIONS_ENABLED | Habilita simulações de pagamento. |

### Frontend

| Variável | Descrição |
| --- | --- |
| VITE_API_URL | URL base da API utilizada pelo frontend. |

## Comandos disponíveis

### Backend

| Comando | Descrição |
| --- | --- |
| npm install | Instala as dependências. |
| npm run dev | Executa em ambiente de desenvolvimento. |
| npm run build | Compila o código TypeScript. |
| npm start | Executa a versão compilada. |
| npx prisma generate | Gera o Prisma Client. |
| npx prisma migrate deploy | Aplica as migrations existentes. |
| npx prisma studio | Abre a interface de gerenciamento do banco. |

### Frontend

| Comando | Descrição |
| --- | --- |
| npm install | Instala as dependências. |
| npm run dev | Executa em ambiente de desenvolvimento. |
| npm run build | Gera a versão de produção. |
| npm run lint | Executa a análise estática do código. |
| npm run preview | Visualiza a versão compilada. |

### Docker

| Comando | Descrição |
| --- | --- |
| docker compose up -d | Inicializa os containers. |
| docker compose ps | Exibe os containers em execução. |
| docker compose logs | Exibe os logs dos containers. |
| docker compose down | Encerra os containers. |

## Documentação da API

A API possui documentação utilizando Swagger, permitindo
consultar os endpoints disponíveis, parâmetros, estruturas
de requisição e respostas.

A API está organizada em módulos responsáveis por:

- Autenticação.
- Clientes.
- Serviços.
- Pedidos.
- Pagamentos.
- Solicitações de projetos.

## Arquitetura

O backend utiliza uma arquitetura modular, separando as
responsabilidades da aplicação em diferentes camadas.

- Routes: definição dos endpoints.
- Controllers: tratamento das requisições e respostas HTTP.
- Services: regras de negócio e operações de persistência.
- Middlewares: autenticação e autorização.
- Prisma ORM: comunicação com o banco de dados.

O frontend utiliza uma arquitetura baseada em componentes,
com separação entre páginas, serviços, contextos, rotas
e componentes reutilizáveis.

A comunicação entre frontend e backend é realizada por
meio de uma API REST, utilizando Axios.

## Autenticação e autorização

A aplicação utiliza JSON Web Token (JWT) para autenticação
dos usuários.

Os recursos protegidos exigem o envio do token no cabeçalho
da requisição:

```http
Authorization: Bearer <TOKEN>
```

Existem dois níveis de acesso:

- USER: acesso às funcionalidades de cliente.
- ADMIN: acesso às funcionalidades administrativas.

O controle de permissões é realizado no backend por meio
de middlewares de autenticação e autorização.

## Configuração de um administrador

Após cadastrar um usuário, é possível utilizar o Prisma
Studio para alterar sua propriedade `role` de `USER`
para `ADMIN`.

```bash
npx prisma studio
```

Na tabela `Customer`, localize o usuário desejado e altere
o campo `role` para `ADMIN`.

Realize novamente o login para obter um token com as
permissões atualizadas.

Esse procedimento deve ser realizado exclusivamente
por um responsável autorizado pelo ambiente.

## Integração com o gateway de pagamentos

O projeto utiliza o gateway Juntos Se Faz para integração
com pagamentos via PIX.

O fluxo de pagamento consiste em:

1. Cliente seleciona os serviços desejados.
2. Cliente finaliza o pedido.
3. Backend registra o pedido no banco de dados.
4. Backend solicita a criação do pagamento ao gateway.
5. Gateway retorna os dados do pagamento.
6. Frontend apresenta as informações ao cliente.
7. O status do pagamento é consultado e sincronizado.
8. O pedido é atualizado conforme o resultado do pagamento.

Os valores monetários são armazenados em centavos,
evitando problemas de precisão com números decimais.

### Ambiente simulado

A integração foi desenvolvida utilizando o ambiente
de staging disponibilizado pelo gateway.

Os códigos PIX gerados nesse ambiente são simulados
e não devem ser utilizados para pagamentos reais.

A aplicação permite simular as seguintes operações:

- Aprovação.
- Recusa.
- Cancelamento.
- Expiração.

As operações de simulação são restritas ao ambiente
de desenvolvimento ou testes e dependem da variável:

```env
JUNTOS_SE_FAZ_SIMULATIONS_ENABLED=true
```

As simulações são bloqueadas quando a aplicação está
configurada com `NODE_ENV=production`.

## Testes e validações

Durante o desenvolvimento, foram realizados testes
manuais utilizando ferramentas de requisições HTTP
e a própria interface da aplicação.

Foram validados fluxos como:

- Cadastro e autenticação.
- Controle de permissões.
- Cadastro e consulta de serviços.
- Criação e consulta de pedidos.
- Solicitação de projetos personalizados.
- Criação de pagamentos.
- Sincronização de status de pagamentos.
- Simulação de operações do gateway.
- Integração entre frontend e backend.
- Histórico de compras.

O projeto não possui uma suíte completa de testes
automatizados.

## Segurança

Entre as medidas implementadas estão:

- Autenticação baseada em JWT.
- Controle de acesso baseado em permissões.
- Proteção de endpoints administrativos.
- Verificação de propriedade dos recursos.
- Validação de dados no backend.
- Utilização de variáveis de ambiente para credenciais.
- Restrição de operações simuladas em produção.
- Verificação de pagamentos pendentes para evitar
  duplicidade de pagamentos.

## Utilização de inteligência artificial

Durante o desenvolvimento, ferramentas de inteligência
artificial foram utilizadas como apoio técnico nas
seguintes atividades:

- Planejamento da arquitetura.
- Organização da estrutura do projeto.
- Consulta de conceitos e tecnologias.
- Sugestões de implementação.
- Revisão de código.
- Identificação e resolução de erros.
- Apoio na integração com o gateway de pagamentos.
- Elaboração da documentação.

As sugestões foram analisadas, adaptadas e validadas
durante o desenvolvimento da aplicação.

## Limitações e melhorias futuras

Considerando o escopo e o prazo do desafio técnico,
algumas melhorias poderão ser implementadas futuramente:

- Implementação de testes unitários automatizados.
- Implementação de testes de integração automatizados.
- Sincronização automática de pagamentos via webhooks.
- Recuperação de senha.
- Verificação de endereço de e-mail.
- Aprimoramento das validações.
- Implementação de logs estruturados.
- Monitoramento da aplicação.
- Pipeline de CI/CD.
- Deploy em ambiente de produção.



## Autor

Igor Brasil

Projeto desenvolvido para fins de avaliação técnica.
