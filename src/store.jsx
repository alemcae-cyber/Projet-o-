import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { ALUNOS, AVISOS_SEED, NOTIFS_SEED, PLANOS_SEED, alunoPorId, lancarUnidade, motivos, registrarFrequencia, turmaPorId } from './data.js';

const T = createContext(() => {});
const A = createContext({});

const ler = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const gravar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* sem storage */ } };
const hoje = () => new Date().toLocaleDateString('pt-BR');
const escolaDe = (alunoId) => turmaPorId(alunoPorId(alunoId).turmaId).escolaId;

// Planos antigos (só com texto) viram o formato novo.
const normalizar = (p) => (p.acao ? p : { ...p, acao: p.texto, motivos: [], responsavel: p.autor, prazo: '', status: 'Em andamento', historico: [], encaminhado: false, parecer: null });

export function StoreProvider({ children }) {
  const [toast, setToast] = useState(null);
  const [avisos, setAvisos] = useState(() => ler('edutrack.avisos', AVISOS_SEED));
  const [planos, setPlanos] = useState(() => {
    const p = ler('edutrack.planos', PLANOS_SEED);
    return Object.fromEntries(Object.entries(p).map(([k, v]) => [k, v.map(normalizar)]));
  });
  const [notifs, setNotifs] = useState(() => ler('edutrack.notifs', NOTIFS_SEED));
  const [versao, setVersao] = useState(0); // muda quando notas ou frequência são lançadas
  const mostrar = useCallback((titulo, texto) => setToast({ titulo, texto, k: Date.now() }), []);
  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(null), 7000);
    return () => clearTimeout(t);
  }, [toast]);

  const publicar = (a) => setAvisos((l) => { const n = [a, ...l]; gravar('edutrack.avisos', n); return n; });
  const excluir = (id) => setAvisos((l) => { const n = l.filter((v) => v.id !== id); gravar('edutrack.avisos', n); return n; });

  // ---------- avisos dentro do sistema ----------
  const notificar = (para, tipo, texto, alunoId) => setNotifs((l) => {
    const n = [{ id: `${Date.now()}${Math.random()}`, para, tipo, texto, alunoId, data: hoje(), lida: false }, ...l];
    gravar('edutrack.notifs', n);
    return n;
  });
  const notifsDe = (u) => {
    const chave = u.perfil === 'secretaria' ? 'secretaria' : u.perfil === 'coordenacao' ? `coord:${u.escolaId}` : null;
    return chave ? notifs.filter((n) => n.para === chave) : [];
  };
  const marcarLidas = (u) => setNotifs((l) => {
    const chave = u.perfil === 'secretaria' ? 'secretaria' : `coord:${u.escolaId}`;
    const n = l.map((x) => (x.para === chave ? { ...x, lida: true } : x));
    gravar('edutrack.notifs', n);
    return n;
  });

  // Quando um aluno ENTRA em atenção (por nota ou falta), a coordenação da escola recebe um aviso com os motivos.
  useEffect(() => {
    const conhecidos = ler('edutrack.atencao', {});
    const novos = [];
    const atual = {};
    ALUNOS.forEach((a) => {
      const m = motivos(a);
      if (m.length) {
        atual[a.id] = true;
        if (!conhecidos[a.id]) novos.push({ para: `coord:${escolaDe(a.id)}`, tipo: 'atencao', alunoId: a.id, texto: `${a.nome} entrou em situação de atenção. Motivos: ${m.join('; ')}.` });
      }
    });
    gravar('edutrack.atencao', atual);
    if (novos.length) {
      setNotifs((l) => {
        const n = [...novos.map((x, i) => ({ ...x, id: `${Date.now()}-${i}`, data: hoje(), lida: false })), ...l];
        gravar('edutrack.notifs', n);
        return n;
      });
    }
  }, [versao]);

  // ---------- lançamentos do professor ----------
  const salvarNotas = (lista, unidade) => {
    lista.forEach(({ alunoId, notas }) => lancarUnidade(alunoId, unidade, notas));
    setVersao((v) => v + 1);
  };
  const salvarFrequencia = (turmaId, disc, data, reg) => { registrarFrequencia(turmaId, disc, data, reg); setVersao((v) => v + 1); };

  // ---------- planos de acompanhamento ----------
  const gravarPlanos = (fn) => setPlanos((p) => { const n = fn(p); gravar('edutrack.planos', n); return n; });
  const criarPlano = (alunoId, plano) => gravarPlanos((p) => ({ ...p, [alunoId]: [{ ...plano, status: 'Em andamento', encaminhado: false, parecer: null, historico: [{ id: 1, data: hoje(), texto: 'Plano criado.', autor: plano.autor }] }, ...(p[alunoId] || [])] }));
  const atualizarPlano = (alunoId, id, fn) => gravarPlanos((p) => ({ ...p, [alunoId]: (p[alunoId] || []).map((x) => (x.id === id ? fn(x) : x)) }));
  const registrarIntervencao = (alunoId, id, texto, autor) => atualizarPlano(alunoId, id, (x) => ({ ...x, historico: [...x.historico, { id: Date.now(), data: hoje(), texto, autor }] }));
  const mudarStatus = (alunoId, id, status, autor) => atualizarPlano(alunoId, id, (x) => ({ ...x, status, historico: [...x.historico, { id: Date.now(), data: hoje(), texto: status === 'Concluído' ? 'Plano concluído.' : 'Plano reaberto.', autor }] }));
  const encaminhar = (alunoId, id, justificativa, autor) => {
    atualizarPlano(alunoId, id, (x) => ({ ...x, encaminhado: true, justificativa, parecer: { status: 'Enviado', texto: '', data: hoje() }, historico: [...x.historico, { id: Date.now(), data: hoje(), texto: `Encaminhado à Secretaria de Educação: ${justificativa}`, autor }] }));
    notificar('secretaria', 'encaminhamento', `${alunoPorId(alunoId).nome} foi encaminhado pela coordenação para análise da Secretaria. Justificativa: ${justificativa}`, alunoId);
  };
  const darParecer = (alunoId, id, status, texto, autor) => {
    atualizarPlano(alunoId, id, (x) => ({ ...x, parecer: { status, texto, data: hoje() }, historico: [...x.historico, { id: Date.now(), data: hoje(), texto: `Secretaria (${status})${texto ? `: ${texto}` : ''}`, autor }] }));
    notificar(`coord:${escolaDe(alunoId)}`, 'parecer', `A Secretaria atualizou o caso de ${alunoPorId(alunoId).nome}: ${status}${texto ? ` — ${texto}` : ''}.`, alunoId);
  };

  const valor = { avisos, publicar, excluir, planos, criarPlano, atualizarPlano, registrarIntervencao, mudarStatus, encaminhar, darParecer, notifsDe, marcarLidas, salvarNotas, salvarFrequencia, versao };
  return (
    <T.Provider value={mostrar}>
      <A.Provider value={valor}>
        {children}
        <div className="toast-area" role="status" aria-live="polite">
          {toast && (
            <div className="toast" key={toast.k}>
              <strong>{toast.titulo}</strong>
              <p>{toast.texto}</p>
              <button type="button" className="btn" onClick={() => setToast(null)}>OK</button>
            </div>
          )}
        </div>
      </A.Provider>
    </T.Provider>
  );
}
export const useToast = () => useContext(T);
export const useAvisos = () => useContext(A);
