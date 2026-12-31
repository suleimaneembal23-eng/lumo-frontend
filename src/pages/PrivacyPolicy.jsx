import React, { useContext } from "react";
import { Shield, Lock, Eye, Database, CheckCircle } from "lucide-react";
import { SettingsContext } from "../context/SettingsContext";

const PrivacyPolicy = () => {
    const { settings } = useContext(SettingsContext);
    const siteName = settings?.siteName || "LumoBissau";

    return (
        <div className="max-w-4xl mx-auto px-3 sm:px-6 py-6 sm:py-10">
            <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-100 shadow-sm space-y-8">
                {/* Header */}
                <div className="text-center border-b border-slate-100 pb-8">
                    <div className="w-16 h-16 rounded-2xl bg-purple-100 text-purple-600 flex items-center justify-center mx-auto mb-4">
                        <Shield size={32} />
                    </div>
                    <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">Política de Privacidade</h1>
                    <p className="text-xs sm:text-sm text-slate-500 mt-2">
                        A sua segurança e privacidade são a nossa maior prioridade
                    </p>
                </div>

                <div className="space-y-6 text-xs sm:text-sm text-slate-600 leading-relaxed">
                    <section className="space-y-2">
                        <h2 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2">
                            <Lock size={18} className="text-purple-600 flex-shrink-0" />
                            1. Informações que Recolhemos
                        </h2>
                        <p>
                            Recolhemos dados essenciais para o processamento das suas encomendas, tais como o seu nome, endereço de entrega, contacto telefónico e email. Informações confidenciais de pagamento são processadas com encriptação avançada e nunca são armazenadas diretamente nos nossos servidores.
                        </p>
                    </section>

                    <section className="space-y-2">
                        <h2 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2">
                            <Eye size={18} className="text-purple-600 flex-shrink-0" />
                            2. Utilização dos Seus Dados
                        </h2>
                        <p>
                            Os seus dados são utilizados estritamente para:
                        </p>
                        <ul className="list-disc pl-5 space-y-1 text-slate-700">
                            <li>Processamento, validação e expedição de pedidos;</li>
                            <li>Comunicação de atualizações de envio e comprovativos de pagamento via WhatsApp/Email;</li>
                            <li>Melhoria contínua da navegação e combate a fraudes;</li>
                            <li>Envio de novidades e promoções, apenas quando autorizado por si.</li>
                        </ul>
                    </section>

                    <section className="space-y-2">
                        <h2 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2">
                            <Database size={18} className="text-purple-600 flex-shrink-0" />
                            3. Cookies e Segurança
                        </h2>
                        <p>
                            Utilizamos cookies funcionais para manter o seu carrinho de compras ativo e memorizar as suas preferências. Nunca vendemos nem partilhamos os seus dados pessoais com terceiros não autorizados.
                        </p>
                    </section>

                    <section className="space-y-2">
                        <h2 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2">
                            <CheckCircle size={18} className="text-purple-600 flex-shrink-0" />
                            4. Os Seus Direitos
                        </h2>
                        <p>
                            Poderá a qualquer altura solicitar a retificação ou eliminação dos seus dados registados na {siteName}. Para isso, aceda à área "Meu Perfil" ou envie-nos um pedido para {settings?.contactEmail || "suporte@lumobissau.com"}.
                        </p>
                    </section>
                </div>
            </div>
        </div>
    );
};

export default PrivacyPolicy;
