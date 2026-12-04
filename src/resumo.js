import { motivos } from './data.js';

// Situação do caso de um aluno, a partir dos planos de acompanhamento.
export function statusCaso(aluno, planos) {
  const p = (planos[aluno.id] || [])[0];
  if (!p) return 'Sem plano';
  if (p.encaminhado) return `Encaminhado · ${p.parecer?.status || 'Enviado'}`;
  return p.status;
}

// Números do acompanhamento para uma lista de alunos (escola ou rede).
export function resumo(alunos, planos) {
  const aten = alunos.filter((a) => motivos(a).length);
  const todos = alunos.flatMap((a) => (planos[a.id] || []).map((p) => ({ a, p })));
  return {
    total: alunos.length,
    aten,
    semPlano: aten.filter((a) => !(planos[a.id] || []).length).length,
    andamento: todos.filter((x) => x.p.status === 'Em andamento').length,
    concluidos: todos.filter((x) => x.p.status === 'Concluído').length,
    encaminhados: todos.filter((x) => x.p.encaminhado).length,
    todos,
  };
}
