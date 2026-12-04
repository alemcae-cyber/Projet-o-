// Cole aqui o link do Google Forms de feedback (aparece no menu como "Enviar feedback").
export const LINK_FORMULARIO = '';

// Dados de teste. Com back-end, estas listas vêm da API.
// Cada semestre tem 2 unidades; cada unidade tem prova + trabalho. Média mínima: 6,0.
export const BIM = ['1ª unidade', '2ª unidade', '3ª unidade', '4ª unidade'];
export const UN = ['1ª un.', '2ª un.', '3ª un.', '4ª un.'];
export const MEDIA_MINIMA = 6;
export const UNIDADE_ATUAL = 3; // índice da unidade em andamento (4ª unidade, 2º semestre)
export const DISCIPLINAS = ['Português', 'Matemática', 'Ciências', 'História'];
export const SEMESTRES = [{ id: '1', nome: '1º semestre', bimestres: [0, 1] }, { id: '2', nome: '2º semestre', bimestres: [2, 3] }];
// Disciplinas atribuídas à conta demonstrativa do professor. Em produção, vêm do back-end.
export const DISCIPLINAS_POR_PROFESSOR = { 'professor@escola.pe': ['Português', 'Matemática'] };
export const disciplinasDoProfessor = (u) => u?.perfil === 'professor' ? (u.disciplinas || DISCIPLINAS_POR_PROFESSOR[u.email] || []) : DISCIPLINAS;

export const ESCOLAS = [
  { id: 'e1', nome: 'E. M. Rosa Silva' },
  { id: 'e2', nome: 'E. M. Antônio Carlos' },
  { id: 'e3', nome: 'E. M. Santa Luzia' },
  { id: 'e4', nome: 'E. M. Padre Cícero' },
];
export const TURMAS = [
  { id: 't1', nome: '6ºA', escolaId: 'e1' },
  { id: 't2', nome: '7ºB', escolaId: 'e1' },
  { id: 't3', nome: '6ºB', escolaId: 'e2' },
  { id: 't4', nome: '8ºA', escolaId: 'e3' },
  { id: 't5', nome: '9ºA', escolaId: 'e4' },
];

const OFF = [0.3, -0.4, 0.1, 0];
const lim = (v) => Math.max(0, Math.min(10, Math.round(v * 10) / 10));
const r1n = (n) => Math.round(n * 10) / 10;
const BASE_AULAS = 40; // aulas já dadas antes dos registros novos (para a frequência acumulada)
const mk = (n, nome, turmaId, freq, base) => {
  const det = Object.fromEntries(DISCIPLINAS.map((d, i) => [d, base.map((v) => ({ p: lim(v + OFF[i] + 0.4), t: lim(v + OFF[i] - 0.4) }))]));
  return {
    id: 's' + n,
    matricula: `2026-${String(n).padStart(4, '0')}`,
    nome, turmaId, freq, freq0: [...freq], det,
    notas: Object.fromEntries(DISCIPLINAS.map((d) => [d, det[d].map((x) => r1n((x.p + x.t) / 2))])),
  };
};
export const ALUNOS = [
  mk(1, 'Pedro Lima', 't2', [88, 82, 74, 65], [7.1, 6.8, 6.3, 5.8]),
  mk(2, 'Ana Souza', 't1', [96, 95, 97, 96], [8.4, 8.6, 8.8, 9.0]),
  mk(3, 'Carla Mendes', 't1', [85, 80, 72, 68], [7.5, 7.2, 6.9, 6.6]),
  mk(4, 'Lucas Ferreira', 't2', [92, 90, 91, 93], [7.8, 8.0, 7.9, 8.2]),
  mk(5, 'Marina Alves', 't2', [94, 93, 95, 94], [8.9, 9.1, 9.0, 9.3]),
  mk(6, 'João Barros', 't3', [90, 89, 86, 88], [7.0, 7.2, 7.1, 7.4]),
  mk(7, 'Beatriz Nunes', 't3', [97, 96, 96, 98], [9.2, 9.0, 9.4, 9.5]),
  mk(8, 'Rafael Costa', 't4', [82, 84, 80, 83], [6.8, 6.6, 7.0, 6.9]),
  mk(9, 'Helena Dias', 't4', [91, 92, 90, 93], [8.1, 8.3, 8.2, 8.5]),
  mk(10, 'Davi Moura', 't5', [87, 85, 88, 86], [7.3, 7.5, 7.2, 7.6]),
];

