import React, { useEffect, useState, useContext } from "react";
import { 
  Users, Search, User, Mail, Phone, Calendar, 
  ShieldCheck, ShieldAlert, Trash2, Eye, X, CheckCircle, 
  AlertCircle, ShoppingBag, MapPin, MessageSquare, ExternalLink 
} from "lucide-react";
import { AuthContext } from "../context/Authcontext";
import { useCurrency } from "../context/CurrencyContext";

const AdminClients = () => {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedClient, setSelectedClient] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const { admin } = useContext(AuthContext);
  const { formatPrice } = useCurrency();
  const token = localStorage.getItem("adminToken");

  const fetchClients = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/clients`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Erro ao carregar clientes");
      const data = await res.json();
      setClients(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClients();
  }, []);

  const handleBlock = async (clientId, currentStatus) => {
    try {
      const res = await fetch(`/api/clients/${clientId}/block`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Erro ao atualizar status");
      setClients(prev => prev.map(c => c._id === clientId ? { ...c, isBlocked: !currentStatus } : c));
      if (selectedClient && selectedClient._id === clientId) {
        setSelectedClient(prev => ({ ...prev, isBlocked: !currentStatus }));
      }
    } catch (err) {
      console.error(err);
      alert(err.message);
    }
  };

  const handleDelete = async (clientId) => {
    if (!window.confirm("Tem a certeza que deseja apagar a conta deste cliente?")) return;
    try {
      const res = await fetch(`/api/clients/${clientId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Erro ao eliminar cliente");
      setClients(prev => prev.filter(c => c._id !== clientId));
      setModalVisible(false);
    } catch (err) {
      console.error(err);
      alert(err.message);
    }
  };

  const formatAddress = (addr) => {
    if (!addr) return "Não informada";
    if (typeof addr === "string") return addr;
    const parts = [addr.line1, addr.city, addr.country].filter(Boolean);
    return parts.length > 0 ? parts.join(", ") : "Não informada";
  };

  const filteredClients = clients.filter(c => {
    if (!search) return true;
    const term = search.toLowerCase();
    return (
      (c.name || "").toLowerCase().includes(term) || 
      (c.email || "").toLowerCase().includes(term) ||
      (c.phone || "").toLowerCase().includes(term)
    );
  });

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
            <Users className="text-purple-600" size={28} />
            Gestão de Clientes
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Visualize dados cadastrais completos, contacto direto e histórico de compras
          </p>
        </div>
        <span className="text-xs font-bold text-slate-600 bg-slate-100 px-3 py-1.5 rounded-xl self-start sm:self-auto border border-slate-200">
          {filteredClients.length} {filteredClients.length === 1 ? 'cliente' : 'clientes'}
        </span>
      </div>

      {/* Search Input */}
      <div className="relative">
        <Search size={16} className="absolute left-3.5 top-3.5 text-slate-400" />
        <input
          type="text"
          placeholder="Pesquisar por nome, email ou número de telefone..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl outline-none focus:border-purple-500 text-xs sm:text-sm transition-all shadow-xs"
        />
      </div>

      {/* Clients Grid */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-purple-600"></div>
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">A carregar clientes...</span>
        </div>
      ) : filteredClients.length === 0 ? (
        <div className="bg-white rounded-3xl p-10 text-center border border-slate-100 shadow-sm max-w-md mx-auto">
          <Users size={36} className="text-slate-300 mx-auto mb-2" />
          <h3 className="font-bold text-slate-800 text-sm mb-1">Nenhum cliente encontrado</h3>
          <p className="text-xs text-slate-400">Tente ajustar a sua pesquisa.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
          {filteredClients.map((client) => {
            const isBlocked = client.isBlocked;
            return (
              <div
                key={client._id}
                className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-100 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-4"
              >
                <div className="flex items-start gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-purple-100 to-indigo-100 text-purple-700 flex items-center justify-center font-black text-lg shrink-0">
                    {client.name ? client.name.charAt(0).toUpperCase() : <User size={20} />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <h3 className="font-bold text-slate-900 text-sm truncate">{client.name || "Cliente sem Nome"}</h3>
                      {isBlocked && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-600 border border-rose-200 shrink-0">
                          Bloqueado
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-400 truncate mt-0.5 flex items-center gap-1">
                      <Mail size={12} className="text-slate-400 shrink-0" /> {client.email}
                    </p>
                    {client.phone ? (
                      <p className="text-xs font-semibold text-slate-700 mt-1 flex items-center gap-1.5">
                        <Phone size={12} className="text-purple-600 shrink-0" />
                        <span>{client.phone}</span>
                      </p>
                    ) : (
                      <p className="text-[11px] text-slate-400 mt-1 italic">Sem telefone</p>
                    )}
                  </div>
                </div>

                {/* Micro KPIs */}
                <div className="grid grid-cols-2 gap-2 py-2 px-3 bg-slate-50 rounded-xl text-center">
                  <div>
                    <span className="text-[10px] text-slate-400 font-semibold block uppercase">Pedidos</span>
                    <span className="text-xs font-black text-slate-800">{client.totalOrders || 0}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 font-semibold block uppercase">Gasto Total</span>
                    <span className="text-xs font-black text-purple-700">{formatPrice(client.totalSpent || 0)}</span>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-50 flex items-center justify-between gap-2">
                  <button
                    onClick={() => {
                      setSelectedClient(client);
                      setModalVisible(true);
                    }}
                    className="px-3 py-1.5 bg-purple-50 hover:bg-purple-100 text-purple-700 font-bold text-xs rounded-xl flex items-center gap-1 active:scale-95 transition-all"
                  >
                    <Eye size={14} /> Ver Detalhes
                  </button>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => handleBlock(client._id, isBlocked)}
                      className={`px-3 py-1.5 rounded-xl font-bold text-xs transition-all active:scale-95 flex items-center gap-1 ${
                        isBlocked
                          ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200"
                          : "bg-amber-50 text-amber-700 hover:bg-amber-100 border border-amber-200"
                      }`}
                    >
                      {isBlocked ? <ShieldCheck size={14} /> : <ShieldAlert size={14} />}
                      {isBlocked ? "Desbloquear" : "Bloquear"}
                    </button>

                    <button
                      onClick={() => handleDelete(client._id)}
                      title="Eliminar cliente"
                      className="p-1.5 bg-slate-100 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-xl transition-all active:scale-95"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Client Detail Modal */}
      {modalVisible && selectedClient && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white w-full sm:max-w-xl max-h-[90vh] rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-slide-up">
            
            {/* Modal Header */}
            <div className="p-4 sm:p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
              <h3 className="font-black text-slate-900 text-base sm:text-lg flex items-center gap-2">
                <User className="text-purple-600" size={20} /> Detalhes do Cliente
              </h3>
              <button
                onClick={() => setModalVisible(false)}
                className="w-8 h-8 rounded-full bg-slate-200/80 text-slate-600 flex items-center justify-center hover:bg-slate-300 transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-5 sm:p-6 overflow-y-auto space-y-5 text-xs sm:text-sm">
              
              {/* Profile Card */}
              <div className="flex items-center gap-3.5 pb-4 border-b border-slate-100">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-600 text-white flex items-center justify-center font-black text-2xl shadow-md shadow-purple-200">
                  {selectedClient.name ? selectedClient.name.charAt(0).toUpperCase() : <User size={28} />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h4 className="font-black text-slate-900 text-lg truncate">{selectedClient.name || "Sem Nome"}</h4>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${selectedClient.isBlocked ? "bg-rose-50 text-rose-600 border border-rose-200" : "bg-emerald-50 text-emerald-700 border border-emerald-200"}`}>
                      {selectedClient.isBlocked ? "Bloqueado" : "Ativo"}
                    </span>
                  </div>
                  <p className="text-slate-500 text-xs mt-0.5">{selectedClient.email}</p>
                  <p className="text-[11px] text-slate-400 mt-1">
                    Membro desde {new Date(selectedClient.createdAt).toLocaleDateString("pt-PT")}
                  </p>
                </div>
              </div>

              {/* Contact Actions */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {selectedClient.phone ? (
                  <>
                    <a
                      href={`tel:${selectedClient.phone}`}
                      className="p-2.5 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-700 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <Phone size={14} /> Ligar
                    </a>
                    <a
                      href={`https://wa.me/${selectedClient.phone.replace(/\D/g, '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <MessageSquare size={14} /> WhatsApp
                    </a>
                  </>
                ) : (
                  <div className="p-2.5 rounded-xl bg-slate-50 text-slate-400 text-xs flex items-center justify-center col-span-2">
                    Sem telefone registado
                  </div>
                )}
                <a
                  href={`mailto:${selectedClient.email}`}
                  className="p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Mail size={14} /> Email
                </a>
              </div>

              {/* Data Table */}
              <div className="bg-slate-50/80 rounded-2xl p-4 border border-slate-100 space-y-2.5">
                <div className="flex justify-between py-1 border-b border-slate-200/50">
                  <span className="text-slate-400 font-medium">Nome Completo:</span>
                  <span className="font-bold text-slate-800">{selectedClient.name || "N/A"}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-200/50">
                  <span className="text-slate-400 font-medium">Email:</span>
                  <span className="font-bold text-slate-800">{selectedClient.email}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-200/50">
                  <span className="text-slate-400 font-medium">Telefone de Contacto:</span>
                  <span className="font-bold text-slate-800">{selectedClient.phone || "Não informado"}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-200/50">
                  <span className="text-slate-400 font-medium">Morada / Endereço:</span>
                  <span className="font-bold text-slate-800 text-right max-w-[240px]">
                    {formatAddress(selectedClient.address)}
                  </span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-slate-400 font-medium">Total de Encomendas:</span>
                  <span className="font-black text-slate-800">{selectedClient.totalOrders || 0}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-slate-400 font-medium">Valor Total Gasto:</span>
                  <span className="font-black text-purple-700">{formatPrice(selectedClient.totalSpent || 0)}</span>
                </div>
              </div>

              {/* Recent Orders of this client */}
              {selectedClient.recentOrders && selectedClient.recentOrders.length > 0 && (
                <div>
                  <h5 className="font-black text-slate-800 text-xs uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <ShoppingBag size={14} className="text-purple-600" />
                    Últimas Encomendas ({selectedClient.recentOrders.length})
                  </h5>
                  <div className="space-y-2">
                    {selectedClient.recentOrders.map((ord) => (
                      <div
                        key={ord._id}
                        className="p-3 bg-white border border-slate-100 rounded-xl flex items-center justify-between shadow-2xs"
                      >
                        <div>
                          <span className="font-bold text-slate-900 text-xs">
                            #{ord._id.slice(-6).toUpperCase()}
                          </span>
                          <span className="text-[11px] text-slate-400 block">
                            {new Date(ord.createdAt).toLocaleDateString("pt-PT")}
                          </span>
                        </div>
                        <div className="text-right">
                          <span className="font-bold text-purple-700 text-xs block">
                            {formatPrice(ord.totalPrice || ord.total || 0)}
                          </span>
                          <span className="text-[10px] font-bold uppercase text-slate-500">
                            {ord.status || (ord.shopOrders && ord.shopOrders[0]?.status) || "pendente"}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
              <button
                onClick={() => handleBlock(selectedClient._id, selectedClient.isBlocked)}
                className="px-4 py-2 bg-amber-50 text-amber-700 font-bold text-xs rounded-xl active:scale-95 transition-all"
              >
                {selectedClient.isBlocked ? "Desbloquear Conta" : "Bloquear Conta"}
              </button>
              <button
                onClick={() => setModalVisible(false)}
                className="px-6 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold rounded-xl active:scale-95 transition-all"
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

export default AdminClients;
