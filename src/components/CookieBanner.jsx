import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Cookie, Check } from 'lucide-react';

const CookieBanner = () => {
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        const consent = localStorage.getItem('cookieConsent');
        if (!consent) {
            setIsVisible(true);
        }
    }, []);

    const handleAccept = () => {
        localStorage.setItem('cookieConsent', 'true');
        setIsVisible(false);
    };

    if (!isVisible) return null;

    return (
        <div className="fixed bottom-3 left-3 right-3 sm:left-auto sm:right-6 sm:bottom-6 sm:max-w-md bg-slate-900/95 backdrop-blur-md text-white border border-slate-800 z-50 p-4 sm:p-5 rounded-2xl shadow-2xl animate-fade-in">
            <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Cookie size={20} />
                </div>
                <div className="flex-1">
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-3">
                        Utilizamos cookies para personalizar a sua experiência e assegurar o bom funcionamento do carrinho e pagamentos. Leia a nossa <Link to="/privacy-policy" className="text-purple-400 hover:text-purple-300 underline font-medium">Política de Privacidade</Link>.
                    </p>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={handleAccept}
                            className="w-full sm:w-auto px-4 py-2 bg-purple-600 hover:bg-purple-700 active:scale-95 text-white text-xs sm:text-sm font-bold rounded-xl transition-all shadow-md shadow-purple-600/20 flex items-center justify-center gap-1.5"
                        >
                            <Check size={16} /> Entendido
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CookieBanner;
