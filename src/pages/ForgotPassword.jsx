import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, ArrowLeft, KeyRound, AlertCircle, CheckCircle } from "lucide-react";

const ForgotPassword = () => {
    const [loading, setLoading] = useState(false);
    const [email, setEmail] = useState("");
    const [message, setMessage] = useState(null);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage(null);
        try {
            const res = await fetch(`/api/auth/forgot-password`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email })
            });

            const data = await res.json();

            if (!res.ok) throw new Error(data.message || "Erro ao enviar email de recuperação.");

            setMessage({ type: "success", text: data.message || "Email de recuperação enviado com sucesso! Verifique a sua caixa de entrada." });
        } catch (err) {
            setMessage({ type: "error", text: err.message });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-[80vh] flex items-center justify-center px-3 sm:px-6 py-8 sm:py-12">
            <div className="max-w-md w-full bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden">
                {/* Header */}
                <div className="bg-gradient-to-r from-purple-600 via-purple-700 to-indigo-800 px-6 sm:px-8 py-8 text-center text-white">
                    <div className="w-14 h-14 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center mx-auto mb-3 border border-white/20">
                        <KeyRound size={28} className="text-white" />
                    </div>
                    <h2 className="text-2xl sm:text-3xl font-black tracking-tight">Recuperar Senha</h2>
                    <p className="text-xs sm:text-sm text-purple-200 mt-1">
                        Insira o seu email cadastrado para receber um link de redefinição
                    </p>
                </div>

                <div className="p-6 sm:p-8">
                    {message && (
                        <div className={`p-4 rounded-2xl mb-5 flex items-start gap-2.5 text-xs sm:text-sm font-medium ${
                            message.type === "success" 
                                ? "bg-emerald-50 text-emerald-800 border border-emerald-200" 
                                : "bg-rose-50 text-rose-800 border border-rose-200"
                        }`}>
                            {message.type === "success" ? <CheckCircle className="flex-shrink-0 text-emerald-600 mt-0.5" size={18} /> : <AlertCircle className="flex-shrink-0 text-rose-600 mt-0.5" size={18} />}
                            <span>{message.text}</span>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                                Endereço de Email
                            </label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                                    <Mail className="text-slate-400" size={16} />
                                </div>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="seu@email.com"
                                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-purple-500 focus:bg-white outline-none text-xs sm:text-sm transition-all"
                                    required
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-3.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-bold rounded-2xl shadow-lg shadow-purple-600/25 active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-70 mt-4 text-xs sm:text-sm"
                        >
                            {loading ? (
                                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                            ) : (
                                "Enviar Link de Recuperação"
                            )}
                        </button>
                    </form>

                    <div className="mt-6 text-center">
                        <Link
                            to="/login"
                            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-slate-500 hover:text-purple-600 transition-colors"
                        >
                            <ArrowLeft size={16} /> Voltar para o Login
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ForgotPassword;
