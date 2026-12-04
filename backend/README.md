# Backend

API REST e regras de negócio do Libee. Também é possível executar a aplicação completa com Docker, conforme a seção [Como executar](../README.md#como-executar) do README principal.

## Tecnologias

- Java 25
- Spring Boot (Web MVC, Security, Data JPA)
- Flyway
- Lombok
- PostgreSQL
- Maven

## Execução local

### Pré-requisitos

- JDK 25
- PostgreSQL
- Docker em execução para rodar os testes de integração com Testcontainers

O Docker Compose e os testes de integração usam PostgreSQL 16. A configuração local não fixa a versão do servidor; usar a versão 16 mantém a paridade com esses ambientes.

### Criação do banco

Crie o banco local usado pela aplicação:

```sql
CREATE DATABASE libee;
```

O `application.properties` configura a conexão em `localhost:5433/libee`.

### `application-local.properties`

Copie `src/main/resources/application-local.properties.example` para `src/main/resources/application-local.properties` e informe as credenciais do PostgreSQL local. O arquivo `application-local.properties` é ignorado pelo Git. **Não o envie ao repositório.** Se não usar Brevo ou Google Books, deixe `brevo.api-key` e `libee.integrations.google-books.api-key` vazias.

### Variáveis de ambiente

| Variável | Obrigatória | Descrição |
|---|:---:|---|
| `JWT_SECRET` | Sim | Sem valor padrão. Segredo para assinar tokens JWT (HS256), com pelo menos 32 bytes. Gere um com `openssl rand -base64 48`. |
| `CORS_ALLOWED_ORIGINS` | Não | Padrão local: `http://localhost:5173,http://localhost:5174`. Origens autorizadas no CORS. |
| `BREVO_API_KEY` | Não | Padrão vazio. Chave da API Brevo; sem ela, os e-mails não são enviados. |
| `BREVO_FROM_EMAIL` | Não | Padrão: `contato.libee@gmail.com`. Endereço de remetente. |
| `BREVO_FROM_NAME` | Não | Padrão: `Biblioteca Libee`. Nome do remetente. |
| `GOOGLE_BOOKS_API_KEY` | Não | Padrão vazio. Chave opcional enviada nas consultas ao Google Books; sem ela, o cliente ainda consulta sem incluir o parâmetro `key`. |

O `application.properties` permite valores vazios para as chaves do Brevo e do Google Books, então a aplicação pode iniciar sem elas. Sem `BREVO_API_KEY`, o código não envia e-mails. Sem `GOOGLE_BOOKS_API_KEY`, o cliente ainda tenta consultar o Google Books sem chave e o serviço de busca tenta os outros providers quando necessário; portanto, não é correto afirmar que toda consulta de livros deixa de funcionar.

O perfil local já é definido em `application.properties`. Para executar via Maven, o comando abaixo o informa explicitamente. O plugin recebe `JWT_SECRET` pelo ambiente do processo.

Execute os comandos a seguir a partir do diretório `backend/`:

```bash
# Git Bash, Linux ou macOS
export JWT_SECRET='substitua-por-um-segredo-com-pelo-menos-32-bytes'
./mvnw -Dspring-boot.run.profiles=local spring-boot:run

# CMD do Windows
set "JWT_SECRET=substitua-por-um-segredo-com-pelo-menos-32-bytes"
mvnw.cmd -Dspring-boot.run.profiles=local spring-boot:run
```

## Estrutura de pacotes

Arquitetura em camadas, em `br.edu.fatec.libee.backend`:

| Pacote | Responsabilidade |
|---|---|
| `client` | Integrações com provedores externos, como Google Books e Open Library. |
| `config` | Configurações da aplicação, JWT, CORS e segurança. |
| `controller` | Endpoints da API REST. |
| `dto` | Objetos de requisição e resposta da API. |
| `entity` | Entidades persistidas no banco. |
| `enums` | Enumerações de domínio. |
| `event`, `listener` | Eventos da aplicação e seus listeners. |
| `exception`, `handler` | Exceções de domínio e tratamento de erros. |
| `repository` | Acesso e consultas ao banco de dados. |
| `service` | Regras de negócio e orquestração. |
| `specification` | Construção de filtros para consultas. |
| `util`, `validation` | Utilitários e validações. |


## Flyway

As migrations ficam em `src/main/resources/db/migration` e seguem o padrão `V<número>__<descricao_em_ingles>.sql`, por exemplo `V6__add_example_column.sql`. Para incluir uma migration, crie um novo arquivo com o próximo número disponível; não edite migrations que já foram aplicadas. O Flyway aplica as migrations pendentes na inicialização da aplicação.

## Formato de erros da API

Os erros da API seguem o padrão **Problem Details** ([RFC 9457](https://www.rfc-editor.org/rfc/rfc9457)).
A resposta tem o `Content-Type` `application/problem+json` e esta estrutura:

| Campo | Descrição |
|---|---|
| `status` | Código HTTP do erro |
| `title` | Resumo curto do tipo de erro |
| `detail` | Explicação do erro, em português |
| `timestamp` | Data e hora do erro |
| `traceId` | Identificador do erro, presente **apenas nos erros 500**. Permite achar o erro no log do servidor |

Outros campos padrão da RFC, como `type` e `instance`, também podem aparecer.

### Códigos de status

| Status | Quando ocorre |
|---|---|
| 400 | Parâmetro inválido (ex.: `size` fora do limite, `categoryId` não numérico) ou corpo da requisição ilegível |
| 401 | Requisição sem autenticação ou com autenticação inválida |
| 403 | Usuário autenticado sem permissão para o recurso |
| 404 | Recurso solicitado não existe, ou rota inexistente |
| 405 | Método HTTP não suportado pela rota |
| 422 | Requisição válida, mas viola uma regra de negócio (ex.: exemplar já emprestado) |
| 500 | Erro inesperado no servidor |

### Para o cliente da API

- Decida o que mostrar pelo `status`, não pelo texto do `title`.
- Nos erros 4xx, o `detail` é seguro para exibir ao usuário. No 500, exiba uma mensagem genérica.
- Ao reportar um erro 500, informe o `traceId`: com ele o erro é localizado no log do servidor.

### Para quem desenvolve

Para devolver um erro de negócio, lance uma das exceções do pacote `exception`; o `GlobalExceptionHandler` converte para a resposta acima:

```java
throw new ResourceNotFoundException("Livro não encontrado: id " + id);   // 404
throw new BusinessRuleException("O exemplar já está emprestado.");       // 422
```

A mensagem dessas exceções é enviada ao cliente. Não inclua nela dados internos nem dados pessoais.

### Observação

Os erros 401 e 403 de autenticação e autorização são tratados pelo `SecurityProblemHandler`, não pelo `GlobalExceptionHandler`. Eles também usam `application/problem+json`, com os campos `detail`, `status`, `title` e `timestamp`; não incluem `traceId`.

## Testes
### Como rodar

Execute a partir do diretório `backend/`:

```bash
# Git Bash, Linux ou macOS
./mvnw test
./mvnw test -Dtest=BookControllerIT

# CMD do Windows
mvnw.cmd test
mvnw.cmd test -Dtest=BookControllerIT
```

Os testes de integração (`*IT`) usam **Testcontainers**: o **Docker precisa estar em
execução**. Os testes usam o perfil `test` e não precisam das variáveis `JWT_SECRET` nem
do banco local. O segredo de teste está em `application-test.properties`.

### Estrutura
| Classe | Papel |
|---|---|
| `AbstractIntegrationTest` | Base de todo IT. Sobe o contexto do Spring com o perfil `test`, um **único** PostgreSQL de Testcontainers para a suíte inteira, e cada teste roda numa transação que sofre rollback no final. |
| `TestData` | Fábrica de dados de apoio (usuários, cursos, categorias, autores, livros, exemplares, alunos e empréstimos). |
| `RouteSecurityIT` | Matriz de rotas × perfis: confere 401 sem login e 403 para perfis sem permissão. |
| `*ControllerIT` | Um por controller. Testam só o comportamento da funcionalidade. |

### O que a classe base oferece
| Membro | Uso |
|---|---|
| `mockMvc` | Faz as requisições. |
| `jdbcTemplate` | Confere o banco por SQL quando necessário. |
| `testData` | Cria os dados de apoio. |
| `truncate("tabela", ...)` | Esvazia tabelas (com `CASCADE` e `RESTART IDENTITY`) para o teste não depender de dados pré-existentes. |
| `postJson(caminho, corpo)` | `POST` com corpo JSON. Aceita `.with(...)` e `.param(...)` depois. |
| `asReader(user)` / `asLibrarian(user)` | Simula uma requisição com um JWT daquele usuário (ver "Qual papel usar"). |

### TestData
| Método | Cria |
|---|---|
| `saveUser(email, perfil)` | Usuário com nome padrão e vínculo `EMPLOYEE`. |
| `saveUser(nome, email, telefone, vínculo, perfil)` | Usuário com todos os campos. |
| `saveStudent(usuário, curso)` | Registro de aluno. |
| `saveCourse(nome)`, `saveCategory(nome)`, `saveAuthor(nome)` | Curso, categoria, autor. |
| `saveBook(isbn, título, categoria, autores...)` | Livro. |
| `saveCopy(livro, tombo, status)` | Exemplar (localização `A-01`). Há uma versão com a localização. |
| `saveLoan(leitor, bibliotecário, vencimento, devolução)` | Empréstimo, com livro e exemplar criados automaticamente. |
| `saveLoan(exemplar, leitor, bibliotecário, empréstimo, vencimento, devolução, renovações)` | Empréstimo com todos os dados definidos pelo teste. |

Todos os usuários de teste usam a senha `TestData.PASSWORD`.

### Escrevendo um IT novo
```java
@WithMockUser(roles = "LIBRARIAN")                      // papel padrão da classe
public class ExemploControllerIT extends AbstractIntegrationTest {

    @BeforeEach
    void setUp() {
        truncate("students", "courses");                // tabelas que o teste usa
        testData.saveCourse("Logística");               // dados de apoio
    }

    @Test
    @DisplayName("Cadastra o exemplo e retorna 201 quando os dados são válidos")
    void createsExample_whenDataIsValid() throws Exception {
        mockMvc.perform(postJson("/exemplos", "{\"name\": \"Teste\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.name").value("Teste"));
    }
}
```
- Nome do método: `returns..._when...` ou `creates..._when...`. O `@DisplayName` fica em português.
- Separe os grupos de testes por rota com um comentário `// TESTES DE GET /rota - descrição`.
- Não declare `@SpringBootTest`, `@Container`, `MockMvc` nem `JdbcTemplate`: vêm da base.

**Tabelas para o `truncate`, por área**

| Área | Tabelas |
|---|---|
| Acervo | `loans`, `book_copies`, `book_author`, `books`, `authors`, `categories` |
| Usuários | `loans`, `students`, `users` |
| Cursos | `students`, `courses` |

### Qual papel usar
- O papel padrão da classe vai em `@WithMockUser(roles = "...")`. Um teste que precisa de outro papel sobrescreve com a anotação no método.
- Se o endpoint lê o **id do usuário do token** (como `GET /loans` e `POST /loans`), use `.with(asReader(usuário))` ou `.with(asLibrarian(usuário))`. O `@WithMockUser` não carrega um JWT, e esses endpoints falham com 500 sem ele. O usuário precisa existir no banco (`testData.saveUser`).
- O **administrador não herda** as permissões do bibliotecário.

### Autorização
Os testes de **401 e 403 não ficam nos ITs de cada controller**. Quem os cobre é o `RouteSecurityIT`.
Ao criar uma rota nova, faça os dois passos:
1. Acrescente a regra no `SecurityConfig`.
2. Acrescente a linha da rota na tabela do `RouteSecurityIT`.

Se o caminho da regra não bater com a rota real, a rota cai em `authenticated()` e qualquer perfil acessa. O `RouteSecurityIT` existe para pegar esse erro.