// Dias de aula de cada professor (0 = domingo ... 6 = sábado). Em produção, vem do back-end.
export const HORARIOS = {
  'professor@escola.pe': [
    { turmaId: 't1', disc: 'Português', dias: [1, 3] },
    { turmaId: 't2', disc: 'Português', dias: [2, 4] },
    { turmaId: 't1', disc: 'Matemática', dias: [2, 5] },
    { turmaId: 't2', disc: 'Matemática', dias: [1, 3] },
  ],
};
export const DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
// Professores cadastrados depois não têm horário fixo: usamos segunda, quarta e sexta.
export const horarioDoProfessor = (u) => HORARIOS[u.email]
  || (u.turmaIds || []).flatMap((turmaId) => disciplinasDoProfessor(u).map((disc) => ({ turmaId, disc, dias: [1, 3, 5] })));

export const PERFIS = {
  secretaria: { titulo: 'Secretaria de Educação', desc: 'Acompanhe todas as escolas da rede', curto: 'Secretaria', home: '/painel' },
  coordenacao: { titulo: 'Coordenação escolar', desc: 'Acompanhe os alunos e as turmas da escola', curto: 'Coordenação', home: '/painel' },
  professor: { titulo: 'Professor', desc: 'Lance frequência e notas das suas turmas', curto: 'Professor', home: '/lancar' },
  responsavel: { titulo: 'Responsável', desc: 'Acompanhe o desempenho do seu filho', curto: 'Responsável', home: '/desempenho' },
  aluno: { titulo: 'Aluno', desc: 'Veja suas notas e sua frequência', curto: 'Aluno', home: '/desempenho' },
};

// [rota, ícone, texto do menu, texto curto do menu do celular]
export const NAV = {
  aluno: [['/desempenho', 'aluno', 'Meu desempenho', 'Início'], ['/comunicados', 'avisos', 'Comunicados', 'Avisos']],
  responsavel: [['/desempenho', 'familia', 'Meu filho', 'Meu filho'], ['/comunicados', 'avisos', 'Comunicados', 'Avisos']],
  professor: [['/lancar', 'painel', 'Lançar frequência e notas', 'Lançar'], ['/alunos', 'aluno', 'Turmas e alunos', 'Turmas'], ['/comunicados', 'avisos', 'Comunicados', 'Avisos']],
  coordenacao: [['/painel', 'painel', 'Painel', 'Painel'], ['/acompanhamento', 'familia', 'Acompanhamento', 'Casos'], ['/alunos', 'aluno', 'Alunos', 'Alunos'], ['/alertas', 'alerta', 'Alertas', 'Alertas'], ['/comunicados', 'avisos', 'Comunicados', 'Avisos']],
  secretaria: [['/painel', 'painel', 'Visão da rede', 'Rede'], ['/escolas', 'familia', 'Escolas', 'Escolas'], ['/encaminhamentos', 'aluno', 'Encaminhamentos', 'Casos'], ['/alertas', 'alerta', 'Alertas', 'Alertas'], ['/comunicados', 'avisos', 'Comunicados', 'Avisos']],
};

// Contas de teste (senha: 123456)
export const USUARIOS_SEED = [
  { email: 'secretaria@edutrack.pe', senha: '123456', perfil: 'secretaria', nome: 'Secretaria de Educação' },
  { email: 'coordenacao@escola.pe', senha: '123456', perfil: 'coordenacao', nome: 'Coordenação', escolaId: 'e1' },
  { email: 'professor@escola.pe', senha: '123456', perfil: 'professor', nome: 'Professora Marta', escolaId: 'e1', turmaIds: ['t1', 't2'] },
  { email: 'responsavel@email.com', senha: '123456', perfil: 'responsavel', nome: 'Responsável de Pedro', alunoIds: ['s1'] },
  { email: 'ana@escola.pe', senha: '123456', perfil: 'aluno', nome: 'Ana Souza', alunoIds: ['s2'] },
];

export const AVISOS_SEED = [
  { id: 1, titulo: 'Reunião de pais e mestres', texto: 'Dia 12 de novembro, às 18h, na sua escola. Traga o boletim da 3ª unidade.', autor: 'Secretaria de Educação', data: '27/10/2026', alvo: 'todos' },
  { id: 2, titulo: 'Reforço de Matemática', texto: 'Aulas de reforço às terças e quintas, das 14h às 15h, para o 6º e o 7º ano.', autor: 'Coordenação', data: '22/10/2026', alvo: 'e1' },
  { id: 3, titulo: 'Entrega de boletins', texto: 'Os boletins da 3ª unidade já estão disponíveis na secretaria da escola.', autor: 'Coordenação', data: '15/10/2026', alvo: 'e1' },
];

