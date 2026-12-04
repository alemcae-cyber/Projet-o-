import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../auth.jsx';
import { useAvisos, useToast } from '../store.jsx';
import { Campo, Card } from '../ui.jsx';
import Visao from './Visao.jsx';
import PlanoCaso from '../Plano.jsx';
import { ALUNOS, BIM, DISCIPLINAS, disciplinasDoProfessor, alertas, alunoPorId, escolaPorId, podeVer, turmaPorId } from '../data.js';

function Lancamento({ aluno, user }) {
  const disciplinas = disciplinasDoProfessor(user);
  const { salvarNotas } = useAvisos();
  const toast = useToast();
  const ler = (u) => Object.fromEntries(disciplinas.map((d) => [d, { p: String(aluno.det[d][u].p ?? ''), t: String(aluno.det[d][u].t ?? '') }]));
  const [un, setUn] = useState(3);
  const [v, setV] = useState(() => ler(3));
  const [erros, setErros] = useState({});

  function trocar(i) { setUn(i); setV(ler(i)); setErros({}); }
  function salvar(ev) {
    ev.preventDefault();
    const er = {}, notas = {};
    disciplinas.forEach((d) => {
      const p = Number(String(v[d].p).replace(',', '.')), t = Number(String(v[d].t).replace(',', '.'));
      if (v[d].p === '' || v[d].t === '' || [p, t].some((x) => Number.isNaN(x) || x < 0 || x > 10)) er[d] = 'Informe prova e trabalho de 0 a 10.';
      else notas[d] = { p: Math.round(p * 10) / 10, t: Math.round(t * 10) / 10 };
    });
    setErros(er);
    if (Object.keys(er).length) return;
    salvarNotas([{ alunoId: aluno.id, notas }], un);
    toast('Notas salvas', `${BIM[un]} de ${aluno.nome} atualizada. O boletim e os alertas já foram recalculados.`);
  }

  return (
    <Card titulo="Lançar notas da unidade">
      <p className="suave">Cada unidade tem prova e trabalho. A frequência é registrada por aula, na tela Lançar do professor.</p>
      <form className="form" onSubmit={salvar} noValidate>
        <Campo id="un" rotulo="Unidade" as="select" value={un} onChange={(e) => trocar(Number(e.target.value))}>
          {BIM.map((b, i) => <option key={b} value={i}>{b}</option>)}
        </Campo>
        <div className="grade-notas">
          {disciplinas.map((d) => (
            <div key={d} className="campo">
              <label htmlFor={`p-${d}`}>{d}</label>
              <div className="duplo">
                <input id={`p-${d}`} inputMode="decimal" placeholder="Prova" aria-label={`Prova de ${d}`} value={v[d].p} onChange={(e) => setV({ ...v, [d]: { ...v[d], p: e.target.value } })} />
                <input inputMode="decimal" placeholder="Trabalho" aria-label={`Trabalho de ${d}`} value={v[d].t} onChange={(e) => setV({ ...v, [d]: { ...v[d], t: e.target.value } })} />
              </div>
              {erros[d] && <small className="erro" role="alert">{erros[d]}</small>}
            </div>
          ))}
        </div>
        <button className="btn" type="submit">Salvar notas</button>
      </form>
    </Card>
  );
}

export default function Ficha() {
  const { id } = useParams();
  const { user } = useAuth();
  const { planos } = useAvisos(); // atualiza a tela quando notas são lançadas
  const a = alunoPorId(id);
  if (!a || !podeVer(user, a)) {
    return (
      <div className="col">
        <h1>Aluno não encontrado</h1>
        <p className="suave">Ele não existe ou não faz parte das suas turmas.</p>
        <Link className="btn vazio" to="/alunos">Voltar para alunos</Link>
      </div>
    );
  }
  const t = turmaPorId(a.turmaId);
  const comPlano = user.perfil === 'coordenacao' && (alertas(a).length > 0 || (planos[a.id] || []).length > 0);
  return (
    <div className="col">
      <Link className="btn vazio pequeno" to="/alunos">Voltar</Link>
      <header className="cab">
        <h1>{a.nome}</h1>
        <p className="suave">Turma {t.nome} · {escolaPorId(t.escolaId).nome} · matrícula {a.matricula}</p>
      </header>
      <Visao
        lista={[a]}
        individual
        turmaLista={ALUNOS.filter((x) => x.turmaId === a.turmaId)}
        acao={<button type="button" className="btn vazio nao-imprimir" onClick={() => window.print()}>Imprimir boletim</button>}
      />
      <div className="nao-imprimir col">
        {['professor', 'coordenacao'].includes(user.perfil) && <Lancamento key={a.id} aluno={a} user={user} />}
        {comPlano && <PlanoCaso aluno={a} user={user} />}
      </div>
    </div>
  );
}
