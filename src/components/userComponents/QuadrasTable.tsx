
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, mensagemDaApi } from '../../services/api';
import { quadraService } from '../../services/quadraService';

import { TrashIcon, PencilSquareIcon, DocumentCheckIcon, XCircleIcon } from '@heroicons/react/24/outline';

import InputItem from '../uiComponents/InputItem';

interface Quadra {
    oid: number;
    nome: string;
    horFuncionamentoInicio: number;
    horFuncionamentoFim: number;
    vlrQuadra: number;
    datCriacao: string;
    datAlteracao?: string | null;
}

export const QuadrasTable: React.FC = () => {
    const navigate = useNavigate();

    const [quadras, setQuadras] = useState<Quadra[]>([]);
    const [erro, setErro] = useState('');
    const [carregando, setCarregando] = useState(true);
    const [excluindoId, setExcluindoId] = useState<number | null>(null);

    // Estados para controlar a edição
    const [quadraEditando, setQuadraEditando] = useState<Quadra | null>(null);
    const [nomeEdit, setNomeEdit] = useState('');
    const [inicioEdit, setInicioEdit] = useState('');
    const [fimEdit, setFimEdit] = useState('');
    const [valorEdit, setValorEdit] = useState('');
    const [salvando, setSalvando] = useState(false);

    // Busca todas as quadras
    useEffect(() => {
        const tokenStorage = localStorage.getItem('@BeachGroup:token');

        if (!tokenStorage) {
            navigate('/login');
            return;
        }

        const buscarQuadras = async () => {
            try {
                const response = await api.get<Quadra[]>('/quadras');
                setQuadras(response.data);
            } catch {
                setErro('Erro ao carregar a lista de quadras.');
            } finally {
                setCarregando(false);
            }
        };

        buscarQuadras();
    }, [navigate]);

    // Exclui uma quadra
    const handleDeletarQuadra = async (id: number) => {
        const confirmar = window.confirm(
            'Tem certeza que deseja excluir esta quadra?'
        );

        if (!confirmar) return;

        setExcluindoId(id);
        setErro('');

        try {
            await api.delete(`/quadras/${id}`);

            setQuadras((prev) =>
                prev.filter((quadra) => quadra.oid !== id)
            );
        } catch (err) {
            // 409: a API não deixa excluir quadra com reservas e devolve o motivo
            setErro(mensagemDaApi(err, 409) ?? 'Erro ao excluir a quadra. Verifique se ela possui reservas vinculadas.');
        } finally {
            setExcluindoId(null);
        }
    };

    // Abre o formulário de edição preenchido com os dados da quadra
    const handleAbrirEdicao = (q: Quadra) => {
        setErro('');
        setQuadraEditando(q);
        setNomeEdit(q.nome);
        setInicioEdit(String(q.horFuncionamentoInicio));
        setFimEdit(String(q.horFuncionamentoFim));
        setValorEdit(String(q.vlrQuadra));
    };

    // Salva a alteração da quadra
    const handleSalvarEdicao = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!quadraEditando) return;

        setSalvando(true);
        setErro('');
        try {
            const quadraAtualizada = await quadraService.atualizar(quadraEditando.oid, {
                nome: nomeEdit,
                horFuncionamentoInicio: Number(inicioEdit),
                horFuncionamentoFim: Number(fimEdit),
                vlrQuadra: Number(valorEdit),
            });

            // Atualiza a lista na tela sem recarregar a página
            setQuadras((prev) =>
                prev.map((item) => (item.oid === quadraEditando.oid ? quadraAtualizada : item))
            );
            setQuadraEditando(null);
        } catch {
            setErro('Erro ao atualizar a quadra.');
        } finally {
            setSalvando(false);
        }
    };

    // Formata o valor para moeda brasileira
    const formatarValor = (valor: number) =>
        valor.toLocaleString('pt-BR', {
            style: 'currency',
            currency: 'BRL',
        });

    // Formata a hora, por exemplo: 8 -> 08:00
    const formatarHora = (hora: number) =>
        `${String(hora).padStart(2, '0')}:00`;

    return (
        <div className="flex flex-col justify-center items-center w-fit bg-white/20 p-4 rounded-4xl backdrop-blur-lg shadow-lg gap-6 m-1">

            <h1 className="text-l font-semibold">
                {quadraEditando ? `Editar: ${quadraEditando.nome}` : 'Lista de quadras'}
            </h1>

            <div className="w-full rounded-2xl text-sm overflow-x-auto">

                {erro && (
                    <p className="text-red-600 font-semibold mb-3">
                        {erro}
                    </p>
                )}

                {quadraEditando ? (
                    /* FORMULÁRIO DE EDIÇÃO */
                    <form onSubmit={handleSalvarEdicao} className="flex flex-col gap-3 text-gray-800">
                        <p className="font-bold">ID: {quadraEditando.oid}</p>

                        <InputItem
                            title="Nome da Quadra"
                            tipo="text"
                            bgColor="bg-sky-100/80"
                            tamanho='text-sm w-full'
                            value={nomeEdit}
                            onChange={(e) => setNomeEdit(e.target.value)}
                        />

                        <InputItem
                            title="Início do Funcionamento (Hora)"
                            tipo="number"
                            bgColor="bg-sky-100/80"
                            tamanho='text-sm w-full'
                            value={inicioEdit}
                            onChange={(e) => setInicioEdit(e.target.value)}
                        />

                        <InputItem
                            title="Fim do Funcionamento (Hora)"
                            tipo="number"
                            bgColor="bg-sky-100/80"
                            tamanho='text-sm w-full'
                            value={fimEdit}
                            onChange={(e) => setFimEdit(e.target.value)}
                        />

                        <InputItem
                            title="Valor da Quadra (R$)"
                            tipo="number"
                            step="0.01"
                            bgColor="bg-sky-100/80"
                            tamanho='text-sm w-full'
                            value={valorEdit}
                            onChange={(e) => setValorEdit(e.target.value)}
                        />

                        <div className="flex gap-2 mt-4">
                            <button type='submit' disabled={salvando} className='rounded-full flex p-0.75 cursor-pointer bg-white/30 hover:bg-white/50 pl-1 disabled:opacity-50'>
                                <DocumentCheckIcon className="block h-5 w-5" aria-hidden="true" /> <p className="text-xs py-0.5 px-1">{salvando ? "Salvando..." : "Salvar"}</p>
                            </button>
                            <button type='button' onClick={() => setQuadraEditando(null)} className='rounded-full flex p-0.75 cursor-pointer bg-white/30 hover:bg-white/50 pl-1'>
                                <XCircleIcon className="block h-5 w-5" aria-hidden="true" /> <p className="text-xs py-0.5 px-1">Cancelar</p>
                            </button>
                        </div>
                    </form>
                ) : carregando ? (
                    <p>Carregando quadras...</p>
                ) : quadras.length === 0 ? (
                    <p>Nenhuma quadra cadastrada.</p>
                ) : (
                    <table className="p-1 border-separate border-spacing-1">
                        <thead>
                            <tr className="text-left">
                                <th className="">ID</th>
                                <th className="">Nome</th>
                                <th className="">Abertura</th>
                                <th className="">Fechamento</th>
                                <th className="">Valor</th>
                                <th className="">Ações</th>
                            </tr>
                        </thead>

                        <tbody>
                            {quadras.map((quadra) => (
                                <tr key={quadra.oid}>
                                    <td className="bg-white/20 px-3">
                                        {quadra.oid}
                                    </td>

                                    <td className="bg-white/20 p-1">
                                        {quadra.nome}
                                    </td>

                                    <td className="bg-white/20 p-1">
                                        {formatarHora(
                                            quadra.horFuncionamentoInicio
                                        )}
                                    </td>

                                    <td className="bg-white/20 p-1">
                                        {formatarHora(
                                            quadra.horFuncionamentoFim
                                        )}
                                    </td>

                                    <td className="bg-white/20 p-1">
                                        {formatarValor(quadra.vlrQuadra)}
                                    </td>

                                    <td className="bg-white/20 p-1 flex justify-center items-center">
                                        <button type="button" className='rounded-full p-0.75 cursor-pointer bg-white/30 hover:bg-green-200 pl-1'
                                            onClick={() => handleAbrirEdicao(quadra)}
                                            title="Editar quadra"
                                        >
                                            <PencilSquareIcon className="block h-5 w-5" aria-hidden="true" />
                                        </button>
                                        <button
                                            type="button"
                                            disabled={excluindoId === quadra.oid}
                                            onClick={() =>
                                                handleDeletarQuadra(quadra.oid)
                                            }
                                            title="Excluir quadra"
                                            className="rounded-full p-1 cursor-pointer bg-white/30 hover:bg-red-200 disabled:opacity-50 mx-1"
                                        >
                                            <TrashIcon
                                                className="h-5 w-5"
                                                aria-hidden="true"
                                            />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
};

export default QuadrasTable;
