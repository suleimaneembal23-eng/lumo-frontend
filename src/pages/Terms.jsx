import React, { useContext } from "react";
import { BookOpen, CheckCircle, AlertTriangle, ShieldCheck, HelpCircle } from "lucide-react";
import { SettingsContext } from "../context/SettingsContext";

const Terms = () => {
    const { settings } = useContext(SettingsContext);
    const siteName = settings?.siteName || "LumoBissau";

    return (
        <div className="max-w-4xl mx-auto px-3 sm:px-6 py-6 sm:py-10">
            <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-100 shadow-sm space-y-8">
                {/* Header */}
                <div className="text-center border-b border-slate-100 pb-8">
                    <div className="w-16 h-16 rounded-2xl bg-purple-100 text-purple-600 flex items-center justify-center mx-auto mb-4">
                        <BookOpen size={32} />
                    </div>
                    <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">Termos e Condições</h1>
                    <p className="text-xs sm:text-sm text-slate-500 mt-2">
                        Última atualização: {new Date().toLocaleDateString("pt-PT")}
                    </p>
                </div>

                {/* Content Sections */}
                <div className="space-y-6 text-xs sm:text-sm text-slate-600 leading-relaxed">
                    <section className="space-y-2">
                        <h2 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2">
                            <CheckCircle size={18} className="text-purple-600 flex-shrink-0" />
                            1. Introdução e Aceitação
                        </h2>
                        <p>
                            Bem-vindo à {siteName}. Ao aceder e utilizar o nosso website e plataforma de compras online, concorda em cumprir e ficar vinculado aos seguintes Termos e Condições de Uso. Caso não concorde com qualquer uma das cláusulas, pedimos que cesse a utilização do serviço.
                        </p>
                    </section>

                    <section className="space-y-2">
                        <h2 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2">
                            <CheckCircle size={18} className="text-purple-600 flex-shrink-0" />
                            2. Condições Gerais e Encomendas
                        </h2>
                        <p>
                            A {siteName} atua como marketplace e loja online garantindo a intermediação segura entre clientes e lojas verificadas. Todas as compras estão sujeitas à confirmação de stock e à validação do respetivo pagamento (Orange Money, transferência bancária ou outros meios disponibilizados).
                        </p>
                    </section>

                    <section className="space-y-2">
                        <h2 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2">
                            <CheckCircle size={18} className="text-purple-600 flex-shrink-0" />
                            3. Preços e Pagamentos
                        </h2>
                        <p>
                            Os preços apresentados são indicados na moeda oficial (FCFA / XOF) e incluem as taxas aplicáveis. Reservamo-nos o direito de corrigir eventuais lapsos de digitação ou ajustar preços sem aviso prévio antes da validação do pedido.
                        </p>
                    </section>

                    <section className="space-y-2">
                        <h2 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2">
                            <ShieldCheck size={18} className="text-purple-600 flex-shrink-0" />
                            4. Propriedade Intelectual e Contas
                        </h2>
                        <p>
                            Todo o conteúdo visual, logotipo, marcas registadas e software da plataforma pertencem à {siteName}. O utilizador é responsável por manter a confidencialidade da sua conta e palavra-passe.
                        </p>
                    </section>

                    <section className="space-y-2">
                        <h2 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2">
                            <HelpCircle size={18} className="text-purple-600 flex-shrink-0" />
                            5. Apoio e Resolução de Conflitos
                        </h2>
                        <p>
                            Para qualquer esclarecimento sobre os presentes termos, por favor entre em contacto com a nossa equipa de apoio através do email {settings?.contactEmail || "suporte@lumobissau.com"} ou WhatsApp oficial.
                        </p>
                    </section>
                </div>
            </div>
        </div>
    );
};

export default Terms;
