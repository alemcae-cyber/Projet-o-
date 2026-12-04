import { useState } from 'react';
import { useAuth } from '../auth.jsx';
import { useAvisos, useToast } from '../store.jsx';
import { Campo, Card, Segmentos } from '../ui.jsx';
import { alunoPorId, escolaPorId, turmaPorId } from '../data.js';

function Caso({ alunoId, plano, user }) {
  const { darParecer } = useAvisos();
  const toast = useToast();
  const a = alunoPorId(alunoId);
  const [status, setStatus] = useState(plano.parecer?.status === 'Enviado' ? 'Recebido' : plano.parecer?.status || 'Recebido');
  const [texto, setTexto] = useState('');
  return (
    <Card titulo={`${a.nome} · ${escolaPorId(turmaPorId(a.turmaId).escolaId).nome}`}>
      <span className="selo novo">{plano.parecer?.status}</span>
      <h3>Motivos</h3>
      <ul className="motivos">{(plano.motivos || []).map((m) => <li key={m}>{m}</li>)}</ul>
      <h3>Plano da coordenação</h3>
      <p>{plano.acao}</p>
      <h3>Justificativa do encaminhamento</h3>
      <p>{plano.justificativa}</p>
      <h3>Histórico</h3>
      <ul className="historico">{plano.historico.map((h) => <li key={h.id}><b>{h.data}</b> · {h.texto}</li>)}</ul>
      <form className="form" onSubmit={(e) => { e.preventDefault(); darParecer(alunoId, plano.id, status, texto.trim(), user.nome); setTexto(''); toast('Parecer registrado', 'A coordenação da escola foi avisada.'); }}>
        <Campo id={`st-${plano.id}`} rotulo="Situação na Secretaria" as="select" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option>Recebido</option><option>Em análise</option><option>Resolvido</option>
        </Campo>
        <Campo id={`tx-${plano.id}`} rotulo="Parecer (opcional)" as="textarea" rows={2} value={texto} onChange={(e) => setTexto(e.target.value)} />
        <button className="btn" type="submit">Registrar parecer</button>
      </form>
    </Card>
  );
}

export default function Encaminhamentos() {
  const { user } = useAuth();
  const { planos } = useAvisos();
  const [filtro, setFiltro] = useState('todos');
  const casos = Object.entries(planos).flatMap(([alunoId, l]) => l.filter((p) => p.encaminhado).map((p) => ({ alunoId, plano: p })));
  const vis = casos.filter((c) => filtro === 'todos' || c.plano.parecer?.status === filtro);
  return (
    <div className="col">
      <h1>Encaminhamentos</h1>
      <p className="suave">Casos enviados pelas coordenações para análise da Secretaria de Educação.</p>
      <Segmentos rotulo="Filtrar" valor={filtro} onChange={setFiltro} itens={[['todos', 'Todos'], ['Enviado', 'Novos'], ['Em análise', 'Em análise'], ['Resolvido', 'Resolvidos']]} />
      {vis.length === 0 && <p className="suave">Nenhum encaminhamento neste filtro.</p>}
      {vis.map((c) => <Caso key={c.plano.id} {...c} user={user} />)}
    </div>
  );
}
