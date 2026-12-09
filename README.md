# EduTrack PE — Sistema de Acompanhamento e Gestão Escolar

## 1. Apresentação do projeto

O **EduTrack PE** é um sistema de acompanhamento e gestão escolar desenvolvido com o objetivo de centralizar informações acadêmicas e administrativas, facilitando o acompanhamento do desempenho dos estudantes, da frequência, das turmas e das atividades escolares.

A plataforma foi pensada para atender diferentes integrantes da comunidade escolar, oferecendo funcionalidades de acordo com o perfil de acesso de cada usuário.

O projeto possui uma aplicação web desenvolvida com React e uma API REST desenvolvida com Java e Spring Boot, utilizando SQLite para armazenamento persistente dos dados.

## 2. Identificação

- **Projeto:** EduTrack PE
- **Área:** Desenvolvimento de Sistemas
- **Curso:** Análise e Desenvolvimento de Sistemas (ADS)
- **Instituição:** Centro Universitário Tiradentes (UNIT)
- **Disciplina/atividade:** Desenvolvimento Back-End — Unidade 2
- **Integrantes:**
  - Alessandro Caetano Macena
  - Ítalo Romero Santos Medeiros
  - Samuel Ribeiro da Silva

## 3. Objetivo geral

Desenvolver uma plataforma digital que facilite o acompanhamento da vida escolar dos estudantes, permitindo que professores, responsáveis, alunos, coordenação e Secretaria de Educação tenham acesso às informações necessárias para suas atividades.

### 3.1 Objetivos específicos

- Organizar informações dos estudantes e das turmas.
- Permitir o acompanhamento de notas e frequência.
- Facilitar a identificação de estudantes que precisam de atenção.
- Melhorar a comunicação entre escola, estudantes e responsáveis.
- Disponibilizar informações para acompanhamento da coordenação.
- Permitir uma visão geral da situação das escolas pela Secretaria de Educação.
- Desenvolver uma estrutura de software organizada, com separação entre frontend e backend.
- Aplicar conceitos de API REST, persistência de dados, orientação a objetos e arquitetura em camadas.

## 4. Perfis de acesso do sistema

O EduTrack PE possui cinco perfis de acesso, cada um com funcionalidades e informações direcionadas às suas responsabilidades.

### 4.1 Aluno

O perfil do aluno permite acompanhar sua própria vida escolar.

Principais funcionalidades:

- Consultar notas e desempenho.
- Acompanhar frequência.
- Visualizar comunicados.
- Consultar informações relacionadas ao acompanhamento escolar.

### 4.2 Responsável

O perfil do responsável permite acompanhar as informações escolares do aluno vinculado.

Principais funcionalidades:

- Consultar informações acadêmicas do estudante.
- Acompanhar notas.
- Verificar frequência.
- Visualizar comunicados.
- Acompanhar informações relacionadas à situação escolar do aluno.

### 4.3 Professor

O perfil do professor é direcionado às atividades pedagógicas.

Principais funcionalidades:

- Visualizar suas turmas.
- Consultar informações dos estudantes.
- Realizar lançamento de frequência.
- Registrar notas de provas e trabalhos.
- Acompanhar o desempenho dos alunos.
- Identificar estudantes que apresentam dificuldades.

### 4.4 Coordenação

O perfil da coordenação permite acompanhar o funcionamento pedagógico da escola.

Principais funcionalidades:

- Visualizar estudantes que precisam de atenção.
- Acompanhar notificações relacionadas ao desempenho e à frequência.
- Consultar informações dos estudantes.
- Acompanhar encaminhamentos e atendimentos.
- Gerenciar comunicados.
- Monitorar o andamento dos acompanhamentos escolares.

### 4.5 Secretaria de Educação

O perfil da Secretaria de Educação permite visualizar informações gerais das escolas acompanhadas pela plataforma.

Principais funcionalidades:

- Consultar informações das escolas.
- Acompanhar indicadores de estudantes em situação de atenção.
- Visualizar dados gerais de acompanhamento.
- Consultar informações e comunicados relacionados às escolas.

