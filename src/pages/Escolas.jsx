import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useAvisos } from '../store.jsx';
import { Cab, Card, Kpi, Segmentos } from '../ui.jsx';
import { ALUNOS, ESCOLAS, TURMAS, alertas, freqMedia, notaMedia, turmaPorId } from '../data.js';
import { resumo, statusCaso } from '../resumo.js';

export default function Escolas() {
  const loc = useLocation();
  const { planos, avisos } = useAvisos();
  const [id, setId] = useState(loc.state?.escola || ESCOLAS[0].id);
  const escola = ESCOLAS.find((e) => e.id === id);
  const lista = ALUNOS.filter((a) => turmaPorId(a.turmaId).escolaId === id);
  const r = resumo(lista, planos);
  const comunicados = avisos.filter((v) => v.alvo === id);

  return (
    <div className="col">
      <Cab titulo="Escolas" sub="Situação de cada escola: alunos em atenção, acompanhamento e comunicados." />
      <Segmentos rotulo="Escola" valor={id} onChange={setId} itens={ESCOLAS.map((e) => [e.id, e.nome])} />
      <h2>{escola.nome}</h2>
      <div className="kpis">
        <Kpi rotulo="Alunos" valor={lista.length} />
        <Kpi rotulo="Turmas" valor={TURMAS.filter((t) => t.escolaId === id).length} />
        <Kpi rotulo="Frequência média" valor={`${freqMedia(lista)}%`} tom={freqMedia(lista) < 75 ? 'ruim' : ''} />
        <Kpi rotulo="Média das notas" valor={notaMedia(lista).toFixed(1)} />
      </div>
      <div className="kpis">
        <Kpi rotulo="Em atenção" valor={r.aten.length} tom={r.aten.length ? 'ruim' : ''} />
        <Kpi rotulo="Sendo acompanhados" valor={r.andamento} />
        <Kpi rotulo="Planos concluídos" valor={r.concluidos} />
        <Kpi rotulo="Encaminhados" valor={r.encaminhados} />
      </div>
      <Card titulo="Alunos em atenção nesta escola">
        {r.aten.length === 0 && <p className="suave">Nenhum aluno em atenção.</p>}
        <ul className="lista">
          {r.aten.map((a) => (
            <li key={a.id}>
              <div className="linha">
                <span><b>{a.nome}</b><small>{turmaPorId(a.turmaId).nome} · {alertas(a).join('; ')}</small></span>
                <span className="selo">{statusCaso(a, planos)}</span>
              </div>
            </li>
          ))}
        </ul>
      </Card>
      <Card titulo="Comunicados da coordenação">
        {comunicados.length === 0 && <p className="suave">Nenhum comunicado desta escola.</p>}
        {comunicados.map((v) => <article key={v.id} className="plano"><b>{v.titulo}</b><p>{v.texto}</p><small>{v.autor} · {v.data}</small></article>)}
      </Card>
    </div>
  );
}
