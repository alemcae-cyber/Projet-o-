import { useEffect, useState } from 'react';
import { useAuth } from '../auth.jsx';
import { useAvisos, useToast } from '../store.jsx';
import { Card, Segmentos } from '../ui.jsx';
import { ALUNOS, BIM, DIAS, MEDIA_MINIMA, SEMESTRES, UN, aulasPrevistas, dataBR, faltasDe, freqAtual, horarioDoProfessor, motivos, presencaDe, turmaPorId } from '../data.js';

const num = (v) => (v === '' || v == null ? null : Number(String(v).replace(',', '.')));
const fmt = (v) => (v == null || Number.isNaN(v) ? '—' : v.toFixed(1).replace('.', ','));
const emAtencao = () => new Set(ALUNOS.filter((a) => motivos(a).length).map((a) => a.id));
const todosPresentes = (alunos) => Object.fromEntries(alunos.map((a) => [a.id, 'P']));
const AVISO_PERDA = 'Há alterações não salvas. Sair agora vai descartá-las. Continuar?';

function Selo({ aluno }) {
  const m = motivos(aluno);
  return m.length ? <span className="selo" title={m.join('; ')}>Atenção</span> : null;
}

/* ---------------------------------------------------------------- Frequência */
function Frequencia({ turmaId, disc, dias, alunos, onSujo }) {
  const { salvarFrequencia } = useAvisos();
  const toast = useToast();
  const datas = aulasPrevistas(dias);
  const [data, setData] = useState(datas[0]);
  const [reg, setReg] = useState(() => presencaDe(turmaId, disc, datas[0]) || todosPresentes(alunos));

  const gravada = presencaDe(turmaId, disc, data);
  const base = gravada || todosPresentes(alunos);
  const mexeu = alunos.some((a) => reg[a.id] !== base[a.id]);
  const faltas = alunos.filter((a) => reg[a.id] === 'F').length;

  useEffect(() => { onSujo(mexeu); return () => onSujo(false); }, [mexeu, onSujo]);

  if (!datas.length) {
    return <Card titulo="Registrar frequência da aula"><p className="suave">Não há aulas previstas nos últimos 30 dias para esta disciplina.</p></Card>;
  }

  function trocar(d) {
    if (mexeu && !window.confirm(AVISO_PERDA)) return;
    setData(d);
    setReg(presencaDe(turmaId, disc, d) || todosPresentes(alunos));
  }
  function salvar() {
    const antes = emAtencao();
    salvarFrequencia(turmaId, disc, data, reg);
    const novos = [...emAtencao()].filter((id) => !antes.has(id)).length;
    toast('Frequência salva', `Aula de ${dataBR(data)}: ${alunos.length - faltas} presentes e ${faltas} faltas. A frequência acumulada foi atualizada.${novos ? ` ${novos} aluno(s) entrou(aram) em atenção e a coordenação foi avisada.` : ''}`);
  }

  const acumulada = [...alunos].sort((a, b) => freqAtual(a) - freqAtual(b));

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
          <button type="button" className="btn vazio pequeno" onClick={() => setReg(todosPresentes(alunos))}>Marcar todos presentes</button>
        </div>
        <p className="resumo" role="status">
          <strong>{alunos.length - faltas}</strong> presentes · <strong>{faltas}</strong> faltas
          {mexeu && <span className="pendente"> · alterações não salvas</span>}
          {!mexeu && gravada && <span className="suave"> · aula já registrada</span>}
        </p>
        <div className="tabela-responsiva">
          <table className="tabela">
            <thead><tr><th>Aluno</th><th>Presença</th></tr></thead>
            <tbody>
              {alunos.map((a) => (
                <tr key={a.id} className={reg[a.id] === 'F' ? 'linha-falta' : ''}>
                  <th scope="row">{a.nome} <Selo aluno={a} /></th>
                  <td>
                    <Segmentos rotulo={`Presença de ${a.nome}`} valor={reg[a.id]} onChange={(v) => setReg({ ...reg, [a.id]: v })} itens={[['P', 'Presente'], ['F', 'Faltou']]} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <button type="button" className="btn" onClick={salvar} disabled={!!gravada && !mexeu}>{gravada ? 'Atualizar frequência' : 'Salvar frequência'}</button>
      </Card>
      <Card titulo="Frequência acumulada (menores primeiro)">
        <div className="tabela-responsiva">
          <table className="tabela">
            <thead><tr><th>Aluno</th><th>Faltas</th><th>Frequência</th></tr></thead>
            <tbody>
              {acumulada.map((a) => (
                <tr key={a.id}><th scope="row">{a.nome}</th><td>{faltasDe(a)}</td><td className={freqAtual(a) < 75 ? 'ruim' : ''}><strong>{freqAtual(a)}%</strong>{freqAtual(a) < 75 ? ' · abaixo de 75%' : ''}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
}

/* --------------------------------------------------------------------- Notas */
function Notas({ disc, alunos, onSujo }) {
  const { salvarNotas } = useAvisos();
  const toast = useToast();
  const [un, setUn] = useState(0);
  const inicial = (u) => Object.fromEntries(alunos.map((a) => [a.id, { p: a.det[disc][u].p ?? '', t: a.det[disc][u].t ?? '' }]));
  const [vals, setVals] = useState(() => inicial(0));
  const [erros, setErros] = useState({});
  const sem = Math.floor(un / 2);
  const par = SEMESTRES[sem].bimestres.find((i) => i !== un);

  const base = inicial(un);
  const mexeu = alunos.some((a) => num(vals[a.id].p) !== num(base[a.id].p) || num(vals[a.id].t) !== num(base[a.id].t));
  const lancadas = alunos.filter((a) => a.det[disc][un].p != null).length;
  const nErros = Object.keys(erros).length;

  useEffect(() => { onSujo(mexeu); return () => onSujo(false); }, [mexeu, onSujo]);

  function trocar(u) {
    if (mexeu && !window.confirm(AVISO_PERDA)) return;
    setUn(u); setVals(inicial(u)); setErros({});
  }
  function mudar(id, campo, v) {
    setVals({ ...vals, [id]: { ...vals[id], [campo]: v } });
    if (erros[id]) { const { [id]: _, ...resto } = erros; setErros(resto); }
  }
  // Enter desce para o próximo aluno na mesma coluna.
  function proximo(e) {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    const campos = [...e.target.closest('table').querySelectorAll(`input[data-col="${e.target.dataset.col}"]`)];
    campos[campos.indexOf(e.target) + 1]?.focus();
  }
  function salvar() {
    const lista = [];
    const novosErros = {};
    for (const a of alunos) {
      const p = num(vals[a.id].p), t = num(vals[a.id].t);
      if ([p, t].some((x) => x != null && (Number.isNaN(x) || x < 0 || x > 10))) novosErros[a.id] = 'Use valores de 0 a 10.';
      else if ((p == null) !== (t == null)) novosErros[a.id] = 'Preencha prova e trabalho, ou deixe os dois em branco.';
      else if (p != null) lista.push({ alunoId: a.id, notas: { [disc]: { p: Math.round(p * 10) / 10, t: Math.round(t * 10) / 10 } } });
    }
    if (!Object.keys(novosErros).length && !lista.length) { toast('Nada para salvar', 'Preencha pelo menos uma nota.'); return; }
    setErros(novosErros);
    if (Object.keys(novosErros).length) return;
    const antes = emAtencao();
    salvarNotas(lista, un);
    const novos = [...emAtencao()].filter((id) => !antes.has(id)).length;
    toast('Notas salvas', `${lista.length} aluno(s) atualizado(s) na ${BIM[un]}. Boletins e indicadores já foram recalculados.${novos ? ` ${novos} aluno(s) entrou(aram) em atenção e a coordenação foi avisada.` : ''}`);
  }

  return (
    <Card titulo={`Notas de ${disc}`}>
      <p className="suave">Cada unidade tem prova e trabalho. A média da unidade é (prova + trabalho) ÷ 2 e a média mínima é {MEDIA_MINIMA},0. Use Enter para ir ao próximo aluno.</p>
      <Segmentos rotulo="Unidade" valor={un} onChange={trocar} itens={BIM.map((b, i) => [i, b])} />
      <p className="resumo" role="status">
        {SEMESTRES[sem].nome}: {BIM[SEMESTRES[sem].bimestres[0]]} + {BIM[SEMESTRES[sem].bimestres[1]]} · <strong>{lancadas}</strong> de {alunos.length} alunos com nota lançada
        {mexeu && <span className="pendente"> · alterações não salvas</span>}
      </p>
      <div className="tabela-responsiva">
        <table className="tabela">
          <thead><tr><th>Aluno</th><th>Prova</th><th>Trabalho</th><th>Média da unidade</th><th>Média do semestre</th></tr></thead>
          <tbody>
            {alunos.map((a) => {
              const p = num(vals[a.id].p), t = num(vals[a.id].t);
              const mu = p != null && t != null && !Number.isNaN(p) && !Number.isNaN(t) ? (p + t) / 2 : null;
              const outra = a.det[disc][par].p != null ? a.notas[disc][par] : null;
              const ms = mu != null && outra != null ? (mu + outra) / 2 : null;
              const campo = (c, rotulo) => (
                <input
                  data-col={c}
                  inputMode="decimal"
                  placeholder="0 a 10"
                  className={erros[a.id] ? 'invalido' : ''}
                  aria-invalid={!!erros[a.id]}
                  aria-label={`${rotulo} de ${a.nome}`}
                  value={vals[a.id][c]}
                  onFocus={(e) => e.target.select()}
                  onKeyDown={proximo}
                  onChange={(e) => mudar(a.id, c, e.target.value)}
                />
              );
              return (
                <tr key={a.id}>
                  <th scope="row">
                    {a.nome} <Selo aluno={a} />
                    {erros[a.id] && <small className="ruim erro-linha" role="alert">{erros[a.id]}</small>}
                  </th>
                  <td>{campo('p', 'Prova')}</td>
                  <td>{campo('t', 'Trabalho')}</td>
                  <td className={mu != null && mu < MEDIA_MINIMA ? 'ruim' : ''}><strong>{fmt(mu)}</strong></td>
                  <td className={ms != null && ms < MEDIA_MINIMA ? 'ruim' : ''}>{fmt(ms)}{ms != null ? (ms >= MEDIA_MINIMA ? ' · Aprovado' : ' · Abaixo da média') : ''}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {nErros > 0 && <p className="ruim" role="alert">Corrija {nErros} aluno(s) marcado(s) em vermelho antes de salvar.</p>}
      <button type="button" className="btn" onClick={salvar} disabled={!mexeu}>Salvar notas</button>
    </Card>
  );
}

/* ------------------------------------------------------------ Resumo da turma */
function Resumo({ disc, alunos }) {
  useAvisos(); // atualiza depois de cada lançamento
  const ordenados = [...alunos].sort((a, b) => motivos(b).length - motivos(a).length || a.nome.localeCompare(b.nome));
  const nAtencao = alunos.filter((a) => motivos(a).length).length;
  return (
    <Card titulo={`Resumo da turma em ${disc}`}>
      <p className="resumo" role="status"><strong>{nAtencao}</strong> de {alunos.length} alunos em atenção. Quem precisa de acompanhamento aparece primeiro.</p>
      <div className="tabela-responsiva">
        <table className="tabela">
          <thead><tr><th>Aluno</th>{UN.map((u) => <th key={u}>{u}</th>)}<th>Frequência</th><th>Situação</th></tr></thead>
          <tbody>
            {ordenados.map((a) => {
              const m = motivos(a);
              return (
                <tr key={a.id}>
                  <th scope="row">{a.nome}</th>
                  {UN.map((u, i) => {
                    const lanc = a.det[disc][i].p != null;
                    const v = a.notas[disc][i];
                    return <td key={u} className={lanc && v < MEDIA_MINIMA ? 'ruim' : ''}>{lanc ? fmt(v) : '—'}</td>;
                  })}
                  <td className={freqAtual(a) < 75 ? 'ruim' : ''}><strong>{freqAtual(a)}%</strong></td>
                  <td>{m.length ? <><span className="selo">Atenção</span><small className="motivos-aluno">{m.join('; ')}</small></> : 'Regular'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

/* -------------------------------------------------------------------- Página */
export default function Lancar() {
  const { user } = useAuth();
  useAvisos(); // atualiza a tela após cada lançamento
  const horario = horarioDoProfessor(user);
  const [sel, setSel] = useState(0);
  const [modo, setModo] = useState('freq');
  const [sujo, setSujo] = useState(false);

  if (!horario.length) return <div className="col"><h1>Lançar</h1><p className="suave">Nenhuma turma ou disciplina atribuída a esta conta.</p></div>;

  const h = horario[sel];
  const turma = turmaPorId(h.turmaId);
  const alunos = ALUNOS.filter((a) => a.turmaId === h.turmaId);
  const nAtencao = alunos.filter((a) => motivos(a).length).length;
  const podeSair = () => !sujo || window.confirm(AVISO_PERDA);

  return (
    <div className="col">
      <h1>Lançar frequência e notas</h1>
      <div className="turmas" role="group" aria-label="Turma e disciplina">
        {horario.map((x, i) => (
          <button key={`${x.turmaId}${x.disc}`} type="button" aria-pressed={sel === i} onClick={() => { if (i !== sel && podeSair()) setSel(i); }}>
            <b>{turmaPorId(x.turmaId).nome} · {x.disc}</b><small>Aulas: {x.dias.map((d) => DIAS[d]).join(' e ')}</small>
          </button>
        ))}
      </div>
      <p className="resumo"><strong>{turma.nome} · {h.disc}</strong> · {alunos.length} alunos · {nAtencao} em atenção</p>
      <Segmentos rotulo="O que fazer" valor={modo} onChange={(m) => { if (m !== modo && podeSair()) setModo(m); }} itens={[['freq', 'Frequência'], ['notas', 'Notas'], ['resumo', 'Resumo da turma']]} />
      {modo === 'freq' && <Frequencia key={`f${sel}`} turmaId={h.turmaId} disc={h.disc} dias={h.dias} alunos={alunos} onSujo={setSujo} />}
      {modo === 'notas' && <Notas key={`n${sel}`} disc={h.disc} alunos={alunos} onSujo={setSujo} />}
      {modo === 'resumo' && <Resumo key={`r${sel}`} disc={h.disc} alunos={alunos} />}
    </div>
  );
}