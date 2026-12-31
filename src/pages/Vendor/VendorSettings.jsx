import React, { useState, useContext, useEffect } from 'react';
import { 
    Store, Truck, MapPin, Save, Upload, Phone, FileText, 
    CheckCircle, AlertCircle, Image as ImageIcon, Check 
} from 'lucide-react';
import { AuthContext } from '../../context/Authcontext';

const VendorSettings = () => {
    const { user, setUser } = useContext(AuthContext);
    const [loading, setLoading] = useState(false);
    const [logoUrl, setLogoUrl] = useState('');
    const [bannerUrl, setBannerUrl] = useState('');
    const [allowsDelivery, setAllowsDelivery] = useState(true);
    const [allowsPickup, setAllowsPickup] = useState(false);
    const [successMsg, setSuccessMsg] = useState(null);
    const [errorMsg, setErrorMsg] = useState(null);

    const [formData, setFormData] = useState({
        storeName: '',
        description: '',
        phone: '',
        shippingFlatRate: 0,
        freeShippingThreshold: 0,
        deliveryTime: '2 a 5 dias úteis',
        returnPolicy: '14 dias para devolução',
        pickupLine1: '',
        pickupCity: '',
        pickupPostalCode: '',
        pickupCountry: 'Guiné-Bissau'
    });

    useEffect(() => {
        if (user && user.vendorInfo) {
            setFormData({
                storeName:             user.vendorInfo.storeName || '',
                description:           user.vendorInfo.description || '',
                phone:                 user.phone || '',
                shippingFlatRate:      user.vendorInfo.shippingSettings?.flatRate || 0,
                freeShippingThreshold: user.vendorInfo.shippingSettings?.freeShippingThreshold || 0,
                deliveryTime:          user.vendorInfo.shippingSettings?.deliveryTime || '2 a 5 dias úteis',
                returnPolicy:          user.vendorInfo.shippingSettings?.returnPolicy || '14 dias para devolução',
                pickupLine1:           user.vendorInfo.pickupAddress?.line1 || '',
                pickupCity:            user.vendorInfo.pickupAddress?.city || '',
                pickupPostalCode:      user.vendorInfo.pickupAddress?.postalCode || '',
                pickupCountry:         user.vendorInfo.pickupAddress?.country || 'Guiné-Bissau',
            });
            setLogoUrl(user.vendorInfo.logo || '');
            setBannerUrl(user.vendorInfo.banner || '');
            setAllowsDelivery(user.vendorInfo.allowsDelivery !== false);
            setAllowsPickup(!!user.vendorInfo.allowsPickup);
        }
    }, [user]);

    const handleUpload = async (e, type) => {
        const file = e.target.files[0];
        if (!file) return;

        const uploadData = new FormData();
        uploadData.append('image', file);

        try {
            const res = await fetch('/api/upload', { method: 'POST', body: uploadData });
            const data = await res.json();
            if (res.ok) {
                if (type === 'logo') setLogoUrl(data.imageUrl);
                else setBannerUrl(data.imageUrl);
                setSuccessMsg('Imagem carregada! Clique em Salvar para persistir.');
            } else {
                setErrorMsg('Falha ao enviar imagem.');
            }
        } catch {
            setErrorMsg('Erro de conexão no upload.');
        }
    };

    const handleSave = async (e) => {
        e.preventDefault();
        if (!allowsDelivery && !allowsPickup) {
            setErrorMsg('A loja deve ter pelo menos um método de entrega ativo (Envio ao Domicílio ou Levantamento)!');
            return;
        }

        setLoading(true);
        setSuccessMsg(null);
        setErrorMsg(null);

        try {
            const payload = {
                vendorInfo: {
                    storeName:      formData.storeName,
                    description:    formData.description,
                    logo:           logoUrl,
                    banner:         bannerUrl,
                    slug:           user.vendorInfo?.slug,
                    allowsDelivery,
                    allowsPickup,
                    shippingSettings: {
                        flatRate:              Number(formData.shippingFlatRate),
                        freeShippingThreshold: Number(formData.freeShippingThreshold),
                        deliveryTime:          formData.deliveryTime,
                        returnPolicy:          formData.returnPolicy,
                    },
                    pickupAddress: {
                        line1:      formData.pickupLine1,
                        city:       formData.pickupCity,
                        postalCode: formData.pickupPostalCode,
                        country:    formData.pickupCountry,
                    },
                },
                phone: formData.phone,
            };

            const res = await fetch('/api/vendors/profile', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${user.token}`,
                },
                body: JSON.stringify(payload),
            });

            if (res.ok) {
                const updatedUser = await res.json();
                setUser({ ...user, ...updatedUser, token: user.token });
                setSuccessMsg('Configurações da loja salvas com sucesso!');
            } else {
                const data = await res.json();
                setErrorMsg(data.message || 'Erro ao salvar configurações.');
            }
        } catch (err) {
            setErrorMsg('Falha na comunicação com o servidor.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6 pb-12 max-w-4xl mx-auto">
            {/* Header */}
            <div>
                <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
                    <Store className="text-indigo-600" size={28} />
                    Configurações da Loja Parceira
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                    Personalize o nome da loja, logótipo, banner, taxas de entrega e morada de levantamento
                </p>
            </div>

            {successMsg && (
                <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center gap-2 text-xs sm:text-sm font-medium text-emerald-800">
                    <CheckCircle size={18} className="text-emerald-600" /> {successMsg}
                </div>
            )}

            {errorMsg && (
                <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-2xl flex items-center gap-2 text-xs sm:text-sm font-medium text-rose-800">
                    <AlertCircle size={18} className="text-rose-600" /> {errorMsg}
                </div>
            )}

            <form onSubmit={handleSave} className="space-y-6 text-xs sm:text-sm">
                
                {/* 1. Visual & Branding */}
                <div className="bg-white rounded-3xl p-5 sm:p-8 border border-slate-100 shadow-sm space-y-4">
                    <h3 className="font-black text-slate-900 text-base mb-1 flex items-center gap-2">
                        <ImageIcon className="text-indigo-600" size={18} /> Visual da Loja (Banner & Logótipo)
                    </h3>

                    {/* Banner Preview & Upload */}
                    <div>
                        <label className="block font-bold text-slate-700 mb-2">Banner Superior da Loja</label>
                        <div
                            className="h-32 sm:h-44 rounded-2xl bg-slate-100 bg-cover bg-center border border-slate-200 flex items-center justify-center relative overflow-hidden"
                            style={bannerUrl ? { backgroundImage: `url(${bannerUrl})` } : {}}
                        >
                            {!bannerUrl && <span className="text-slate-400 text-xs">Sem banner selecionado</span>}
                            <label className="absolute bottom-3 right-3 px-3 py-1.5 bg-black/70 hover:bg-black text-white text-xs font-bold rounded-xl cursor-pointer flex items-center gap-1.5 backdrop-blur-sm transition-all">
                                <Upload size={14} /> Trocar Banner
                                <input type="file" accept="image/*" className="hidden" onChange={(e) => handleUpload(e, 'banner')} />
                            </label>
                        </div>
                    </div>

                    {/* Logo Preview & Upload */}
                    <div>
                        <label className="block font-bold text-slate-700 mb-2">Logótipo / Foto de Perfil</label>
                        <div className="flex items-center gap-4">
                            <div className="w-20 h-20 rounded-2xl bg-slate-100 border border-slate-200 overflow-hidden flex items-center justify-center flex-shrink-0">
                                {logoUrl ? (
                                    <img src={logoUrl} alt="Logo" className="w-full h-full object-cover" />
                                ) : (
                                    <Store size={28} className="text-slate-400" />
                                )}
                            </div>
                            <label className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl cursor-pointer flex items-center gap-1.5 transition-all">
                                <Upload size={14} /> Carregar Logo
                                <input type="file" accept="image/*" className="hidden" onChange={(e) => handleUpload(e, 'logo')} />
                            </label>
                        </div>
                    </div>
                </div>

                {/* 2. Informações Gerais */}
                <div className="bg-white rounded-3xl p-5 sm:p-8 border border-slate-100 shadow-sm space-y-4">
                    <h3 className="font-black text-slate-900 text-base mb-1 flex items-center gap-2">
                        <Store className="text-indigo-600" size={18} /> Dados da Loja
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block font-bold text-slate-700 mb-1">Nome da Loja</label>
                            <input
                                type="text"
                                value={formData.storeName}
                                onChange={(e) => setFormData({ ...formData, storeName: e.target.value })}
                                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-500 font-bold"
                                required
                            />
                        </div>

                        <div>
                            <label className="block font-bold text-slate-700 mb-1">Telefone / WhatsApp Comercial</label>
                            <input
                                type="text"
                                value={formData.phone}
                                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-500"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block font-bold text-slate-700 mb-1">Descrição / Apresentação</label>
                        <textarea
                            rows={3}
                            placeholder="Descreva a sua loja para os clientes da LumoBissau..."
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-500"
                        />
                    </div>
                </div>

                {/* 3. Métodos de Entrega & Levantamento */}
                <div className="bg-white rounded-3xl p-5 sm:p-8 border border-slate-100 shadow-sm space-y-4">
                    <h3 className="font-black text-slate-900 text-base mb-1 flex items-center gap-2">
                        <Truck className="text-indigo-600" size={18} /> Modalidades de Envio
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <label className={`p-4 rounded-2xl border cursor-pointer flex items-center justify-between transition-all ${
                            allowsDelivery ? 'bg-indigo-50/50 border-indigo-300' : 'bg-slate-50 border-slate-200'
                        }`}>
                            <div>
                                <span className="font-bold block text-slate-800">Envio ao Domicílio</span>
                                <span className="text-[11px] text-slate-500">Enviar artigos por estafeta/transportadora</span>
                            </div>
                            <input
                                type="checkbox"
                                checked={allowsDelivery}
                                onChange={(e) => setAllowsDelivery(e.target.checked)}
                                className="rounded text-indigo-600 focus:ring-indigo-500 w-5 h-5"
                            />
                        </label>

                        <label className={`p-4 rounded-2xl border cursor-pointer flex items-center justify-between transition-all ${
                            allowsPickup ? 'bg-indigo-50/50 border-indigo-300' : 'bg-slate-50 border-slate-200'
                        }`}>
                            <div>
                                <span className="font-bold block text-slate-800">Levantamento no Local</span>
                                <span className="text-[11px] text-slate-500">Permitir retirada gratuita no seu espaço</span>
                            </div>
                            <input
                                type="checkbox"
                                checked={allowsPickup}
                                onChange={(e) => setAllowsPickup(e.target.checked)}
                                className="rounded text-indigo-600 focus:ring-indigo-500 w-5 h-5"
                            />
                        </label>
                    </div>

                    {/* Taxas de entrega */}
                    {allowsDelivery && (
                        <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block font-bold text-slate-700 mb-1">Taxa Fixa de Envio (FCFA)</label>
                                <input
                                    type="number"
                                    min="0"
                                    value={formData.shippingFlatRate}
                                    onChange={(e) => setFormData({ ...formData, shippingFlatRate: e.target.value })}
                                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-500 font-mono"
                                />
                            </div>

                            <div>
                                <label className="block font-bold text-slate-700 mb-1">Prazo de Entrega Estimado</label>
                                <input
                                    type="text"
                                    value={formData.deliveryTime}
                                    onChange={(e) => setFormData({ ...formData, deliveryTime: e.target.value })}
                                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-500"
                                />
                            </div>
                        </div>
                    )}

                    {/* Morada de levantamento */}
                    {allowsPickup && (
                        <div className="pt-2 border-t border-slate-100 space-y-3">
                            <h4 className="font-bold text-slate-700 text-xs uppercase tracking-wider flex items-center gap-1.5">
                                <MapPin size={14} className="text-indigo-600" /> Endereço de Levantamento
                            </h4>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block font-medium text-slate-600 mb-1">Rua / Bairro</label>
                                    <input
                                        type="text"
                                        placeholder="Ex: Av. Combatentes da Liberdade"
                                        value={formData.pickupLine1}
                                        onChange={(e) => setFormData({ ...formData, pickupLine1: e.target.value })}
                                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-500"
                                        required={allowsPickup}
                                    />
                                </div>
                                <div>
                                    <label className="block font-medium text-slate-600 mb-1">Cidade</label>
                                    <input
                                        type="text"
                                        placeholder="Ex: Bissau"
                                        value={formData.pickupCity}
                                        onChange={(e) => setFormData({ ...formData, pickupCity: e.target.value })}
                                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-500"
                                        required={allowsPickup}
                                    />
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Submit button */}
                <div className="flex justify-end pt-2">
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full sm:w-auto px-8 py-3.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-bold rounded-2xl shadow-lg shadow-indigo-600/25 active:scale-95 transition-all flex items-center justify-center gap-2"
                    >
                        {loading ? (
                            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                        ) : (
                            <>
                                <Save size={18} /> Guardar Configurações
                            </>
                        )}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default VendorSettings;
