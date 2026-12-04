import React, { useState, useEffect } from 'react';
import { reservaService, type CriarReservaRequest, type Reserva } from '../../services/reservaService';
import { quadraService, type Quadra } from '../../services/quadraService';
import Button from '../uiComponents/Button';
import InputItem from '../uiComponents/InputItem';
import { getUsuarioLogado } from '../../services/authService';

// Data de hoje no fuso do navegador, no formato do input date (yyyy-mm-dd).
// toISOString() usa UTC e, depois das 21h no Brasil, já retornaria o dia seguinte.
const dataHojeLocal = () => {
    const hoje = new Date();
    const mes = String(hoje.getMonth() + 1).padStart(2, '0');
    const dia = String(hoje.getDate()).padStart(2, '0');
    return `${hoje.getFullYear()}-${mes}-${dia}`;
};

type ReservaQuadraUserProps = {
    usuarioId?: number;
    onReservaQuadra?: () => void;
};

const ReservaQuadraUser = ({ usuarioId = 0, onReservaQuadra }: ReservaQuadraUserProps) => {
    const [quadras, setQuadras] = useState<Quadra[]>([]);
    const [quadraId, setQuadraId] = useState<number>(0);
    const [data, setData] = useState<string>(dataHojeLocal());
    const [horarioSelecionado, setHorarioSelecionado] = useState<number | null>(null);
    const [horariosOcupados, setHorariosOcupados] = useState<number[]>([]);
    const [valorQuadra, setValorQuadra] = useState<number>(0);

    const [cadastrando, setCadastrando] = useState(false);
    const [erro, setErro] = useState('');
    const [sucesso, setSucesso] = useState('');

    // Horários das 6h às 23h, limitados ao funcionamento da quadra selecionada
    // (mesma regra da API: início >= abertura e início < fechamento)
    const quadraSelecionada = quadras.find(q => q.oid === quadraId);
    const slotsHorarios = Array.from({ length: 18 }, (_, i) => i + 6).filter(hora => {
        if (!quadraSelecionada) return true;
        const inicio = quadraSelecionada.horFuncionamentoInicio;
        const fim = quadraSelecionada.horFuncionamentoFim;
        if (inicio === fim) return true;
        if (inicio < fim) return hora >= inicio && hora < fim;
        return hora >= inicio || hora < fim; // funciona virando a madrugada
    });

    // Horários de hoje que já passaram não podem ser reservados
    const horaJaPassou = (hora: number) =>
        data === dataHojeLocal() && hora <= new Date().getHours();

    // ID do usuário logado: vem da página ou, se não vier, do localStorage salvo no login
    const obterIdUsuario = (): number => usuarioId || getUsuarioLogado()?.id || 0;

    // Carrega quadras
    useEffect(() => {
        const carregarQuadras = async () => {
            try {
                const lista = await quadraService.listar();
                setQuadras(lista);
                if (lista.length > 0) {
                    setQuadraId(lista[0].oid);
                    setValorQuadra(lista[0].vlrQuadra);
                }
            } catch (err) {
                console.error('Erro ao buscar quadras:', err);
            }
        };
        carregarQuadras();
    }, []);

    // Atualiza valor ao trocar quadra
    const handleQuadraChange = (id: number) => {
        setQuadraId(id);
        const q = quadras.find(item => item.oid === id);
        if (q) setValorQuadra(q.vlrQuadra);
    };

    // Carrega horários ocupados
    useEffect(() => {
        const carregarHorariosOcupados = async () => {
            if (!quadraId || !data) return;
            try {
                const reservas: Reserva[] = await reservaService.listar();
                const ocupados = reservas
                    .filter(r => r.oidQuadra === quadraId && r.datReserva.startsWith(data))
                    .map(r => r.horInicio);

                setHorariosOcupados(ocupados);
            } catch (err) {
                console.error('Erro ao verificar horários ocupados:', err);
            }
        };

        carregarHorariosOcupados();
        setHorarioSelecionado(null);
    }, [data, quadraId]);

    // Submete a reserva
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setErro('');
        setSucesso('');

        if (horarioSelecionado === null) {
            setErro('Selecione um horário disponível.');
            return;
        }

        const idReal = obterIdUsuario();

        if (!idReal || idReal === 0) {
            setErro('Erro: ID do usuário não identificado. Faça login novamente.');
            return;
        }

        const payload: CriarReservaRequest = {
            oidUsuario: idReal,
            oidQuadra: quadraId,
            datReserva: data,
            horInicio: horarioSelecionado,
            vlrReserva: valorQuadra
        };

        setCadastrando(true);

        try {
            await reservaService.criar(payload);
            setSucesso('Reserva realizada com sucesso!');
            setHorariosOcupados(prev => [...prev, horarioSelecionado]);
            setHorarioSelecionado(null);

            if (onReservaQuadra) {
                onReservaQuadra();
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
                <h1 className="text-l font-semibold">Reservar Quadra</h1>

                <div className="text-sm flex flex-col">
                    {/* Seleção de Quadra */}
                    <div className="flex flex-col gap-1">
                        <label className="">Quadra</label>
                        <select
                            value={quadraId}
                            onChange={e => handleQuadraChange(Number(e.target.value))}
                            className="w-full p-2 bg-white/50 border border-black/10 rounded-full text-sm outline-none focus:ring-2 focus:ring-blue-400"
                        >
                            {quadras.map(q => (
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
                        <label className="">
                            Horários Disponíveis
                            {quadraSelecionada && ` (${quadraSelecionada.horFuncionamentoInicio}h às ${quadraSelecionada.horFuncionamentoFim}h)`}
                        </label>
                        <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                            {slotsHorarios.map(hora => {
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

                    <div className="flex justify-center mt-2">
                        <Button
                            title={cadastrando ? "Reservando..." : `Confirmar Reserva ${horarioSelecionado !== null ? `(${horarioSelecionado}:00h)` : ''}`}
                            tamanho="w-[265px] md:w-[245px]"
                            tipo="submit"
                        />
                    </div>
                </div>
                {erro && <p style={{ color: 'red' }} className="mt-2 text-sm text-center p-2 rounded-2xl border-2 border-red-700 text-red-700 bg-red-200">{erro}</p>}
                {sucesso && <p style={{ color: 'green' }} className="mt-2 text-sm text-center p-2 rounded-2xl border-2 border-green-700 text-green-700 bg-green-200">{sucesso}</p>}
            </form>


        </div>
    );
};

export default ReservaQuadraUser;