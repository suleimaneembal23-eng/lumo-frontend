import React, { useState, useEffect, useContext } from 'react';
import { Filter, Search, X, SlidersHorizontal, ArrowUpDown, Check, ChevronDown, PackageOpen } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { CartContext } from '../context/CartContext';
import { usePromotions } from "../hooks/usePromotions";
import { useCurrency } from "../context/CurrencyContext";

const ProductsList = () => {
    const { addToCart } = useContext(CartContext);
    const { formatPrice } = useCurrency();
    const { calculateDiscountedPrice } = usePromotions();

    const [products, setProducts] = useState([]);
    const [filteredProducts, setFilteredProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    // Filtros
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedCategories, setSelectedCategories] = useState([]);
    const [priceRange, setPriceRange] = useState([0, 500000]);
    const [sortOption, setSortOption] = useState("newest");
    const [maxPrice, setMaxPrice] = useState(100000);
    const [categories, setCategories] = useState([]);
    const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const res = await fetch('/api/products/categories');
                const data = await res.json();
                if (Array.isArray(data)) {
                    setCategories(data.filter(c => c !== "Todas as Categorias"));
                }
            } catch (error) {
                console.error("Erro ao carregar categorias:", error);
            }
        };

        const fetchProducts = async () => {
            try {
                const res = await fetch('/api/products');
                const data = await res.json();

                if (Array.isArray(data)) {
                    setProducts(data);
                    setFilteredProducts(data);

                    const max = Math.max(...data.map(p => p.price || 0), 100000);
                    setMaxPrice(Math.ceil(max));
                    setPriceRange([0, Math.ceil(max)]);
                }
            } catch (error) {
                console.error("Erro ao carregar produtos:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchCategories();
        fetchProducts();
    }, []);

    // Lógica de Filtragem e Ordenação
    useEffect(() => {
        let result = products.map(p => {
            const discounted = calculateDiscountedPrice(p);
            return {
                ...discounted,
                price: discounted.finalPrice,
                originalPrice: discounted.originalPrice
            };
        });

        // 1. Busca
        if (searchTerm.trim()) {
            const lowerTerm = searchTerm.toLowerCase();
            result = result.filter(p => p.name.toLowerCase().includes(lowerTerm));
        }

        // 2. Categorias
        if (selectedCategories.length > 0) {
            result = result.filter(p =>
                Array.isArray(p.category)
                    ? p.category.some(c => selectedCategories.includes(c))
                    : selectedCategories.includes(p.category)
            );
        }

        // 3. Preço
        result = result.filter(p => p.price >= priceRange[0] && p.price <= priceRange[1]);

        // 4. Ordenação
        switch (sortOption) {
            case "priceAsc":
                result.sort((a, b) => a.price - b.price);
                break;
            case "priceDesc":
                result.sort((a, b) => b.price - a.price);
                break;
            case "nameAsc":
                result.sort((a, b) => a.name.localeCompare(b.name));
                break;
            case "newest":
            default:
                if (result[0]?.createdAt) {
                    result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
                }
                break;
        }

        setFilteredProducts(result);
    }, [products, searchTerm, selectedCategories, priceRange, sortOption]);

    const toggleCategory = (cat) => {
        setSelectedCategories(prev =>
            prev.includes(cat) ? prev.filter(c => c !== cat) : [...prev, cat]
        );
    };

    const clearAllFilters = () => {
        setSelectedCategories([]);
        setSearchTerm("");
        setPriceRange([0, maxPrice]);
        setSortOption("newest");
    };

    // Infinite scroll
    const [visibleCount, setVisibleCount] = useState(12);

    useEffect(() => {
        const handleScroll = () => {
            if (
                window.innerHeight + document.documentElement.scrollTop >=
                document.documentElement.offsetHeight - 250
            ) {
                setVisibleCount(prev => prev + 12);
            }
        };

        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    useEffect(() => {
        setVisibleCount(12);
    }, [searchTerm, selectedCategories, priceRange, sortOption]);

    const displayedProducts = filteredProducts.slice(0, visibleCount);
    const activeFiltersCount = selectedCategories.length + (searchTerm ? 1 : 0) + (priceRange[1] < maxPrice ? 1 : 0);

    const FilterContent = () => (
        <div className="space-y-6">
            {/* Header de Filtros */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <h3 className="font-bold text-slate-900 text-sm sm:text-base flex items-center gap-2">
                    <SlidersHorizontal size={18} className="text-purple-600" />
                    Filtros
                    {activeFiltersCount > 0 && (
                        <span className="w-5 h-5 rounded-full bg-purple-600 text-white text-[10px] font-bold flex items-center justify-center">
                            {activeFiltersCount}
                        </span>
                    )}
                </h3>
                {activeFiltersCount > 0 && (
                    <button
                        onClick={clearAllFilters}
                        className="text-xs font-semibold text-purple-600 hover:text-purple-700"
                    >
                        Limpar tudo
                    </button>
                )}
            </div>

            {/* Categorias */}
            <div>
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">
                    Categorias
                </h4>
                <div className="space-y-1.5 max-h-56 overflow-y-auto no-scrollbar pr-1">
                    {categories.map((cat) => {
                        const isChecked = selectedCategories.includes(cat);
                        return (
                            <button
                                key={cat}
                                onClick={() => toggleCategory(cat)}
                                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all text-left ${
                                    isChecked
                                        ? 'bg-purple-50 text-purple-700 border border-purple-200'
                                        : 'text-slate-600 hover:bg-slate-50 border border-transparent'
                                }`}
                            >
                                <span className="truncate">{cat}</span>
                                <div className={`w-4 h-4 rounded-md border flex items-center justify-center ${
                                    isChecked ? 'bg-purple-600 border-purple-600 text-white' : 'border-slate-300'
                                }`}>
                                    {isChecked && <Check size={12} />}
                                </div>
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Preço Máximo */}
            <div>
                <div className="flex justify-between items-center mb-2">
                    <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                        Preço Máximo
                    </h4>
                    <span className="text-xs font-bold text-purple-700 font-mono">
                        {formatPrice(priceRange[1])}
                    </span>
                </div>
                <input
                    type="range"
                    min={0}
                    max={maxPrice}
                    step={1000}
                    value={priceRange[1]}
                    onChange={(e) => setPriceRange([0, Number(e.target.value)])}
                    className="w-full accent-purple-600 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-400 mt-1 font-mono">
                    <span>{formatPrice(0)}</span>
                    <span>{formatPrice(maxPrice)}</span>
                </div>
            </div>

            {/* Ordenação */}
            <div>
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Ordenar por
                </h4>
                <div className="grid grid-cols-2 gap-1.5">
                    {[
                        { key: "newest", label: "Mais Recentes" },
                        { key: "priceAsc", label: "Menor Preço" },
                        { key: "priceDesc", label: "Maior Preço" },
                        { key: "nameAsc", label: "Nome (A-Z)" },
                    ].map(opt => (
                        <button
                            key={opt.key}
                            onClick={() => setSortOption(opt.key)}
                            className={`px-3 py-2 rounded-xl text-xs font-semibold transition-all text-center truncate ${
                                sortOption === opt.key
                                    ? 'bg-slate-900 text-white shadow-xs'
                                    : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                            }`}
                        >
                            {opt.label}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );

    if (loading) {
        return (
            <div className="min-h-[60vh] flex flex-col items-center justify-center">
                <div className="animate-spin rounded-full h-10 w-10 border-2 border-purple-600 border-t-transparent mb-3"></div>
                <p className="text-slate-400 text-xs font-semibold">A carregar catálogo...</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen pb-16">
            {/* Header de Título & Barra de Pesquisa */}
            <div className="mb-6 sm:mb-8">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
                    <div>
                        <h1 className="text-xl sm:text-3xl font-black text-slate-900 tracking-tight">
                            Catálogo Completo
                        </h1>
                        <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
                            Explora {filteredProducts.length} produtos exclusivos em Portugal.
                        </p>
                    </div>

                    {/* Botão de Filtro Mobile */}
                    <div className="flex items-center gap-2 lg:hidden">
                        <button
                            onClick={() => setIsFilterDrawerOpen(true)}
                            className="flex-1 py-2.5 px-4 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-800 flex items-center justify-center gap-2 shadow-xs active:scale-95"
                        >
                            <SlidersHorizontal size={15} className="text-purple-600" />
                            Filtros & Ordenar
                            {activeFiltersCount > 0 && (
                                <span className="px-1.5 py-0.2 bg-purple-600 text-white rounded-full text-[10px]">
                                    {activeFiltersCount}
                                </span>
                            )}
                        </button>
                    </div>
                </div>

                {/* Barra de Pesquisa Rápida */}
                <div className="relative">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input
                        type="text"
                        placeholder="Pesquisar por nome ou produto..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-10 py-3 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm font-medium outline-none focus:border-purple-600 focus:ring-2 focus:ring-purple-500/20 transition-all shadow-xs"
                    />
                    {searchTerm && (
                        <button
                            onClick={() => setSearchTerm("")}
                            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                        >
                            <X size={16} />
                        </button>
                    )}
                </div>
            </div>

            <div className="flex flex-col lg:flex-row gap-8">
                {/* SIDEBAR DE FILTROS (Desktop Only) */}
                <aside className="hidden lg:block w-64 shrink-0">
                    <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs sticky top-24">
                        <FilterContent />
                    </div>
                </aside>

                {/* MODAL / BOTTOM SHEET DE FILTROS (Mobile Only) */}
                {isFilterDrawerOpen && (
                    <>
                        <div
                            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-50 lg:hidden"
                            onClick={() => setIsFilterDrawerOpen(false)}
                        />
                        <div className="fixed inset-x-0 bottom-0 bg-white rounded-t-3xl z-50 p-6 max-h-[85vh] overflow-y-auto lg:hidden shadow-2xl animate-fade-in">
                            <div className="w-12 h-1.5 bg-slate-200 rounded-full mx-auto mb-5" />
                            <FilterContent />
                            <div className="pt-6">
                                <button
                                    onClick={() => setIsFilterDrawerOpen(false)}
                                    className="w-full py-3.5 bg-purple-600 text-white font-bold text-xs rounded-xl shadow-md active:scale-95"
                                >
                                    Ver {filteredProducts.length} Produtos
                                </button>
                            </div>
                        </div>
                    </>
                )}

                {/* GRID DE PRODUTOS */}
                <main className="flex-1">
                    {displayedProducts.length > 0 ? (
                        <>
                            {/* Grelha 2 colunas no telemóvel, 3 no tablet, 4 no desktop */}
                            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-5">
                                {displayedProducts.map(product => (
                                    <ProductCard
                                        key={product._id}
                                        product={product}
                                        formatPrice={formatPrice}
                                        onAddToCart={addToCart}
                                    />
                                ))}
                            </div>

                            {visibleCount < filteredProducts.length && (
                                <div className="text-center py-8">
                                    <div className="inline-flex items-center gap-2 px-4 py-2 bg-white rounded-full border border-slate-200 text-xs font-semibold text-slate-500 shadow-xs">
                                        <div className="w-4 h-4 rounded-full border-2 border-purple-600 border-t-transparent animate-spin" />
                                        A carregar mais produtos...
                                    </div>
                                </div>
                            )}
                        </>
                    ) : (
                        <div className="flex flex-col items-center justify-center py-20 bg-white rounded-3xl border border-dashed border-slate-200 text-center px-4">
                            <PackageOpen size={48} className="text-slate-300 mb-3" />
                            <h3 className="text-sm sm:text-base font-bold text-slate-800">
                                Nenhum produto encontrado
                            </h3>
                            <p className="text-xs text-slate-400 mt-1 max-w-xs">
                                Tenta ajustar os filtros de categoria ou preço.
                            </p>
                            <button
                                onClick={clearAllFilters}
                                className="mt-4 px-4 py-2 bg-purple-50 text-purple-700 font-bold text-xs rounded-xl hover:bg-purple-100 transition-colors"
                            >
                                Limpar Todos os Filtros
                            </button>
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
};

export default ProductsList;