// Exemplos já em andamento, para a Coordenação e a Secretaria não começarem vazias.
export const PLANOS_SEED = {
  s1: [{
    id: 101, criadoEm: '01/12/2026', autor: 'Coordenação', status: 'Em andamento', encaminhado: false, parecer: null, justificativa: '',
    motivos: ['Frequência de 65% (mínimo de 75%)', '3 médias de unidade abaixo de 6,0 na 4ª unidade'],
    acao: 'Conversa com a família e reforço escolar às terças e quintas.', responsavel: 'Coordenação pedagógica', prazo: '2026-12-18',
    historico: [{ id: 1, data: '01/12/2026', texto: 'Plano criado.', autor: 'Coordenação' }, { id: 2, data: '02/12/2026', texto: 'Família contatada por telefone; reunião marcada para o dia 10.', autor: 'Coordenação' }],
  }],
  s3: [{
    id: 102, criadoEm: '25/11/2026', autor: 'Coordenação', status: 'Em andamento', encaminhado: true,
    justificativa: 'Frequência em queda contínua e a família não respondeu aos contatos da escola.',
    parecer: { status: 'Em análise', texto: 'Caso recebido. Será feita visita à família.', data: '30/11/2026' },
    motivos: ['Frequência de 68% (mínimo de 75%)'],
    acao: 'Acompanhamento semanal da frequência e contato com a família.', responsavel: 'Coordenação pedagógica', prazo: '2026-12-15',
    historico: [{ id: 1, data: '25/11/2026', texto: 'Plano criado.', autor: 'Coordenação' }, { id: 2, data: '28/11/2026', texto: 'Encaminhado à Secretaria de Educação: família sem retorno.', autor: 'Coordenação' }, { id: 3, data: '30/11/2026', texto: 'Secretaria (Em análise): caso recebido, visita à família prevista.', autor: 'Secretaria de Educação' }],
  }],
};
export const NOTIFS_SEED = [
  { id: 'seed1', para: 'secretaria', tipo: 'encaminhamento', alunoId: 's3', texto: 'Carla Mendes foi encaminhada pela coordenação para análise da Secretaria. Justificativa: frequência em queda contínua e a família não respondeu aos contatos da escola.', data: '28/11/2026', lida: false },
];

// ---------- consultas ----------
export const alunoPorId = (id) => ALUNOS.find((a) => a.id === id);
export const turmaPorId = (id) => TURMAS.find((t) => t.id === id);
export const escolaPorId = (id) => ESCOLAS.find((e) => e.id === id);

const media = (a) => (a.length ? a.reduce((s, x) => s + x, 0) / a.length : 0);
export const r1 = (n) => Math.round(n * 10) / 10;
export const freqAtual = (a) => a.freq[a.freq.length - 1];
export const geral = (a) => BIM.map((_, i) => r1(media(DISCIPLINAS.map((d) => a.notas[d][i]))));
export const mediaAluno = (a) => r1(media(geral(a)));
export const freqMedia = (l) => Math.round(media(l.map(freqAtual)));
export const notaMedia = (l) => r1(media(l.map(mediaAluno)));
export const serie = (l) => ({
  freq: BIM.map((_, i) => r1(media(l.map((a) => a.freq[i])))),
  nota: BIM.map((_, i) => r1(media(l.map((a) => geral(a)[i])))),
});
export const porDisciplina = (l) =>
  DISCIPLINAS.map((d) => ({ nome: d, media: r1(media(l.flatMap((a) => a.notas[d]))) }));

// ---------- regra de atenção ----------
// O aluno entra em atenção por motivos contínuos: frequência baixa, várias médias de unidade abaixo de 6,0
// ou média de semestre abaixo de 6,0. É um indicador para análise humana, não uma decisão automática.
export const mediaUnidade = (a, d, i) => a.notas[d][i];
export const mediaSemestre = (a, d, sem) => r1(media(SEMESTRES[sem].bimestres.map((i) => a.notas[d][i])));
export const resultadoSemestre = (v) => (v >= MEDIA_MINIMA ? 'Aprovado' : 'Abaixo da média');
export function faltasDe(a) {
  const pres = Math.round((a.freq0[3] * BASE_AULAS) / 100);
  let f = BASE_AULAS - pres;
  Object.values(lerPresencas()).forEach((r) => { if (r.reg[a.id] === 'F') f += 1; });
  return f;
}
export function motivos(a) {
  const m = [];
  if (freqAtual(a) < 75) m.push(`Frequência de ${freqAtual(a)}% (mínimo de 75%)`);
  const baixas = [];
  DISCIPLINAS.forEach((d) => a.notas[d].forEach((v, i) => { if (v < MEDIA_MINIMA && (a.det[d][i].p != null)) baixas.push(`${d} (${UN[i]}: ${v.toFixed(1)})`); }));
  if (baixas.length >= 2) m.push(`${baixas.length} médias de unidade abaixo de 6,0: ${baixas.slice(0, 4).join(', ')}${baixas.length > 4 ? '…' : ''}`);
  SEMESTRES.forEach((sem, k) => DISCIPLINAS.forEach((d) => {
    if (a.det[d][sem.bimestres[0]].p != null && a.det[d][sem.bimestres[1]].p != null && mediaSemestre(a, d, k) < MEDIA_MINIMA) m.push(`Média do ${sem.nome} em ${d}: ${mediaSemestre(a, d, k).toFixed(1)}`);
  }));
  return m;
}
export const alertas = motivos;
export const textoAlerta = (a) => `${motivos(a).join('; ')}. A coordenação deve avaliar o caso e definir o acompanhamento.`;

