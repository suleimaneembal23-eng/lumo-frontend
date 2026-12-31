import React, { useEffect, useState } from "react";
import { 
  Tag, Plus, Trash2, Edit2, Send, ShoppingCart, 
  CheckCircle, AlertCircle, Clock, Gift, Sparkles, X, Mail 
} from "lucide-react";

const categoryOptions = [
  "Todas as Categorias",
  "Roupa Masculina",
  "Roupa Feminina",
  "Acessórios",
  "Destaques",
  "Top Vendidos",
];

const AdminMarketing = () => {
  const [activeTab, setActiveTab] = useState("promotions");
  const [promotions, setPromotions] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingPromo, setEditingPromo] = useState(null);
  const token = localStorage.getItem("adminToken");

  // Form State
  const [promoForm, setPromoForm] = useState({
    title: "",
    code: "",
    discount: 10,
    validUntil: "",
    isDailyDeal: false,
    isNewUserCoupon: false,
    active: true,
    categories: []
  });

  // Email State
  const [emailSubject, setEmailSubject] = useState("");
  const [emailContent, setEmailContent] = useState("");
  const [emailActionText, setEmailActionText] = useState("Aproveitar Oferta");
  const [emailActionUrl, setEmailActionUrl] = useState("https://lumobissau.com");
  const [sendingEmail, setSendingEmail] = useState(false);
  const [triggeringCart, setTriggeringCart] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const promoRes = await fetch(`/api/marketing/promotions`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const promos = await promoRes.json();
      setPromotions(Array.isArray(promos) ? promos : []);

      const res = await fetch(`/api/products`);
      const prods = await res.json();
      setProducts(Array.isArray(prods) ? prods : []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleOpenModal = (promo = null) => {
    if (promo) {
      setEditingPromo(promo);
      setPromoForm({
        title: promo.title || "",
        code: promo.code || "",
        discount: promo.discount || 10,
        validUntil: promo.validUntil ? promo.validUntil.split('T')[0] : "",
        isDailyDeal: !!promo.isDailyDeal,
        isNewUserCoupon: !!promo.isNewUserCoupon,
        active: !!promo.active,
        categories: promo.categories || []
      });
    } else {
      setEditingPromo(null);
      setPromoForm({
        title: "",
        code: "",
        discount: 10,
        validUntil: "",
        isDailyDeal: false,
        isNewUserCoupon: false,
        active: true,
        categories: []
      });
    }
    setModalVisible(true);
  };

  const handleDeletePromotion = async (id) => {
    if (!window.confirm("Eliminar esta promoção?")) return;
    try {
      const res = await fetch(`/api/marketing/promotions/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setPromotions(prev => prev.filter(p => p._id !== id));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSavePromotion = async (e) => {
    e.preventDefault();
    try {
      const body = {
        ...promoForm,
        validUntil: promoForm.validUntil ? new Date(promoForm.validUntil).toISOString() : undefined,
      };

      const url = editingPromo
        ? `/api/marketing/promotions/${editingPromo._id}`
        : "/api/marketing/promotions";
      const method = editingPromo ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(body),
      });

      if (!res.ok) throw new Error("Erro ao salvar promoção");

      setModalVisible(false);
      fetchData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleTriggerAbandonedCart = async () => {
    setTriggeringCart(true);
    try {
      const res = await fetch(`/api/marketing/abandoned-carts/trigger`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      alert(data.message || "Recuperação disparada!");
    } catch (err) {
      alert("Erro ao disparar: " + err.message);
    } finally {
      setTriggeringCart(false);
    }
  };

  const handleSendEmail = async (e) => {
    e.preventDefault();
    if (!emailSubject || !emailContent) return alert("Preencha assunto e mensagem.");

    setSendingEmail(true);
    try {
      const res = await fetch(`/api/marketing/send-email`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          subject: emailSubject,
          content: emailContent,
          actionText: emailActionText,
          actionUrl: emailActionUrl,
          segment: "all_users"
        })
      });

      if (!res.ok) throw new Error("Falha ao enviar emails");
      alert("Disparo de emails concluído com sucesso!");
      setEmailSubject("");
      setEmailContent("");
    } catch (err) {
      alert("Erro: " + err.message);
    } finally {
      setSendingEmail(false);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
            <Tag className="text-purple-600" size={28} />
            Marketing & Campanhas
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Gerencie cupões de desconto, promoções automáticas e campanhas de email
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        <button
          onClick={() => setActiveTab("promotions")}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
            activeTab === "promotions"
              ? "bg-purple-600 text-white shadow-md shadow-purple-600/20"
              : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          🏷️ Cupões & Promoções
        </button>
        <button
          onClick={() => setActiveTab("email")}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
            activeTab === "email"
              ? "bg-purple-600 text-white shadow-md shadow-purple-600/20"
              : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          📧 Email Marketing & Carrinhos
        </button>
      </div>

      {activeTab === "promotions" && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              onClick={() => handleOpenModal()}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-bold text-xs sm:text-sm rounded-xl shadow-lg shadow-purple-600/25 active:scale-95 transition-all"
            >
              <Plus size={16} /> Criar Novo Cupão / Promoção
            </button>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-3">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-purple-600"></div>
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">A carregar promoções...</span>
            </div>
          ) : promotions.length === 0 ? (
            <div className="bg-white rounded-3xl p-10 text-center border border-slate-100 shadow-sm max-w-md mx-auto">
              <Gift size={36} className="text-slate-300 mx-auto mb-2" />
              <h3 className="font-bold text-slate-800 text-sm mb-1">Nenhum cupão ativo</h3>
              <p className="text-xs text-slate-400">Crie o seu primeiro cupão de desconto para os clientes.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
              {promotions.map((promo) => (
                <div
                  key={promo._id}
                  className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-100 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="font-mono text-xs font-black px-2.5 py-1 bg-purple-50 text-purple-700 rounded-lg border border-purple-200">
                        {promo.code}
                      </span>
                      <span className="text-base font-black text-emerald-600">
                        {promo.discount}% OFF
                      </span>
                    </div>

                    <h3 className="font-bold text-slate-900 text-sm">{promo.title}</h3>
                    
                    <div className="flex flex-wrap gap-1 mt-2">
                      {promo.isDailyDeal && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-600 border border-rose-200">
                          Oferta do Dia
                        </span>
                      )}
                      {promo.isNewUserCoupon && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-600 border border-indigo-200">
                          Novo Cliente
                        </span>
                      )}
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                        promo.active ? "bg-emerald-50 text-emerald-600 border-emerald-200" : "bg-slate-50 text-slate-500 border-slate-200"
                      }`}>
                        {promo.active ? "Ativo" : "Inativo"}
                      </span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-50 flex items-center justify-between">
                    <span className="text-[11px] text-slate-400">
                      {promo.validUntil ? `Até ${new Date(promo.validUntil).toLocaleDateString("pt-PT")}` : "Permanente"}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleOpenModal(promo)}
                        className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-600"
                      >
                        <Edit2 size={14} />
                      </button>
                      <button
                        onClick={() => handleDeletePromotion(promo._id)}
                        className="p-1.5 hover:bg-rose-50 rounded-lg text-rose-600"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === "email" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-3xl p-5 sm:p-8 border border-slate-100 shadow-sm">
            <h3 className="font-black text-slate-900 text-base sm:text-lg mb-1 flex items-center gap-2">
              <Mail className="text-purple-600" size={20} /> Disparo de Mensagem / Newsletter
            </h3>
            <p className="text-xs text-slate-400 mb-6">Envie comunicados e promoções para todos os utilizadores registados</p>

            <form onSubmit={handleSendEmail} className="space-y-4 text-xs sm:text-sm">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Assunto do Email</label>
                <input
                  type="text"
                  placeholder="Ex: Nova coleção de camisas 2026 já disponível!"
                  value={emailSubject}
                  onChange={(e) => setEmailSubject(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-purple-500"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Corpo da Mensagem</label>
                <textarea
                  rows={4}
                  placeholder="Escreva o texto da sua campanha..."
                  value={emailContent}
                  onChange={(e) => setEmailContent(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-purple-500"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Texto do Botão (CTA)</label>
                  <input
                    type="text"
                    value={emailActionText}
                    onChange={(e) => setEmailActionText(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-purple-500"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Link do Botão</label>
                  <input
                    type="text"
                    value={emailActionUrl}
                    onChange={(e) => setEmailActionUrl(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-purple-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={sendingEmail}
                className="w-full py-3.5 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl shadow-lg shadow-purple-600/25 active:scale-95 transition-all flex items-center justify-center gap-2 mt-2"
              >
                {sendingEmail ? "A enviar..." : <><Send size={16} /> Disparar Email para Todos os Clientes</>}
              </button>
            </form>
          </div>

          <div className="bg-white rounded-3xl p-5 sm:p-8 border border-slate-100 shadow-sm space-y-4">
            <h3 className="font-black text-slate-900 text-base mb-1 flex items-center gap-2">
              <ShoppingCart className="text-purple-600" size={20} /> Carrinhos Abandonados
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Dispare lembretes automáticos com desconto para clientes que deixaram produtos no carrinho sem finalizar.
            </p>

            <button
              onClick={handleTriggerAbandonedCart}
              disabled={triggeringCart}
              className="w-full py-3 bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs rounded-xl shadow-md shadow-amber-500/20 active:scale-95 transition-all flex items-center justify-center gap-2"
            >
              {triggeringCart ? "A processar..." : <><Sparkles size={16} /> Disparar Recuperação de Carrinhos</>}
            </button>
          </div>
        </div>
      )}

      {/* Modal Criar / Editar Promoção */}
      {modalVisible && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-slide-up max-h-[90vh]">
            <div className="p-4 sm:p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <h3 className="font-black text-slate-900 text-base">
                {editingPromo ? "Editar Promoção" : "Nova Promoção / Cupão"}
              </h3>
              <button
                onClick={() => setModalVisible(false)}
                className="w-8 h-8 rounded-full bg-slate-200/80 text-slate-600 flex items-center justify-center hover:bg-slate-300"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSavePromotion} className="p-5 sm:p-6 overflow-y-auto space-y-4 text-xs sm:text-sm">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Título da Promoção</label>
                <input
                  type="text"
                  placeholder="Ex: Black Friday Camisas"
                  value={promoForm.title}
                  onChange={(e) => setPromoForm({ ...promoForm, title: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-purple-500"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Código do Cupão</label>
                  <input
                    type="text"
                    placeholder="Ex: LUMO20"
                    value={promoForm.code}
                    onChange={(e) => setPromoForm({ ...promoForm, code: e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '') })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-purple-500 font-mono font-bold"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Desconto (%)</label>
                  <input
                    type="number"
                    min="1"
                    max="99"
                    value={promoForm.discount}
                    onChange={(e) => setPromoForm({ ...promoForm, discount: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-purple-500"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Data de Validade (opcional)</label>
                <input
                  type="date"
                  value={promoForm.validUntil}
                  onChange={(e) => setPromoForm({ ...promoForm, validUntil: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-purple-500"
                />
              </div>

              <div className="space-y-2 pt-2 border-t border-slate-100">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={promoForm.isDailyDeal}
                    onChange={(e) => setPromoForm({ ...promoForm, isDailyDeal: e.target.checked })}
                    className="rounded text-purple-600 focus:ring-purple-500"
                  />
                  <span className="font-semibold text-slate-700 text-xs">Marcar como "Oferta do Dia"</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={promoForm.isNewUserCoupon}
                    onChange={(e) => setPromoForm({ ...promoForm, isNewUserCoupon: e.target.checked })}
                    className="rounded text-purple-600 focus:ring-purple-500"
                  />
                  <span className="font-semibold text-slate-700 text-xs">Cupão exclusivo para novos registos</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={promoForm.active}
                    onChange={(e) => setPromoForm({ ...promoForm, active: e.target.checked })}
                    className="rounded text-purple-600 focus:ring-purple-500"
                  />
                  <span className="font-semibold text-slate-700 text-xs">Ativo imediatamente</span>
                </label>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalVisible(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 font-bold rounded-xl"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl shadow-md shadow-purple-600/20"
                >
                  Salvar Promoção
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminMarketing;
