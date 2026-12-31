import React, { useEffect, useState, useContext } from "react";
import { 
  Settings as SettingsIcon, Save, Edit3, Globe, Phone, Mail, 
  CreditCard, Truck, Gift, DollarSign, MapPin, CheckCircle, AlertCircle, RefreshCw 
} from "lucide-react";
import { SettingsContext } from "../context/SettingsContext";

const Settings = () => {
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("general");
  const [successMsg, setSuccessMsg] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);

  const { refreshSettings } = useContext(SettingsContext);
  const token = localStorage.getItem("adminToken");

  const [formData, setFormData] = useState({
    siteName: "LumoBissau",
    siteDescription: "",
    address: "",
    contactEmail: "",
    contactPhone: "",
    supportHours: "",
    maxShippingDays: 3,
    returnPolicyDays: 30,
    currency: "XOF",
    exchangeRateFCFA: 655.957,
    welcomeCouponCode: "BEMVINDO10",
    welcomeCouponDiscount: 10,
    freeShippingThreshold: 50000,
    paymentConfig: {
      orangeMoneyNumber: "",
      iban: "",
      bankTransferInfo: "",
      creditCardEnabled: true
    }
  });

  const fetchSettings = async () => {
    setInitialLoading(true);
    try {
      const res = await fetch(`/api/settings`);
      if (!res.ok) throw new Error("Erro ao carregar definições.");
      const data = await res.json();
      setFormData({
        siteName: data.siteName || "LumoBissau",
        siteDescription: data.siteDescription || "",
        address: data.address || "",
        contactEmail: data.contactEmail || "",
        contactPhone: data.contactPhone || "",
        supportHours: data.supportHours || "",
        maxShippingDays: data.maxShippingDays || 3,
        returnPolicyDays: data.returnPolicyDays || 30,
        currency: data.currency || "XOF",
        exchangeRateFCFA: data.exchangeRateFCFA || 655.957,
        welcomeCouponCode: data.welcomeCouponCode || "BEMVINDO10",
        welcomeCouponDiscount: data.welcomeCouponDiscount || 10,
        freeShippingThreshold: data.freeShippingThreshold || 0,
        paymentConfig: {
          orangeMoneyNumber: data.paymentConfig?.orangeMoneyNumber || "",
          iban: data.paymentConfig?.iban || "",
          bankTransferInfo: data.paymentConfig?.bankTransferInfo || "",
          creditCardEnabled: data.paymentConfig?.creditCardEnabled !== false
        }
      });
    } catch (err) {
      console.error(err);
      setErrorMsg("Erro ao carregar configurações.");
    } finally {
      setInitialLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSuccessMsg(null);
    setErrorMsg(null);

    try {
      const res = await fetch(`/api/settings`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });

      if (!res.ok) throw new Error("Erro ao atualizar definições.");
      
      setSuccessMsg("Definições salvas com sucesso!");
      if (refreshSettings) refreshSettings();
    } catch (err) {
      setErrorMsg(err.message || "Erro de conexão.");
    } finally {
      setLoading(false);
    }
  };

  if (initialLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-3">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-purple-600"></div>
        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">A carregar definições...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
            <SettingsIcon className="text-purple-600" size={28} />
            Definições da Loja
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Configure dados da empresa, números Orange Money, prazos e moedas
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2 overflow-x-auto no-scrollbar">
        <button
          onClick={() => setActiveTab("general")}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${
            activeTab === "general"
              ? "bg-purple-600 text-white shadow-md shadow-purple-600/20"
              : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          <Globe size={16} className="inline mr-1.5" /> Informações Gerais
        </button>
        <button
          onClick={() => setActiveTab("payments")}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${
            activeTab === "payments"
              ? "bg-purple-600 text-white shadow-md shadow-purple-600/20"
              : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          <CreditCard size={16} className="inline mr-1.5" /> Pagamentos & Orange Money
        </button>
        <button
          onClick={() => setActiveTab("shipping")}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${
            activeTab === "shipping"
              ? "bg-purple-600 text-white shadow-md shadow-purple-600/20"
              : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          <Truck size={16} className="inline mr-1.5" /> Envios & Devoluções
        </button>
        <button
          onClick={() => setActiveTab("marketing")}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${
            activeTab === "marketing"
              ? "bg-purple-600 text-white shadow-md shadow-purple-600/20"
              : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          <Gift size={16} className="inline mr-1.5" /> Boas-Vindas & Taxas
        </button>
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

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* TAB 1: GERAL */}
        {activeTab === "general" && (
          <div className="bg-white rounded-3xl p-5 sm:p-8 border border-slate-100 shadow-sm space-y-4 text-xs sm:text-sm">
            <h3 className="font-black text-slate-900 text-base mb-2">Identidade da Loja</h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Nome do Website</label>
                <input
                  type="text"
                  value={formData.siteName}
                  onChange={(e) => setFormData({ ...formData, siteName: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-purple-500"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Email de Contacto</label>
                <input
                  type="email"
                  value={formData.contactEmail}
                  onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-purple-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Telefone / WhatsApp de Apoio</label>
                <input
                  type="text"
                  value={formData.contactPhone}
                  onChange={(e) => setFormData({ ...formData, contactPhone: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Horário de Atendimento</label>
                <input
                  type="text"
                  placeholder="Seg - Sáb: 08h às 19h"
                  value={formData.supportHours}
                  onChange={(e) => setFormData({ ...formData, supportHours: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-purple-500"
                />
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Morada Principal da Sede</label>
              <input
                type="text"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-purple-500"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Breve Descrição (SEO)</label>
              <textarea
                rows={3}
                value={formData.siteDescription}
                onChange={(e) => setFormData({ ...formData, siteDescription: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-purple-500"
              />
            </div>
          </div>
        )}

        {/* TAB 2: PAGAMENTOS */}
        {activeTab === "payments" && (
          <div className="bg-white rounded-3xl p-5 sm:p-8 border border-slate-100 shadow-sm space-y-4 text-xs sm:text-sm">
            <h3 className="font-black text-slate-900 text-base mb-2">Canais de Pagamento</h3>
            
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 space-y-3">
              <h4 className="font-bold text-amber-900 uppercase tracking-wider text-xs flex items-center gap-1.5">
                <CreditCard size={16} /> Orange Money Bissau
              </h4>
              <p className="text-xs text-amber-800">
                Os clientes enviarão os pagamentos móveis para este número e submeterão o comprovativo pelo WhatsApp.
              </p>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Número de Telefone Orange Money</label>
                <input
                  type="text"
                  placeholder="+245 955 000 000"
                  value={formData.paymentConfig.orangeMoneyNumber}
                  onChange={(e) => setFormData({
                    ...formData,
                    paymentConfig: { ...formData.paymentConfig, orangeMoneyNumber: e.target.value }
                  })}
                  className="w-full px-3.5 py-2.5 bg-white border border-amber-300 rounded-xl outline-none focus:border-amber-500 font-mono font-bold text-sm"
                />
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-blue-50 border border-blue-200 space-y-3">
              <h4 className="font-bold text-blue-900 uppercase tracking-wider text-xs flex items-center gap-1.5">
                <CreditCard size={16} /> Transferência Bancária
              </h4>
              <div>
                <label className="block font-bold text-slate-700 mb-1">IBAN / Número de Conta</label>
                <input
                  type="text"
                  placeholder="GW00 0000 0000 0000 0000"
                  value={formData.paymentConfig.iban}
                  onChange={(e) => setFormData({
                    ...formData,
                    paymentConfig: { ...formData.paymentConfig, iban: e.target.value }
                  })}
                  className="w-full px-3.5 py-2.5 bg-white border border-blue-300 rounded-xl outline-none focus:border-blue-500 font-mono font-bold text-sm"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Instruções Adicionais de Depósito</label>
                <textarea
                  rows={2}
                  placeholder="Ex: Titular da conta: Lumo Shop Lda. Banco: BDU / BAO"
                  value={formData.paymentConfig.bankTransferInfo}
                  onChange={(e) => setFormData({
                    ...formData,
                    paymentConfig: { ...formData.paymentConfig, bankTransferInfo: e.target.value }
                  })}
                  className="w-full px-3.5 py-2.5 bg-white border border-blue-300 rounded-xl outline-none focus:border-blue-500"
                />
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: ENVIOS */}
        {activeTab === "shipping" && (
          <div className="bg-white rounded-3xl p-5 sm:p-8 border border-slate-100 shadow-sm space-y-4 text-xs sm:text-sm">
            <h3 className="font-black text-slate-900 text-base mb-2">Políticas de Envio e Devoluções</h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Prazo Máximo de Entrega (Dias)</label>
                <input
                  type="number"
                  min="1"
                  value={formData.maxShippingDays}
                  onChange={(e) => setFormData({ ...formData, maxShippingDays: Number(e.target.value) })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Prazo para Devoluções (Dias)</label>
                <input
                  type="number"
                  min="1"
                  value={formData.returnPolicyDays}
                  onChange={(e) => setFormData({ ...formData, returnPolicyDays: Number(e.target.value) })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-purple-500"
                />
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Valor Mínimo para Envio Grátis (FCFA)</label>
              <input
                type="number"
                min="0"
                value={formData.freeShippingThreshold}
                onChange={(e) => setFormData({ ...formData, freeShippingThreshold: Number(e.target.value) })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-purple-500 font-mono"
              />
              <p className="text-[11px] text-slate-400 mt-1">Coloque 0 se não quiser ativar envio grátis automático.</p>
            </div>
          </div>
        )}

        {/* TAB 4: MARKETING & MOEDA */}
        {activeTab === "marketing" && (
          <div className="bg-white rounded-3xl p-5 sm:p-8 border border-slate-100 shadow-sm space-y-4 text-xs sm:text-sm">
            <h3 className="font-black text-slate-900 text-base mb-2">Cupom de Boas-Vindas & Moeda</h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Código do Cupom de Boas-Vindas</label>
                <input
                  type="text"
                  value={formData.welcomeCouponCode}
                  onChange={(e) => setFormData({ ...formData, welcomeCouponCode: e.target.value.toUpperCase() })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-purple-500 font-mono font-bold"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Desconto de Boas-Vindas (%)</label>
                <input
                  type="number"
                  min="1"
                  max="99"
                  value={formData.welcomeCouponDiscount}
                  onChange={(e) => setFormData({ ...formData, welcomeCouponDiscount: Number(e.target.value) })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-purple-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Moeda Padrão</label>
                <select
                  value={formData.currency}
                  onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-purple-500 font-bold"
                >
                  <option value="XOF">XOF / FCFA (Franco CFA)</option>
                  <option value="EUR">EUR (€)</option>
                  <option value="USD">USD ($)</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Cotação EUR / FCFA</label>
                <input
                  type="number"
                  step="0.001"
                  value={formData.exchangeRateFCFA}
                  onChange={(e) => setFormData({ ...formData, exchangeRateFCFA: Number(e.target.value) })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-purple-500 font-mono"
                />
              </div>
            </div>
          </div>
        )}

        {/* Submit Bar */}
        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={loading}
            className="w-full sm:w-auto px-8 py-3.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-bold rounded-2xl shadow-lg shadow-purple-600/25 active:scale-95 transition-all flex items-center justify-center gap-2 text-xs sm:text-sm"
          >
            {loading ? (
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
            ) : (
              <>
                <Save size={18} /> Salvar Alterações
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default Settings;
