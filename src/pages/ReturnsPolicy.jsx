import React, { useContext } from "react";
import { RotateCcw, Clock, CheckCircle, ShieldAlert, HeartHandshake } from "lucide-react";
import { SettingsContext } from "../context/SettingsContext";

const ReturnsPolicy = () => {
    const { settings } = useContext(SettingsContext);
    const siteName = settings?.siteName || "LumoBissau";
    const returnDays = settings?.returnPolicyDays || 30;

    return (
        <div className="max-w-4xl mx-auto px-3 sm:px-6 py-6 sm:py-10">
            <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-100 shadow-sm space-y-8">
                {/* Header */}
                <div className="text-center border-b border-slate-100 pb-8">
                    <div className="w-16 h-16 rounded-2xl bg-purple-100 text-purple-600 flex items-center justify-center mx-auto mb-4">
                        <RotateCcw size={32} />
                    </div>
                    <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">Política de Devoluções</h1>
                    <p className="text-xs sm:text-sm text-slate-500 mt-2">
                        Garantia de satisfação de {returnDays} dias para trocas e devoluções
                    </p>
                </div>

                <div className="space-y-6 text-xs sm:text-sm text-slate-600 leading-relaxed">
                    <section className="space-y-2">
                        <h2 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2">
                            <Clock size={18} className="text-purple-600 flex-shrink-0" />
                            1. Prazo para Devolução ou Troca de Tamanho
                        </h2>
                        <p>
                            Pode solicitar a troca ou devolução de qualquer artigo no prazo de <strong>{returnDays} dias corridos</strong> a partir da data de receção da encomenda.
                        </p>
                    </section>

                    <section className="space-y-2">
                        <h2 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2">
                            <CheckCircle size={18} className="text-purple-600 flex-shrink-0" />
                            2. Condições dos Artigos
                        </h2>
                        <p>
                            Para ser elegível para devolução, a camisa ou artigo deve estar:
                        </p>
                        <ul className="list-disc pl-5 space-y-1 text-slate-700">
                            <li>Sem sinais de uso, lavagem ou odores;</li>
                            <li>Com as etiquetas originais afixadas e na embalagem original;</li>
                            <li>Acompanhado do comprovativo de compra ou número da encomenda.</li>
                        </ul>
                    </section>

                    <section className="space-y-2">
                        <h2 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2">
                            <ShieldAlert size={18} className="text-purple-600 flex-shrink-0" />
                            3. Produtos Personalizados
                        </h2>
                        <p>
                            Camisas com personalização exclusiva (nome e número impressos a pedido) apenas podem ser devolvidas ou trocadas em caso de defeito de fabrico ou erro de impressão atribuível ao vendedor.
                        </p>
                    </section>

                    <section className="space-y-2">
                        <h2 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2">
                            <HeartHandshake size={18} className="text-purple-600 flex-shrink-0" />
                            4. Como Solicitar
                        </h2>
                        <p>
                            Basta aceder a <strong>Meus Pedidos</strong> ou contactar a nossa equipa através do WhatsApp oficial indicando o número do pedido. Ajudaremos com todo o processo de troca ou reembolso do valor pago.
                        </p>
                    </section>
                </div>
            </div>
        </div>
    );
};

export default ReturnsPolicy;
