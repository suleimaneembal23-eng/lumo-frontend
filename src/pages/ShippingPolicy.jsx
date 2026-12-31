import React, { useContext } from "react";
import { Truck, Clock, MapPin, PackageCheck, AlertCircle } from "lucide-react";
import { SettingsContext } from "../context/SettingsContext";

const ShippingPolicy = () => {
    const { settings } = useContext(SettingsContext);
    const siteName = settings?.siteName || "Lumo";

    return (
        <div className="max-w-4xl mx-auto px-3 sm:px-6 py-6 sm:py-10">
            <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-100 shadow-sm space-y-8">
                {/* Header */}
                <div className="text-center border-b border-slate-100 pb-8">
                    <div className="w-16 h-16 rounded-2xl bg-purple-100 text-purple-600 flex items-center justify-center mx-auto mb-4">
                        <Truck size={32} />
                    </div>
                    <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">Política de Envios</h1>
                    <p className="text-xs sm:text-sm text-slate-500 mt-2">
                        Prazos, modalidades de entrega e levantamento no local
                    </p>
                </div>

                <div className="space-y-6 text-xs sm:text-sm text-slate-600 leading-relaxed">
                    <section className="space-y-2">
                        <h2 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2">
                            <Clock size={18} className="text-purple-600 flex-shrink-0" />
                            1. Prazos de Processamento e Entrega
                        </h2>
                        <p>
                            Como a {siteName} reúne várias lojas parceiras, <strong>o prazo de processamento e entrega varia consoante cada vendedor</strong> e a sua localização. O prazo estimado específico de cada loja é apresentado no Checkout e no rastreamento individual de cada pacote.
                        </p>
                    </section>

                    <section className="space-y-2">
                        <h2 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2">
                            <MapPin size={18} className="text-purple-600 flex-shrink-0" />
                            2. Zonas de Entrega e Levantamento em Loja
                        </h2>
                        <p>
                            Entregamos em todo o território de <strong>Portugal Continental e Ilhas</strong> (CTT Expresso, InPost, DPD ou entrega direta) . Além disso, muitos vendedores disponibilizam <strong>Levantamento em Mão / Estabelecimento</strong> sem qualquer taxa de envio acrescida.
                        </p>
                    </section>

                    <section className="space-y-2">
                        <h2 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2">
                            <PackageCheck size={18} className="text-purple-600 flex-shrink-0" />
                            3. Rastreamento e Receção
                        </h2>
                        <p>
                            Poderá acompanhar cada etapa do seu pedido na secção <strong>"Rastrear Pedido"</strong> utilizando o ID da sua encomenda. No momento da entrega, confirme que a embalagem se encontra intacta.
                        </p>
                    </section>

                    <section className="space-y-2">
                        <h2 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2">
                            <AlertCircle size={18} className="text-purple-600 flex-shrink-0" />
                            4. Dúvidas sobre Envios
                        </h2>
                        <p>
                            Se necessitar de uma entrega urgente ou tiver indicações especiais para o estafeta, contacte-nos através do WhatsApp oficial da {siteName}.
                        </p>
                    </section>
                </div>
            </div>
        </div>
    );
};

export default ShippingPolicy;
