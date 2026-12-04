import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, mensagemDaApi } from '../../services/api';
import { userService } from '../../services/userService';
import { authService } from '../../services/authService'

import { PencilSquareIcon, TrashIcon, ArrowRightStartOnRectangleIcon, DocumentCheckIcon, XCircleIcon } from '@heroicons/react/24/outline';
import reservaQuadra from '../../assets/reserva-quadra.png'
import cadastraQuadra from '../../assets/cadastra-quadra.png'
import listaQuadras from '../../assets/lista-quadras.png'
import listaUsuarios from '../../assets/lista-usuarios.png'
import cadastrarUsuario from '../../assets/cadastra-usuario.png'

import InputItem from '../uiComponents/InputItem';

interface Usuario {
  id: number;
  nome: string;
  email: string;
}

interface CardAdminProps {
  onReservarQuadra?: () => void;
  onCadastrarQuadra?: () => void;
  onListaQuadras?: () => void;
  onListaUsuarios?: () => void;
  onCadastrarUsuario?: () => void;

}


export const CardAdmin: React.FC<CardAdminProps> = ({ onReservarQuadra,
  onCadastrarQuadra, onListaQuadras, onListaUsuarios, onCadastrarUsuario
 }) => {
  const navigate = useNavigate();
  const [usuario, setUsuario] = useState<Usuario | null>(null);

  // Estados para controlar a edição
  const [usuarioEditando, setUsuarioEditando] = useState<Usuario | null>(null);
  const [nomeEdit, setNomeEdit] = useState('');
  const [emailEdit, setEmailEdit] = useState('');
  const [senhaEdit, setSenhaEdit] = useState('');
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    // Busca os dados salvos no localStorage
    const userStorage = localStorage.getItem('@BeachGroup:user');
    const tokenStorage = localStorage.getItem('@BeachGroup:token');

    if (!userStorage || !tokenStorage) {
      navigate('/login');
      return;
    }

    setUsuario(JSON.parse(userStorage));
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('@BeachGroup:token');
    localStorage.removeItem('@BeachGroup:user');
    navigate('/login');
  };

  // Função para abrir o modal preenchido com os dados do utilizador
  const handleAbrirEdicao = (u: Usuario) => {
    setUsuarioEditando(u);
    setNomeEdit(u.nome);
    setEmailEdit(u.email);
    setSenhaEdit('');
  };

  const [erroEdit, setErroEdit] = useState('');

  // Função para salvar a alteração
  const handleSalvarEdicao = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!usuarioEditando) return;
    setSalvando(true);
    setErroEdit('');

    try {
      const payload: { nome: string; email: string; senha?: string } = {
        nome: nomeEdit,
        email: emailEdit,
      };
      if (senhaEdit.trim() !== '') {
        payload.senha = senhaEdit;
      }

      await api.put(`/usuarios/${usuarioEditando.id}`, payload);

      const usuarioAtualizado = {
        id: usuarioEditando.id,
        nome: nomeEdit,
        email: emailEdit,
      };
      setUsuario(usuarioAtualizado);
      localStorage.setItem('@BeachGroup:user', JSON.stringify(usuarioAtualizado));

      window.location.reload();
      setUsuarioEditando(null);
    } catch (err: any) {
      if (err.response && err.response.data) {
        setErroEdit(typeof err.response.data === 'string' ? err.response.data : 'E-mail já cadastrado.');
      } else {
        setErroEdit('Erro ao atualizar o usuário. Tente novamente.');
      }
    } finally {
      setSalvando(false);
    }
  };

  const handleDeletarUsuario = async () => {
    if (!usuario) return;

    const confirmar = window.confirm(
      `Tem certeza que deseja excluir sua conta, ${usuario.nome}?`
    );

    if (!confirmar) return;

    try {
      await userService.deletar(usuario.id);

      // Limpa os dados da sessão
      authService.logout();

      // Limpa o estado do componente
      setUsuario(null);

      // Redireciona para o login
      navigate('/login');
    } catch (err) {
      // 409: a API não deixa excluir usuário com reservas e devolve o motivo
      alert(mensagemDaApi(err, 409) ?? 'Erro ao excluir a conta. Tente novamente.');
    }
  };


  if (!usuario) {
    return null;
  }

  return (
    <div className="flex flex-col justify-center items-center w-100 bg-white/20 p-4 rounded-4xl backdrop-blur-lg shadow-lg gap-4 m-2">
      {/* secao dados */}
      {!usuarioEditando && (
        <h1 className="text-l font-semibold">Dados do administrador</h1>
      )}

      {/* secao dados */}
      {!usuarioEditando && (
        <div className="w-full bg-white/50 p-5 rounded-2xl space-y-3 text-sm">
          <p>
            <strong className="">ID do Usuário:</strong> {usuario.id}
          </p>
          <p>
            <strong className="">Nome:</strong> {usuario.nome}
          </p>
          <p>
            <strong className="">E-mail:</strong> {usuario.email}
          </p>
        </div>
      )}

      {!usuarioEditando && (
        <div className="flex">
          <button type='button' className='rounded-full flex p-0.75 cursor-pointer bg-white/30 hover:bg-green-200 pl-1'
            onClick={() => handleAbrirEdicao(usuario)}
          >
            <PencilSquareIcon className="block h-5 w-5" aria-hidden="true" /> <p className="text-xs py-0.5 px-1">Editar</p>
          </button>
          <button type='button' onClick={handleDeletarUsuario} className='rounded-full p-0.75 cursor-pointer flex bg-white/30  hover:bg-red-200 ml-1'>
            <TrashIcon className="block h-5 w-5" aria-hidden="true" /> <p className="text-xs py-0.5 px-1">Excluir</p>
          </button>
          <button type='button' onClick={handleLogout} className='rounded-full flex p-0.75 cursor-pointer bg-white/30 hover:bg-yellow-200 ml-1'>
            <ArrowRightStartOnRectangleIcon className="block h-5 w-5" aria-hidden="true" /> <p className="text-xs py-0.5 px-1">Sair</p>
          </button>
        </div>
      )}

      {/* MODAL DE EDIÇÃO */}
      {usuarioEditando && (
        <div className=" p-6 rounded-2xl w-[90%] max-w-md flex flex-col gap-4 text-gray-800">
          <h2 className="text-l font-bold">Editar: {usuarioEditando.nome} </h2>
          <p className="text-l font-bold">ID: {usuarioEditando.id}</p>

          <form onSubmit={handleSalvarEdicao} className="flex flex-col gap-3">
            <InputItem
              title="Nome"
              tipo="text"
              tamanho='text-sm w-full'
              value={nomeEdit}
              onChange={(e) => setNomeEdit(e.target.value)}
            />

            <InputItem
              title="E-mail"
              tipo="email"
              tamanho='text-sm w-full'
              value={emailEdit}
              onChange={(e) => setEmailEdit(e.target.value)}
            />

            <InputItem
              title="Senha"
              tipo="password"
              bgColor="bg-sky-100/80"
              tamanho='text-sm w-full'
              value={senhaEdit}
              onChange={(e) => setSenhaEdit(e.target.value)}
            />

            <div className="flex gap-2 mt-4">

              <button type='submit' className='rounded-full flex p-0.75 cursor-pointer bg-white/30 hover:bg-green-200 pl-1'>
                <DocumentCheckIcon className="block h-5 w-5" aria-hidden="true" /> <p className="text-xs py-0.5 px-1">{salvando ? "Salvando..." : "Salvar"}</p>
              </button>

              <button type='button' onClick={() => setUsuarioEditando(null)} className='rounded-full flex p-0.75 cursor-pointer bg-white/30 hover:bg-red-200 pl-1'>
                <XCircleIcon className="block h-5 w-5" aria-hidden="true" /> <p className="text-xs py-0.5 px-1">Cancelar</p>
              </button>

            </div>
            {erroEdit && <p className="mt-2 text-sm text-center p-2 rounded-2xl border-2 border-red-700 text-red-700 bg-red-200">{erroEdit}</p>}
          </form>
        </div>
      )}

      {/* SEÇÃO BOTOES PAINEL */}
      <div className="w-full flex flex-col items-center gap-4">
        <h1 className="text-l font-semibold mt-8">Painel de Controle</h1>
        <div className="flex flex-wrap justify-center items-center gap-4 w-full bg-white/50 p-5 rounded-2xl not-open:text-sm">
          
          {/* RESERVAR QUADRA */}
          <div className="flex flex-col items-center gap-1">
            <button
              type="button"
              aria-label="Reservar quadra"
              className="rounded-full flex p-0.75 cursor-pointer bg-lime-400 hover:bg-lime-600"
              onClick={onReservarQuadra}
            >
              <img
                src={reservaQuadra}
                alt=""
                className="h-20 w-20 object-contain p-3"
              />
            </button>
            <span className="text-xs font-medium">Reservar quadra</span>
          </div>

          {/* CADASTRAR QUADRA */}
          <div className="flex flex-col items-center gap-1">
            <button
              type="button"
              aria-label="Cadastrar quadra"
              className="rounded-full flex p-0.75 cursor-pointer bg-blue-400 hover:bg-blue-500"
              onClick={onCadastrarQuadra}
            >
              <img
                src={cadastraQuadra}
                alt=""
                className="h-20 w-20 object-contain p-3"
              />
            </button>
            <span className="text-xs font-medium">Cadastrar quadra</span>
          </div>

          {/* LISTAr QUADRA */}
          <div className="flex flex-col items-center gap-1">
            <button
              type="button"
              aria-label="Listar quadras"
              className="rounded-full flex p-0.75 cursor-pointer bg-lime-400 hover:bg-lime-500"
              onClick={onListaQuadras}
            >
              <img
                src={listaQuadras}
                alt=""
                className="h-20 w-20 object-contain p-4"
              />
            </button>
            <span className="text-xs font-medium">Listar quadras</span>
          </div>

          {/* CADASTRAR USUÁRIO */}
          <div className="flex flex-col items-center gap-1">
            <button
              type="button"
              aria-label="Cadastrar usuário"
              className="rounded-full flex p-0.75 cursor-pointer bg-blue-400 hover:bg-blue-500"
              onClick={onCadastrarUsuario}
            >
              <img
                src={cadastrarUsuario}
                alt=""
                className="h-20 w-20 object-contain p-3"
              />
            </button>
            <span className="text-xs font-medium">Cadastrar usuário</span>
          </div>

          {/* LISTAR USUÁRIOS */}
          <div className="flex flex-col items-center gap-1">
            <button
              type="button"
              aria-label="Listar usuários"
              className="rounded-full flex p-0.75 cursor-pointer bg-lime-400 hover:bg-lime-500"
              onClick={onListaUsuarios}
            >
              <img
                src={listaUsuarios}
                alt=""
                className="h-20 w-20 object-contain p-4"
              />
            </button>
            <span className="text-xs font-medium">Listar usuários</span>
          </div>


        </div>
      </div>

      
    </div>
  );
};

export default CardAdmin;