import { useState } from 'react';
import { useAuth } from '../auth.jsx';
import { useAvisos, useToast } from '../store.jsx';
import { Cab, Campo } from '../ui.jsx';
import { ESCOLAS, escolaDoUsuario, escolaPorId } from '../data.js';

export default function Comunicados() {
  const { user } = useAuth();
  const { avisos, publicar, excluir } = useAvisos();
  const toast = useToast();
  const minha = escolaDoUsuario(user);
  const pode = ['professor', 'coordenacao', 'secretaria'].includes(user.perfil);
  const destinos = user.perfil === 'secretaria'
    ? [['todos', 'Toda a rede'], ...ESCOLAS.map((e) => [e.id, e.nome])]
    : [[minha, 'Minha escola']];
  const [f, setF] = useState({ titulo: '', texto: '', alvo: destinos[0][0] });
  const [e, setE] = useState({});
  const chaveLidos = `edutrack.lidos.${user.email}`;
  const [lidos, setLidos] = useState(() => { try { return JSON.parse(localStorage.getItem(chaveLidos)) || []; } catch { return []; } });
  const marcar = (id) => {
    const n = [...lidos, id];
    setLidos(n);
    try { localStorage.setItem(chaveLidos, JSON.stringify(n)); } catch { /* sem storage */ }
  };

  const visiveis = avisos.filter((v) => user.perfil === 'secretaria' || v.alvo === 'todos' || v.alvo === minha);

  function enviar(ev) {
    ev.preventDefault();
    const er = {};
    if (!f.titulo.trim()) er.titulo = 'Escreva um título.';
    if (f.texto.trim().length < 10) er.texto = 'Escreva a mensagem (mínimo de 10 letras).';
    setE(er);
    if (Object.keys(er).length) return;
    publicar({ id: Date.now(), titulo: f.titulo.trim(), texto: f.texto.trim(), autor: user.nome, data: new Date().toLocaleDateString('pt-BR'), alvo: f.alvo });
    setF({ ...f, titulo: '', texto: '' });
    toast('Comunicado enviado', 'Seu comunicado já aparece para os destinatários.');
  }

  return (
    <div className="col">
      <Cab titulo="Comunicados" sub={pode ? 'Envie recados e consulte os comunicados recebidos.' : 'Recados da escola e da Secretaria de Educação.'} />
      {pode && (
        <form className="card form" onSubmit={enviar} noValidate>
          <h2>Novo comunicado</h2>
          <Campo id="titulo" rotulo="Título" value={f.titulo} erro={e.titulo} onChange={(x) => setF({ ...f, titulo: x.target.value })} />
          <Campo id="texto" rotulo="Mensagem" as="textarea" rows={4} value={f.texto} erro={e.texto} onChange={(x) => setF({ ...f, texto: x.target.value })} />
          <Campo id="alvo" rotulo="Enviar para" as="select" value={f.alvo} onChange={(x) => setF({ ...f, alvo: x.target.value })}>
            {destinos.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
          </Campo>
          <button className="btn" type="submit">Enviar comunicado</button>
        </form>
      )}
      {visiveis.length === 0 && <p className="suave">Nenhum comunicado por enquanto.</p>}
      {visiveis.map((v) => (
        <article className="card aviso" key={v.id}>
          <h2>{v.titulo} {!lidos.includes(v.id) && <span className="selo novo">Novo</span>}</h2>
          <p>{v.texto}</p>
          <small>{v.autor} · {v.data} · {v.alvo === 'todos' ? 'Toda a rede' : escolaPorId(v.alvo)?.nome}</small>
          <div className="acoes">
            {!lidos.includes(v.id) && <button type="button" className="btn vazio pequeno" onClick={() => marcar(v.id)}>Marcar como lido</button>}
            {lidos.includes(v.id) && <span className="selo ok">Lido</span>}
            {pode && v.autor === user.nome && (
              <button type="button" className="btn vazio pequeno" onClick={() => { if (window.confirm('Apagar este comunicado?')) { excluir(v.id); toast('Comunicado apagado', 'Ele não aparece mais para os destinatários.'); } }}>Apagar</button>
            )}
          </div>
        </article>
      ))}
    </div>
  );
}
