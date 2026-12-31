import React, { useState, useContext, useEffect } from 'react';
import { 
  User, Lock, Key, Users, Trash2, Shield, Plus, AlertCircle, CheckCircle, X, ShieldAlert 
} from 'lucide-react';
import { AuthContext } from '../context/Authcontext';
import { API_URL } from '../config';

const AdminProfile = () => {
    const { admin } = useContext(AuthContext);
    const token = localStorage.getItem("adminToken");
    
    const [activeTab, setActiveTab] = useState("admins");
    const [adminsList, setAdminsList] = useState([]);
    const [loadingAdmins, setLoadingAdmins] = useState(false);
    
    // Password state
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [savingPassword, setSavingPassword] = useState(false);
    const [passMsg, setPassMsg] = useState(null);

    // New Admin state
    const [newAdminData, setNewAdminData] = useState({
        name: '',
        email: '',
        password: '',
        masterSecret: ''
    });
    const [creatingAdmin, setCreatingAdmin] = useState(false);
    const [createMsg, setCreateMsg] = useState(null);

    // Delete modal
    const [deleteModalVisible, setDeleteModalVisible] = useState(false);
    const [adminToDelete, setAdminToDelete] = useState(null);
    const [masterSecretForDelete, setMasterSecretForDelete] = useState('');
    const [deletingAdmin, setDeletingAdmin] = useState(false);
    const [deleteError, setDeleteError] = useState('');

    const immuneEmails = [
        "suleimaneembal23@gmail.com", 
        "suleimanembal23@gmail.com",
        "saadtairo@gmail.com", 
        "bissaulumo@gmail.com"
    ];

    const getTimeAgo = (dateStr) => {
        if (!dateStr) return "Nunca entrou";
        const date = new Date(dateStr);
        const now = new Date();
        const diff = Math.floor((now - date) / 1000);
        if (diff < 60) return "Agora mesmo";
        if (diff < 3600) return `Há ${Math.floor(diff / 60)} min`;
        if (diff < 86400) return `Há ${Math.floor(diff / 3600)} horas`;
        if (diff < 2592000) return `Há ${Math.floor(diff / 86400)} dias`;
        return date.toLocaleDateString('pt-PT');
    };

    const fetchAdmins = async () => {
        setLoadingAdmins(true);
        try {
            const res = await fetch(`${API_URL}/admin/admins`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            const data = await res.json();
            if (res.ok) setAdminsList(Array.isArray(data) ? data : []);
        } catch (e) {
            console.error(e);
        } finally {
            setLoadingAdmins(false);
        }
    };

    useEffect(() => {
        fetchAdmins();
    }, []);

    const handleChangePassword = async (e) => {
        e.preventDefault();
        if (newPassword !== confirmPassword) {
            return setPassMsg({ type: 'error', text: 'As novas senhas não coincidem.' });
        }
        if (newPassword.length < 6) {
            return setPassMsg({ type: 'error', text: 'A senha deve ter pelo menos 6 dígitos.' });
        }

        setSavingPassword(true);
        setPassMsg(null);
        try {
            const res = await fetch(`${API_URL}/admin/profile`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ currentPassword, newPassword })
            });
            const data = await res.json();
            if (res.ok) {
                setPassMsg({ type: 'success', text: 'Senha alterada com sucesso!' });
                setCurrentPassword('');
                setNewPassword('');
                setConfirmPassword('');
            } else {
                setPassMsg({ type: 'error', text: data.message || 'Erro ao alterar senha' });
            }
        } catch (err) {
            setPassMsg({ type: 'error', text: 'Erro de conexão.' });
        } finally {
            setSavingPassword(false);
        }
    };

    const handleCreateAdmin = async (e) => {
        e.preventDefault();
        setCreatingAdmin(true);
        setCreateMsg(null);
        try {
            const res = await fetch(`${API_URL}/admin/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(newAdminData)
            });
            const data = await res.json();
            if (res.ok) {
                setCreateMsg({ type: 'success', text: 'Novo administrador adicionado com sucesso!' });
                setNewAdminData({ name: '', email: '', password: '', masterSecret: '' });
                fetchAdmins();
            } else {
                setCreateMsg({ type: 'error', text: data.message || 'Erro ao criar administrador' });
            }
        } catch (err) {
            setCreateMsg({ type: 'error', text: 'Erro de conexão.' });
        } finally {
            setCreatingAdmin(false);
        }
    };

    const handleDeleteAdmin = async () => {
        if (!masterSecretForDelete) return setDeleteError("Insira a Chave Mestra!");
        setDeletingAdmin(true);
        try {
            const res = await fetch(`${API_URL}/admin/admins/${adminToDelete._id}`, {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ masterSecret: masterSecretForDelete })
            });
            const data = await res.json();
            if (res.ok) {
                setDeleteModalVisible(false);
                setMasterSecretForDelete('');
                setDeleteError('');
                fetchAdmins();
            } else {
                setDeleteError(data.message || 'Erro ao apagar administrador');
            }
        } catch (e) {
            setDeleteError("Erro de conexão ao servidor.");
        } finally {
            setDeletingAdmin(false);
        }
    };

    return (
        <div className="space-y-6 pb-12">
            {/* Header */}
            <div>
                <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
                    <Shield className="text-purple-600" size={28} />
                    Gestão de Acessos & Perfil
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                    Gira a equipa de administradores, permissões e segurança
                </p>
            </div>

            {/* Tabs */}
            <div className="flex items-center gap-2 border-b border-slate-200 pb-2 overflow-x-auto no-scrollbar">
                <button
                    onClick={() => setActiveTab("admins")}
                    className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${
                        activeTab === "admins"
                            ? "bg-purple-600 text-white shadow-md shadow-purple-600/20"
                            : "text-slate-600 hover:bg-slate-100"
                    }`}
                >
                    <Users size={16} className="inline mr-1.5" /> Administradores
                </button>
                <button
                    onClick={() => setActiveTab("newAdmin")}
                    className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${
                        activeTab === "newAdmin"
                            ? "bg-purple-600 text-white shadow-md shadow-purple-600/20"
                            : "text-slate-600 hover:bg-slate-100"
                    }`}
                >
                    <Plus size={16} className="inline mr-1.5" /> Criar Novo Admin
                </button>
                <button
                    onClick={() => setActiveTab("password")}
                    className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${
                        activeTab === "password"
                            ? "bg-purple-600 text-white shadow-md shadow-purple-600/20"
                            : "text-slate-600 hover:bg-slate-100"
                    }`}
                >
                    <Lock size={16} className="inline mr-1.5" /> Alterar Minha Senha
                </button>
            </div>

            {/* TAB 1: ADMINS LIST */}
            {activeTab === "admins" && (
                <div className="space-y-4">
                    {loadingAdmins ? (
                        <div className="flex flex-col items-center justify-center py-20 gap-3">
                            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-purple-600"></div>
                            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">A carregar equipa...</span>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                            {adminsList.map((adm) => {
                                const isMe = adm._id === admin?._id;
                                const isImmune = immuneEmails.includes(adm.email?.toLowerCase());

                                return (
                                    <div
                                        key={adm._id}
                                        className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-100 shadow-sm flex flex-col justify-between space-y-4"
                                    >
                                        <div className="flex items-start gap-3">
                                            <div className="w-12 h-12 rounded-2xl bg-purple-100 text-purple-700 flex items-center justify-center font-black text-lg flex-shrink-0">
                                                {adm.name ? adm.name.charAt(0).toUpperCase() : <User size={20} />}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-1.5 flex-wrap">
                                                    <h3 className="font-bold text-slate-900 text-sm truncate">{adm.name}</h3>
                                                    {isMe && (
                                                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                                                            Você
                                                        </span>
                                                    )}
                                                    {isImmune && (
                                                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                                                            Fundador
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="text-xs text-slate-400 truncate mt-0.5">{adm.email}</p>
                                                <span className="text-[11px] text-slate-500 block mt-1">
                                                    Login: <strong>{getTimeAgo(adm.lastLogin)}</strong>
                                                </span>
                                            </div>
                                        </div>

                                        <div className="pt-2 border-t border-slate-50 flex items-center justify-end">
                                            {!isMe && !isImmune && (
                                                <button
                                                    onClick={() => {
                                                        setAdminToDelete(adm);
                                                        setMasterSecretForDelete('');
                                                        setDeleteError('');
                                                        setDeleteModalVisible(true);
                                                    }}
                                                    className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-bold rounded-xl transition-all active:scale-95 flex items-center gap-1"
                                                >
                                                    <Trash2 size={13} /> Remover Acesso
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            )}

            {/* TAB 2: CREATE NEW ADMIN */}
            {activeTab === "newAdmin" && (
                <div className="max-w-xl mx-auto bg-white rounded-3xl p-5 sm:p-8 border border-slate-100 shadow-sm">
                    <h3 className="font-black text-slate-900 text-base sm:text-lg mb-1 flex items-center gap-2">
                        <Plus className="text-purple-600" size={20} /> Convidar Administrador
                    </h3>
                    <p className="text-xs text-slate-400 mb-6">Requer a Chave Mestra do sistema para autorização de segurança</p>

                    {createMsg && (
                        <div className={`p-3.5 rounded-2xl mb-4 flex items-center gap-2 text-xs font-semibold ${
                            createMsg.type === "success" ? "bg-emerald-50 text-emerald-700 border border-emerald-200" : "bg-rose-50 text-rose-700 border border-rose-200"
                        }`}>
                            {createMsg.type === "success" ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
                            {createMsg.text}
                        </div>
                    )}

                    <form onSubmit={handleCreateAdmin} className="space-y-4 text-xs sm:text-sm">
                        <div>
                            <label className="block font-bold text-slate-700 mb-1">Nome Completo</label>
                            <input
                                type="text"
                                placeholder="Ex: Mamadu Embaló"
                                value={newAdminData.name}
                                onChange={(e) => setNewAdminData({ ...newAdminData, name: e.target.value })}
                                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-purple-500"
                                required
                            />
                        </div>

                        <div>
                            <label className="block font-bold text-slate-700 mb-1">Email Profissional</label>
                            <input
                                type="email"
                                placeholder="admin@lumobissau.com"
                                value={newAdminData.email}
                                onChange={(e) => setNewAdminData({ ...newAdminData, email: e.target.value })}
                                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-purple-500"
                                required
                            />
                        </div>

                        <div>
                            <label className="block font-bold text-slate-700 mb-1">Senha Inicial</label>
                            <input
                                type="password"
                                placeholder="Mínimo 6 caracteres"
                                value={newAdminData.password}
                                onChange={(e) => setNewAdminData({ ...newAdminData, password: e.target.value })}
                                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-purple-500"
                                required
                            />
                        </div>

                        <div>
                            <label className="block font-bold text-slate-700 mb-1">Chave Mestra de Segurança</label>
                            <input
                                type="password"
                                placeholder="Chave de autorização master"
                                value={newAdminData.masterSecret}
                                onChange={(e) => setNewAdminData({ ...newAdminData, masterSecret: e.target.value })}
                                className="w-full px-3.5 py-2.5 bg-amber-50/50 border border-amber-200 rounded-xl outline-none focus:border-amber-500"
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={creatingAdmin}
                            className="w-full py-3.5 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl shadow-lg shadow-purple-600/25 active:scale-95 transition-all mt-2"
                        >
                            {creatingAdmin ? "A criar..." : "Registar Novo Administrador"}
                        </button>
                    </form>
                </div>
            )}

            {/* TAB 3: PASSWORD */}
            {activeTab === "password" && (
                <div className="max-w-xl mx-auto bg-white rounded-3xl p-5 sm:p-8 border border-slate-100 shadow-sm">
                    <h3 className="font-black text-slate-900 text-base sm:text-lg mb-1 flex items-center gap-2">
                        <Lock className="text-purple-600" size={20} /> Alterar Minha Palavra-Passe
                    </h3>
                    <p className="text-xs text-slate-400 mb-6">Mantenha a sua conta de administrador protegida</p>

                    {passMsg && (
                        <div className={`p-3.5 rounded-2xl mb-4 flex items-center gap-2 text-xs font-semibold ${
                            passMsg.type === "success" ? "bg-emerald-50 text-emerald-700 border border-emerald-200" : "bg-rose-50 text-rose-700 border border-rose-200"
                        }`}>
                            {passMsg.type === "success" ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
                            {passMsg.text}
                        </div>
                    )}

                    <form onSubmit={handleChangePassword} className="space-y-4 text-xs sm:text-sm">
                        <div>
                            <label className="block font-bold text-slate-700 mb-1">Senha Atual</label>
                            <input
                                type="password"
                                placeholder="Digite a sua senha atual"
                                value={currentPassword}
                                onChange={(e) => setCurrentPassword(e.target.value)}
                                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-purple-500"
                                required
                            />
                        </div>

                        <div>
                            <label className="block font-bold text-slate-700 mb-1">Nova Senha</label>
                            <input
                                type="password"
                                placeholder="Mínimo 6 caracteres"
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-purple-500"
                                required
                            />
                        </div>

                        <div>
                            <label className="block font-bold text-slate-700 mb-1">Confirmar Nova Senha</label>
                            <input
                                type="password"
                                placeholder="Repita a nova senha"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-purple-500"
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={savingPassword}
                            className="w-full py-3.5 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl shadow-lg shadow-purple-600/25 active:scale-95 transition-all mt-2"
                        >
                            {savingPassword ? "A salvar..." : "Salvar Nova Senha"}
                        </button>
                    </form>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {deleteModalVisible && adminToDelete && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-fade-in">
                    <div className="bg-white rounded-3xl max-w-sm w-full p-6 text-center space-y-4 shadow-2xl">
                        <div className="w-14 h-14 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
                            <ShieldAlert size={28} />
                        </div>
                        <h3 className="font-black text-slate-900 text-lg">Eliminar Administrador</h3>
                        <p className="text-xs text-slate-500">
                            Tem a certeza que deseja revogar o acesso de <strong>{adminToDelete.name}</strong>?
                        </p>

                        {deleteError && (
                            <div className="p-3 bg-rose-50 text-rose-700 border border-rose-200 rounded-xl text-xs">
                                {deleteError}
                            </div>
                        )}

                        <div className="text-left">
                            <label className="block text-xs font-bold text-slate-700 mb-1">Chave Mestra</label>
                            <input
                                type="password"
                                placeholder="Digite a chave mestra"
                                value={masterSecretForDelete}
                                onChange={(e) => setMasterSecretForDelete(e.target.value)}
                                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-rose-500 text-xs"
                            />
                        </div>

                        <div className="flex gap-2 pt-2">
                            <button
                                onClick={handleDeleteAdmin}
                                disabled={deletingAdmin}
                                className="flex-1 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl active:scale-95 transition-all"
                            >
                                {deletingAdmin ? "A apagar..." : "Confirmar Exclusão"}
                            </button>
                            <button
                                onClick={() => setDeleteModalVisible(false)}
                                className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl"
                            >
                                Cancelar
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminProfile;
