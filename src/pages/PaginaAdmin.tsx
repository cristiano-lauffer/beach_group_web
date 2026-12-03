import { useState } from 'react';
import Logomarca from '../components/uiComponents/Logomarca';
import { QuadraCadastro } from '../components/userComponents/QuadraCadastro';
import { QuadrasTable } from '../components/userComponents/QuadrasTable';
import ReservaCadastro from '../components/userComponents/ReservaQuadraUser';
import ReservasTable from '../components/userComponents/ReservasTableAdmin';
import UserCadastro from '../components/userComponents/UserCadastro';
import CardAdmin from '../components/userComponents/CardAdmin';
import { UsersTable } from '../components/userComponents/UsersTable';
import { getUsuarioLogado } from '../services/authService';

const PaginaUsuario = () => {
  // ID do usuário logado, salvo pela tela de Login
  const usuarioId = getUsuarioLogado()?.id ?? 0;

  // Muda a cada reserva criada para recarregar a tabela de reservas
  const [versaoReservas, setVersaoReservas] = useState(0);

  return (
    <div className="bg-(image:--background-img-limpo) min-h-screen bg-cover bg-center flex flex-col items-center justify-between p-4">
      <header className='bg-white/20 p-1 rounded-full hover:bg-white/30 transition-colors duration-300'>
        <Logomarca />
      </header>

      <main className='flex flex-wrap'>
        <CardAdmin /> {/* card com dados do usuario logado */}
        <UsersTable /> {/* tabela com todos os usuarios cadastrados */}
        <QuadrasTable /> {/* tabela com todas as quadras cadastradas */}
        <UserCadastro /> {/* formulario para cadastro de novos usuarios */}
        <QuadraCadastro /> {/* formulario para cadastro de novas quadras */}
        <ReservaCadastro usuarioId={usuarioId} onReservaCriada={() => setVersaoReservas(v => v + 1)} /> {/* formulario para cadastro de novas reservas, passando o ID do usuario logado como prop */}
        <ReservasTable key={versaoReservas} /> {/* tabela com todas as reservas cadastradas */}
      </main>

      <footer>
        <p className="m-2 text-white/60 text-center text-xs">© 2026 BeachGroup</p>
      </footer>
    </div>
  );
};

export default PaginaUsuario;
