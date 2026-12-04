<div align="center">

<img src="docs/assets/banner.svg" alt="Libee: gestão de bibliotecas acadêmicas para a Fatec Cotia" width="100%" style="border-radius: 20px;">

<br>

![Status](https://img.shields.io/badge/status-concluído-FB7837?style=for-the-badge)
![Projeto acadêmico](https://img.shields.io/badge/projeto-acad%C3%AAmico-FBA637?style=for-the-badge)

![Java](https://img.shields.io/badge/Java-ED8B00?logo=openjdk&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-6DB33F?logo=springboot&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?logo=docker&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-06B6D4?logo=tailwindcss&logoColor=white)

</div>

## Sobre o projeto

O **Libee** é uma plataforma web de gestão de bibliotecas acadêmicas, pensada para a rede das Fatecs e desenvolvida inicialmente para a **Fatec Cotia**. Ela organiza o dia a dia da circulação de acervo: catálogo de livros, empréstimos, renovações, devoluções e acesso por perfil de usuário.

> ### Veja o Libee em ação🐝📖

<div align="center">
<a href="https://youtu.be/Wm-jwRZBe0I?si=xuh4pxrbPxrrwLZH">
  <img src="docs/assets/demo-thumb.svg" alt="Assista à demonstração do Libee" width="480">
</a>
</div>

## Funcionalidades

O escopo atual é descrito em 11 casos de uso, organizados por perfil de acesso (**Leitor**, **Bibliotecário** e **Administrador**):

| Perfil        | Casos de uso                                                                                                                                                                                       |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Todos         | **UC01** Fazer login · **UC03** Cadastrar-se                                                                                                                                                       |
| Leitor        | **UC05** Consultar empréstimos · **UC06** Renovar empréstimo · **UC04** Visualizar catálogo de livros                                                                                              |
| Bibliotecário | **UC07** Registrar empréstimo · **UC08** Consultar empréstimos · **UC09** Registrar devolução · **UC10** Consultar devoluções · **UC11** Gerenciar acervo · **UC04** Visualizar catálogo de livros |
| Administrador | **UC02** Cadastrar bibliotecário                                                                                                                                                                   |

## Arquitetura

Aplicação web com **frontend e backend separados**. O frontend é uma SPA que consome a API REST (JSON) do backend, organizado em camadas (MVC com Service e Repository).

![Arquitetura](docs/assets/arquitetura.drawio.svg)

## Tecnologias

| Camada           | Tecnologias                                                        |
| ---------------- | ------------------------------------------------------------------ |
| Frontend         | TypeScript, React, Vite, Tailwind CSS, React Router, Axios, Zod, Lucide React |
| Backend          | Java, Spring Boot (Web, Security, Data JPA), Flyway, Lombok, Maven |
| Banco de dados   | PostgreSQL                                                         |
| Execução         | Docker, Docker Compose                                             |
| Testes | JUnit, Spring Boot Test, Testcontainers, Vitest                              |

## Estrutura do repositório

| Pasta                   | Descrição                                |
| ----------------------- | ---------------------------------------- |
| [`backend/`](backend)   | API REST e regras de negócio             |
| [`frontend/`](frontend) | Interface web                            |
| [`docs/`](docs)         | Documentação do projeto (UML e workflow) |

## Como executar

O Libee roda inteiro em containers Docker: banco de dados, backend e frontend sobem com um único comando, sem instalar Java, Node ou PostgreSQL na sua máquina.

### Pré-requisitos

- [Git](https://git-scm.com/)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) instalado e **em execução**

### Passo a passo

1. **Clone o repositório**

   ```bash
   git clone https://github.com/devraaf/libee.git
   cd libee
   ```

2. **Crie o arquivo `.env`** a partir do exemplo

   ```bash
   cp .env.example .env
   ```

   No Windows (CMD), use `copy .env.example .env`.

3. **Preencha os valores no `.env`** (veja a tabela de variáveis abaixo). O `.env` guarda senhas e chaves e **nunca deve ser enviado ao GitHub**.

4. **Abra o Docker Desktop** e aguarde ele indicar que está em execução.

5. **Suba a aplicação** na raiz do projeto

   ```bash
   docker compose up --build
   ```

   O primeiro build leva alguns minutos, porque baixa as imagens e as dependências. As próximas execuções reaproveitam o cache e são bem mais rápidas.

6. **Acesse a aplicação**

   | Serviço  | Endereço              |
   | -------- | --------------------- |
   | Frontend | http://localhost:3000 |
   | Backend  | http://localhost:8080 |
   | Banco    | `localhost:5433`      |

   Para entrar, use um dos [usuários fictícios do seed de teste](docs/test-data/users.json).

### Variáveis de ambiente

| Variável                             | Obrigatória | Descrição                                                                                   |
| ------------------------------------ | :---------: | ------------------------------------------------------------------------------------------- |
| `POSTGRES_DB`                        |     Sim     | Nome do banco de dados                                                                      |
| `POSTGRES_USER`                      |     Sim     | Usuário do banco                                                                            |
| `POSTGRES_PASSWORD`                  |     Sim     | Senha do banco                                                                              |
| `JWT_SECRET`                         |     Sim     | Segredo usado para assinar os tokens de autenticação. Gere um com `openssl rand -base64 48` |
| `BREVO_API_KEY`                      |    Não\*    | Chave da API do Brevo, usada no envio de e-mails                                            |
| `BREVO_FROM_EMAIL`                   |     Não     | E-mail remetente (padrão: `contato.libee@gmail.com`)                                        |
| `BREVO_FROM_NAME`                    |     Não     | Nome do remetente (padrão: `Biblioteca Libee`)                                              |
| `GOOGLE_BOOKS_API_KEY`               |    Não\*    | Chave da API do Google Books, usada na busca de dados de livros                             |
| `CORS_ALLOWED_ORIGINS`               |     Não     | Origens permitidas pelo backend (padrão: `http://localhost:3000`)                           |
| `VITE_API_BASE_URL`                  |     Não     | Endereço da API visto pelo navegador (padrão: `http://localhost:8080`)                      |
| `PGADMIN_EMAIL` / `PGADMIN_PASSWORD` |     Não     | Apenas para o pgAdmin opcional                                                              |

\* Sem essas chaves a aplicação sobe normalmente, mas o envio de e-mails e a consulta ao Google Books não funcionam.

Onde obter as chaves:

- **Brevo:** crie uma conta em [brevo.com](https://www.brevo.com/) e gere uma chave de API no painel.
- **Google Books:** no [Google Cloud Console](https://console.cloud.google.com/), ative a Books API e crie uma chave de API.

### Comandos úteis

| Comando                             | O que faz                                                       |
| ----------------------------------- | --------------------------------------------------------------- |
| `docker compose up --build -d`      | Sobe tudo em segundo plano                                      |
| `docker compose ps`                 | Mostra o estado dos containers                                  |
| `docker compose logs -f backend`    | Acompanha os logs do backend                                    |
| `docker compose down`               | Para e remove os containers (os dados do banco são mantidos)    |
| `docker compose down -v`            | Para tudo **e apaga o banco** (a próxima subida recria do zero) |
| `docker compose --profile tools up` | Sobe também o pgAdmin em http://localhost:5050                  |

Ao registrar o servidor no pgAdmin, use o host `db` e a porta `5432`, porque ele acessa o banco pela rede interna do Docker.

### Problemas comuns

| Sintoma                                     | Causa provável e solução                                                                                  |
| ------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `Defina JWT_SECRET no .env`                 | A variável não está no `.env`. Preencha e rode de novo                                                    |
| `password authentication failed` no backend | O volume do banco foi criado com outra senha. Rode `docker compose down -v` e suba novamente              |
| Porta em uso (`3000`, `8080` ou `5433`)     | Outro processo está usando a porta. Feche o backend ou o `npm run dev` que estiver rodando fora do Docker |
| Erro de CORS no navegador                   | Acesse por `http://localhost:3000` (e não por `127.0.0.1`) e confira o `CORS_ALLOWED_ORIGINS`             |
| Frontend chamando a URL errada              | Ajuste o `VITE_API_BASE_URL` e rode `docker compose up --build`                                           |

## Documentação

- [`docs/uml`](docs/uml): casos de uso, diagrama de classes, diagramas de sequência e fluxos de negócio
- [`docs/workflow`](docs/workflow): padrões de desenvolvimento e colaboração do grupo
- 🖥️ **Frontend:** veja o [README do frontend](frontend/README.md)
- ⚙️ **Backend:** veja o [README do backend](backend/README.md)

## Equipe

| Nome                  | GitHub                                                     |
| --------------------- | ---------------------------------------------------------- |
| Rafaela Campos        | [@devraaf](https://github.com/devraaf)                     |
| Maria Eduarda Aurelio | [@AurelioEduarda](https://github.com/AurelioEduarda)       |
| Ana Luiza             | [@analullima1309-ai](https://github.com/analullima1309-ai) |
| Kiuane Pereira        | [@kiuane1](https://github.com/kiuane1)                     |

---

<div align="center">
  <sub>Desenvolvido por alunas da <b>Fatec Cotia</b> 🐝</sub>
</div>
