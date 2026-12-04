import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../auth.jsx';
import { useAvisos } from '../store.jsx';
import { Cab, Campo } from '../ui.jsx';
import { ALUNOS, TURMAS, alertas, freqAtual, freqMedia, mediaAluno, notaMedia, podeVer, turmaPorId } from '../data.js';

export default function Alunos() {
  const { user } = useAuth();
  const base = ALUNOS.filter((a) => podeVer(user, a));
  const turmas = TURMAS.filter((t) => base.some((a) => a.turmaId === t.id));
  const [turma, setTurma] = useState('todas');
  const [q, setQ] = useState('');
  const [ordem, setOrdem] = useState('nome');
  const [soAtencao, setSoAtencao] = useState(false);
  useAvisos(); // atualiza a lista quando notas são lançadas
  const ordens = { nome: (x, y) => x.nome.localeCompare(y.nome), freq: (x, y) => freqAtual(x) - freqAtual(y), media: (x, y) => mediaAluno(x) - mediaAluno(y) };
  const lista = base
    .filter((a) => (turma === 'todas' || a.turmaId === turma) && a.nome.toLowerCase().includes(q.trim().toLowerCase()) && (!soAtencao || alertas(a).length > 0))
    .sort(ordens[ordem]);

  return (
    <div className="col">
      <Cab titulo={user.perfil === 'professor' ? 'Turmas e alunos' : 'Alunos'} sub={user.perfil === 'professor' ? 'Suas turmas. Abra um aluno para ver notas e frequência.' : 'Alunos da escola. Abra um aluno para ver o desempenho e o plano de acompanhamento.'} />
      <div className="turmas" role="group" aria-label="Filtrar por turma">
        <button type="button" aria-pressed={turma === 'todas'} onClick={() => setTurma('todas')}>
          <b>Todas</b><small>Freq. {freqMedia(base)}% · Média {notaMedia(base).toFixed(1)}</small>
        </button>
        {turmas.map((t) => {
          const l = base.filter((a) => a.turmaId === t.id);
          return (
            <button key={t.id} type="button" aria-pressed={turma === t.id} onClick={() => setTurma(t.id)}>
              <b>{t.nome}</b><small>Freq. {freqMedia(l)}% · Média {notaMedia(l).toFixed(1)}</small>
            </button>
          );
        })}
      </div>
      <div className="barra-filtros">
        <Campo id="busca" rotulo="Buscar aluno" type="search" placeholder="Digite o nome" value={q} onChange={(e) => setQ(e.target.value)} />
        <Campo id="ordem" rotulo="Ordenar por" as="select" value={ordem} onChange={(e) => setOrdem(e.target.value)}>
          <option value="nome">Nome (A a Z)</option>
          <option value="freq">Menor frequência</option>
          <option value="media">Menor média</option>
        </Campo>
        <label className="aceite"><input type="checkbox" checked={soAtencao} onChange={(e) => setSoAtencao(e.target.checked)} />Só alunos em atenção</label>
      </div>
      <p className="suave" aria-live="polite">{lista.length} {lista.length === 1 ? 'aluno' : 'alunos'}</p>
      {lista.length === 0 && <p>Nenhum aluno encontrado. Limpe a busca ou escolha outra turma.</p>}
      <ul className="lista">
        {lista.map((a) => {
          const em = alertas(a).length > 0;
          return (
            <li key={a.id}>
              <Link className="linha" to={`/alunos/${a.id}`}>
                <span><b>{a.nome}</b><small>{turmaPorId(a.turmaId).nome} · matrícula {a.matricula}</small></span>
                <span className="nums">
                  <strong className={freqAtual(a) < 75 ? 'ruim' : ''}>{freqAtual(a)}%</strong>
                  <small>Média {mediaAluno(a).toFixed(1)}</small>
                </span>
                <span className={`selo ${em ? 'ruim' : 'ok'}`}>{em ? 'Em atenção' : 'Em dia'}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
