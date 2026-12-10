# 🌷 Lume — Floricultura & Arranjos

Aplicação web de uma floricultura fictícia, desenvolvida como projeto acadêmico para a disciplina de Desenvolvimento Web.

O Lume permite visualizar arranjos florais, criar uma conta, realizar login, fazer encomendas e acompanhar ou cancelar pedidos. O projeto utiliza uma API REST, banco de dados SQLite, autenticação por sessão e comunicação HTTPS.

## Índice

- [Tecnologias](#-tecnologias)
- [Funcionalidades](#-funcionalidades)
- [Arquitetura](#-arquitetura)
- [Pré-requisitos](#-pré-requisitos)
- [Instalação e execução](#-instalação-e-execução)
- [Banco de dados](#-banco-de-dados)
- [Autenticação e segurança](#-autenticação-e-segurança)
- [Rotas da API](#-rotas-da-api)
- [Códigos HTTP](#-códigos-http)
- [Regras de negócio](#-regras-de-negócio)
- [Estrutura do projeto](#-estrutura-do-projeto)

## 🛠 Tecnologias

**Frontend**
- HTML5
- CSS3
- JavaScript

**Backend**
- Node.js
- Express
- API REST
- HTTPS

**Banco de dados e segurança**
- SQLite
- Better-SQLite3
- Bcrypt
- Express-session

**Versionamento**
- Git
- GitHub

## 🌸 Funcionalidades

- Visualização dos arranjos disponíveis.
- Cadastro de usuários.
- Login e logout.
- Armazenamento seguro de senhas com hash bcrypt.
- Criação de encomendas.
- Consulta das encomendas do usuário autenticado.
- Cancelamento de encomendas pendentes.
- Armazenamento do preço unitário no momento da encomenda.
- Validação de dados no backend.
- Autenticação baseada em sessões.
- Controle de acesso administrativo às operações de gerenciamento de arranjos.
- Comunicação por HTTPS.

O gerenciamento administrativo de arranjos é disponibilizado pela API REST, por meio de rotas protegidas para administradores.

## 🏗 Arquitetura

O projeto está dividido em frontend e backend.

**Frontend:** apresenta a interface ao usuário e utiliza JavaScript com `fetch()` para enviar requisições HTTP à API e atualizar o conteúdo da página.

**Backend:** utiliza Node.js e Express para receber requisições, encaminhá-las às rotas, executar middlewares e processar as operações nos controllers.

**Banco de dados:** utiliza SQLite para armazenar usuários, arranjos e encomendas.

O fluxo de uma operação ocorre da seguinte maneira:

1. O usuário realiza uma ação na interface.
2. O JavaScript envia uma requisição utilizando `fetch()`.
3. O Express recebe a requisição.
4. A rota identifica a operação solicitada.
5. Os middlewares verificam autenticação e permissões, quando necessário.
6. O controller valida os dados e executa a operação no SQLite.
7. O backend retorna uma resposta HTTP em JSON.
8. O frontend interpreta a resposta e atualiza a interface.

## 📋 Pré-requisitos

Para executar o projeto localmente, é necessário ter instalado:

- Node.js
- npm
- Git
- OpenSSL

## 🚀 Instalação e execução

### 1. Clonar o repositório

```bash
git clone https://github.com/robertagalardao/lume-floricultura.git
```

Entrar na pasta:

```bash
cd lume-floricultura
```

### 2. Instalar as dependências

```bash
npm install
```

### 3. Gerar os certificados HTTPS

Os certificados são utilizados para desenvolvimento local e não são versionados no GitHub.

Criar a pasta:

```bash
mkdir -p backend/certificados
```

Gerar o certificado e a chave privada utilizando a configuração do projeto:

```bash
openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
-keyout backend/certificados/chave-privada.pem \
-out backend/certificados/certificado.pem \
-config backend/certificados/openssl.cnf
```

Esse comando gera os arquivos necessários para iniciar o servidor HTTPS.

### 4. Iniciar a aplicação

Para iniciar o servidor:

```bash
npm start
```

Para iniciar em modo de desenvolvimento:

```bash
npm run dev
```

A aplicação estará disponível em:

```text
https://localhost:3001
```

Como o certificado é autoassinado e destinado ao ambiente local, o navegador poderá apresentar um aviso de segurança. Isso é esperado durante o desenvolvimento.

## 🗄 Banco de dados

O projeto utiliza SQLite por meio da biblioteca Better-SQLite3.

O banco de dados é criado automaticamente no arquivo:

```text
backend/lume.db
```

A configuração está no arquivo `backend/database.js`. Ao iniciar a aplicação, ele:

- Abre ou cria o banco de dados.
- Ativa a verificação de chaves estrangeiras.
- Cria as tabelas caso ainda não existam.
- Insere três arranjos iniciais caso a tabela esteja vazia.

### Tabelas

**usuarios**
- `id`: identificador do usuário.
- `nome`: nome do usuário.
- `email`: endereço de e-mail único.
- `senha_hash`: hash da senha.
- `tipo`: perfil do usuário (`cliente` ou `admin`).
- `criado_em`: data de criação.

**arranjos**
- `id`: identificador do arranjo.
- `nome`: nome do arranjo.
- `descricao`: descrição.
- `preco`: preço.
- `imagem`: caminho ou referência da imagem do arranjo.
- `disponivel`: indica se o arranjo está disponível.
- `criado_em`: data de criação.

**encomendas**
- `id`: identificador da encomenda.
- `usuario_id`: referência ao usuário.
- `arranjo_id`: referência ao arranjo.
- `quantidade`: quantidade solicitada.
- `preco_unitario`: preço registrado no momento da encomenda.
- `status`: situação da encomenda.
- `criada_em`: data de criação.

As tabelas possuem chaves primárias, restrições e relacionamentos por chaves estrangeiras.

### Dados iniciais

Quando a tabela de arranjos está vazia, são inseridos três registros:

- Essência — R$ 129,90.
- Jardim — R$ 159,90.
- Serenidade — R$ 189,90.

## 🔐 Autenticação e segurança

O projeto utiliza `express-session` para gerenciar sessões de usuários.

**Cadastro e senhas**

As senhas são processadas com bcrypt antes de serem armazenadas. O sistema salva o hash da senha, e não a senha original.

**Login**

Durante o login, o bcrypt compara a senha informada com o hash armazenado. Quando as credenciais são válidas, os dados do usuário são associados à sessão.

**Cookies**

A sessão utiliza um cookie com as opções:

- `HttpOnly`: impede o acesso direto ao cookie por JavaScript no navegador.
- `Secure`: exige conexão HTTPS para enviar o cookie.
- `SameSite: lax`: restringe determinados envios de cookies em contextos entre sites.

**Proteção de rotas**

O middleware `autenticarUsuario` verifica se existe um usuário autenticado na sessão.

O middleware `exigirAdmin` verifica se o usuário possui perfil administrativo.

As rotas protegidas retornam `401` quando não há autenticação e `403` quando o usuário não possui a permissão necessária.

## 🔗 Rotas da API

Endereço base:

```text
https://localhost:3001
```

### Usuários e autenticação

| Método | Rota | Descrição |
|---|---|---|
| POST | `/api/usuarios` | Cadastrar usuário |
| POST | `/api/login` | Realizar login |
| GET | `/api/usuario` | Consultar usuário autenticado |
| POST | `/api/logout` | Encerrar sessão |
| GET | `/api/area-restrita` | Acessar rota protegida |

### Arranjos

| Método | Rota | Descrição | Acesso |
|---|---|---|---|
| GET | `/api/arranjos` | Listar arranjos disponíveis | Público |
| POST | `/api/arranjos` | Cadastrar arranjo | Administrador |
| PUT | `/api/arranjos/:id` | Atualizar arranjo | Administrador |
| DELETE | `/api/arranjos/:id` | Excluir arranjo | Administrador |

### Encomendas

| Método | Rota | Descrição | Acesso |
|---|---|---|---|
| POST | `/api/encomendas` | Criar encomenda | Autenticado |
| GET | `/api/encomendas` | Listar encomendas do usuário | Autenticado |
| PATCH | `/api/encomendas/:id/cancelar` | Cancelar encomenda pendente | Autenticado |

Cada usuário pode consultar somente suas próprias encomendas. O preço da encomenda é obtido do banco de dados, não de um valor enviado livremente pelo frontend.

### Criar um administrador para testes

Primeiro, cadastre um usuário normalmente pela aplicação.

Depois, com o servidor parado, execute na raiz do projeto, substituindo o e-mail pelo endereço cadastrado:

```bash
node -e 'const db = require("./backend/database"); db.prepare("UPDATE usuarios SET tipo = ? WHERE email = ?").run("admin", "seuemail@exemplo.com"); console.log("Usuário promovido a administrador.");'
```

Esse procedimento altera o perfil do usuário para `admin`, permitindo acessar as rotas administrativas da API.

## 📡 Códigos HTTP

A API utiliza códigos de status HTTP para indicar o resultado das operações.

| Código | Significado | Utilização |
|---|---|---|
| 200 | OK | Operação realizada com sucesso |
| 201 | Created | Cadastro realizado com sucesso |
| 204 | No Content | Exclusão realizada sem corpo de resposta |
| 400 | Bad Request | Dados enviados inválidos |
| 401 | Unauthorized | Usuário não autenticado ou credenciais incorretas |
| 403 | Forbidden | Usuário sem permissão administrativa |
| 404 | Not Found | Recurso não encontrado |
| 409 | Conflict | Conflito com uma regra de negócio |
| 500 | Internal Server Error | Erro interno do servidor |

## 📌 Regras de negócio

- O e-mail de cada usuário deve ser único.
- O nome deve possuir pelo menos dois caracteres.
- A senha deve possuir pelo menos seis caracteres.
- A quantidade de uma encomenda deve ser um número inteiro positivo.
- Não é permitido encomendar arranjos indisponíveis.
- Somente encomendas pendentes podem ser canceladas.
- O preço unitário é armazenado no momento da criação da encomenda.
- Usuários comuns não podem cadastrar, atualizar ou excluir arranjos.
- Cada usuário pode consultar somente suas próprias encomendas.

## 📁 Estrutura do projeto

```text
lume-floricultura/
│
├── backend/
│   ├── certificados/
│   │   └── openssl.cnf
│   │
│   ├── controllers/
│   │   ├── arranjoController.js
│   │   └── encomendaController.js
│   │
│   ├── middleware/
│   │   └── authMiddleware.js
│   │
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── arranjoRoutes.js
│   │   └── encomendaRoutes.js
│   │
│   ├── app.js
│   ├── database.js
│   └── index.js
│
├── frontend/
│   ├── css/
│   │   └── style.css
│   │
│   ├── js/
│   │   └── script.js
│   │
│   └── index.html
│
├── .gitignore
├── package.json
├── package-lock.json
└── README.md
```

### Organização do backend

- `app.js`: configura a aplicação Express, os middlewares e registra as rotas.
- `index.js`: inicia o servidor HTTPS.
- `database.js`: configura o SQLite, cria as tabelas e insere os dados iniciais.
- `routes/`: define os caminhos e métodos HTTP da API.
- `controllers/`: contém a lógica das operações de arranjos e encomendas.
- `middleware/`: contém as verificações de autenticação e autorização.
- `certificados/`: contém a configuração necessária para gerar os certificados locais.

### Organização do frontend

- `index.html`: estrutura da página.
- `css/style.css`: estilos e apresentação visual.
- `js/script.js`: interações, requisições à API e atualização da interface.

## 👩‍💻 Autoria

Projeto acadêmico desenvolvido para a disciplina de Desenvolvimento Web.

**Lume — Floricultura & Arranjos 🌷**

Repositório: https://github.com/robertagalardao/lume-floricultura