## 5. Funcionalidades gerais

O sistema foi desenvolvido para reunir funcionalidades de acompanhamento escolar em um único ambiente.

Entre as principais funcionalidades estão:

- Cadastro e consulta de estudantes.
- Organização de escolas e turmas.
- Acompanhamento de notas.
- Registro e consulta de frequência.
- Visualização de desempenho escolar.
- Identificação de estudantes que precisam de atenção.
- Encaminhamentos para acompanhamento.
- Notificações e alertas.
- Comunicação entre os diferentes setores escolares.
- Painéis específicos para cada perfil de usuário.

## 6. Tecnologias e linguagens utilizadas

O projeto utiliza tecnologias de desenvolvimento web e backend, organizadas de acordo com suas responsabilidades.

### 6.1 Frontend

| Tecnologia | Utilização |
|---|---|
| HTML5 | Estruturação das páginas |
| CSS3 | Estilização e organização visual |
| JavaScript | Lógica e interatividade |
| React | Construção da interface por componentes |
| Vite | Ferramenta de desenvolvimento e execução do frontend |
| npm | Gerenciamento de dependências |

O frontend é responsável pela interface visual, navegação, apresentação das informações e interação com os usuários.

### 6.2 Backend

| Tecnologia | Utilização |
|---|---|
| Java 21 | Linguagem de programação do backend |
| Spring Boot 3.3.5 | Estrutura principal da aplicação |
| Spring Web | Criação dos endpoints REST |
| Spring Data JPA | Integração com a camada de persistência |
| Hibernate | Mapeamento objeto-relacional |
| SQLite | Banco de dados |
| JDBC | Comunicação com o banco de dados |
| Maven | Gerenciamento de dependências e construção do projeto |
| JUnit | Execução de testes automatizados |

### 6.3 Ferramentas de desenvolvimento

- Visual Studio Code.
- Git.
- GitHub.
- PowerShell.
- Navegador web.

## 7. Arquitetura do sistema

O projeto está dividido em duas partes principais:

**Frontend:** aplicação responsável pela interface e interação com os usuários.

**Backend:** aplicação responsável pelo processamento das requisições, aplicação das regras de negócio e persistência dos dados.

A comunicação entre as partes é realizada por meio de requisições HTTP para uma API REST.

### 7.1 Fluxo de funcionamento

1. O usuário acessa o sistema pelo navegador.
2. O frontend apresenta as funcionalidades disponíveis de acordo com o perfil de acesso.
3. Quando necessário, o frontend realiza uma requisição para a API.
4. O controller recebe a requisição.
5. O service executa as regras de negócio.
6. O repository realiza as operações de persistência.
7. O Hibernate faz o mapeamento entre os objetos Java e as tabelas do banco.
8. O resultado é retornado ao frontend por meio de uma resposta HTTP.

### 7.2 Arquitetura em camadas do backend

| Camada | Responsabilidade |
|---|---|
| Controller | Receber requisições HTTP e retornar respostas |
| Service | Executar regras de negócio e validações |
| Repository | Realizar operações de acesso aos dados |
| Model | Representar as entidades do sistema |
| DTO | Transportar dados entre a API e os clientes |
| Exception | Tratar erros e situações excepcionais |

Essa divisão facilita a organização, manutenção, reutilização e evolução do código.

## 8. Entidades do backend

O backend possui três entidades principais, responsáveis pela estrutura de alunos, turmas e matrículas.

### 8.1 Entidade Aluno

Representa um estudante cadastrado no sistema.

Principais atributos:

| Atributo | Descrição |
|---|---|
| id | Identificador único do aluno |
| nome | Nome do estudante |
| numeroMatricula | Número de matrícula do estudante |
| ativo | Indica se o cadastro está ativo |

Responsabilidades:

- Armazenar os dados do estudante.
- Permitir consulta pelo identificador.
- Permitir listagem dos estudantes.
- Permitir a inativação do cadastro.

### 8.2 Entidade Turma