export function podeVer(u, a) {
  const t = turmaPorId(a.turmaId);
  if (u.perfil === 'secretaria') return true;
  if (u.perfil === 'coordenacao') return t.escolaId === u.escolaId;
  if (u.perfil === 'professor') return (u.turmaIds || []).includes(a.turmaId);
  return (u.alunoIds || []).includes(a.id);
}
export function escolaDoUsuario(u) {
  if (u.escolaId) return u.escolaId;
  const a = alunoPorId((u.alunoIds || [])[0]);
  return a ? turmaPorId(a.turmaId).escolaId : null;
}

// ---------- lançamento de notas e frequência ----------
// As alterações ficam no navegador (localStorage). Com back-end, isto vira uma chamada à API.
const CHAVE = 'edutrack.edicoes';
const CHAVE_PRES = 'edutrack.presencas';
const ler = (k) => { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch { return {}; } };
const gravar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* sem storage */ } };
const lerEdicoes = () => ler(CHAVE);
export const lerPresencas = () => ler(CHAVE_PRES);

// Frequência acumulada = aulas antigas (base) + aulas registradas por data.
function recalcularFreq(a) {
  const pres0 = Math.round((a.freq0[3] * BASE_AULAS) / 100);
  let total = BASE_AULAS, pres = pres0, novas = 0;
  Object.values(lerPresencas()).forEach((r) => {
    if (!r.reg[a.id]) return;
    novas += 1; total += 1;
    if (r.reg[a.id] === 'P') pres += 1;
  });
  a.freq[3] = novas ? Math.round((100 * pres) / total) : a.freq0[3];
}

function aplicarEdicoes(ed) {
  Object.entries(ed).forEach(([id, e]) => {
    const a = alunoPorId(id);
    if (!a) return;
    Object.entries(e.det || {}).forEach(([disc, o]) => Object.entries(o).forEach(([i, v]) => {
      a.det[disc][i] = v;
      a.notas[disc][i] = v.p != null && v.t != null ? r1n((v.p + v.t) / 2) : a.notas[disc][i];
    }));
  });
  ALUNOS.forEach(recalcularFreq);
}
aplicarEdicoes(lerEdicoes());

// Salva prova e trabalho de uma unidade. notas = { disciplina: { p, t } }
export function lancarUnidade(alunoId, unidade, notas) {
  const ed = lerEdicoes();
  const e = ed[alunoId] || { det: {} };
  Object.entries(notas).forEach(([disc, v]) => { e.det[disc] = { ...(e.det[disc] || {}), [unidade]: v }; });
  ed[alunoId] = e;
  gravar(CHAVE, ed);
  aplicarEdicoes({ [alunoId]: e });
}

// Dias de aula (últimos 30 dias, até hoje) em que o professor pode registrar frequência.
export const dataISO = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const dataBR = (iso) => iso.split('-').reverse().join('/');
export function aulasPrevistas(dias) {
  const r = [];
  const d = new Date();
  for (let i = 0; i < 30; i += 1) {
    if (dias.includes(d.getDay())) r.push(dataISO(d));
    d.setDate(d.getDate() - 1);
  }
  return r;
}
export const chavePres = (turmaId, disc, data) => `${turmaId}|${disc}|${data}`;
export function registrarFrequencia(turmaId, disc, data, reg) {
  const p = lerPresencas();
  p[chavePres(turmaId, disc, data)] = { turmaId, disc, data, reg };
  gravar(CHAVE_PRES, p);
  ALUNOS.forEach(recalcularFreq);
}
export const presencaDe = (turmaId, disc, data) => lerPresencas()[chavePres(turmaId, disc, data)]?.reg || null;
// Últimas aulas registradas de um aluno (para o aluno e o responsável conferirem as faltas).
export const registrosDoAluno = (a) => Object.values(lerPresencas())
  .filter((r) => r.reg[a.id])
  .sort((x, y) => y.data.localeCompare(x.data))
  .map((r) => ({ data: r.data, disc: r.disc, status: r.reg[a.id] }));

export function restaurarDados() {
  ['edutrack.edicoes', 'edutrack.presencas', 'edutrack.planos', 'edutrack.avisos', 'edutrack.notifs', 'edutrack.atencao'].forEach((k) => { try { localStorage.removeItem(k); } catch { /* sem storage */ } });
  window.location.reload();
}
