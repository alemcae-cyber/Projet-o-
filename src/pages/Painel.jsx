import { Link } from 'react-router-dom';
import { useAuth } from '../auth.jsx';
import { Alerta, Barra, Cab, Card, Kpi, LineChart } from '../ui.jsx';
import { useAvisos } from '../store.jsx';
import { resumo } from '../resumo.js';
import { ALUNOS, ESCOLAS, TURMAS, UN, alertas, escolaPorId, freqAtual, freqMedia, notaMedia, serie, turmaPorId } from '../data.js';

export default function Painel() {
  const { user } = useAuth();
  const { planos } = useAvisos();
  const rede = user.perfil === 'secretaria';
  const lista = rede ? ALUNOS : ALUNOS.filter((a) => turmaPorId(a.turmaId).escolaId === user.escolaId);
  const turmas = TURMAS.filter((t) => lista.some((a) => a.turmaId === t.id));
  const aten = lista.filter((a) => alertas(a).length).sort((a, b) => freqAtual(a) - freqAtual(b));
  const s = serie(lista);
  const r = resumo(lista, planos);
  const fm = freqMedia(lista);
  const barras = rede
    ? ESCOLAS.map((e) => ({ rotulo: e.nome, valor: freqMedia(ALUNOS.filter((a) => turmaPorId(a.turmaId).escolaId === e.id)) }))
    : turmas.map((t) => ({ rotulo: t.nome, valor: freqMedia(lista.filter((a) => a.turmaId === t.id)) }));

  return (
    <div className="col">
      <Cab titulo={rede ? 'Visão da rede' : 'Painel da coordenação'} sub={rede ? 'Indicadores e acompanhamento de todas as escolas.' : `Frequência, desempenho e acompanhamento dos alunos da ${escolaPorId(user.escolaId)?.nome || 'escola'}.`} />
      {aten.length > 0 && (
        <Alerta titulo={`${aten.length} aluno(s) em situação de atenção`}>
          {r.semPlano} ainda sem plano de acompanhamento. <Link to={rede ? '/escolas' : '/acompanhamento'}>{rede ? 'Ver por escola' : 'Abrir os casos'}</Link>
        </Alerta>
      )}
      <h2 className="titulo-secao">Visão geral</h2>
      <div className="kpis">
        <Kpi rotulo="Estudantes" valor={lista.length} />
        <Kpi rotulo="Turmas" valor={turmas.length} />
        <Kpi rotulo="Frequência média" valor={`${fm}%`} tom={fm < 75 ? 'ruim' : ''} />
        <Kpi rotulo="Média das notas" valor={notaMedia(lista).toFixed(1)} />
      </div>
      <h2 className="titulo-secao">Acompanhamento</h2>
      <div className="kpis">
        <Kpi rotulo="Em atenção" valor={aten.length} tom={aten.length ? 'ruim' : ''} />
        <Kpi rotulo="Sem plano" valor={r.semPlano} tom={r.semPlano ? 'ruim' : ''} />
        <Kpi rotulo="Em andamento" valor={r.andamento} />
        <Kpi rotulo="Concluídos" valor={r.concluidos} />
        <Kpi rotulo="Encaminhados" valor={r.encaminhados} />
      </div>
      {rede && (
        <Card titulo="Situação por escola">
          <div className="tabela-responsiva">
            <table className="tabela">
              <thead><tr><th>Escola</th><th>Alunos</th><th>Em atenção</th><th>Em andamento</th><th>Concluídos</th><th>Encaminhados</th><th>Frequência</th></tr></thead>
              <tbody>
                {ESCOLAS.map((e) => {
                  const l = ALUNOS.filter((a) => turmaPorId(a.turmaId).escolaId === e.id);
                  const x = resumo(l, planos);
                  return (
                    <tr key={e.id}>
                      <th scope="row"><Link to="/escolas" state={{ escola: e.id }}>{e.nome}</Link></th>
                      <td>{l.length}</td><td className={x.aten.length ? 'ruim' : ''}><strong>{x.aten.length}</strong></td>
                      <td>{x.andamento}</td><td>{x.concluidos}</td><td>{x.encaminhados}</td><td>{freqMedia(l)}%</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}
      <div className="duas">
        <Card titulo={rede ? 'Frequência por escola' : 'Frequência por turma'}>
          {barras.map((b) => <Barra key={b.rotulo} rotulo={b.rotulo} valor={b.valor} sufixo="%" tom={b.valor < 75 ? 'ruim' : ''} />)}
        </Card>
        <Card titulo="Estudantes em atenção">
          {aten.length === 0 && <p className="suave">Nenhum estudante em atenção agora.</p>}
          <ul className="lista">
            {aten.slice(0, 6).map((a) => {
              const t = turmaPorId(a.turmaId);
              const linha = (
                <>
                  <span><b>{a.nome}</b><small>{t.nome}{rede ? ` · ${escolaPorId(t.escolaId).nome}` : ''} · {alertas(a)[0]}</small></span>
                  <strong className="ruim">{freqAtual(a)}%</strong>
                </>
              );
              return <li key={a.id}>{rede ? <div className="linha">{linha}</div> : <Link className="linha" to={`/alunos/${a.id}`}>{linha}</Link>}</li>;
            })}
          </ul>
        </Card>
      </div>
      <Card titulo="Evolução">
        <LineChart
          labels={UN}
          desc="Evolução da frequência e das notas por unidade"
          series={[
            { nome: 'Frequência (%)', cor: '#8b5cf6', texto: '#6d28d9', valores: s.freq, escala: 1 },
            { nome: 'Notas por unidade', cor: '#fbbf24', texto: '#8a5a12', valores: s.nota, escala: 10 },
          ]}
        />
      </Card>
    </div>
  );
}
