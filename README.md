# 🌷 Lume — Floricultura & Arranjos

Aplicação web desenvolvida para uma floricultura fictícia, permitindo visualizar arranjos florais, criar uma conta, realizar encomendas e acompanhar seus pedidos.

O projeto foi desenvolvido como trabalho da disciplina de Desenvolvimento Web, utilizando frontend, backend, banco de dados SQLite e API REST.

## 1. Tecnologias utilizadas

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
- Bcrypt para criptografia de senhas
- Express-session para gerenciamento de sessões

**Versionamento**
- Git e GitHub

## 2. Funcionalidades

- Visualização dos arranjos disponíveis.
- Cadastro de usuários.
- Login e logout.
- Senhas armazenadas com hash utilizando bcrypt.
- Criação e consulta de encomendas.
- Cancelamento de encomendas pendentes.
- Armazenamento do preço do arranjo no momento da encomenda.
- Autenticação de usuários.
- Controle de acesso administrativo para gerenciamento de arranjos.
- Validação de dados no backend.
- Comunicação por HTTPS.

## 3. Pré-requisitos

Para executar o projeto, é necessário ter instalado:

- Node.js
- npm
- Git
- OpenSSL

## 4. Como instalar e executar

### 4.1 Clonar o repositório

```bash
git clone https://github.com/robertagalardao/lume-floricultura.git
```

Entrar na pasta:

```bash
cd lume-floricultura
```

### 4.2 Instalar as dependências

```bash
npm install
```

### 4.3 Gerar os certificados HTTPS

Os certificados são locais e não são armazenados no GitHub.

Criar a pasta:

```bash
mkdir -p backend/certificados
```

Gerar os certificados utilizando o arquivo de configuração já existente:

```bash
openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
-keyout backend/certificados/chave-privada.pem \
-out backend/certificados/certificado.pem \
-config backend/certificados/openssl.cnf
```

Esse procedimento gera os arquivos necessários para iniciar o servidor HTTPS.

### 4.4 Iniciar a aplicação

```bash
npm start
```

O servidor será iniciado em:

```text
https://localhost:3001
```

O navegador poderá apresentar um aviso de segurança porque o certificado é autoassinado e foi gerado para desenvolvimento local.

## 5. Banco de dados

O projeto utiliza SQLite com criação automática do banco de dados.

Ao iniciar o backend, o arquivo `backend/lume.db` é criado caso ainda não exista.

O arquivo `backend/database.js` realiza automaticamente:

- Criação das tabelas.
- Configuração das chaves estrangeiras.
- Inserção dos arranjos iniciais, caso a tabela esteja vazia.

### Estrutura das tabelas

**usuarios**
- id
- nome
- email
- senha_hash
- tipo
- criado_em

**arranjos**
- id
- nome
- descricao
- preco
- imagem
- disponivel
- criado_em

**encomendas**
- id
- usuario_id
- arranjo_id
- quantidade
- preco_unitario
- status
- criada_em

Os tipos de usuário são `cliente` e `admin`.

Os status possíveis para uma encomenda são `pendente`, `confirmada`, `concluida` e `cancelada`.

## 6. Autenticação e permissões

O cadastro de usuários é realizado pela rota:

```text
POST /api/usuarios
```

As senhas são armazenadas utilizando bcrypt, nunca em texto puro.

O login cria uma sessão autenticada utilizando express-session.

As rotas protegidas exigem autenticação. As operações de cadastro, atualização e exclusão de arranjos exigem também o perfil de administrador.

### Criar um administrador para testes

Primeiro, cadastre normalmente um usuário pela aplicação.

Depois, com o servidor parado, execute na pasta principal do projeto, substituindo o e-mail pelo endereço cadastrado:

```bash
node -e 'const db = require("./backend/database"); db.prepare("UPDATE usuarios SET tipo = ? WHERE email = ?").run("admin", "seuemail@exemplo.com"); console.log("Usuário promovido a administrador.");'
```

O usuário poderá então realizar operações administrativas pela API.

## 7. Rotas da API REST

Todas as rotas são acessadas pelo endereço base:

```text
https://localhost:3001
```

### Arranjos

| Método | Rota | Descrição | Autorização |
|---|---|---|---|
| GET | `/api/arranjos` | Listar arranjos disponíveis | Pública |
| POST | `/api/arranjos` | Cadastrar arranjo | Admin |
| PUT | `/api/arranjos/:id` | Atualizar arranjo | Admin |
| DELETE | `/api/arranjos/:id` | Excluir arranjo | Admin |

### Usuários e autenticação

| Método | Rota | Descrição |
|---|---|---|
| POST | `/api/usuarios` | Cadastrar usuário |
| POST | `/api/login` | Realizar login |
| GET | `/api/usuario` | Consultar usuário autenticado |
| POST | `/api/logout` | Encerrar sessão |
| GET | `/api/area-restrita` | Acessar área protegida |

### Encomendas

| Método | Rota | Descrição | Autorização |
|---|---|---|---|
| POST | `/api/encomendas` | Criar encomenda | Usuário autenticado |
| GET | `/api/encomendas` | Listar encomendas do usuário | Usuário autenticado |
| PATCH | `/api/encomendas/:id/cancelar` | Cancelar encomenda pendente | Usuário autenticado |

Cada usuário consulta somente suas próprias encomendas.

## 8. Códigos de resposta HTTP

A aplicação utiliza diferentes códigos HTTP para representar o resultado das operações:

| Código | Significado | Utilização |
|---|---|---|
| 200 | OK | Operação realizada com sucesso |
| 201 | Created | Cadastro realizado |
| 204 | No Content | Exclusão realizada |
| 400 | Bad Request | Dados inválidos |
| 401 | Unauthorized | Usuário não autenticado ou credenciais incorretas |
| 403 | Forbidden | Usuário sem permissão administrativa |
| 404 | Not Found | Recurso não encontrado |
| 409 | Conflict | E-mail duplicado ou cancelamento inválido |
| 500 | Internal Server Error | Erro interno do servidor |

## 9. Regras de negócio

- Não é permitido cadastrar usuários com e-mails duplicados.
- As senhas devem possuir pelo menos seis caracteres.
- A quantidade de uma encomenda deve ser um número inteiro positivo.
- Não é permitido encomendar arranjos indisponíveis.
- Somente encomendas pendentes podem ser canceladas.
- O preço unitário é armazenado no momento da criação da encomenda.
- Usuários comuns não podem cadastrar, atualizar ou excluir arranjos.

## 10. Segurança

O projeto implementa:

- Hash de senhas com bcrypt.
- Consultas parametrizadas no SQLite.
- Autenticação baseada em sessões.
- Proteção de rotas.
- Controle de permissões administrativas.
- Comunicação HTTPS.
- Validação de dados recebidos pelo backend.

Os certificados e o banco de dados local são ignorados pelo Git por meio do `.gitignore`.

## 11. Estrutura do projeto

```text
lume-floricultura/
│
├── backend/
│   ├── certificados/
│   │   └── openssl.cnf
│   ├── app.js
│   ├── database.js
│   └── index.js
│
├── frontend/
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   └── script.js
│   └── index.html
│
├── .gitignore
├── package.json
└── package-lock.json
```

## 12. Autoria

Projeto acadêmico desenvolvido para a disciplina de Desenvolvimento Web.

**Lume — Floricultura & Arranjos** 🌷