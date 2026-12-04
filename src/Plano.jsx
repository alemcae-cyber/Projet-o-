import { useState } from 'react';
import { useAvisos, useToast } from './store.jsx';
import { Campo, Card } from './ui.jsx';
import { dataBR, motivos } from './data.js';

function Item({ aluno, plano, user }) {
  const { registrarIntervencao, mudarStatus, encaminhar } = useAvisos();
  const toast = useToast();
  const [txt, setTxt] = useState('');
  const [just, setJust] = useState('');
  const [erroInt, setErroInt] = useState('');
  const [erroEnc, setErroEnc] = useState('');
  const concluido = plano.status === 'Concluído';

  function intervir(ev) {
    ev.preventDefault();
    if (txt.trim().length < 5) { setErroInt('Descreva a intervenção realizada.'); return; }
    registrarIntervencao(aluno.id, plano.id, txt.trim(), user.nome);
    setTxt(''); setErroInt('');
    toast('Intervenção registrada', 'O histórico do caso foi atualizado.');
  }
  function enviar() {
    if (just.trim().length < 10) { setErroEnc('Explique por que o caso precisa da Secretaria (mínimo de 10 letras).'); return; }
    encaminhar(aluno.id, plano.id, just.trim(), user.nome);
    setJust(''); setErroEnc('');
    toast('Caso encaminhado', 'A Secretaria de Educação recebeu um aviso com o relatório do caso.');
  }

  return (
    <article className="plano caso">
      <div className="linha-topo">
        <strong>Plano de {plano.criadoEm}</strong>
        <span className={`selo ${concluido ? 'ok' : ''}`}>{plano.status}</span>
        {plano.encaminhado && <span className="selo novo">Secretaria: {plano.parecer?.status}</span>}
      </div>
      {plano.motivos?.length > 0 && <><h3>Motivos do acompanhamento</h3><ul className="motivos">{plano.motivos.map((m) => <li key={m}>{m}</li>)}</ul></>}
      <h3>Ação planejada</h3>
      <p>{plano.acao}</p>
      <p className="suave">Responsável: {plano.responsavel || '—'}{plano.prazo ? ` · Prazo: ${dataBR(plano.prazo)}` : ''}</p>
      {plano.encaminhado && (
        <>
          <h3>Encaminhamento à Secretaria</h3>
          <p>{plano.justificativa}</p>
          {plano.parecer?.texto && <p className="suave">Parecer da Secretaria ({plano.parecer.data}): {plano.parecer.texto}</p>}
        </>
      )}
      <h3>Histórico de intervenções</h3>
      <ul className="historico">
        {plano.historico.map((h) => <li key={h.id}><b>{h.data}</b> · {h.texto} <small>{h.autor}</small></li>)}
      </ul>
      <form className="form" onSubmit={intervir} noValidate>
        <Campo id={`int-${plano.id}`} rotulo="Registrar intervenção" value={txt} erro={erroInt} dica="Ex.: conversa com a família no dia 10." onChange={(e) => setTxt(e.target.value)} />
        <div className="acoes">
          <button className="btn" type="submit">Registrar</button>
          <button type="button" className="btn vazio" onClick={() => mudarStatus(aluno.id, plano.id, concluido ? 'Em andamento' : 'Concluído', user.nome)}>{concluido ? 'Reabrir plano' : 'Concluir plano'}</button>
        </div>
      </form>
      {!plano.encaminhado && (
        <div className="form">
          <Campo id={`enc-${plano.id}`} rotulo="Encaminhar à Secretaria de Educação (se necessário)" as="textarea" rows={2} value={just} erro={erroEnc} onChange={(e) => setJust(e.target.value)} />
          <button type="button" className="btn vazio" onClick={enviar}>Encaminhar caso à Secretaria</button>
        </div>
      )}
    </article>
  );
}

export default function PlanoCaso({ aluno, user }) {
  const { planos, criarPlano } = useAvisos();
  const toast = useToast();
  const lista = planos[aluno.id] || [];
  const [f, setF] = useState({ acao: '', responsavel: '', prazo: '' });
  const [e, setE] = useState({});
  const m = motivos(aluno);

  function salvar(ev) {
    ev.preventDefault();
    const er = {};
    if (f.acao.trim().length < 10) er.acao = 'Descreva a ação (mínimo de 10 letras).';
    if (!f.responsavel.trim()) er.responsavel = 'Informe quem vai acompanhar.';
    if (!f.prazo) er.prazo = 'Escolha o prazo.';
    setE(er);
    if (Object.keys(er).length) return;
    criarPlano(aluno.id, { id: Date.now(), motivos: m, acao: f.acao.trim(), responsavel: f.responsavel.trim(), prazo: f.prazo, autor: user.nome, criadoEm: new Date().toLocaleDateString('pt-BR') });
    setF({ acao: '', responsavel: '', prazo: '' });
    toast('Plano criado', `O plano de acompanhamento de ${aluno.nome} foi registrado.`);
  }

  return (
    <Card titulo="Relatório e plano de acompanhamento">
      {m.length > 0
        ? <><h3>Motivos atuais da situação de atenção</h3><ul className="motivos">{m.map((x) => <li key={x}>{x}</li>)}</ul></>
        : <p className="suave">Este aluno não está em atenção agora. Os planos anteriores continuam no histórico.</p>}
      {lista.map((p) => <Item key={p.id} aluno={aluno} plano={p} user={user} />)}
      <form className="form" onSubmit={salvar} noValidate>
        <h3>Novo plano de acompanhamento</h3>
        <Campo id="acao" rotulo="Ação planejada" as="textarea" rows={3} value={f.acao} erro={e.acao} dica="Ex.: reforço às terças e conversa com a família." onChange={(x) => setF({ ...f, acao: x.target.value })} />
        <Campo id="resp" rotulo="Responsável pelo acompanhamento" value={f.responsavel} erro={e.responsavel} onChange={(x) => setF({ ...f, responsavel: x.target.value })} />
        <Campo id="prazo" rotulo="Prazo" type="date" value={f.prazo} erro={e.prazo} onChange={(x) => setF({ ...f, prazo: x.target.value })} />
        <button className="btn" type="submit">Criar plano de acompanhamento</button>
      </form>
    </Card>
  );
}
