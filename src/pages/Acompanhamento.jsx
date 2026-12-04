import { Link } from 'react-router-dom';
import { useAuth } from '../auth.jsx';
import { useAvisos } from '../store.jsx';
import { Card, Kpi } from '../ui.jsx';
import { ALUNOS, alertas, podeVer, turmaPorId } from '../data.js';
import { resumo, statusCaso } from '../resumo.js';

export default function Acompanhamento() {
  const { user } = useAuth();
  const { planos } = useAvisos();
  const base = ALUNOS.filter((a) => podeVer(user, a));
  const r = resumo(base, planos);
  const casos = base.filter((a) => alertas(a).length || (planos[a.id] || []).length);
  const hist = r.todos.flatMap(({ a, p }) => p.historico.map((h) => ({ ...h, aluno: a.nome }))).sort((x, y) => y.id - x.id).slice(0, 8);

  return (
    <div className="col">
      <h1>Acompanhamento</h1>
      <p className="suave">Alunos em atenção, planos de acompanhamento e encaminhamentos da sua escola.</p>
      <div className="kpis">
        <Kpi rotulo="Em atenção" valor={r.aten.length} tom={r.aten.length ? 'ruim' : ''} />
        <Kpi rotulo="Sem plano" valor={r.semPlano} tom={r.semPlano ? 'ruim' : ''} />
        <Kpi rotulo="Em andamento" valor={r.andamento} />
        <Kpi rotulo="Concluídos" valor={r.concluidos} />
        <Kpi rotulo="Encaminhados" valor={r.encaminhados} />
      </div>
      <Card titulo="Casos">
        {casos.length === 0 && <p className="suave">Nenhum caso no momento.</p>}
        <ul className="lista">
          {casos.map((a) => {
            const st = statusCaso(a, planos);
            return (
              <li key={a.id}>
                <Link className="linha" to={`/alunos/${a.id}`}>
                  <span><b>{a.nome}</b><small>{turmaPorId(a.turmaId).nome} · {alertas(a).join('; ') || 'Sem motivos ativos agora'}</small></span>
                  <span className={`selo ${st === 'Sem plano' ? 'ruim' : st === 'Concluído' ? 'ok' : ''}`}>{st}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </Card>
      <Card titulo="Últimas intervenções">
        {hist.length === 0 && <p className="suave">Nenhuma intervenção registrada ainda.</p>}
        <ul className="historico">{hist.map((h) => <li key={h.id}><b>{h.data}</b> · {h.aluno}: {h.texto}</li>)}</ul>
      </Card>
    </div>
  );
}