Representa uma turma disponível para receber matrículas.

Principais atributos:

| Atributo | Descrição |
|---|---|
| id | Identificador único da turma |
| nome | Nome da turma |
| capacidade | Quantidade máxima de estudantes permitida |

Responsabilidades:

- Armazenar os dados da turma.
- Controlar sua capacidade.
- Permitir a consulta das turmas.
- Disponibilizar informações sobre vagas.

### 8.3 Entidade Matricula

Representa o vínculo entre um aluno e uma turma.

Principais atributos e relacionamentos:

| Atributo | Descrição |
|---|---|
| id | Identificador único da matrícula |
| aluno | Aluno relacionado à matrícula |
| turma | Turma relacionada à matrícula |
| status | Situação atual da matrícula |

A matrícula estabelece os relacionamentos entre as entidades Aluno e Turma.

O status permite identificar se a matrícula está ativa ou cancelada.

### 8.4 Relacionamento entre as entidades

O relacionamento pode ser representado da seguinte maneira:

- Um aluno pode possuir registros de matrícula.
- Uma turma pode possuir vários registros de matrícula.
- Cada matrícula está associada a um aluno e a uma turma.
- A matrícula funciona como entidade de associação entre Aluno e Turma.

Representação simplificada:

```text
       ALUNO
         |
         | 1
         |
         | N
     MATRICULA
         |
         | N
         |
         | 1
       TURMA
```

## 9. Persistência de dados

O EduTrack utiliza o banco de dados SQLite para armazenar informações de forma persistente.

A integração com o banco é realizada por meio do Hibernate e da especificação JPA.

A persistência permite que os registros continuem disponíveis mesmo depois que a aplicação é encerrada e iniciada novamente.

As entidades Aluno, Turma e Matricula são mapeadas para estruturas persistentes no banco de dados.

### 9.1 Configuração do banco de dados

Arquivo: `application.properties`

```properties
spring.datasource.url=jdbc:sqlite:edutrack.db
spring.datasource.driver-class-name=org.sqlite.JDBC

spring.jpa.database-platform=org.hibernate.community.dialect.SQLiteDialect

spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
```

### 9.2 Hibernate e JPA

O JPA é uma especificação que define como os objetos Java podem ser persistidos em bancos de dados relacionais.

O Hibernate é a implementação utilizada no projeto para realizar o mapeamento objeto-relacional.

Com essa integração, as entidades Java são relacionadas às tabelas do banco de dados, reduzindo a necessidade de escrever manualmente comandos SQL para cada operação.

## 10. Regras de negócio

O backend implementa regras para garantir a consistência das operações de matrícula.

### 10.1 Regras de Aluno

- O cadastro de alunos possui identificador próprio.
- O aluno pode ser consultado individualmente ou por listagem.
- A inativação impede que um estudante inativo realize novas matrículas.

### 10.2 Regras de Turma

- A capacidade da turma deve ser maior que zero.
- A quantidade de matrículas ativas não pode ultrapassar a capacidade definida.
- O sistema permite consultar turmas disponíveis.

### 10.3 Regras de Matrícula

- Não é permitido matricular o mesmo aluno duas vezes na mesma turma enquanto existir uma matrícula ativa.
- Não é permitido matricular um aluno inativo.
- Não é permitido realizar matrícula em uma turma sem vagas.
- Uma matrícula cancelada não pode ser cancelada novamente.
- O cancelamento de uma matrícula libera uma vaga na turma.
- Apenas matrículas ativas são consideradas no cálculo de vagas disponíveis.

### 10.4 Tratamento de erros

O backend utiliza tratamento de exceções para responder adequadamente às situações de erro.

Entre os códigos HTTP utilizados estão:

| Código | Significado |
|---|---|
| 200 | Requisição realizada com sucesso |
| 201 | Recurso criado com sucesso |
| 400 | Requisição inválida |
| 404 | Recurso não encontrado |
| 409 | Conflito com uma regra de negócio |

## 11. Endpoints da API REST

