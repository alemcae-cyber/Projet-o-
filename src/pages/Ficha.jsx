import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../auth.jsx';
import { useAvisos } from '../store.jsx';
import { Cab } from '../ui.jsx';
import Visao from './Visao.jsx';
import PlanoCaso from '../Plano.jsx';
import { ALUNOS, alertas, alunoPorId, escolaPorId, podeVer, turmaPorId } from '../data.js';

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
      <Cab titulo={a.nome} sub={`Turma ${t.nome} · ${escolaPorId(t.escolaId).nome} · matrícula ${a.matricula}`} />
      <Visao
        lista={[a]}
        individual
        turmaLista={ALUNOS.filter((x) => x.turmaId === a.turmaId)}
        acao={<button type="button" className="btn vazio nao-imprimir" onClick={() => window.print()}>Imprimir boletim</button>}
      />
      <div className="nao-imprimir col">
        {comPlano && <PlanoCaso aluno={a} user={user} />}
      </div>
    </div>
  );
}
