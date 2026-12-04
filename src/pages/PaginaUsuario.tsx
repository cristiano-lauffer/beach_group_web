import { useState } from 'react';
import Logomarca from '../components/uiComponents/Logomarca';
import ReservaQuadraUser from '../components/userComponents/ReservaQuadraUser';
import ReservasTableUser from '../components/userComponents/ReservasTableUser';
import UserCard from '../components/userComponents/CardUser';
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

      <main className="flex flex-wrap justify-center gap-4 p-3 sm:p-6 md:p-8 w-full">
        <UserCard /> {/* card com dados do usuario logado */}
        <ReservaQuadraUser usuarioId={usuarioId} onReservaCriada={() => setVersaoReservas(v => v + 1)} /> {/* formulario para cadastro de novas reservas, passando o ID do usuario logado como prop */}
        <ReservasTableUser key={versaoReservas} /> {/* tabela com todas as reservas cadastradas */}
      </main>

      <footer>
        <p className="m-2 text-white/60 text-center text-xs">© 2026 BeachGroup</p>
      </footer>
    </div>
  );
};

export default PaginaUsuario;
