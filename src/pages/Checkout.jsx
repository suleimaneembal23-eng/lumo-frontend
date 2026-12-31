import React, { useEffect, useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import {
  CheckCircle, CreditCard, Truck, MapPin,
  ChevronRight, Shield, ArrowLeft, Building2, Copy, Check
} from 'lucide-react';

import { AuthContext } from "../context/Authcontext";
import { SettingsContext } from "../context/SettingsContext";
import { cartService } from "../services/cartService";
import { useCurrency } from "../context/CurrencyContext";
import StripePaymentWrapper from "../components/StripePaymentWrapper";
import StripeForm from "../components/StripeForm";

const Checkout = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const { formatPrice } = useCurrency();
  const { settings } = useContext(SettingsContext);

  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentStep, setCurrentStep] = useState(1);
  const [deliveryPreferences, setDeliveryPreferences] = useState({});
  const [paymentMethod, setPaymentMethod] = useState("credit_card");
  const [successOrderId, setSuccessOrderId] = useState(null);
  const [copied, setCopied] = useState(false);

  const [formData, setFormData] = useState({
    line1: "",
    city: "", 
    postalCode: "",
    country: "Portugal",
    phone: ""
  });

  const steps = [
    { id: 1, title: "Morada", icon: <MapPin size={18} /> },
    { id: 2, title: "Envio", icon: <Truck size={18} /> },
    { id: 3, title: "Pagamento", icon: <CreditCard size={18} /> }
  ];

  // Carregar Carrinho
  useEffect(() => {
    const loadCart = async () => {
      if (!user) return navigate("/login?redirect=/checkout");
      try {
        setLoading(true);
        const data = await cartService.getCart();
        if (!data || !data.items || data.items.length === 0) {
          navigate("/cart");
          return;
        }
        setCart(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadCart();
  }, [user, navigate]);

  // Carregar Endereço do Perfil
  useEffect(() => {
    if (user) {
      fetch(`/api/clients/${user.id}`, {
        headers: { Authorization: `Bearer ${user.token}` }
      })
        .then(res => res.json())
        .then(data => {
          if (data.address) {
            setFormData(prev => ({
              ...prev,
              line1: data.address.line1 || "",
              city: data.address.city || "",
              country: data.address.country || "Portugal",
              postalCode: data.address.postalCode || "",
            }));
          }
          if (data.phone) setFormData(prev => ({ ...prev, phone: data.phone }));
        })
        .catch(err => console.error("Error fetching profile:", err));
    }
  }, [user]);

  // Cálculos
  const itemsSubtotal = cart?.items?.reduce((acc, item) => acc + item.price * item.quantity, 0) || 0;

  const getShopGroups = () => {
    if (!cart?.items) return [];
    return Object.values(
      cart.items.reduce((acc, item) => {
        const vendorObj = typeof item.shopId === 'object' ? item.shopId : null;
        const sId = vendorObj ? vendorObj._id?.toString() : (item.shopId?.toString() || 'default');
        if (!acc[sId]) {
          const vendorInfo = vendorObj?.vendorInfo;
          acc[sId] = {
            shopId: sId,
            shopName: item.shopName || vendorInfo?.storeName || 'Loja Principal',
            items: [],
            allowsDelivery: vendorInfo?.allowsDelivery !== false,
            allowsPickup:   !!vendorInfo?.allowsPickup,
            pickupAddress:  vendorInfo?.pickupAddress || null,
            deliveryTime:   vendorInfo?.shippingSettings?.deliveryTime || '3 a 5 dias úteis',
            originCity:     vendorInfo?.pickupAddress?.city || 'Bissau',
            shippingCost:   vendorInfo?.shippingSettings?.flatRate || 0,
          };
        }
        acc[sId].items.push(item);
        return acc;
      }, {})
    );
  };

  const resolveShippingCost = () => {
    let cost = 0;
    const shopGroups = getShopGroups();
    const hasAnyHomeDelivery = shopGroups.some(g => deliveryPreferences[g.shopId] !== 'pickup');
    if (hasAnyHomeDelivery) {
        const rate = settings?.shippingRates?.find(r => r.country === formData.country);
        cost = rate ? rate.cost : (settings?.shippingStandardPrice || 5);
    }
    return cost;
  };

  const shippingCost = resolveShippingCost();
  const total = itemsSubtotal + shippingCost;
  const shopGroups = getShopGroups();

  useEffect(() => {
    if (cart?.items) {
      const initialPrefs = {};
      getShopGroups().forEach(g => {
        if (g.allowsDelivery && !g.allowsPickup) initialPrefs[g.shopId] = 'home';
        else if (!g.allowsDelivery && g.allowsPickup) initialPrefs[g.shopId] = 'pickup';
        else initialPrefs[g.shopId] = 'home';
      });
      setDeliveryPreferences(initialPrefs);
    }
  }, [cart]);

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleNextStep = () => {
    if (currentStep === 1) {
      const hasHomeDelivery = shopGroups.some(g => deliveryPreferences[g.shopId] === 'home');
      const hasPickup = shopGroups.some(g => deliveryPreferences[g.shopId] === 'pickup');

      if (hasHomeDelivery) {
        if (!formData.line1 || !formData.city || !formData.phone) {
          return alert("Por favor preenche a morada, cidade e telefone para a entrega ao domicílio.");
        }
      } 
      if (hasPickup && !formData.phone) {
          return alert("Por favor indica o teu telefone de contacto.");
      }
    }
    setCurrentStep(currentStep + 1);
  };

  const handlePlaceOrder = async (additionalData = {}) => {
    try {
      const orderData = {
        items: cart.items.map(item => ({
          productId: item.productId?._id || item.productId || item.id,
          quantity: item.quantity,
          size: item.selectedSize,
          price: item.price
        })),
        shippingAddress: {
          line1: formData.line1 || "Levantamento em Loja",
          city: formData.city || "Lisboa",
          country: formData.country,
          postalCode: formData.postalCode || "1000",
          phone: formData.phone
        },
        paymentMethod,
        itemsPrice: itemsSubtotal,
        shippingPrice: shippingCost,
        totalPrice: total,
        deliveryPreferences,
        paymentResult: additionalData.paymentResult || null,
        status: additionalData.paymentResult?.status === 'succeeded' ? 'paid' : 'pending'
      };

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${user.token}`
        },
        body: JSON.stringify(orderData)
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || errorData.error || "Falha ao criar pedido");
      }

      const order = await res.json();
      await cartService.clearCart();
      setCart({ items: [], total: 0 });
      setSuccessOrderId(order._id);

    } catch (error) {
      console.error(error);
      alert(`Erro: ${error.message}`);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col justify-center items-center">
        <div className="animate-spin rounded-full h-10 w-10 border-2 border-purple-600 border-t-transparent mb-3"></div>
        <p className="text-slate-400 text-xs font-semibold">A carregar checkout...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-20 pt-4 sm:pt-8">
      <div className="container mx-auto px-3 sm:px-4 max-w-5xl">

        <h1 className="text-xl sm:text-3xl font-black text-slate-900 mb-6 flex items-center gap-2.5">
          Checkout Seguro
          <Shield className="text-emerald-500" size={24} />
        </h1>

        {successOrderId ? (
          <div className="bg-white rounded-3xl p-6 sm:p-10 text-center shadow-lg border border-slate-100 max-w-xl mx-auto">
            <div className="w-16 h-16 sm:w-20 sm:h-20 bg-emerald-100 text-emerald-600 rounded-3xl flex items-center justify-center mx-auto mb-4">
              <CheckCircle size={40} />
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mb-2">
              Pedido Confirmado! 🎉
            </h2>
            <p className="text-slate-500 text-xs sm:text-sm mb-6">
              A sua encomenda foi registada com sucesso na Lumo.
            </p>
            
            <div className="bg-slate-50 rounded-2xl p-4 sm:p-6 mb-6 border border-slate-200">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                Código de Rastreio (ID da Encomenda)
              </p>
              <div className="flex items-center justify-center gap-2">
                <span className="text-base sm:text-xl font-mono font-black text-slate-900 bg-white px-3 py-2 rounded-xl border border-slate-200 shadow-2xs">
                  {successOrderId.toUpperCase()}
                </span>
                <button 
                  onClick={() => {
                    navigator.clipboard.writeText(successOrderId);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 2000);
                  }}
                  className="bg-purple-600 text-white px-3.5 py-2 rounded-xl text-xs font-bold hover:bg-purple-700 transition-colors flex items-center gap-1.5 shadow-sm"
                >
                  {copied ? <Check size={14} /> : <Copy size={14} />}
                  {copied ? "Copiado!" : "Copiar"}
                </button>
              </div>
              <p className="text-[11px] text-slate-400 mt-3">
                Guarde este código para acompanhar o estado na página "Rastrear Pedido".
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button 
                onClick={() => navigate("/")}
                className="w-full sm:w-auto px-6 py-3 border border-slate-200 text-slate-700 font-bold rounded-xl text-xs hover:bg-slate-50 transition-colors"
              >
                Voltar à Loja
              </button>
              <button 
                onClick={() => navigate("/client/orders")}
                className="w-full sm:w-auto px-6 py-3 bg-slate-900 text-white font-bold rounded-xl text-xs hover:bg-purple-600 transition-all shadow-md"
              >
                Ver os Meus Pedidos
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

            {/* COLUNA ESQUERDA: ETAPAS */}
            <div className="lg:col-span-2 space-y-5">

              {/* BARRA DE PROGRESSO DAS ETAPAS */}
              <div className="bg-white p-3.5 sm:p-5 rounded-2xl border border-slate-100 shadow-xs flex justify-between items-center">
                {steps.map((step, index) => {
                  const isDone = currentStep > step.id;
                  const isCurrent = currentStep === step.id;
                  return (
                    <div key={step.id} className="flex items-center gap-2">
                      <div className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold text-xs transition-all ${
                        isDone
                          ? "bg-purple-600 text-white shadow-xs"
                          : isCurrent
                          ? "bg-purple-50 text-purple-700 border-2 border-purple-600"
                          : "bg-slate-100 text-slate-400"
                      }`}>
                        {isDone ? <Check size={14} /> : step.id}
                      </div>
                      <span className={`text-xs font-bold ${isCurrent ? 'text-slate-900' : 'text-slate-400'} hidden sm:inline`}>
                        {step.title}
                      </span>
                      {index < steps.length - 1 && (
                        <div className="w-8 sm:w-16 h-0.5 bg-slate-100 mx-1 sm:mx-2" />
                      )}
                    </div>
                  );
                })}
              </div>

              {/* ETAPA 1: MORADA */}
              {currentStep === 1 && (
                <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-100 shadow-xs space-y-4">
                  <h2 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2">
                    <MapPin className="text-purple-600" size={20} />
                    Morada de Entrega
                  </h2>

                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Endereço (Rua, Bairro, Casa) <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="line1"
                        value={formData.line1}
                        onChange={handleInputChange}
                        className="w-full px-3.5 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-medium focus:bg-white focus:border-purple-600 outline-none"
                        placeholder="Ex: Bairro de Belém, Casa nº 12"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Cidade <span className="text-rose-500">*</span>
                        </label>
                        <input
                          type="text"
                          name="city"
                          value={formData.city}
                          onChange={handleInputChange}
                          className="w-full px-3.5 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-medium focus:bg-white focus:border-purple-600 outline-none"
                          placeholder="Lisboa, Porto, Amadora..."
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Telefone <span className="text-rose-500">*</span>
                        </label>
                        <input
                          type="tel"
                          name="phone"
                          value={formData.phone}
                          onChange={handleInputChange}
                          className="w-full px-3.5 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-medium focus:bg-white focus:border-purple-600 outline-none"
                          placeholder="+351 9XX XXX XXX"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Código Postal
                        </label>
                        <input
                          type="text"
                          name="postalCode"
                          value={formData.postalCode}
                          onChange={handleInputChange}
                          className="w-full px-3.5 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-medium focus:bg-white focus:border-purple-600 outline-none"
                          placeholder="1000-001"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">País</label>
                        <select
                          name="country"
                          value={formData.country}
                          onChange={handleInputChange}
                          className="w-full px-3.5 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-medium focus:bg-white focus:border-purple-600 outline-none"
                        >
                          <option value="Portugal">Portugal</option>
                          <option value="Guiné-Bissau">Guiné-Bissau</option>
                          <option value="Outro (UE)">Outro (União Europeia)</option>
                        </select>
                      </div>
                    </div>

                    <button
                      onClick={handleNextStep}
                      className="w-full mt-4 py-3.5 bg-purple-600 hover:bg-purple-700 active:scale-95 text-white font-bold text-xs sm:text-sm rounded-xl transition-all shadow-md shadow-purple-200"
                    >
                      Continuar para Métodos de Envio
                    </button>
                  </div>
                </div>
              )}

              {/* ETAPA 2: ENVIO POR LOJA */}
              {currentStep === 2 && (
                <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-100 shadow-xs space-y-4">
                  <div>
                    <h2 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2">
                      <Truck className="text-purple-600" size={20} />
                      Métodos de Entrega por Vendedor
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Cada loja envia de um local específico e tem a sua própria previsão de entrega.
                    </p>
                  </div>

                  <div className="space-y-4">
                    {shopGroups.map((group, idx) => (
                      <div key={group.shopId} className="border border-slate-100 rounded-3xl p-4 sm:p-5 bg-slate-50/60 space-y-3">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200/50 pb-2.5">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="px-2 py-0.5 rounded-lg bg-purple-600 text-white font-black text-[10px] uppercase">
                                Pacote {idx + 1}
                              </span>
                              <h3 className="font-bold text-slate-900 text-xs sm:text-sm flex items-center gap-1.5">
                                <Building2 size={15} className="text-purple-600" />
                                {group.shopName}
                              </h3>
                            </div>
                            <div className="flex items-center gap-3 text-xs text-slate-500 mt-1">
                              <span className="flex items-center gap-1">
                                <MapPin size={12} className="text-purple-600" /> Enviado de: <strong className="text-slate-700">{group.originCity}</strong>
                              </span>
                            </div>
                          </div>

                          <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-xl self-start sm:self-auto">
                            ⏱️ Previsão: {group.deliveryTime}
                          </span>
                        </div>

                        {/* Opções de Envio da Loja */}
                        <div className="grid grid-cols-2 gap-3 pt-1">
                          <button
                            disabled={!group.allowsDelivery}
                            onClick={() => setDeliveryPreferences(prev => ({ ...prev, [group.shopId]: 'home' }))}
                            className={`p-3 rounded-2xl border-2 flex flex-col items-center gap-1.5 font-bold text-xs transition-all ${
                              deliveryPreferences[group.shopId] === 'home'
                                ? 'border-purple-600 bg-purple-50 text-purple-700 shadow-xs'
                                : 'border-slate-200 bg-white text-slate-500 hover:border-slate-300'
                            }`}
                          >
                            <Truck size={18} />
                            <span>Entrega ao Domicílio</span>
                            <span className="text-[10px] font-normal text-slate-400">({group.deliveryTime})</span>
                          </button>

                          <button
                            disabled={!group.allowsPickup}
                            onClick={() => setDeliveryPreferences(prev => ({ ...prev, [group.shopId]: 'pickup' }))}
                            className={`p-3 rounded-2xl border-2 flex flex-col items-center gap-1.5 font-bold text-xs transition-all ${
                              !group.allowsPickup
                                ? 'opacity-40 border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed'
                                : deliveryPreferences[group.shopId] === 'pickup'
                                ? 'border-emerald-600 bg-emerald-50 text-emerald-700 shadow-xs'
                                : 'border-slate-200 bg-white text-slate-500 hover:border-slate-300'
                            }`}
                          >
                            <Building2 size={18} />
                            <span>Levantamento em Loja</span>
                            <span className="text-[10px] font-normal text-slate-400">
                              {group.pickupAddress?.city ? `Em ${group.pickupAddress.city}` : '(Grátis)'}
                            </span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex gap-3 pt-2">
                    <button
                      onClick={() => setCurrentStep(1)}
                      className="flex-1 py-3 border border-slate-200 text-slate-600 font-bold rounded-xl text-xs hover:bg-slate-50"
                    >
                      Voltar
                    </button>
                    <button
                      onClick={handleNextStep}
                      className="flex-1 py-3 bg-purple-600 text-white font-bold rounded-xl text-xs hover:bg-purple-700 shadow-md shadow-purple-200"
                    >
                      Ir para Pagamento
                    </button>
                  </div>
                </div>
              )}

              {/* ETAPA 3: PAGAMENTO */}
              {currentStep === 3 && (
                <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-100 shadow-xs space-y-4">
                  <h2 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2">
                    <CreditCard className="text-purple-600" size={20} />
                    Método de Pagamento
                  </h2>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <button
                      onClick={() => setPaymentMethod('credit_card')}
                      className={`p-3.5 rounded-xl border-2 flex flex-col items-center gap-1.5 font-bold text-xs transition-all relative ${
                        paymentMethod === 'credit_card'
                          ? 'border-purple-600 bg-purple-50 text-purple-700'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <span className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700">Automático</span>
                      <CreditCard size={22} />
                      <span>Cartão / MB WAY</span>
                    </button>

                    <button
                      onClick={() => setPaymentMethod('transfer')}
                      className={`p-3.5 rounded-xl border-2 flex flex-col items-center justify-center gap-1.5 font-bold text-xs transition-all ${
                        paymentMethod === 'transfer'
                          ? 'border-purple-600 bg-purple-50 text-purple-700'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <Building2 size={22} />
                      <span>Transferência IBAN</span>
                    </button>

                    <button
                      onClick={() => setPaymentMethod('orange_money')}
                      className={`p-3.5 rounded-xl border-2 flex flex-col items-center justify-center gap-1.5 font-bold text-xs transition-all ${
                        paymentMethod === 'orange_money'
                          ? 'border-amber-500 bg-amber-50 text-amber-700'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <div className="w-6 h-6 rounded-full bg-amber-500 text-white font-black text-[10px] flex items-center justify-center">
                        OM
                      </div>
                      <span>Orange Money</span>
                    </button>
                  </div>

                  {paymentMethod === 'credit_card' ? (
                    <StripePaymentWrapper>
                      <StripeForm
                        amount={total}
                        customerName={user?.name}
                        onSuccess={(paymentIntent) => {
                          handlePlaceOrder({
                            paymentResult: {
                              id: paymentIntent.id,
                              status: paymentIntent.status,
                              update_time: new Date().toISOString()
                            }
                          });
                        }}
                        onCancel={() => setCurrentStep(2)}
                      />
                    </StripePaymentWrapper>
                  ) : (
                    <div className="space-y-4 pt-2">
                      {paymentMethod === 'orange_money' && (
                        <div className="p-4 bg-amber-50/70 border border-amber-200 rounded-2xl text-xs space-y-1.5">
                          <p className="font-bold text-amber-900">Instruções Orange Money:</p>
                          <p className="text-amber-800">
                            Envia o valor total de <strong>{formatPrice(total)}</strong> para o número:
                          </p>
                          <div className="bg-white p-3 rounded-xl border border-amber-200 font-mono text-lg font-black text-center text-amber-700 shadow-2xs">
                            {settings?.paymentConfig?.orangeMoneyNumber || "+351 9XX XXX XXX"}
                          </div>
                        </div>
                      )}

                      {paymentMethod === 'transfer' && (
                        <div className="p-4 bg-purple-50/70 border border-purple-200 rounded-2xl text-xs space-y-1.5">
                          <p className="font-bold text-purple-900">Dados Bancários para Transferência:</p>
                          <p className="text-purple-800">
                            Transfere <strong>{formatPrice(total)}</strong> para o seguinte IBAN:
                          </p>
                          <div className="bg-white p-3 rounded-xl border border-purple-200 font-mono text-sm sm:text-base font-black text-center text-purple-900 shadow-2xs truncate">
                            {settings?.paymentConfig?.iban || "PT50 0000 0000 0000 0000 0000 0"}
                          </div>
                        </div>
                      )}

                      <div className="flex gap-3 pt-2">
                        <button
                          onClick={() => setCurrentStep(2)}
                          className="flex-1 py-3 border border-slate-200 text-slate-600 font-bold rounded-xl text-xs hover:bg-slate-50"
                        >
                          Voltar
                        </button>
                        <button
                          onClick={() => handlePlaceOrder()}
                          className="flex-1 py-3.5 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-bold rounded-xl text-xs shadow-md shadow-emerald-200"
                        >
                          Confirmar Encomenda
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* COLUNA DIREITA: RESUMO DO PEDIDO */}
            <div className="lg:col-span-1">
              <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs space-y-4 lg:sticky top-24">
                <h3 className="font-black text-base text-slate-900 border-b border-slate-100 pb-3">
                  Resumo ({cart?.items?.length || 0} itens)
                </h3>

                <div className="space-y-3 max-h-56 overflow-y-auto no-scrollbar">
                  {cart?.items?.map(item => (
                    <div key={item._id || item.productId} className="flex items-center gap-3 text-xs">
                      <div className="w-12 h-12 bg-slate-50 rounded-xl p-1 shrink-0 flex items-center justify-center">
                        <img src={item.image} alt="" className="w-full h-full object-contain mix-blend-multiply" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-bold text-slate-900 truncate">{item.name}</p>
                        <p className="text-[10px] text-slate-400">
                          {item.quantity}x {formatPrice(item.price)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="border-t border-slate-100 pt-3 space-y-2 text-xs">
                  <div className="flex justify-between text-slate-500">
                    <span>Subtotal</span>
                    <span className="font-bold text-slate-800">{formatPrice(itemsSubtotal)}</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Envio</span>
                    <span className="font-bold text-emerald-600">
                      {shippingCost === 0 ? "Grátis" : formatPrice(shippingCost)}
                    </span>
                  </div>
                  <div className="border-t border-slate-100 pt-2 flex justify-between items-baseline">
                    <span className="font-black text-slate-900 text-sm">Total</span>
                    <span className="font-black text-purple-700 text-lg">
                      {formatPrice(total)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Checkout;
