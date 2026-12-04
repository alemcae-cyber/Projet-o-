# EduTrack PE

Plataforma de acompanhamento escolar para a rede municipal de Lagoa do Carro.
Projeto acadêmico de ADS (UNIT).

## Como rodar

```bash
npm install
npm run dev
```

Para gerar a versão final: `npm run build`.

## Contas de teste

Senha de todas: `123456`

| Perfil | E-mail |
|---|---|
| Aluno | ana@escola.pe |
| Responsável | responsavel@email.com |
| Professor | professor@escola.pe |
| Coordenação | coordenacao@escola.pe |
| Secretaria | secretaria@edutrack.pe |

Para testar o cadastro de aluno ou responsável, use uma matrícula de `src/data.js` (exemplo: `2026-0003`).

## Regras do sistema

- Cada semestre tem **2 unidades** (1º sem.: 1ª e 2ª; 2º sem.: 3ª e 4ª). Cada unidade tem **prova + trabalho**.
- Média da unidade = (prova + trabalho) ÷ 2. Média do semestre = média das duas unidades. **Média mínima: 6,0.**
- A frequência é registrada pelo professor **por aula**, só nos dias de aula da disciplina dele.
- O aluno entra em **atenção** quando tem frequência abaixo de 75%, 2 ou mais médias de unidade abaixo de 6,0, ou média de semestre abaixo de 6,0.
- Quando um aluno entra em atenção, a **coordenação da escola recebe um alerta** com os motivos.
- A coordenação cria o **plano de acompanhamento** (ação, responsável, prazo), registra intervenções, conclui o plano e, se precisar, **encaminha o caso à Secretaria**.
- A Secretaria recebe um alerta do encaminhamento e responde com um parecer; a coordenação recebe a resposta.

## Funcionalidades por perfil

- **Só o professor lança notas e frequência.** A coordenação e a secretaria apenas consultam e acompanham.
- **Professor:** tela *Lançar* (frequência por data de aula e notas por unidade, prova e trabalho, com média e resultado na hora; a unidade atual aparece primeiro e as anteriores ficam em "Ver unidades anteriores"); turmas e alunos; comunicados.
- **Aluno e responsável:** notas por disciplina e por unidade (prova, trabalho, média), resultado de cada semestre, frequência, faltas e últimas aulas; o responsável só vê o filho vinculado.
- **Coordenação:** painel com alunos em atenção, planos (sem plano, em andamento, concluídos, encaminhados), aba *Acompanhamento* (casos), *Alertas* e ficha do aluno com relatório, plano e histórico de intervenções; comunicados.
- **Secretaria:** visão da rede, *Escolas* (por escola: alunos, atenção, acompanhamento, comunicados), *Encaminhamentos* (parecer) e *Alertas*; comunicados.
- Login e cadastro por perfil, busca e filtros de alunos, impressão do boletim, botão de feedback (`LINK_FORMULARIO` em `src/data.js`).

Os dados novos ficam no navegador (localStorage). Para voltar aos dados originais, limpe os dados do site no navegador.

## Estrutura

- `src/data.js`: dados de teste e cálculos (frequência, média, alertas)
- `src/auth.jsx`: login e cadastro
- `src/store.jsx`: comunicados, alertas, planos de acompanhamento e lançamentos
- `src/resumo.js`: números de acompanhamento por escola e rede
- `src/Plano.jsx`: relatório e plano de acompanhamento do aluno
- `src/ui.jsx`: componentes (logo, gráfico, barras, campos, ícones)
- `src/pages/`: uma tela por arquivo


## Escopo da versão de demonstração (teste de usuários)

- O projeto usa React + Vite e persiste alterações no `localStorage` do navegador. Isso permite demonstrar fluxos no mesmo computador/navegador, mas **não é um banco de dados compartilhado** entre dispositivos ou usuários.
- Os dados e contas iniciais são fictícios e servem somente para demonstração. Não inserir dados pessoais reais de estudantes.
- O perfil de aluno e responsável consulta apenas o estudante vinculado à conta; não possui seleção de turma ou rede.
- O perfil de professor demonstra lançamento somente nas disciplinas atribuídas à conta de teste (`professor@escola.pe`: Português e Matemática, turmas 6ºA e 7ºB, com dias de aula definidos em `HORARIOS`, no `src/data.js`).
- O boletim apresenta prova, trabalho e média por unidade, e médias por semestre e ano com base nas quatro unidades demonstrativas.
- A coordenação registra planos de acompanhamento; os alertas são indicadores para análise humana, não diagnósticos nem decisões automáticas.

### Contas demonstrativas
Senha das contas iniciais: `123456`. Os e-mails disponíveis aparecem na tela de login ao selecionar cada perfil.

### Preparação para integração
Para uso real, substituir autenticação e armazenamento local por API com banco de dados, controle de acesso no servidor, trilha de auditoria, política de privacidade, cópias de segurança e testes de segurança.
