import { Link } from 'react-router-dom';
import { useAuth } from '../auth.jsx';
import { useAvisos, useToast } from '../store.jsx';
import { Cab } from '../ui.jsx';

export default function Alertas() {
  const { user } = useAuth();
  const { notifsDe, marcarLidas } = useAvisos();
  const toast = useToast();
  const lista = notifsDe(user);
  const novas = lista.filter((n) => !n.lida).length;
  const rede = user.perfil === 'secretaria';
  const destino = (n) => (rede ? '/encaminhamentos' : `/alunos/${n.alunoId}`);

  return (
    <div className="col">
      <Cab titulo="Alertas" sub={rede ? 'Avisos de casos encaminhados pelas coordenações.' : 'Avisos quando um aluno entra em atenção e respostas da Secretaria.'} />
      {novas > 0 && <button type="button" className="btn vazio pequeno" onClick={() => { marcarLidas(user); toast('Alertas lidos', 'Todos os alertas foram marcados como lidos.'); }}>Marcar {novas} como lido(s)</button>}
      {lista.length === 0 && <p className="suave">Nenhum alerta por enquanto.</p>}
      {lista.map((n) => (
        <article key={n.id} className="card aviso">
          <h2>{n.tipo === 'atencao' ? 'Aluno em atenção' : n.tipo === 'parecer' ? 'Resposta da Secretaria' : 'Caso encaminhado'} {!n.lida && <span className="selo novo">Novo</span>}</h2>
          <p>{n.texto}</p>
          <small>{n.data}</small>
          <div className="acoes"><Link className="btn vazio pequeno" to={destino(n)}>Abrir caso</Link></div>
        </article>
      ))}
    </div>
  );
}
