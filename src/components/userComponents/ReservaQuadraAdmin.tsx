import React, { useState, useEffect } from 'react';
import { reservaService, type CriarReservaRequest, type Reserva } from '../../services/reservaService';
import { quadraService, type Quadra } from '../../services/quadraService';
import { userService, type Usuario } from '../../services/userService';
import Button from '../uiComponents/Button';
import InputItem from '../uiComponents/InputItem';

// Formata a data local no padrão yyyy-mm-dd
const dataHojeLocal = () => {
    const hoje = new Date();
    const mes = String(hoje.getMonth() + 1).padStart(2, '0');
    const dia = String(hoje.getDate()).padStart(2, '0');
    return `${hoje.getFullYear()}-${mes}-${dia}`;
};

type ReservaQuadraAdminProps = {
    onReservaCriada?: () => void;
};

const ReservaQuadraAdmin = ({ onReservaCriada }: ReservaQuadraAdminProps) => {
    const [usuarios, setUsuarios] = useState<Usuario[]>([]);
    const [usuarioId, setUsuarioId] = useState<number>(0);

    const [quadras, setQuadras] = useState<Quadra[]>([]);
    const [quadraId, setQuadraId] = useState<number>(0);

    const [data, setData] = useState<string>(dataHojeLocal());
    const [horarioSelecionado, setHorarioSelecionado] = useState<number | null>(null);
    const [horariosOcupados, setHorariosOcupados] = useState<number[]>([]);
    const [valorQuadra, setValorQuadra] = useState<number>(0);

    const [cadastrando, setCadastrando] = useState(false);
    const [erro, setErro] = useState('');
    const [sucesso, setSucesso] = useState('');

    // Carrega os usuários e as quadras ao montar o componente
    useEffect(() => {
        const carregarDados = async () => {
            try {
                const [listaUsuarios, listaQuadras] = await Promise.all([
                    userService.listar(),
                    quadraService.listar(),
                ]);

                const arrUsuarios = Array.isArray(listaUsuarios) ? listaUsuarios : [];
                setUsuarios(arrUsuarios);
                if (arrUsuarios.length > 0) {
                    setUsuarioId(arrUsuarios[0].id);
                }

                const arrQuadras = Array.isArray(listaQuadras) ? listaQuadras : [];
                setQuadras(arrQuadras);
                if (arrQuadras.length > 0) {
                    setQuadraId(arrQuadras[0].oid);
                    setValorQuadra(arrQuadras[0].vlrQuadra);
                }
            } catch (err) {
                console.error('Erro ao carregar dados:', err);
                setErro('Erro ao carregar a lista de usuários ou quadras.');
            }
        };
        carregarDados();
    }, []);

    // Atualiza valor ao selecionar outra quadra
    const handleQuadraChange = (id: number) => {
        setQuadraId(id);
        const q = quadras.find((item) => item.oid === id);
        if (q) setValorQuadra(q.vlrQuadra);
    };

    // Regras de horários de funcionamento da quadra
    const quadraSelecionada = quadras.find((q) => q.oid === quadraId);

    const slotsHorarios = Array.from({ length: 18 }, (_, i) => i + 6).filter((hora) => {
        if (!quadraSelecionada) return true;
        const inicio = quadraSelecionada.horFuncionamentoInicio;
        const fim = quadraSelecionada.horFuncionamentoFim;
        if (inicio === fim) return true;
        if (inicio < fim) return hora >= inicio && hora < fim;
        return hora >= inicio || hora < fim;
    });

    const horaJaPassou = (hora: number) =>
        data === dataHojeLocal() && hora <= new Date().getHours();

    // Carrega os horários ocupados para a quadra e data selecionadas
    useEffect(() => {
        const carregarHorariosOcupados = async () => {
            if (!quadraId || !data) return;
            try {
                const reservasData = await reservaService.listar();
                const listaReservas: Reserva[] = Array.isArray(reservasData) ? reservasData : [];

                const ocupados = listaReservas
                    .filter((r) => r.oidQuadra === quadraId && r.datReserva.startsWith(data))
                    .map((r) => r.horInicio);

                setHorariosOcupados(ocupados);
            } catch (err) {
                console.error('Erro ao verificar horários ocupados:', err);
            }
        };
        carregarHorariosOcupados();
        setHorarioSelecionado(null);
    }, [data, quadraId]);

    // Submissão da reserva
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setErro('');
        setSucesso('');

        if (!usuarioId || usuarioId === 0) {
            setErro('Selecione um usuário válido.');
            return;
        }

        if (horarioSelecionado === null) {
            setErro('Selecione um horário disponível.');
            return;
        }

        const payload: CriarReservaRequest = {
            oidUsuario: usuarioId,
            oidQuadra: quadraId,
            datReserva: data,
            horInicio: horarioSelecionado,
            vlrReserva: valorQuadra,
        };

        setCadastrando(true);
        try {
            await reservaService.criar(payload);
            setSucesso('Reserva realizada com sucesso!');
            setHorariosOcupados((prev) => [...prev, horarioSelecionado]);
            setHorarioSelecionado(null);

            if (onReservaCriada) {
                onReservaCriada();
            }
        } catch (err: any) {
            const erroMsg = err?.response?.data || 'Erro ao realizar a reserva.';
            setErro(typeof erroMsg === 'string' ? erroMsg : 'Erro ao realizar a reserva.');
        } finally {
            setCadastrando(false);
        }
    };

    return (
        <div className="flex flex-col justify-center items-center w-100 bg-white/20 py-8 px-2 rounded-4xl backdrop-blur-lg shadow-lg gap-4 m-2">
            <form onSubmit={handleSubmit} className="w-[90%]">
                <h1 className="text-l font-semibold mb-2">Reservar Quadra</h1>

                <div className="text-sm flex flex-col gap-3">
                    {/* Seleção do Usuário destinatário */}
                    <div className="flex flex-col gap-1">
                        <label className="font-medium">Selecione o Usuário</label>
                        <select
                            value={usuarioId}
                            onChange={(e) => setUsuarioId(Number(e.target.value))}
                            className="w-full p-2 bg-white/50 border border-black/10 rounded-full text-sm outline-none focus:ring-2 focus:ring-blue-400"
                        >
                            {usuarios.map((u) => (
                                <option key={u.id} value={u.id}>
                                    {u.nome} ({u.email})
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Seleção da Quadra */}
                    <div className="flex flex-col gap-1">
                        <label className="font-medium">Quadra</label>
                        <select
                            value={quadraId}
                            onChange={(e) => handleQuadraChange(Number(e.target.value))}
                            className="w-full p-2 bg-white/50 border border-black/10 rounded-full text-sm outline-none focus:ring-2 focus:ring-blue-400"
                        >
                            {quadras.map((q) => (
                                <option key={q.oid} value={q.oid}>
                                    {q.nome} - R$ {q.vlrQuadra.toFixed(2)}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Seleção de Data */}
                    <InputItem
                        title="Data da Reserva"
                        tipo="date"
                        min={dataHojeLocal()}
                        value={data}
                        onChange={(e) => setData(e.target.value)}
                    />

                    {/* Seletor Visual de Horários */}
                    <div className="flex flex-col gap-1">
                        <label className="font-medium">
                            Horários Disponíveis
                            {quadraSelecionada &&
                                ` (${quadraSelecionada.horFuncionamentoInicio}h às ${quadraSelecionada.horFuncionamentoFim}h)`}
                        </label>
                        <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                            {slotsHorarios.map((hora) => {
                                const isOcupado = horariosOcupados.includes(hora) || horaJaPassou(hora);
                                const isSelecionado = horarioSelecionado === hora;

                                return (
                                    <button
                                        key={hora}
                                        type="button"
                                        disabled={isOcupado}
                                        onClick={() => setHorarioSelecionado(hora)}
                                        className={`py-2 rounded-xl text-xs font-bold transition-all ${isOcupado
                                                ? 'bg-gray-100/50 text-gray-400 cursor-not-allowed line-through'
                                                : isSelecionado
                                                    ? 'bg-lime-400 text-gray-950 ring-2 ring-lime-600 scale-105'
                                                    : 'bg-white/40 text-gray-700 border hover:bg-blue-300 cursor-pointer'
                                            }`}
                                    >
                                        {hora}:00
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Botão de Envio */}
                    <div className="flex justify-center mt-2">
                        <Button
                            title={
                                cadastrando
                                    ? 'Reservando...'
                                    : `Confirmar Reserva ${horarioSelecionado !== null ? `(${horarioSelecionado}:00h)` : ''
                                    }`
                            }
                            tamanho="w-[265px] md:w-[245px]"
                            tipo="submit"
                        />
                    </div>
                </div>

                {/* Mensagens de Feedback */}
                {erro && (
                    <p className="mt-2 text-sm text-center p-2 rounded-2xl border-2 border-red-700 text-red-700 bg-red-200">
                        {erro}
                    </p>
                )}
                {sucesso && (
                    <p className="mt-2 text-sm text-center p-2 rounded-2xl border-2 border-green-700 text-green-700 bg-green-200">
                        {sucesso}
                    </p>
                )}
            </form>
        </div>
    );
};
export default ReservaQuadraAdmin;