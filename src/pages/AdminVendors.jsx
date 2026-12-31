import React, { useState, useEffect, useContext } from "react";
import { 
  Store, Plus, User, Lock, Globe, Mail, Phone, 
  Copy, Check, X, AlertCircle, ExternalLink 
} from "lucide-react";
import { AuthContext } from "../context/Authcontext";

const AdminVendors = () => {
    const { admin } = useContext(AuthContext);
    const token = admin?.token || localStorage.getItem("adminToken");
    const [vendors, setVendors] = useState([]);
    const [loading, setLoading] = useState(false);
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [createdVendor, setCreatedVendor] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState(null);

    const [formData, setFormData] = useState({
        name: "",
        shopName: "",
        email: "",
        password: "",
        slug: "",
        phone: "",
        address: ""
    });

    const fetchVendors = async () => {
        setLoading(true);
        try {
            const res = await fetch("/api/admin/vendors", {
                headers: { Authorization: `Bearer ${token}` },
            });
            const data = await res.json();
            if (res.ok) {
                setVendors(Array.isArray(data) ? data : []);
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchVendors();
    }, []);

    const handleCreateVendor = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setError(null);

        try {
            const res = await fetch("/api/admin/vendors", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(formData),
            });

            const data = await res.json();

            if (res.ok) {
                setVendors([...vendors, data.vendor]);
                setCreatedVendor({ ...formData });
                setIsModalVisible(false);
                setFormData({
                    name: "",
                    shopName: "",
                    email: "",
                    password: "",
                    slug: "",
                    phone: "",
                    address: ""
                });
            } else {
                setError(data.message || "Erro ao criar vendedor.");
            }
        } catch (error) {
            console.error("Error:", error);
            setError("Erro de conexão com o servidor.");
        } finally {
            setSubmitting(false);
        }
    };

    const copyText = (txt) => {
        navigator.clipboard.writeText(txt);
        alert("Copiado!");
    };

    return (
        <div className="space-y-6 pb-12">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
                        <Store className="text-purple-600" size={28} />
                        Lojas Parceiras & Vendedores
                    </h1>
                    <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                        Gerencie os parceiros oficiais do marketplace da LumoBissau
                    </p>
                </div>
                <button
                    onClick={() => {
                        setError(null);
                        setIsModalVisible(true);
                    }}
                    className="self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-bold text-xs sm:text-sm rounded-xl shadow-lg shadow-purple-600/25 active:scale-95 transition-all"
                >
                    <Plus size={16} /> Adicionar Vendedor
                </button>
            </div>

            {/* Vendors List */}
            {loading ? (
                <div className="flex flex-col items-center justify-center py-20 gap-3">
                    <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-purple-600"></div>
                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">A carregar vendedores...</span>
                </div>
            ) : vendors.length === 0 ? (
                <div className="bg-white rounded-3xl p-10 text-center border border-slate-100 shadow-sm max-w-md mx-auto">
                    <Store size={36} className="text-slate-300 mx-auto mb-2" />
                    <h3 className="font-bold text-slate-800 text-sm mb-1">Nenhum vendedor registado</h3>
                    <p className="text-xs text-slate-400 mb-4">Adicione o primeiro parceiro para começar a vender como marketplace.</p>
                    <button
                        onClick={() => setIsModalVisible(true)}
                        className="px-4 py-2 bg-purple-600 text-white font-bold text-xs rounded-xl"
                    >
                        Criar Primeiro Vendedor
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                    {vendors.map((v) => (
                        <div
                            key={v._id}
                            className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-100 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-4"
                        >
                            <div className="flex items-start gap-3">
                                <div className="w-12 h-12 rounded-2xl bg-purple-100 text-purple-700 flex items-center justify-center font-black text-lg flex-shrink-0">
                                    {v.shopName ? v.shopName.charAt(0).toUpperCase() : <Store size={20} />}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <h3 className="font-bold text-slate-900 text-sm truncate">{v.shopName || v.name}</h3>
                                    <p className="text-xs text-slate-400 truncate mt-0.5">{v.name}</p>
                                    <p className="text-[11px] text-slate-500 font-mono mt-1 flex items-center gap-1">
                                        <Globe size={11} className="text-purple-600" />
                                        /store/{v.slug || v.shopSlug || 'loja'}
                                    </p>
                                </div>
                            </div>

                            <div className="pt-2 border-t border-slate-50 flex items-center justify-between text-xs">
                                <span className="text-slate-400 truncate">{v.email}</span>
                                <a
                                    href={`/store/${v.slug || v.shopSlug}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="p-1.5 text-purple-600 hover:bg-purple-50 rounded-lg flex items-center gap-1 font-bold"
                                >
                                    Ver Loja <ExternalLink size={13} />
                                </a>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Create Vendor Modal */}
            {isModalVisible && (
                <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/60 backdrop-blur-sm animate-fade-in">
                    <div className="bg-white w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-slide-up max-h-[90vh]">
                        <div className="p-4 sm:p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                            <h3 className="font-black text-slate-900 text-base sm:text-lg flex items-center gap-2">
                                <Store size={20} className="text-purple-600" /> Registar Novo Vendedor
                            </h3>
                            <button
                                onClick={() => setIsModalVisible(false)}
                                className="w-8 h-8 rounded-full bg-slate-200/80 text-slate-600 flex items-center justify-center hover:bg-slate-300"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <form onSubmit={handleCreateVendor} className="p-5 sm:p-6 overflow-y-auto space-y-4 text-xs sm:text-sm">
                            {error && (
                                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs flex items-center gap-2">
                                    <AlertCircle size={16} /> {error}
                                </div>
                            )}

                            <div>
                                <label className="block font-bold text-slate-700 mb-1">Nome do Responsável</label>
                                <input
                                    type="text"
                                    placeholder="Ex: Carlos Vieira"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-purple-500"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block font-bold text-slate-700 mb-1">Nome da Loja</label>
                                <input
                                    type="text"
                                    placeholder="Ex: Vieira Sports Bissau"
                                    value={formData.shopName}
                                    onChange={(e) => setFormData({ ...formData, shopName: e.target.value })}
                                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-purple-500"
                                    required
                                />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block font-bold text-slate-700 mb-1">Email de Acesso</label>
                                    <input
                                        type="email"
                                        placeholder="vendedor@loja.com"
                                        value={formData.email}
                                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-purple-500"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block font-bold text-slate-700 mb-1">Senha Provisória</label>
                                    <input
                                        type="password"
                                        placeholder="Mínimo 6 caracteres"
                                        value={formData.password}
                                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-purple-500"
                                        required
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block font-bold text-slate-700 mb-1">Link Personalizado (Slug)</label>
                                <div className="flex items-center">
                                    <span className="px-3 py-2.5 bg-slate-100 border border-r-0 border-slate-200 rounded-l-xl text-slate-400 text-xs">/store/</span>
                                    <input
                                        type="text"
                                        placeholder="ex: vieirasports"
                                        value={formData.slug}
                                        onChange={(e) => setFormData({ ...formData, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '') })}
                                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-r-xl outline-none focus:border-purple-500"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block font-bold text-slate-700 mb-1">Telefone / WhatsApp</label>
                                    <input
                                        type="text"
                                        placeholder="+245 955 000 000"
                                        value={formData.phone}
                                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-purple-500"
                                    />
                                </div>
                                <div>
                                    <label className="block font-bold text-slate-700 mb-1">Morada de Levantamento</label>
                                    <input
                                        type="text"
                                        placeholder="Bairro, Rua"
                                        value={formData.address}
                                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-purple-500"
                                    />
                                </div>
                            </div>

                            <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                                <button
                                    type="button"
                                    onClick={() => setIsModalVisible(false)}
                                    className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="px-6 py-2.5 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl shadow-md shadow-purple-600/20 active:scale-95 transition-all"
                                >
                                    {submitting ? "A criar..." : "Criar Vendedor"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Created Vendor Credentials Modal */}
            {createdVendor && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-fade-in">
                    <div className="bg-white rounded-3xl max-w-md w-full p-6 text-center space-y-4 shadow-2xl">
                        <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                            <Check size={28} />
                        </div>
                        <h3 className="font-black text-slate-900 text-lg">Vendedor Criado com Sucesso!</h3>
                        <p className="text-xs text-slate-500">
                            Copie e envie estas credenciais de acesso ao vendedor parceiro:
                        </p>

                        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-left space-y-2 text-xs font-mono">
                            <div>
                                <span className="text-slate-400">Email:</span>
                                <div className="font-bold text-slate-800">{createdVendor.email}</div>
                            </div>
                            <div>
                                <span className="text-slate-400">Senha:</span>
                                <div className="font-bold text-slate-800">{createdVendor.password}</div>
                            </div>
                            <div>
                                <span className="text-slate-400">Link da Loja:</span>
                                <div className="font-bold text-purple-600">/store/{createdVendor.slug}</div>
                            </div>
                        </div>

                        <div className="flex gap-2">
                            <button
                                onClick={() => copyText(`Email: ${createdVendor.email}\nSenha: ${createdVendor.password}\nLoja: /store/${createdVendor.slug}`)}
                                className="flex-1 py-2.5 bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 active:scale-95 transition-all"
                            >
                                <Copy size={14} /> Copiar Credenciais
                            </button>
                            <button
                                onClick={() => setCreatedVendor(null)}
                                className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl"
                            >
                                Fechar
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminVendors;
