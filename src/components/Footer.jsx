import React, { useContext } from 'react';
import { Facebook, Instagram, Twitter, MapPin, Mail, Phone, Heart, Send } from 'lucide-react';
import { SettingsContext } from '../context/SettingsContext';
import { Link } from 'react-router-dom';

const Footer = () => {
    const { settings } = useContext(SettingsContext);
    const siteName = settings?.siteName || "Lumo";

    const handleNewsletter = async (e) => {
        e.preventDefault();
        const email = e.target.email.value;
        try {
            const res = await fetch('/api/marketing/subscribe', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email })
            });
            const data = await res.json();
            alert(data.message || "Obrigado por se inscrever!");
            if (res.ok) e.target.reset();
        } catch (err) {
            alert("Erro ao inscrever.");
        }
    };

    return (
        <footer className="bg-slate-950 text-slate-300 pt-12 pb-24 md:pb-12 border-t border-slate-800/80">
            <div className="container mx-auto px-4 max-w-7xl">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-10">

                    {/* Brand Section */}
                    <div className="space-y-4">
                        <Link to="/" className="inline-flex items-center gap-2 group">
                            <span className="text-2xl font-black tracking-tight text-white">
                                {siteName.startsWith("Lumo") ? (
                                    <>Lumo<span className="text-purple-500">.</span></>
                                ) : (
                                    siteName
                                )}
                            </span>
                        </Link>
                        <p className="text-sm leading-relaxed text-slate-400">
                            O marketplace da nossa comunidade em Portugal. Qualidade selecionada, envio por vendedor e pagamentos seguros.
                        </p>
                        <div className="flex items-center space-x-3 pt-1">
                            <a href="#" className="w-9 h-9 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 hover:text-purple-400 hover:border-purple-500/40 transition-colors">
                                <Facebook size={18} />
                            </a>
                            <a href="#" className="w-9 h-9 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 hover:text-purple-400 hover:border-purple-500/40 transition-colors">
                                <Instagram size={18} />
                            </a>
                            <a href="#" className="w-9 h-9 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 hover:text-purple-400 hover:border-purple-500/40 transition-colors">
                                <Twitter size={18} />
                            </a>
                        </div>
                    </div>

                    {/* Quick Links */}
                    <div>
                        <h3 className="text-white font-bold mb-4 uppercase tracking-wider text-xs">Navegação Rápida</h3>
                        <ul className="space-y-2.5 text-sm">
                            <li><Link to="/" className="hover:text-purple-400 transition-colors">Início</Link></li>
                            <li><Link to="/products" className="hover:text-purple-400 transition-colors">Catálogo Completo</Link></li>
                            <li><Link to="/cart" className="hover:text-purple-400 transition-colors">Carrinho de Compras</Link></li>
                            <li><Link to="/profile/orders" className="hover:text-purple-400 transition-colors">Meus Pedidos</Link></li>
                            <li><Link to="/track-order" className="hover:text-purple-400 transition-colors">Rastrear Encomenda</Link></li>
                        </ul>
                    </div>

                    {/* Support & Policies */}
                    <div>
                        <h3 className="text-white font-bold mb-4 uppercase tracking-wider text-xs">Ajuda & Termos</h3>
                        <ul className="space-y-2.5 text-sm">
                            <li><Link to="/shipping" className="hover:text-purple-400 transition-colors">Envios & Prazos</Link></li>
                            <li><Link to="/returns" className="hover:text-purple-400 transition-colors">Devoluções ({settings?.returnPolicyDays || "30"} dias)</Link></li>
                            <li><Link to="/terms" className="hover:text-purple-400 transition-colors">Termos e Condições</Link></li>
                            <li><Link to="/privacy-policy" className="hover:text-purple-400 transition-colors">Política de Privacidade</Link></li>
                            <li><Link to="/faq" className="hover:text-purple-400 transition-colors">Perguntas Frequentes (FAQ)</Link></li>
                            <li>
                                <a
                                    href="https://www.livroreclamacoes.pt/Inicio/"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="hover:text-purple-400 transition-colors"
                                >
                                    Livro de Reclamações
                                </a>
                            </li>
                        </ul>
                    </div>

                    {/* Contact & Newsletter */}
                    <div className="space-y-4">
                        <h3 className="text-white font-bold uppercase tracking-wider text-xs">Contato & Apoio</h3>
                        <ul className="space-y-2.5 text-sm">
                            <li className="flex items-start gap-2.5">
                                <MapPin size={16} className="mt-0.5 text-purple-400 flex-shrink-0" />
                                <span className="text-slate-400">{settings?.address || "Lisboa, Portugal"}</span>
                            </li>
                            <li className="flex items-center gap-2.5">
                                <Phone size={16} className="text-purple-400 flex-shrink-0" />
                                <span className="text-slate-400">{settings?.contactPhone || "+351 900 000 000"}</span>
                            </li>
                            <li className="flex items-center gap-2.5">
                                <Mail size={16} className="text-purple-400 flex-shrink-0" />
                                <span className="text-slate-400">{settings?.contactEmail || "suporte@lumobissau.com"}</span>
                            </li>
                        </ul>

                        <div className="pt-2">
                            <h4 className="font-bold text-white text-xs uppercase mb-2">Novidades & Promoções</h4>
                            <form onSubmit={handleNewsletter} className="flex gap-2">
                                <input
                                    type="email"
                                    name="email"
                                    placeholder="Seu email..."
                                    className="bg-slate-900 text-white text-xs rounded-xl px-3.5 py-2.5 border border-slate-800 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 outline-none w-full"
                                    required
                                />
                                <button type="submit" className="p-2.5 bg-purple-600 hover:bg-purple-700 active:scale-95 rounded-xl text-white transition-all shadow-md shadow-purple-600/20">
                                    <Send size={16} />
                                </button>
                            </form>
                        </div>
                    </div>
                </div>

                <div className="pt-8 border-t border-slate-900 flex flex-col md:flex-row justify-between items-center gap-3 text-xs text-slate-500">
                    <p>&copy; {new Date().getFullYear()} {siteName}. Todos os direitos reservados.</p>
                    <p className="flex items-center gap-1.5">
                        Feito com <Heart size={13} className="text-red-500 fill-red-500" /> para a nossa comunidade em Portugal
                    </p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