A API disponibiliza endpoints para operações relacionadas a alunos, turmas e matrículas.

### 11.1 Alunos

| Método HTTP | Endpoint | Descrição |
|---|---|---|
| POST | `/api/alunos` | Cadastrar aluno |
| GET | `/api/alunos` | Listar alunos |
| GET | `/api/alunos/{id}` | Buscar aluno por ID |
| DELETE | `/api/alunos/{id}` | Inativar aluno |

Exemplo de cadastro:

```json
{
  "nome": "Aluno Exemplo",
  "numeroMatricula": "2026001"
}
```

### 11.2 Turmas

| Método HTTP | Endpoint | Descrição |
|---|---|---|
| POST | `/api/turmas` | Cadastrar turma |
| GET | `/api/turmas` | Listar turmas |
| GET | `/api/turmas/disponiveis` | Consultar turmas disponíveis |
| GET | `/api/turmas/{id}` | Buscar turma por ID |
| DELETE | `/api/turmas/{id}` | Executar operação de exclusão de turma |

Exemplo de cadastro:

```json
{
  "nome": "Turma 1A",
  "capacidade": 30
}
```

### 11.3 Matrículas

| Método HTTP | Endpoint | Descrição |
|---|---|---|
| POST | `/api/matriculas` | Criar matrícula |
| GET | `/api/matriculas` | Listar matrículas |
| GET | `/api/matriculas/{id}` | Buscar matrícula por ID |
| POST | `/api/matriculas/{id}/cancelamento` | Cancelar matrícula |

Exemplo de matrícula:

```json
{
  "alunoId": 1,
  "turmaId": 1
}
```

## 12. Estrutura do projeto

O projeto está organizado em duas partes: frontend e backend.

### 12.1 Estrutura do frontend

```text
edutrack-pe/
│
├── public/
├── src/
│   ├── components/
│   ├── pages/
│   │   ├── Acompanhamento
│   │   ├── Alertas
│   │   ├── Encaminhamentos
│   │   ├── Escolas
│   │   ├── Lancar
│   │   ├── Painel
│   │   ├── Visao
│   │   ├── Alunos
│   │   ├── Comunicados
│   │   ├── Desempenho
│   │   └── Ficha
│   │
│   ├── App.jsx
│   └── ui.jsx
│
├── package.json
└── index.html
```

A estrutura apresenta as páginas e componentes utilizados para construir a interface do sistema.

### 12.2 Estrutura do backend

```text
backend/
│
├── src/
│   ├── main/
│   │   ├── java/
│   │   │   └── com/edutrack/backend/
│   │   │       ├── controller/
│   │   │       ├── service/
│   │   │       ├── repository/
│   │   │       ├── model/
│   │   │       ├── dto/
│   │   │       └── exception/
│   │   │
│   │   └── resources/
│   │       └── application.properties
│   │
│   └── test/
│       └── java/
│           └── com/edutrack/backend/
│
├── pom.xml
└── edutrack.db
```

A estrutura representa a organização por responsabilidades utilizada no backend. Os arquivos concretos podem variar conforme a implementação final.

## 13. Como executar o projeto

### 13.1 Pré-requisitos

Antes de executar o sistema, é necessário possuir:

- Java JDK 21.
- Maven 3.10 ou compatível.
- Node.js e npm.
- Git.
- Navegador atualizado.

### 13.2 Clonar o repositório

Abra o terminal e execute:

```bash
git clone https://github.com/alemcae-cyber/Projet-o-.git
```

Entre na pasta do projeto:

```bash
cd Projet-o-
```

### 13.3 Executar o backend

Entre na pasta do backend:

```bash
cd backend
```

Execute a aplicação:

```bash
mvn spring-boot:run
```

A API ficará disponível em:

```text
http://localhost:8080
```

### 13.4 Executar o frontend

Abra outro terminal na pasta principal do projeto:

```bash
npm install
```

Em seguida, execute:

```bash
npm run dev
```

O Vite disponibilizará o endereço local da aplicação, normalmente:

