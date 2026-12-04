# Frontend

Interface web do **Libee**, plataforma de gestão de bibliotecas acadêmicas desenvolvida inicialmente para a Fatec Cotia.

O frontend integra autenticação, catálogo, gerenciamento do acervo, leitores, empréstimos e devoluções.

## Tecnologias

- [React](https://react.dev/) com TypeScript
- [Vite](https://vite.dev/)
- [Tailwind CSS](https://tailwindcss.com/)
- [React Router](https://reactrouter.com/) para navegação
- [Axios](https://axios-http.com/) para chamadas ao backend
- [Zod](https://zod.dev/) para validação de formulários
- [Lucide React](https://lucide.dev/) para ícones
- [Vitest](https://vitest.dev/) e Testing Library para testes

## Pré-requisitos

- [Node.js](https://nodejs.org/) 20.19 ou superior
- npm (já vem com o Node.js)
- Git

## Instalação

A partir da raiz do repositório:

```bash
cd frontend
cp .env.example .env
npm install
```

No CMD do Windows, use `copy .env.example .env` no lugar de `cp`. O backend precisa estar em execução para que as funcionalidades que consultam a API funcionem. Por padrão, o frontend local aponta para `http://localhost:8080`.

## Executar em desenvolvimento

```bash
npm run dev
```

A aplicação fica disponível em `http://localhost:5173` usando `npm run dev`. No Docker Compose, a porta publicada do frontend é `3000`; consulte [Como executar no README principal](../README.md#como-executar).

## Scripts disponíveis

| Comando                | Descrição                                                 |
| ---------------------- | --------------------------------------------------------- |
| `npm run dev`          | Inicia o servidor de desenvolvimento                      |
| `npm run build`        | Verifica os tipos e gera o build de produção              |
| `npm run preview`      | Visualiza localmente o build de produção                  |
| `npm run lint`         | Executa o Oxlint sem corrigir arquivos                    |
| `npm run lint:fix`     | Corrige automaticamente problemas corrigíveis pelo Oxlint |
| `npm run format`       | Formata os arquivos-fonte e de configuração com Prettier  |
| `npm run format:check` | Verifica a formatação sem alterar arquivos                |
| `npm test`             | Executa os testes do frontend                             |
| `npm run typecheck`    | Verifica os tipos TypeScript sem gerar build              |

## Estrutura de pastas

O projeto usa arquitetura **feature-based**: o código é organizado por funcionalidade, separado dos componentes reutilizáveis e das configurações da aplicação.

```text
frontend/
├── public/
│   └── images/                 # Arquivos servidos diretamente
│
└── src/
    ├── app/
    │   ├── App.tsx             # Composição e provedor de rotas
    │   ├── layout/             # Layouts compartilhados
    │   ├── pages/              # Páginas globais, como galeria e 404
    │   ├── providers/          # Providers globais
    │   └── routes/             # Rotas da aplicação e guards
    ├── features/
    │   ├── admin/              # Administração de leitores, colaboradores e cursos
    │   ├── auth/               # Login e cadastro
    │   ├── book-details/
    │   ├── institutional/
    │   ├── librarian/          # Acervo, empréstimos, leitores e devoluções
    │   └── reader/             # Catálogo e empréstimos do leitor
    ├── shared/
    │   ├── api/                # Cliente HTTP compartilhado
    │   ├── components/         # Componentes reutilizados
    │   ├── hooks/              # Hooks compartilhados
    │   ├── utils/              # Utilitários sem domínio de feature
    │   └── types/              # Tipos compartilhados
    ├── assets/                 # Recursos importados no código
    ├── index.css               # Estilos globais e entrada do Tailwind 4
    └── main.tsx                # Ponto de entrada
```

Testes específicos de uma feature ou componente devem ficar próximos ao código testado, com o sufixo `.test.ts` ou `.test.tsx`. Não há uma pasta `src/test/` no projeto; os testes ficam junto ao código ou em `__tests__/` quando cruzam várias unidades.

As funcionalidades organizam o código específico do domínio em subpastas conforme necessário, seguindo este padrão:

```text
features/
└── nome-da-feature/
    ├── components/
    ├── hooks/
    ├── services/    # chamadas HTTP específicas da feature
    ├── schemas/     # validações específicas da feature
    └── types/
```

## Testes

```bash
npm test
npm test -- src/features/librarian/book-collection
npm run typecheck
npm run lint
```

O Vitest usa o ambiente `jsdom`. A convenção é organizar os testes conforme a
unidade responsável:

| Tipo testado      | Localização                                                   |
| ----------------- | ------------------------------------------------------------- |
| Componente        | `components/<Nome>.test.tsx`, junto do componente             |
| Página            | `pages/<Nome>.test.tsx`, junto da página                      |
| Serviço HTTP      | `services/<nome>.test.ts`, junto do serviço                   |
| Schema ou mapper  | `schemas/` ou `utils/`, com `.test.ts` junto da implementação |
| Hook reutilizável | `hooks/<nome>.test.tsx`, junto do hook                        |
| Cenário agregado  | `__tests__/` é reservado a testes que cruzam várias unidades  |

Use mocks apenas nas fronteiras externas, como `httpClient`, serviços da
feature e dados da API. Evite mocks que substituam a lógica que está sendo
testada. Os nomes dos casos devem explicar o comportamento observado:
`nomeDoComportamento_quandoCondicao` para funções internas ou nomes legíveis
`describe`/`it` para componentes e fluxos. Testes novos devem ficar próximos
ao código afetado e não ser agrupados em uma pasta genérica sem relação com a
feature.

## Rotas e layouts

As rotas da aplicação ficam em `src/app/routes/AppRoutes.tsx`. O `AuthProvider`
inicializa a sessão pelo `session-storage` e expõe `session`, `login` e `logout`
por `useAuth()`. O `ProtectedRoute` exige sessão e, quando informado, valida o
perfil; visitantes são enviados para `/entrar` com o destino original salvo, e
um perfil sem permissão é redirecionado para a própria home. Use
`PublicOnlyRoute` em login e cadastro: se a sessão já existir, ele redireciona
para a home correspondente ao perfil. O mapa `homePathByProfile` centraliza os
destinos de leitor, bibliotecário e administrador.

O botão **Sair** do cabeçalho encerra a sessão no frontend: remove o token do
storage, atualiza o estado de autenticação e volta para `/entrar`. O backend não
revoga o token.

Após o autocadastro, o frontend autentica o leitor com as credenciais recém
cadastradas e o encaminha para a home correspondente ao perfil retornado.

A página institucional, a galeria de componentes, o login e o cadastro são públicos. O catálogo e os empréstimos do leitor exigem perfil leitor. As páginas de gerenciamento exigem perfil bibliotecário. O administrador tem páginas para leitores, colaboradores e cursos, incluindo a rota inicial `/administracao/leitores`. Caminhos desconhecidos exibem a página 404.


## Variáveis de ambiente

`VITE_API_BASE_URL` configura o endereço da API acessado pelo navegador. O arquivo `.env.example` define `http://localhost:8080`; crie o `.env` local conforme a seção de instalação. O Vite inclui variáveis `VITE_` no bundle do navegador, portanto não coloque segredos nesse arquivo. Os testes unitários isolam a camada HTTP, mas a aplicação em execução usa os endpoints reais configurados pelos serviços das features.

## Convenções

- Componentes em TypeScript, pequenos e com responsabilidade única.
- Estilização com Tailwind CSS.
- Rotas com React Router, importando sempre de `react-router`.
- Pastas de features em `kebab-case`; componentes em `PascalCase`; hooks com prefixo `use`; funções e variáveis em `camelCase`; tipos em `PascalCase`.
- Tipos, schemas e serviços ficam junto da feature que os utiliza; mova-os para `shared` apenas quando forem reutilizados.
- Sem duplicação de código e sem funcionalidades fora do escopo das Issues.

`lint` encontra problemas estáticos com Oxlint; `format` padroniza a apresentação do código; `typecheck` analisa os tipos TypeScript. O comando `build` também verifica os tipos antes de gerar os arquivos de produção.

## Build

```bash
npm run build
```

O build deve concluir sem erros antes de abrir qualquer Pull Request.
