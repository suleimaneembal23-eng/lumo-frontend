import React, { useState, useContext } from "react";
import { HelpCircle, ChevronDown, MessageCircle } from "lucide-react";
import { SettingsContext } from "../context/SettingsContext";

const FAQ = () => {
    const { settings } = useContext(SettingsContext);
    const [openKey, setOpenKey] = useState(0);

    const faqs = [
        {
            q: "Os produtos são de boa qualidade e originais?",
            a: "Sim! A Lumo é um marketplace de excelência. Selecionamos rigorosamente os nossos fornecedores e vendedores parceiros para garantir tecidos de alta qualidade, acabamentos duradouros e camisas oficiais autênticas."
        },
        {
            q: "Quais são as formas de pagamento aceites?",
            a: "Em Portugal aceitamos Cartão de Crédito/Débito, MB WAY e Multibanco (via Stripe), além de Transferência Bancária (IBAN). Também suportamos pagamento por referência e carteira digital."
        },
        {
            q: "Como funciona a confirmação de pagamento?",
            a: "Pagamentos por Cartão / MB WAY via Stripe são confirmados automaticamente na hora. Se optar por Transferência Bancária (IBAN) ou Orange Money, pode enviar o comprovativo pelo botão direto de WhatsApp após a compra."
        },
        {
            q: "Quanto tempo demora a entrega?",
            a: "O prazo de entrega depende de cada vendedor e da localização da respetiva loja. Pode consultar a estimativa exata de cada loja diretamente no Checkout (por pacote) e acompanhar o envio em tempo real no Rastreio de Encomendas."
        },
        {
            q: "Posso levantar a minha encomenda no local?",
            a: "Sim! Ao finalizar a compra, pode optar pelo 'Levantamento no Estabelecimento', permitindo retirar os artigos diretamente sem custos de transporte."
        },
        {
            q: "E se eu comprar artigos de lojas diferentes?",
            a: "Como somos um marketplace, cada loja parceira prepara a sua encomenda com dedicação. Se comprar produtos de vendedores distintos, poderá acompanhar o rastreio de cada pacote de forma transparente."
        },
        {
            q: "Posso personalizar a minha camisa com nome e número?",
            a: "Muitos artigos permitem personalização com nome e dorsal à escolha. Verifique as opções na página do produto antes de adicionar ao carrinho."
        },
        {
            q: "Como posso trocar de tamanho caso não sirva?",
            a: `Dispomos de garantia de satisfação de ${settings?.returnPolicyDays || 30} dias. Se o tamanho não for o ideal, contacte o nosso suporte pelo WhatsApp para efetuar a troca simples.`
        }
    ];

    return (
        <div className="max-w-3xl mx-auto px-3 sm:px-6 py-6 sm:py-10 space-y-6">
            {/* Header */}
            <div className="text-center">
                <div className="w-14 h-14 rounded-2xl bg-purple-100 text-purple-600 flex items-center justify-center mx-auto mb-3 shadow-inner">
                    <HelpCircle size={28} />
                </div>
                <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">Perguntas Frequentes</h1>
                <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-sm mx-auto">
                    Tudo o que precisa de saber sobre compras, pagamentos e entregas na Lumo
                </p>
            </div>

            {/* Accordion */}
            <div className="bg-white rounded-3xl p-4 sm:p-6 border border-slate-100 shadow-sm space-y-3">
                {faqs.map((item, index) => {
                    const isOpen = openKey === index;
                    return (
                        <div
                            key={index}
                            className={`rounded-2xl border transition-all ${
                                isOpen ? "border-purple-200 bg-purple-50/30" : "border-slate-100 bg-slate-50/50"
                            }`}
                        >
                            <button
                                onClick={() => setOpenKey(isOpen ? -1 : index)}
                                className="w-full p-4 sm:p-5 flex items-center justify-between text-left gap-3"
                            >
                                <span className={`text-xs sm:text-sm font-bold ${isOpen ? "text-purple-700" : "text-slate-800"}`}>
                                    {item.q}
                                </span>
                                <ChevronDown
                                    size={18}
                                    className={`flex-shrink-0 transition-transform duration-200 ${
                                        isOpen ? "rotate-180 text-purple-600" : "text-slate-400"
                                    }`}
                                />
                            </button>
                            {isOpen && (
                                <div className="px-4 pb-4 sm:px-5 sm:pb-5 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-purple-100/50 pt-3">
                                    {item.a}
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            {/* Support CTA */}
            <div className="bg-purple-900 text-white rounded-3xl p-6 sm:p-8 text-center space-y-3 shadow-xl">
                <h3 className="text-lg sm:text-xl font-black">Ainda tem alguma dúvida?</h3>
                <p className="text-xs sm:text-sm text-purple-200 max-w-md mx-auto">
                    A nossa equipa de apoio ao cliente está sempre disponível no WhatsApp para ajudar em tempo real.
                </p>
                <div className="pt-2">
                    <button
                        onClick={() => {
                            const whatsappNumber = settings?.contactPhone?.replace(/\D/g, '') || "351900000000";
                            window.open(`https://wa.me/${whatsappNumber}?text=${encodeURIComponent("Olá! Gostaria de esclarecer uma dúvida sobre a Lumo.")}`, '_blank');
                        }}
                        className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#25D366] hover:bg-[#20ba59] active:scale-95 text-white font-bold rounded-2xl shadow-lg shadow-emerald-500/25 transition-all text-xs sm:text-sm"
                    >
                        <MessageCircle size={18} /> Conversar no WhatsApp
                    </button>
                </div>
            </div>
        </div>
    );
};

export default FAQ;