```text
http://localhost:5173
```

Acesse esse endereço pelo navegador.

## 14. Testes realizados

Foram realizados testes automatizados e testes manuais para verificar o funcionamento das funcionalidades do backend.

### 14.1 Testes automatizados

O projeto utiliza JUnit e Spring Boot Test para verificar o comportamento das classes de serviço.

Foram executados testes nas seguintes classes:

- `AlunoServiceTest`
- `MatriculaServiceTest`

Resultado da última execução:

| Classe de teste | Testes | Falhas |
|---|---:|---:|
| AlunoServiceTest | 3 | 0 |
| MatriculaServiceTest | 6 | 0 |
| **Total** | **9** | **0** |

Resultado:

```text
Tests run: 9
Failures: 0
Errors: 0
Skipped: 0

BUILD SUCCESS
```

### 14.2 Testes manuais da API

Foram verificadas operações como:

- Cadastro e consulta de alunos.
- Cadastro e consulta de turmas.
- Criação de matrículas.
- Cancelamento de matrículas.
- Consulta de matrículas.
- Tentativa de matrícula duplicada.
- Tentativa de matrícula com aluno inativo.
- Consulta de recursos inexistentes.
- Tentativa de cancelar uma matrícula já cancelada.
- Verificação da persistência após reiniciar a aplicação.

Também foi verificado que o cancelamento de uma matrícula libera a vaga correspondente.

### 14.3 Testes da interface

A aplicação frontend foi executada localmente e foram realizadas verificações de navegação e acesso aos painéis dos perfis do sistema.

Os cinco perfis previstos para o sistema são:

1. Aluno.
2. Responsável.
3. Professor.
4. Coordenação.
5. Secretaria de Educação.

## 15. Controle de versão e colaboração

O desenvolvimento foi realizado com o auxílio do Git e GitHub, permitindo organizar o código, acompanhar alterações e integrar as contribuições dos integrantes.

Repositório:

https://github.com/alemcae-cyber/Projet-o-.git

O trabalho foi dividido entre os integrantes para facilitar o desenvolvimento das diferentes partes do sistema.

### 15.1 Divisão de responsabilidades

| Integrante | Responsabilidade |
|---|---|
| Alessandro Caetano Macena | Estrutura Maven, entidades, persistência e configuração do banco |
| Ítalo Romero Santos Medeiros | Serviços, regras de negócio e testes |
| Samuel Ribeiro da Silva | Controllers, DTOs, tratamento de exceções e documentação |

As alterações foram organizadas em branches e integradas à branch principal por meio de Pull Requests.

## 16. Utilização de Inteligência Artificial

Durante o desenvolvimento, ferramentas de Inteligência Artificial foram utilizadas como apoio ao aprendizado e à resolução de dúvidas técnicas.

O uso dessas ferramentas teve como finalidade auxiliar na compreensão de conceitos, identificação de possíveis erros, organização de ideias e elaboração da documentação.

As sugestões foram analisadas pelos integrantes, que ficaram responsáveis por compreender, revisar e adaptar o conteúdo ao projeto.

A utilização de IA não substituiu a participação dos integrantes no desenvolvimento, nos testes e na validação das funcionalidades.

## 17. Considerações finais

O desenvolvimento do EduTrack PE permitiu aplicar conhecimentos relacionados ao desenvolvimento frontend e backend, construção de APIs REST, programação orientada a objetos, persistência de dados e organização de projetos de software.

A separação entre interface, regras de negócio e acesso aos dados contribuiu para uma estrutura mais organizada e de fácil manutenção.

Além dos aspectos técnicos, o projeto busca apresentar uma solução para facilitar o acompanhamento escolar, melhorar a comunicação entre os envolvidos e auxiliar na identificação de estudantes que necessitam de atenção.

Dessa forma, o EduTrack PE representa a aplicação prática dos conhecimentos adquiridos durante o curso de Análise e Desenvolvimento de Sistemas, integrando diferentes tecnologias em uma proposta de sistema de gestão e acompanhamento escolar.
