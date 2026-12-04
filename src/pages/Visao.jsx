import { Alerta, Barra, Card, Kpi, LineChart } from '../ui.jsx';
import { ALUNOS, MEDIA_MINIMA, SEMESTRES, DISCIPLINAS, UN, alertas, dataBR, faltasDe, freqAtual, freqMedia, mediaSemestre, notaMedia, porDisciplina, registrosDoAluno, serie, textoAlerta } from '../data.js';

export default function Visao({ lista, individual, turmaLista, ranking, rankingTitulo, acao }) {
  const s = serie(lista);
  const fm = freqMedia(lista), nm = notaMedia(lista);
  const aten = lista.filter((a) => alertas(a).length).length;
  const disc = porDisciplina(lista);
  const discT = individual && turmaLista ? porDisciplina(turmaLista) : null;
  const nome1 = individual ? lista[0].nome.split(' ')[0] : '';
  const al = individual ? alertas(lista[0]) : [];

  return (
    <>
      <div className="kpis">
        <Kpi rotulo="Frequência" valor={`${fm}%`} tom={fm < 75 ? 'ruim' : ''} dica={fm < 75 ? 'Abaixo do mínimo de 75%' : ''} />
        <Kpi rotulo="Média" valor={nm.toFixed(1)} />
        {!individual && <Kpi rotulo="Alunos" valor={lista.length} />}
        {!individual && <Kpi rotulo="Em atenção" valor={aten} tom={aten ? 'ruim' : ''} />}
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


      {individual && (
        <>
          <h2 className="titulo-secao">Notas por unidade</h2>
          <div className="duas">
            {DISCIPLINAS.map((d) => {
              const a = lista[0];
              return (
                <Card key={d} titulo={d}>
                  <div className="tabela-responsiva">
                    <table className="tabela">
                      <thead><tr><th>Unidade</th><th>Prova</th><th>Trabalho</th><th>Média</th></tr></thead>
                      <tbody>
                        {UN.map((u, i) => {
                          const x = a.det[d][i], m = a.notas[d][i];
                          return (
                            <tr key={u}>
                              <th scope="row">{i + 1}ª unidade</th>
                              <td>{x.p?.toFixed(1)}</td><td>{x.t?.toFixed(1)}</td>
                              <td className={m < MEDIA_MINIMA ? 'ruim' : ''}><strong>{m.toFixed(1)}</strong></td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                  {SEMESTRES.map((sem, k) => {
                    const v = mediaSemestre(a, d, k);
                    return <p key={sem.id} className="resultado">{sem.nome}: <strong className={v < MEDIA_MINIMA ? 'ruim' : ''}>{v.toFixed(1)}</strong> · {v >= MEDIA_MINIMA ? 'Aprovado' : 'Abaixo da média'}</p>;
                  })}
                </Card>
              );
            })}
          </div>
          <Card titulo="Frequência e faltas">
            <div className="kpis">
              <Kpi rotulo="Frequência" valor={`${freqAtual(lista[0])}%`} tom={freqAtual(lista[0]) < 75 ? 'ruim' : ''} dica={freqAtual(lista[0]) < 75 ? 'Abaixo do mínimo de 75%' : 'Dentro do esperado'} />
              <Kpi rotulo="Faltas no ano" valor={faltasDe(lista[0])} />
            </div>
            <h3>Últimas aulas registradas pelos professores</h3>
            {registrosDoAluno(lista[0]).length === 0 && <p className="suave">Ainda não há aulas registradas nesta versão.</p>}
            <ul className="historico">
              {registrosDoAluno(lista[0]).slice(0, 8).map((r) => (
                <li key={`${r.data}${r.disc}`}><b>{dataBR(r.data)}</b> · {r.disc} · <span className={`selo ${r.status === 'F' ? 'ruim' : 'ok'}`}>{r.status === 'F' ? 'Faltou' : 'Presente'}</span></li>
              ))}
            </ul>
          </Card>
        </>
      )}

      <Card titulo="Notas por disciplina">
        {disc.map((d, i) => (
          <Barra key={d.nome} rotulo={d.nome} valor={d.media} max={10} tom={d.media < 6 ? 'ruim' : ''} marca={discT ? discT[i].media : undefined} />
        ))}
        {discT && <p className="nota">O traço escuro marca a média da turma.</p>}
      </Card>

      <Card titulo="Boletim por disciplina e semestre">
        <p className="suave">Média do semestre = média das duas unidades. Média mínima: 6,0. Os dados são demonstrativos.</p>
        <div className="tabela-responsiva">
          <table className="tabela">
            <thead><tr><th>Disciplina</th>{SEMESTRES.map((sem) => <th key={sem.id}>{sem.nome}</th>)}<th>Média anual</th></tr></thead>
            <tbody>{DISCIPLINAS.map((d) => {
              const valores = SEMESTRES.map((sem) => {
                const nums = lista.flatMap((a) => sem.bimestres.map((i) => a.notas[d][i]));
                return nums.length ? nums.reduce((x, y) => x + y, 0) / nums.length : 0;
              });
              const anual = lista.flatMap((a) => a.notas[d]).reduce((x, y) => x + y, 0) / Math.max(1, lista.length * UN.length);
              return <tr key={d}><th scope="row">{d}</th>{valores.map((v, i) => <td key={i}>{v.toFixed(1)}</td>)}<td><strong>{anual.toFixed(1)}</strong></td></tr>;
            })}</tbody>
          </table>
        </div>
      </Card>

      {individual && turmaLista && (
        <Card titulo={`${nome1} em relação à turma e à rede`}>
          <h3>Frequência</h3>
          <Barra rotulo={nome1} valor={fm} sufixo="%" tom={fm < 75 ? 'ruim' : ''} />
          <Barra rotulo="Turma" valor={freqMedia(turmaLista)} sufixo="%" />
          <Barra rotulo="Rede" valor={freqMedia(ALUNOS)} sufixo="%" />
          <h3>Média</h3>
          <Barra rotulo={nome1} valor={nm} max={10} />
          <Barra rotulo="Turma" valor={notaMedia(turmaLista)} max={10} />
          <Barra rotulo="Rede" valor={notaMedia(ALUNOS)} max={10} />
        </Card>
      )}

      {ranking && (
        <Card titulo={rankingTitulo}>
          {ranking.map((r) => <Barra key={r.rotulo} rotulo={r.rotulo} valor={r.valor} sufixo="%" tom={r.valor < 75 ? 'ruim' : ''} />)}
        </Card>
      )}

      {individual ? (
        al.length
          ? <Alerta titulo="Alerta pedagógico">{textoAlerta(lista[0])}</Alerta>
          : <Alerta tom="ok" titulo="Tudo em dia">Frequência e notas estão dentro do esperado.</Alerta>
      ) : aten ? (
        <Alerta titulo="Sinais de atenção">{`${aten} de ${lista.length} alunos têm frequência abaixo de 75% ou notas em queda.`}</Alerta>
      ) : (
        <Alerta tom="ok" titulo="Tudo em dia">Nenhum aluno com sinal de atenção neste recorte.</Alerta>
      )}
      {acao}
    </>
  );
}


