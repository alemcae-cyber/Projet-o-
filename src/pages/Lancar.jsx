import { useState } from 'react';
import { useAuth } from '../auth.jsx';
import { useAvisos, useToast } from '../store.jsx';
import { Cab, Card, Kpi, Segmentos } from '../ui.jsx';
import { ALUNOS, BIM, DIAS, MEDIA_MINIMA, SEMESTRES, UNIDADE_ATUAL, aulasPrevistas, dataBR, faltasDe, freqAtual, freqMedia, horarioDoProfessor, motivos, presencaDe, turmaPorId } from '../data.js';

const num = (v) => (v === '' || v == null ? null : Number(String(v).replace(',', '.')));
const fmt = (v) => (v == null || Number.isNaN(v) ? '—' : v.toFixed(1).replace('.', ','));
const emAtencao = () => new Set(ALUNOS.filter((a) => motivos(a).length).map((a) => a.id));
const tudoPresente = (alunos) => Object.fromEntries(alunos.map((a) => [a.id, 'P']));

function Frequencia({ turmaId, disc, dias, alunos }) {
  const { salvarFrequencia } = useAvisos();
  const toast = useToast();
  const datas = aulasPrevistas(dias);
  const [data, setData] = useState(datas[0]);
  const [reg, setReg] = useState(() => presencaDe(turmaId, disc, datas[0]) || tudoPresente(alunos));
  const faltas = Object.values(reg).filter((v) => v === 'F').length;
  const jaRegistrada = !!presencaDe(turmaId, disc, data);

  function trocar(d) { setData(d); setReg(presencaDe(turmaId, disc, d) || tudoPresente(alunos)); }
  function salvar() {
    const antes = emAtencao();
    salvarFrequencia(turmaId, disc, data, reg);
    const novos = [...emAtencao()].filter((id) => !antes.has(id)).length;
    toast('Frequência salva', `Aula de ${dataBR(data)}: ${alunos.length - faltas} presentes e ${faltas} faltas. A frequência acumulada foi atualizada.${novos ? ` ${novos} aluno(s) entrou(aram) em atenção e a coordenação foi avisada.` : ''}`);
  }

  return (
    <>
      <Card titulo="Registrar frequência da aula">
        <p className="suave">Só aparecem os dias de aula desta disciplina: {dias.map((d) => DIAS[d]).join(' e ')}.</p>
        <div className="barra-filtros">
          <div className="campo">
            <label htmlFor="data-aula">Data da aula</label>
            <select id="data-aula" value={data} onChange={(e) => trocar(e.target.value)}>
              {datas.map((d) => <option key={d} value={d}>{DIAS[new Date(`${d}T12:00`).getDay()]}, {dataBR(d)}{presencaDe(turmaId, disc, d) ? ' · registrada' : ''}</option>)}
            </select>
          </div>
          <button type="button" className="btn vazio pequeno" onClick={() => setReg(tudoPresente(alunos))}>Marcar todos presentes</button>
        </div>
        <div className="chips">
          <span className="selo ok">{alunos.length - faltas} presentes</span>
          <span className={`selo ${faltas ? 'ruim' : ''}`}>{faltas} faltas</span>
          {jaRegistrada && <span className="selo novo">Aula já registrada: salvar atualiza</span>}
        </div>
        <ul className="lista chamada">
          {alunos.map((a) => (
            <li key={a.id}>
              <div className="linha">
                <span><b>{a.nome}</b></span>
                <div className="pres" role="group" aria-label={`Presença de ${a.nome}`}>
                  <button type="button" className="p" aria-pressed={reg[a.id] === 'P'} onClick={() => setReg({ ...reg, [a.id]: 'P' })}>Presente</button>
                  <button type="button" className="f" aria-pressed={reg[a.id] === 'F'} onClick={() => setReg({ ...reg, [a.id]: 'F' })}>Faltou</button>
                </div>
              </div>
            </li>
          ))}
        </ul>
        <button type="button" className="btn" onClick={salvar}>Salvar frequência</button>
      </Card>
      <Card titulo="Frequência acumulada">
        <div className="tabela-responsiva">
          <table className="tabela">
            <thead><tr><th>Aluno</th><th>Faltas</th><th>Frequência</th><th>Situação</th></tr></thead>
            <tbody>
              {alunos.map((a) => (
                <tr key={a.id}>
                  <th scope="row">{a.nome}</th><td>{faltasDe(a)}</td>
                  <td className={freqAtual(a) < 75 ? 'ruim' : ''}><strong>{freqAtual(a)}%</strong></td>
                  <td><span className={`selo ${freqAtual(a) < 75 ? 'ruim' : 'ok'}`}>{freqAtual(a) < 75 ? 'Abaixo de 75%' : 'Regular'}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
}

function Notas({ disc, alunos }) {
  const { salvarNotas } = useAvisos();
  const toast = useToast();
  const [un, setUn] = useState(UNIDADE_ATUAL);
  const [anteriores, setAnteriores] = useState(false);
  const inicial = (u) => Object.fromEntries(alunos.map((a) => [a.id, { p: a.det[disc][u].p ?? '', t: a.det[disc][u].t ?? '' }]));
  const [vals, setVals] = useState(() => inicial(UNIDADE_ATUAL));
  const [erro, setErro] = useState('');
  const atual = un === UNIDADE_ATUAL;
  const sem = Math.floor(un / 2);
  const par = SEMESTRES[sem].bimestres.find((i) => i !== un);

  function trocar(u) { setUn(u); setVals(inicial(u)); setErro(''); }
  function mudar(id, campo, v) { setVals({ ...vals, [id]: { ...vals[id], [campo]: v } }); }
  function salvar() {
    const lista = [];
    for (const a of alunos) {
      const p = num(vals[a.id].p), t = num(vals[a.id].t);
      if ([p, t].some((x) => x != null && (Number.isNaN(x) || x < 0 || x > 10))) { setErro(`Nota inválida em ${a.nome}. Use valores de 0 a 10.`); return; }
      if ((p == null) !== (t == null)) { setErro(`Preencha prova e trabalho de ${a.nome}, ou deixe os dois em branco.`); return; }
      if (p != null) lista.push({ alunoId: a.id, notas: { [disc]: { p: Math.round(p * 10) / 10, t: Math.round(t * 10) / 10 } } });
    }
    if (!lista.length) { setErro('Preencha pelo menos uma nota.'); return; }
    setErro('');
    const antes = emAtencao();
    salvarNotas(lista, un);
    const novos = [...emAtencao()].filter((id) => !antes.has(id)).length;
    toast('Notas salvas', `${lista.length} aluno(s) atualizado(s) na ${BIM[un]}. Boletins e indicadores já foram recalculados.${novos ? ` ${novos} aluno(s) entrou(aram) em atenção e a coordenação foi avisada.` : ''}`);
  }

  return (
    <>
      <Card titulo={`${BIM[un]}${atual ? ' (atual)' : ''} · ${disc}`} className={atual ? 'destaque' : ''}>
        <p className="suave">{SEMESTRES[sem].nome}. Média da unidade = (prova + trabalho) ÷ 2. Média mínima: {MEDIA_MINIMA},0.</p>
        {!atual && <p className="selo novo">Você está corrigindo uma unidade anterior.</p>}
        <div className="tabela-responsiva">
          <table className="tabela notas">
            <thead><tr><th>Aluno</th><th>Prova</th><th>Trabalho</th><th>Média da unidade</th><th>Média do semestre</th></tr></thead>
            <tbody>
              {alunos.map((a) => {
                const p = num(vals[a.id].p), t = num(vals[a.id].t);
                const mu = p != null && t != null ? (p + t) / 2 : null;
                const outra = a.det[disc][par].p != null ? a.notas[disc][par] : null;
                const ms = mu != null && outra != null ? (mu + outra) / 2 : null;
                return (
                  <tr key={a.id}>
                    <th scope="row">{a.nome}</th>
                    <td><input className="nota-in" inputMode="decimal" aria-label={`Prova de ${a.nome}`} value={vals[a.id].p} onChange={(e) => mudar(a.id, 'p', e.target.value)} /></td>
                    <td><input className="nota-in" inputMode="decimal" aria-label={`Trabalho de ${a.nome}`} value={vals[a.id].t} onChange={(e) => mudar(a.id, 't', e.target.value)} /></td>
                    <td><span className={`selo ${mu == null ? '' : mu < MEDIA_MINIMA ? 'ruim' : 'ok'}`}>{fmt(mu)}</span></td>
                    <td>{ms == null ? '—' : <span className={`selo ${ms < MEDIA_MINIMA ? 'ruim' : 'ok'}`}>{fmt(ms)} · {ms >= MEDIA_MINIMA ? 'Aprovado' : 'Abaixo da média'}</span>}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {erro && <p className="ruim" role="alert">{erro}</p>}
        <div className="acoes">
          <button type="button" className="btn" onClick={salvar}>Salvar notas</button>
          {!atual && <button type="button" className="btn vazio" onClick={() => trocar(UNIDADE_ATUAL)}>Voltar para a unidade atual</button>}
        </div>
      </Card>
      <button type="button" className="btn vazio" aria-expanded={anteriores} onClick={() => setAnteriores(!anteriores)}>{anteriores ? 'Esconder unidades anteriores' : 'Ver unidades anteriores'}</button>
      {anteriores && (
        <Card titulo={`Unidades anteriores · ${disc}`}>
          <p className="suave">Média de cada unidade. Para corrigir uma nota, escolha a unidade:</p>
          <div className="acoes">
            {BIM.map((b, i) => i !== UNIDADE_ATUAL && <button key={b} type="button" className="btn vazio pequeno" onClick={() => { trocar(i); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>Corrigir {b}</button>)}
          </div>
          <div className="tabela-responsiva">
            <table className="tabela">
              <thead><tr><th>Aluno</th>{BIM.slice(0, UNIDADE_ATUAL).map((b) => <th key={b}>{b}</th>)}</tr></thead>
              <tbody>
                {alunos.map((a) => (
                  <tr key={a.id}>
                    <th scope="row">{a.nome}</th>
                    {BIM.slice(0, UNIDADE_ATUAL).map((b, i) => <td key={b} className={a.notas[disc][i] < MEDIA_MINIMA ? 'ruim' : ''}><strong>{fmt(a.notas[disc][i])}</strong><small className="suave"> P {fmt(a.det[disc][i].p)} · T {fmt(a.det[disc][i].t)}</small></td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </>
  );
}

export default function Lancar() {
  const { user } = useAuth();
  useAvisos(); // atualiza a tela após cada lançamento
  const horario = horarioDoProfessor(user);
  const [sel, setSel] = useState(0);
  const [modo, setModo] = useState('notas');
  if (!horario.length) return <div className="col"><Cab titulo="Lançar" sub="Nenhuma turma ou disciplina atribuída a esta conta." /></div>;
  const h = horario[sel];
  const alunos = ALUNOS.filter((a) => a.turmaId === h.turmaId);
  const mediaUn = alunos.reduce((s, a) => s + a.notas[h.disc][UNIDADE_ATUAL], 0) / Math.max(1, alunos.length);
  const abaixo = alunos.filter((a) => a.notas[h.disc][UNIDADE_ATUAL] < MEDIA_MINIMA).length;
  return (
    <div className="col">
      <Cab titulo="Lançar frequência e notas" sub={`Unidade atual: ${BIM[UNIDADE_ATUAL]} (${SEMESTRES[1].nome}). Escolha a turma e a disciplina.`} />
      <div className="turmas" role="group" aria-label="Turma e disciplina">
        {horario.map((x, i) => (
          <button key={`${x.turmaId}${x.disc}`} type="button" aria-pressed={sel === i} onClick={() => setSel(i)}>
            <b>{turmaPorId(x.turmaId).nome} · {x.disc}</b><small>Aulas: {x.dias.map((d) => DIAS[d]).join(' e ')}</small>
          </button>
        ))}
      </div>
      <div className="kpis">
        <Kpi rotulo="Alunos" valor={alunos.length} />
        <Kpi rotulo={`Média da ${BIM[UNIDADE_ATUAL]}`} valor={fmt(mediaUn)} tom={mediaUn < MEDIA_MINIMA ? 'ruim' : ''} />
        <Kpi rotulo="Abaixo de 6,0" valor={abaixo} tom={abaixo ? 'ruim' : ''} />
        <Kpi rotulo="Frequência da turma" valor={`${freqMedia(alunos)}%`} tom={freqMedia(alunos) < 75 ? 'ruim' : ''} />
      </div>
      <Segmentos rotulo="O que lançar" valor={modo} onChange={setModo} itens={[['notas', 'Notas'], ['freq', 'Frequência']]} />
      {modo === 'freq'
        ? <Frequencia key={`f${sel}`} turmaId={h.turmaId} disc={h.disc} dias={h.dias} alunos={alunos} />
        : <Notas key={`n${sel}`} disc={h.disc} alunos={alunos} />}
    </div>
  );
}
