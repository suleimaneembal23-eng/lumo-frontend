import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Store, MapPin, Info, ArrowLeft, CheckCircle, Package } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { api } from '../api/api';
import { CartContext } from '../context/CartContext';
import { useCurrency } from "../context/CurrencyContext";
import { SettingsContext } from '../context/SettingsContext';

const VendorStore = () => {
    const { slug } = useParams();
    const navigate = useNavigate();
    const { addToCart } = useContext(CartContext);
    const { formatPrice } = useCurrency();
    const { settings } = useContext(SettingsContext);

    const [vendor, setVendor] = useState(null);
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const loadStore = async () => {
            try {
                setLoading(true);
                const data = await api.fetchVendorStore(slug);
                setVendor(data.vendor);
                setProducts(Array.isArray(data.products) ? data.products : []);
            } catch (err) {
                console.error("Failed to load vendor store:", err);
                setError("Loja parceira não encontrada ou temporariamente indisponível.");
            } finally {
                setLoading(false);
            }
        };

        if (slug) loadStore();
    }, [slug]);

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-purple-600"></div>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">A carregar loja...</p>
            </div>
        );
    }

    if (error || !vendor) {
        return (
            <div className="min-h-[50vh] flex flex-col items-center justify-center p-8 bg-white rounded-3xl max-w-lg mx-auto text-center border border-slate-100 shadow-sm my-8">
                <div className="w-16 h-16 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center mx-auto mb-4">
                    <Store size={32} />
                </div>
                <h2 className="text-xl font-black text-slate-900 mb-2">{error || "Loja não encontrada"}</h2>
                <p className="text-xs sm:text-sm text-slate-500 mb-6">
                    O link que acedeu pode estar incorreto ou a loja parceira foi desativada.
                </p>
                <button
                    onClick={() => navigate('/')}
                    className="px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-2xl font-bold text-xs sm:text-sm active:scale-95 transition-all shadow-lg shadow-purple-600/25"
                >
                    Voltar para a Página Principal
                </button>
            </div>
        );
    }

    return (
        <div className="min-h-screen pb-16 space-y-6">
            {/* Header da Loja */}
            <div className="relative bg-white rounded-3xl overflow-hidden border border-slate-100 shadow-sm">
                {/* Banner */}
                <div
                    className="h-36 sm:h-52 bg-gradient-to-r from-purple-900 via-indigo-900 to-slate-900 bg-cover bg-center relative"
                    style={vendor.banner ? { backgroundImage: `url(${vendor.banner.startsWith('/uploads') ? `${vendor.banner}` : vendor.banner})` } : {}}
                >
                    <div className="absolute inset-0 bg-black/30 backdrop-blur-[2px]" />
                </div>

                <div className="px-4 sm:px-8 pb-6 sm:pb-8 pt-0 -mt-12 sm:-mt-16 relative z-10">
                    <div className="flex flex-col sm:flex-row items-center sm:items-end gap-4 sm:gap-6">
                        {/* Logo da Loja */}
                        <div className="w-24 h-24 sm:w-32 sm:h-32 bg-white rounded-2xl sm:rounded-3xl border-4 border-white shadow-xl overflow-hidden flex-shrink-0 flex items-center justify-center">
                            {vendor.logo ? (
                                <img
                                    src={vendor.logo.startsWith('/uploads') ? `${vendor.logo}` : vendor.logo}
                                    alt={vendor.name}
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <div className="w-full h-full bg-purple-100 text-purple-600 flex items-center justify-center font-black text-3xl">
                                    {vendor.name?.charAt(0) || "L"}
                                </div>
                            )}
                        </div>

                        {/* Informações da Loja */}
                        <div className="text-center sm:text-left flex-1 min-w-0">
                            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mb-1.5">
                                <h1 className="text-xl sm:text-3xl font-black text-slate-900 tracking-tight">{vendor.name}</h1>
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-emerald-50 text-emerald-700 text-[11px] font-bold rounded-full border border-emerald-200">
                                    <CheckCircle size={12} /> Verificado
                                </span>
                            </div>

                            <p className="text-xs sm:text-sm text-slate-500 max-w-2xl line-clamp-2">
                                {vendor.description || `Loja oficial parceira na ${settings?.siteName || 'LumoBissau'}. Produtos autênticos e envio rápido.`}
                            </p>

                            <div className="flex flex-wrap justify-center sm:justify-start gap-3 sm:gap-4 text-xs text-slate-400 mt-3 pt-3 border-t border-slate-100">
                                <span className="flex items-center gap-1">
                                    <MapPin size={14} className="text-purple-600" /> {vendor.address || "Guiné-Bissau"}
                                </span>
                                <span className="flex items-center gap-1">
                                    <Package size={14} className="text-purple-600" /> {products.length} {products.length === 1 ? 'produto' : 'produtos'}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Grid de Produtos */}
            <div>
                <div className="flex items-center justify-between mb-4 px-1">
                    <div>
                        <h2 className="text-lg sm:text-2xl font-black text-slate-900 tracking-tight">Produtos da Loja</h2>
                        <span className="text-xs text-slate-400">{products.length} artigos disponíveis</span>
                    </div>
                </div>

                {products.length > 0 ? (
                    <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
                        {products.map(product => (
                            <ProductCard
                                key={product._id}
                                product={product}
                                formatPrice={formatPrice}
                                onAddToCart={addToCart}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-16 bg-white rounded-3xl border border-slate-100 shadow-sm max-w-md mx-auto">
                        <Package size={36} className="text-slate-300 mx-auto mb-2" />
                        <h3 className="font-bold text-slate-800 text-sm mb-1">Sem produtos no momento</h3>
                        <p className="text-xs text-slate-400">Esta loja ainda não tem artigos disponíveis.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default VendorStore;
