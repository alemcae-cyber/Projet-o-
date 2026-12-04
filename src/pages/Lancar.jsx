import { useState } from 'react';
import { useAuth } from '../auth.jsx';
import { useAvisos, useToast } from '../store.jsx';
import { Card, Segmentos } from '../ui.jsx';
import { ALUNOS, BIM, DIAS, MEDIA_MINIMA, SEMESTRES, aulasPrevistas, dataBR, faltasDe, freqAtual, horarioDoProfessor, motivos, presencaDe, turmaPorId } from '../data.js';

const num = (v) => (v === '' || v == null ? null : Number(String(v).replace(',', '.')));
const fmt = (v) => (v == null || Number.isNaN(v) ? '—' : v.toFixed(1).replace('.', ','));
const emAtencao = () => new Set(ALUNOS.filter((a) => motivos(a).length).map((a) => a.id));

function Frequencia({ turmaId, disc, dias, alunos }) {
  const { salvarFrequencia } = useAvisos();
  const toast = useToast();
  const datas = aulasPrevistas(dias);
  const [data, setData] = useState(datas[0]);
  const [reg, setReg] = useState(() => presencaDe(turmaId, disc, datas[0]) || Object.fromEntries(alunos.map((a) => [a.id, 'P'])));

  function trocar(d) {
    setData(d);
    setReg(presencaDe(turmaId, disc, d) || Object.fromEntries(alunos.map((a) => [a.id, 'P'])));
  }
  function salvar() {
    const antes = emAtencao();
    salvarFrequencia(turmaId, disc, data, reg);
    const novos = [...emAtencao()].filter((id) => !antes.has(id)).length;
    const faltas = Object.values(reg).filter((v) => v === 'F').length;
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
              {datas.map((d) => <option key={d} value={d}>{DIAS[new Date(`${d}T12:00`).getDay()]}, {dataBR(d)}{presencaDe(turmaId, disc, d) ? ' · já registrada' : ''}</option>)}
            </select>
          </div>
          <button type="button" className="btn vazio pequeno" onClick={() => setReg(Object.fromEntries(alunos.map((a) => [a.id, 'P'])))}>Marcar todos presentes</button>
        </div>
        <div className="tabela-responsiva">
          <table className="tabela">
            <thead><tr><th>Aluno</th><th>Presença</th></tr></thead>
            <tbody>
              {alunos.map((a) => (
                <tr key={a.id}>
                  <th scope="row">{a.nome}</th>
                  <td>
                    <Segmentos rotulo={`Presença de ${a.nome}`} valor={reg[a.id]} onChange={(v) => setReg({ ...reg, [a.id]: v })} itens={[['P', 'Presente'], ['F', 'Faltou']]} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <button type="button" className="btn" onClick={salvar}>Salvar frequência</button>
      </Card>
      <Card titulo="Frequência acumulada e faltas">
        <div className="tabela-responsiva">
          <table className="tabela">
            <thead><tr><th>Aluno</th><th>Faltas</th><th>Frequência</th></tr></thead>
            <tbody>
              {alunos.map((a) => (
                <tr key={a.id}><th scope="row">{a.nome}</th><td>{faltasDe(a)}</td><td className={freqAtual(a) < 75 ? 'ruim' : ''}><strong>{freqAtual(a)}%</strong></td></tr>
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
  const [un, setUn] = useState(0);
  const inicial = (u) => Object.fromEntries(alunos.map((a) => [a.id, { p: a.det[disc][u].p ?? '', t: a.det[disc][u].t ?? '' }]));
  const [vals, setVals] = useState(() => inicial(0));
  const [erro, setErro] = useState('');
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
    <Card titulo={`Notas de ${disc}`}>
      <p className="suave">Cada unidade tem prova e trabalho. A média da unidade é (prova + trabalho) ÷ 2 e a média mínima é {MEDIA_MINIMA},0.</p>
      <Segmentos rotulo="Unidade" valor={un} onChange={trocar} itens={BIM.map((b, i) => [i, `${b}`])} />
      <p className="nota">{SEMESTRES[sem].nome}: {BIM[SEMESTRES[sem].bimestres[0]]} + {BIM[SEMESTRES[sem].bimestres[1]]}</p>
      <div className="tabela-responsiva">
        <table className="tabela">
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
                  <td><input inputMode="decimal" aria-label={`Prova de ${a.nome}`} value={vals[a.id].p} onChange={(e) => mudar(a.id, 'p', e.target.value)} /></td>
                  <td><input inputMode="decimal" aria-label={`Trabalho de ${a.nome}`} value={vals[a.id].t} onChange={(e) => mudar(a.id, 't', e.target.value)} /></td>
                  <td className={mu != null && mu < MEDIA_MINIMA ? 'ruim' : ''}><strong>{fmt(mu)}</strong></td>
                  <td className={ms != null && ms < MEDIA_MINIMA ? 'ruim' : ''}>{fmt(ms)}{ms != null ? (ms >= MEDIA_MINIMA ? ' · Aprovado' : ' · Abaixo da média') : ''}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {erro && <p className="ruim" role="alert">{erro}</p>}
      <button type="button" className="btn" onClick={salvar}>Salvar notas</button>
    </Card>
  );
}

export default function Lancar() {
  const { user } = useAuth();
  useAvisos(); // atualiza a tela após cada lançamento
  const horario = horarioDoProfessor(user);
  const [sel, setSel] = useState(0);
  const [modo, setModo] = useState('freq');
  if (!horario.length) return <div className="col"><h1>Lançar</h1><p className="suave">Nenhuma turma ou disciplina atribuída a esta conta.</p></div>;
  const h = horario[sel];
  const alunos = ALUNOS.filter((a) => a.turmaId === h.turmaId);
  return (
    <div className="col">
      <h1>Lançar frequência e notas</h1>
      <div className="turmas" role="group" aria-label="Turma e disciplina">
        {horario.map((x, i) => (
          <button key={`${x.turmaId}${x.disc}`} type="button" aria-pressed={sel === i} onClick={() => setSel(i)}>
            <b>{turmaPorId(x.turmaId).nome} · {x.disc}</b><small>Aulas: {x.dias.map((d) => DIAS[d]).join(' e ')}</small>
          </button>
        ))}
      </div>
      <Segmentos rotulo="O que lançar" valor={modo} onChange={setModo} itens={[['freq', 'Frequência'], ['notas', 'Notas por unidade']]} />
      {modo === 'freq'
        ? <Frequencia key={`f${sel}`} turmaId={h.turmaId} disc={h.disc} dias={h.dias} alunos={alunos} />
        : <Notas key={`n${sel}`} disc={h.disc} alunos={alunos} />}
    </div>
  );
}
