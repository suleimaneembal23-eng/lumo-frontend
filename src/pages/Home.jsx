import React, { useEffect, useState, useContext, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Search, RefreshCw, Truck, Shield, Flame, Star, ShoppingBag, ArrowRight, Zap, Sparkles } from 'lucide-react';

import { SettingsContext } from "../context/SettingsContext";
import { CartContext } from "../context/CartContext";
import { AuthContext } from "../context/Authcontext";
import { useCurrency } from "../context/CurrencyContext";
import { usePromotions } from "../hooks/usePromotions";

import CountdownTimer from './CountdownTimer';
import ProductCard from '../components/ProductCard';

import dayjs from "dayjs";
import duration from 'dayjs/plugin/duration';

dayjs.extend(duration);

const MAX_PRICE = 200000;

const Home = () => {
    const { settings } = useContext(SettingsContext);
    const { addToCart } = useContext(CartContext);
    const { user } = useContext(AuthContext);

    const { formatPrice } = useCurrency();
    const { activePromotions } = usePromotions();

    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    const [filters, setFilters] = useState({
        selectedCategory: "Todas as Categorias", priceRange: [0, MAX_PRICE], searchQuery: "", promoFilterId: null,
    });

    const { selectedCategory, searchQuery, promoFilterId } = filters;
    const isSearching = searchQuery.trim().length > 0;

    const updateFilters = useCallback((key, value) => setFilters(prev => ({ ...prev, [key]: value })), []);
    const navigate = useNavigate();
    const location = useLocation();

    const [catalogs, setCatalogs] = useState([]);

    const categories = [
        { key: "Todas as Categorias", label: "Todos os Produtos" },
        ...catalogs.filter(c => c !== "Todas as Categorias").map(c => ({ key: c, label: c }))
    ];

    useEffect(() => {
        fetchProducts();
        fetchCatalogs();
    }, [location.search]);

    const fetchCatalogs = async () => {
        try {
            const res = await fetch("/api/products/categories");
            const data = await res.json();
            if (res.ok) setCatalogs(data);
        } catch (err) {
            console.error(err);
        }
    };

    const fetchProducts = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams(location.search);
            const promoId = params.get('promotion');
            if (promoId) updateFilters('promoFilterId', promoId);

            const res = await fetch("/api/products");
            const data = await res.json();
            setProducts(Array.isArray(data) ? data : (data.products || []));
        } catch (err) {
            console.error(err);
            setProducts([]);
        } finally {
            setLoading(false);
        }
    };

    const handleAddToCart = (product) => {
        addToCart({
            id: product._id,
            name: product.name,
            price: product.onSale ? (product.price * (1 - (product.discountPercent || 0) / 100)) : product.price,
            image: product.image,
            selectedSize: (product.size && product.size[0]) || "M",
            quantity: 1,
            shopId: product.shopId,
            shopName: product.shopId?.vendorInfo?.storeName || product.shopId?.name || product.shopName
        });
    };

    // Filtrar promoções de "novos usuários"
    const eligiblePromotions = (activePromotions || []).filter(p => {
        const keywords = ["novo", "mimo", "boas-vindas", "bem-vindo", "welcome", "primeira compra"];
        const title = p.title?.toLowerCase() || "";
        const desc = p.description?.toLowerCase() || "";
        if (keywords.some(k => title.includes(k) || desc.includes(k))) return false;
        return true;
    });

    // Aplicação global de descontos
    const processedProducts = products.map(product => {
        let bestDiscount = 0;
        let appliedPromo = null;

        eligiblePromotions.forEach(promo => {
            if (promo.isNewUserCoupon) return;

            const appliesToProduct =
                (promo.products && promo.products.includes(product._id)) ||
                (promo.categories && promo.categories.some(c => product.category && product.category.includes(c))) ||
                (promo.categories && promo.categories.includes("Todas as Categorias"));

            const isVendorMatch = !promo.vendorId || promo.vendorId === product.vendor;

            if (appliesToProduct && isVendorMatch && promo.discount > bestDiscount) {
                bestDiscount = promo.discount;
                appliedPromo = promo;
            }
        });

        if (bestDiscount > 0) {
            return {
                ...product,
                onSale: true,
                originalPrice: product.price,
                price: Number((product.price * (1 - bestDiscount / 100)).toFixed(2)),
                discountPercent: bestDiscount,
                promotionTag: appliedPromo?.isDailyDeal ? "OFERTA DO DIA" : null
            };
        }

        return product;
    });

    const filteredProducts = processedProducts.filter((p) => {
        if (selectedCategory !== "Todas as Categorias" && p.category && !p.category.includes(selectedCategory)) return false;
        if (searchQuery && !p.name.toLowerCase().includes(searchQuery.toLowerCase())) return false;
        if (promoFilterId) return true;
        return true;
    });

    const mainPromoForBanner = eligiblePromotions.find(p => !p.isDailyDeal && p.active);
    const dailyDealPromotion = (activePromotions || []).find(p => p.isDailyDeal && p.active);

    const featuredProducts = processedProducts.filter(p => p.featured).slice(0, 4);

    const promoProducts = dailyDealPromotion
        ? products.filter(p => {
            const applies = (dailyDealPromotion.products && dailyDealPromotion.products.includes(p._id)) || 
                            (dailyDealPromotion.categories && dailyDealPromotion.categories.some(c => p.category && p.category.includes(c))) || 
                            (dailyDealPromotion.categories && dailyDealPromotion.categories.includes("Todas as Categorias"));
            const isVendorMatch = !dailyDealPromotion.vendorId || dailyDealPromotion.vendorId === p.vendor;
            return applies && isVendorMatch;
        })
        : [];

    const scrollToProducts = () => {
        const element = document.getElementById('products-section');
        if (element) element.scrollIntoView({ behavior: 'smooth' });
    };

    const HeroSection = () => (
        <div className="relative w-full rounded-2xl sm:rounded-3xl overflow-hidden shadow-xl mb-6 sm:mb-10 bg-slate-900">
            {/* Background gradient */}
            <div className="absolute inset-0 bg-gradient-to-br from-purple-950 via-slate-900 to-indigo-950 opacity-95"></div>
            
            {/* Elementos decorativos de luz */}
            <div className="absolute -top-24 -right-24 w-72 h-72 bg-purple-600/20 rounded-full blur-3xl pointer-events-none"></div>
            <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-indigo-600/20 rounded-full blur-3xl pointer-events-none"></div>

            <div className="relative py-8 px-5 sm:py-14 sm:px-10 md:px-14 flex flex-col justify-center max-w-2xl">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-yellow-400 text-slate-950 font-black text-xs uppercase tracking-wider rounded-full mb-3 sm:mb-4 w-fit shadow-xs">
                    <Sparkles size={12} />
                    {mainPromoForBanner?.title ? "Destaque Especial" : "Moda & Streetwear Bissau"}
                </span>

                <h1 className="text-2xl sm:text-4xl md:text-5xl font-extrabold text-white mb-2 sm:mb-4 leading-tight tracking-tight">
                    {mainPromoForBanner?.description || settings?.bannerTitle || "A Tua Loja de Moda em Bissau"}
                </h1>

                <p className="text-xs sm:text-base text-slate-300 mb-6 leading-relaxed line-clamp-2 sm:line-clamp-none max-w-lg">
                    {settings?.bannerSubtitle || "Camisas de equipas, calções, mochilas, gadgets e muito mais. Produtos selecionados com entrega direta em Bissau."}
                </p>

                <div className="flex items-center gap-3">
                    <button
                        onClick={scrollToProducts}
                        className="px-5 py-3 sm:px-7 sm:py-3.5 bg-white text-slate-950 font-bold text-xs sm:text-sm rounded-xl sm:rounded-2xl hover:bg-slate-100 active:scale-95 transition-all shadow-md flex items-center gap-2"
                    >
                        Ver Catálogo
                        <ArrowRight size={16} />
                    </button>
                </div>

                {mainPromoForBanner?.validUntil && (
                    <div className="mt-4 sm:absolute sm:bottom-6 sm:right-6">
                        <CountdownTimer targetDate={mainPromoForBanner.validUntil} textColor="#fff" />
                    </div>
                )}
            </div>
        </div>
    );

    const BenefitsBar = () => (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 sm:gap-4 mb-8 sm:mb-12">
            {[
                { icon: <Flame className="text-rose-500 shrink-0" size={20} />, title: "Qualidade Premium", desc: "100% Garantida" },
                { icon: <RefreshCw className="text-emerald-500 shrink-0" size={20} />, title: "Troca Fácil", desc: "Até 14 dias" },
                { icon: <Truck className="text-indigo-500 shrink-0" size={20} />, title: "Entrega em Bissau", desc: "Rápido e seguro" },
                { icon: <Shield className="text-amber-500 shrink-0" size={20} />, title: "Compra Segura", desc: "Dinheiro ou Cartão" },
            ].map((item, idx) => (
                <div key={idx} className="bg-white p-3 sm:p-4 rounded-xl sm:rounded-2xl border border-slate-100 shadow-xs flex items-center gap-2.5 sm:gap-3">
                    <div className="bg-slate-50 p-2 sm:p-2.5 rounded-xl">{item.icon}</div>
                    <div className="min-w-0">
                        <h4 className="font-bold text-slate-800 text-xs sm:text-sm truncate">{item.title}</h4>
                        <p className="text-[10px] sm:text-xs text-slate-400 truncate">{item.desc}</p>
                    </div>
                </div>
            ))}
        </div>
    );

    return (
        <div className="min-h-screen pb-16">
            <div>
                {!isSearching && <HeroSection />}
                {!isSearching && <BenefitsBar />}
            </div>

            <div className="space-y-10 sm:space-y-14">

                {/* OFERTA DO DIA */}
                {dailyDealPromotion && !isSearching && promoProducts.length > 0 && (
                    <section id="daily-deal-section">
                        <div className="flex items-center justify-between mb-4 sm:mb-6">
                            <h2 className="text-lg sm:text-2xl font-black text-slate-900 flex items-center gap-2">
                                <Zap className="text-amber-500 fill-amber-500 shrink-0" size={22} />
                                Oferta do Dia
                            </h2>
                        </div>
                        {/* 2 colunas no telemóvel, 4 no desktop */}
                        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
                            {promoProducts.map(product => {
                                const discount = dailyDealPromotion?.discount || 0;
                                const enrichedProduct = {
                                    ...product,
                                    onSale: true,
                                    originalPrice: product.price,
                                    price: Number((product.price * (1 - discount / 100)).toFixed(2))
                                };
                                return <ProductCard key={product._id} product={enrichedProduct} formatPrice={formatPrice} onAddToCart={handleAddToCart} user={user} />;
                            })}
                        </div>
                    </section>
                )}

                {/* PRODUTOS EM DESTAQUE */}
                {!isSearching && featuredProducts.length > 0 && (
                    <section>
                        <div className="flex items-center justify-between mb-4 sm:mb-6">
                            <h2 className="text-lg sm:text-2xl font-black text-slate-900 flex items-center gap-2">
                                <Star className="text-purple-600 fill-purple-600 shrink-0" size={22} />
                                Destaques da Loja
                            </h2>
                        </div>
                        {/* 2 colunas no telemóvel, 4 no desktop */}
                        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
                            {featuredProducts.map(product => (
                                <ProductCard key={product._id} product={product} formatPrice={formatPrice} onAddToCart={handleAddToCart} user={user} />
                            ))}
                        </div>
                    </section>
                )}

                {/* CATÁLOGO PRINCIPAL */}
                <section id="products-section">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-lg sm:text-2xl font-black text-slate-900 flex items-center gap-2">
                            <ShoppingBag className="text-purple-600 shrink-0" size={22} />
                            Catálogo
                            <span className="text-xs sm:text-sm font-semibold text-slate-400">
                                ({filteredProducts.length})
                            </span>
                        </h2>
                    </div>

                    {/* CATEGORIAS HORIZONTAIS COM SWIPE SUAVE NO TELEMÓVEL */}
                    <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-3 mb-6 -mx-4 px-4 sm:mx-0 sm:px-0">
                        {categories.map((cat) => {
                            const isSelected = selectedCategory === cat.key;
                            return (
                                <button
                                    key={cat.key}
                                    onClick={() => updateFilters("selectedCategory", cat.key)}
                                    className={`shrink-0 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all active:scale-95 ${
                                        isSelected
                                            ? 'bg-purple-600 text-white shadow-sm shadow-purple-200'
                                            : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                                    }`}
                                >
                                    {cat.label}
                                </button>
                            );
                        })}
                    </div>

                    {/* ESTADO DE CARREGAMENTO */}
                    {loading ? (
                        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
                            {[1, 2, 3, 4, 5, 6].map(i => (
                                <div key={i} className="bg-slate-100 rounded-2xl h-[240px] sm:h-[320px] animate-pulse"></div>
                            ))}
                        </div>
                    ) : filteredProducts.length > 0 ? (
                        /* GRELHA 2 COLUNAS NO TELEMÓVEL, 3 NO TABLET, 4 NO PC */
                        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
                            {filteredProducts.map(product => (
                                <ProductCard key={product._id} product={product} formatPrice={formatPrice} onAddToCart={handleAddToCart} user={user} />
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-16 px-4 bg-white rounded-2xl border border-dashed border-slate-200">
                            <Search className="mx-auto text-slate-300 mb-3" size={40} />
                            <h3 className="text-base font-bold text-slate-800">Nenhum produto encontrado</h3>
                            <p className="text-xs text-slate-400 mt-1">Tenta selecionar outra categoria ou limpar a pesquisa.</p>
                            <button
                                onClick={() => {
                                    updateFilters("selectedCategory", "Todas as Categorias");
                                    updateFilters("searchQuery", "");
                                }}
                                className="mt-4 px-4 py-2 bg-purple-50 text-purple-700 font-bold text-xs rounded-xl hover:bg-purple-100 transition-colors"
                            >
                                Limpar Filtros
                            </button>
                        </div>
                    )}
                </section>
            </div>
        </div>
    );
};

export default Home;
