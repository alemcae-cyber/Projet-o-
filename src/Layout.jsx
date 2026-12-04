import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from './auth.jsx';
import { useAvisos } from './store.jsx';
import { Icone, Logo } from './ui.jsx';
import { LINK_FORMULARIO, NAV, PERFIS } from './data.js';

export default function Layout() {
  const { user, sair } = useAuth();
  const { notifsDe } = useAvisos();
  const itens = NAV[user.perfil];
  const novas = notifsDe(user).filter((n) => !n.lida).length;
  const marca = (to) => (to === '/alertas' && novas > 0 ? <span className="contador" aria-label={`${novas} novos`}>{novas}</span> : null);
  const perfil = PERFIS[user.perfil].curto;
  const cls = ({ isActive }) => (isActive ? 'ativo' : undefined);
  return (
    <div className="app">
      <a className="pular" href="#conteudo">Pular para o conteúdo</a>
      <aside className="menu nao-imprimir">
        <Logo />
        <p className="perfil">Perfil: {perfil}</p>
        <nav aria-label="Principal">
          {itens.map(([to, ic, txt]) => <NavLink key={to} to={to} className={cls}><Icone nome={ic} />{txt}{marca(to)}</NavLink>)}
        </nav>
        {LINK_FORMULARIO && <a className="feedback" href={LINK_FORMULARIO} target="_blank" rel="noreferrer">Enviar feedback</a>}
        <button type="button" className="sair" onClick={sair}>Sair</button>
      </aside>
      <header className="topo nao-imprimir">
        <Logo />
        <span>{perfil}</span>
        {LINK_FORMULARIO && <a className="feedback" href={LINK_FORMULARIO} target="_blank" rel="noreferrer">Feedback</a>}
        <button type="button" className="sair" onClick={sair}>Sair</button>
      </header>
      <main id="conteudo" tabIndex={-1}><Outlet /></main>
      <nav className="abas nao-imprimir" aria-label="Principal no celular">
        {itens.map(([to, ic, , curto]) => <NavLink key={to} to={to} className={cls}><Icone nome={ic} />{curto}{marca(to)}</NavLink>)}
      </nav>
    </div>
  );
}
