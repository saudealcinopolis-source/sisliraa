import { useState, useEffect } from 'react';
import { User } from '../types';
import { getUsers, getMunicipios, getFiles, createUser, deleteUser, getDaysUntilDeadline, getCurrentPeriodo } from '../store';
import { LogOut, Users, FileText, Plus, Trash2, UserCheck, Download, AlertTriangle, Calendar } from 'lucide-react';
import FileViewer from './FileViewer';

interface GestorPanelProps {
  user: User;
  onLogout: () => void;
}

export default function GestorPanel({ user, onLogout }: GestorPanelProps) {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'usuarios' | 'arquivos'>('dashboard');
  const [usuarios, setUsuarios] = useState<User[]>([]);
  const [municipios] = useState(getMunicipios());
  const [files, setFiles] = useState(getFiles());
  const [showAddUsuario, setShowAddUsuario] = useState(false);
  const [newUsuario, setNewUsuario] = useState({ name: '', email: '', password: '', municipioId: '' });
  const [viewingFiles, setViewingFiles] = useState(false);

  useEffect(() => {
    refreshData();
  }, []);

  const refreshData = () => {
    const allUsers = getUsers();
    // Gestor sees users assigned to their municipio
    setUsuarios(allUsers.filter(u => u.role === 'usuario' && u.municipioId === user.municipioId));
    setFiles(getFiles().filter(f => {
      const municipioId = user.municipioId;
      return f.municipioId === municipioId;
    }));
  };

  const handleAddUsuario = (e: React.FormEvent) => {
    e.preventDefault();
    createUser({
      ...newUsuario,
      role: 'usuario',
      municipioId: user.municipioId,
      gestorId: user.id,
    });
    setNewUsuario({ name: '', email: '', password: '', municipioId: '' });
    setShowAddUsuario(false);
    refreshData();
  };

  const handleDeleteUsuario = (id: string) => {
    if (confirm('Tem certeza que deseja excluir este usuário?')) {
      deleteUser(id);
      refreshData();
    }
  };

  const periodoAtual = getCurrentPeriodo();
  const diasRestantes = periodoAtual ? getDaysUntilDeadline(periodoAtual) : null;
  const municipio = municipios.find(m => m.id === user.municipioId);

  if (viewingFiles) {
    return <FileViewer user={user} onBack={() => setViewingFiles(false)} files={files} municipios={municipios} />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <UserCheck className="w-8 h-8 text-green-600" />
            <div>
              <h1 className="text-xl font-bold text-gray-800">Painel do Gestor</h1>
              <p className="text-sm text-gray-500">
                {user.name} • {municipio?.nome || 'Município não definido'}
              </p>
            </div>
          </div>
          <button onClick={onLogout} className="flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition">
            <LogOut className="w-4 h-4" />
            Sair
          </button>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex gap-1">
            {[
              { id: 'dashboard', label: 'Dashboard', icon: FileText },
              { id: 'usuarios', label: 'Usuários do Município', icon: Users },
              { id: 'arquivos', label: 'Arquivos', icon: Download },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition ${
                  activeTab === tab.id
                    ? 'border-green-600 text-green-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Content */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            <h2 className="text-lg font-semibold text-gray-800">
              Visão Geral - {municipio?.nome || 'Município'}
            </h2>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white rounded-xl p-5 shadow-sm border">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <Users className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-800">{usuarios.length}</p>
                    <p className="text-sm text-gray-500">Usuários</p>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-xl p-5 shadow-sm border">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <FileText className="w-5 h-5 text-purple-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-800">{files.length}</p>
                    <p className="text-sm text-gray-500">Arquivos</p>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-xl p-5 shadow-sm border">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${diasRestantes !== null && diasRestantes <= 7 ? 'bg-red-100' : 'bg-yellow-100'}`}>
                    <Calendar className={`w-5 h-5 ${diasRestantes !== null && diasRestantes <= 7 ? 'text-red-600' : 'text-yellow-600'}`} />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-800">{diasRestantes ?? '—'}</p>
                    <p className="text-sm text-gray-500">Dias p/ prazo</p>
                  </div>
                </div>
              </div>
            </div>

            {periodoAtual && diasRestantes !== null && diasRestantes <= 7 && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-3">
                <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0" />
                <div>
                  <p className="font-medium text-red-800">Prazo se aproximando!</p>
                  <p className="text-sm text-red-600">
                    O período "{periodoAtual.nome}" encerra em {diasRestantes} dia(s). 
                    Verifique se os usuários já enviaram o LIRAa.
                  </p>
                </div>
              </div>
            )}

            {/* Files status */}
            <div className="bg-white rounded-xl shadow-sm border p-5">
              <h3 className="font-semibold text-gray-800 mb-4">Status dos Arquivos</h3>
              {files.length === 0 ? (
                <p className="text-gray-500 text-sm">Nenhum arquivo enviado neste período.</p>
              ) : (
                <div className="space-y-3">
                  {files.map(file => (
                    <div key={file.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-medium text-sm text-gray-800">{file.fileName}</p>
                        <p className="text-xs text-gray-500">
                          Enviado em {new Date(file.uploadedAt).toLocaleDateString('pt-BR')}
                        </p>
                      </div>
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        file.status === 'aprovado' ? 'bg-green-100 text-green-700' :
                        file.status === 'enviado' ? 'bg-blue-100 text-blue-700' :
                        'bg-yellow-100 text-yellow-700'
                      }`}>
                        {file.status === 'aprovado' ? '✓ OK' : file.status === 'enviado' ? 'Enviado' : 'Pendente'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'usuarios' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-800">Usuários do Município</h2>
              <button
                onClick={() => setShowAddUsuario(true)}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
              >
                <Plus className="w-4 h-4" />
                Novo Usuário
              </button>
            </div>

            {showAddUsuario && (
              <div className="bg-white rounded-xl shadow-sm border p-5">
                <h3 className="font-semibold text-gray-800 mb-4">Cadastrar Novo Usuário</h3>
                <form onSubmit={handleAddUsuario} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Nome</label>
                    <input
                      type="text"
                      value={newUsuario.name}
                      onChange={(e) => setNewUsuario({...newUsuario, name: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                    <input
                      type="email"
                      value={newUsuario.email}
                      onChange={(e) => setNewUsuario({...newUsuario, email: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Senha</label>
                    <input
                      type="password"
                      value={newUsuario.password}
                      onChange={(e) => setNewUsuario({...newUsuario, password: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                      required
                    />
                  </div>
                  <div className="md:col-span-2 flex gap-2">
                    <button type="submit" className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition">
                      Cadastrar
                    </button>
                    <button type="button" onClick={() => setShowAddUsuario(false)} className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition">
                      Cancelar
                    </button>
                  </div>
                </form>
              </div>
            )}

            <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="text-left px-5 py-3 text-sm font-medium text-gray-600">Nome</th>
                    <th className="text-left px-5 py-3 text-sm font-medium text-gray-600">Email</th>
                    <th className="text-left px-5 py-3 text-sm font-medium text-gray-600">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {usuarios.map(usr => (
                    <tr key={usr.id} className="hover:bg-gray-50">
                      <td className="px-5 py-3 text-sm text-gray-800">{usr.name}</td>
                      <td className="px-5 py-3 text-sm text-gray-600">{usr.email}</td>
                      <td className="px-5 py-3">
                        <button onClick={() => handleDeleteUsuario(usr.id)} className="text-red-600 hover:text-red-800">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {usuarios.length === 0 && (
                    <tr>
                      <td colSpan={3} className="px-5 py-8 text-center text-gray-500">Nenhum usuário cadastrado</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'arquivos' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-800">Arquivos do Município</h2>
              <button
                onClick={() => setViewingFiles(true)}
                className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition"
              >
                <Download className="w-4 h-4" />
                Visualizar e Baixar
              </button>
            </div>

            <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="text-left px-5 py-3 text-sm font-medium text-gray-600">Arquivo</th>
                    <th className="text-left px-5 py-3 text-sm font-medium text-gray-600">Período</th>
                    <th className="text-left px-5 py-3 text-sm font-medium text-gray-600">Data</th>
                    <th className="text-left px-5 py-3 text-sm font-medium text-gray-600">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {files.map(file => (
                    <tr key={file.id} className="hover:bg-gray-50">
                      <td className="px-5 py-3 text-sm text-gray-800 font-medium">{file.fileName}</td>
                      <td className="px-5 py-3 text-sm text-gray-600">{file.periodo}</td>
                      <td className="px-5 py-3 text-sm text-gray-600">{new Date(file.uploadedAt).toLocaleDateString('pt-BR')}</td>
                      <td className="px-5 py-3">
                        <span className={`px-2 py-1 text-xs rounded-full ${
                          file.status === 'aprovado' ? 'bg-green-100 text-green-700' :
                          file.status === 'enviado' ? 'bg-blue-100 text-blue-700' :
                          'bg-yellow-100 text-yellow-700'
                        }`}>
                          {file.status === 'aprovado' ? '✓ OK' : file.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {files.length === 0 && (
                    <tr>
                      <td colSpan={4} className="px-5 py-8 text-center text-gray-500">Nenhum arquivo</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
