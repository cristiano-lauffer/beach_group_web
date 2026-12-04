import { useState } from 'react';
import Logomarca from '../components/uiComponents/Logomarca';
import { QuadraCadastro } from '../components/userComponents/QuadraCadastro';
import ReservaQuadraUser from '../components/userComponents/ReservaQuadraUser';
import CardAdmin from '../components/userComponents/CardAdmin';
import { getUsuarioLogado } from '../services/authService';
import ReservasTable from '../components/userComponents/ReservasTableAdmin';
import QuadrasTable from '../components/userComponents/QuadrasTable';
import UserCadastro from '../components/userComponents/UserCadastro';
import UsersTable from '../components/userComponents/UsersTable';


type SecaoAtiva =
  | 'reserva'
  | 'cadastroQuadra'
  | 'listaQuadras'
  | 'listaUsuarios'
  | 'cadastroUsuario'
  | null;


const PaginaAdmin = () => {
  // ID do usuário logado, salvo pela tela de Login
  const usuarioId = getUsuarioLogado()?.id ?? 0;
  const [versaoReservas, setVersaoReservas] = useState(0);

  // Estado para controlar qual seção está ativa
  const [secaoAtiva, setSecaoAtiva] = useState<SecaoAtiva>(null);

  const toggleSecao = (secao: SecaoAtiva) => {
    setSecaoAtiva((prev) => (prev === secao ? null : secao));
  };


  return (
    <div className="bg-(image:--background-img-limpo) min-h-screen bg-cover bg-center flex flex-col items-center justify-between p-4">
      <header className='bg-white/20 p-1 rounded-full hover:bg-white/30 transition-colors duration-300'>
        <Logomarca />
      </header>

      <main className='flex flex-wrap'>
        {/* Card do Administrador */}
        <CardAdmin
          onReservarQuadra={() => toggleSecao('reserva')}
          onCadastrarQuadra={() => toggleSecao('cadastroQuadra')}
          onListaQuadras={() => toggleSecao('listaQuadras')}
          onListaUsuarios={() => toggleSecao('listaUsuarios')}
          onCadastrarUsuario={() => toggleSecao('cadastroUsuario')}
        />

        {/* 4. Renderiza APENAS o card correspondente à seção ativa */}
        {secaoAtiva === 'reserva' && (
          <ReservaQuadraUser
            usuarioId={usuarioId}
            onReservaQuadra={() => setVersaoReservas((v) => v + 1)}
          />
        )}

        {secaoAtiva === 'cadastroQuadra' && <QuadraCadastro />}

        {secaoAtiva === 'listaQuadras' && <QuadrasTable />}

        {secaoAtiva === 'listaUsuarios' && <UsersTable />}

        {secaoAtiva === 'cadastroUsuario' && <UserCadastro />}

        {/* Tabela de Reservas */}
        <ReservasTable key={versaoReservas} />
      </main>

      <footer>
        <p className="m-2 text-white/60 text-center text-xs">© 2026 BeachGroup</p>
      </footer>
    </div>
  );
};

export default PaginaAdmin;
