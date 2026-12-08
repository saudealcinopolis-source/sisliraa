import { useState, useEffect } from 'react';
import { User } from '../types';
import { getUsers, getMunicipios, getFiles, getNotifications, getPeriodos, createUser, deleteUser, createMunicipio, deleteMunicipio, getDaysUntilDeadline, getCurrentPeriodo } from '../store';
import { LogOut, Users, Building2, FileText, Bell, Plus, Trash2, Shield, UserCheck, MapPin, Calendar, AlertTriangle, Download } from 'lucide-react';
import FileViewer from './FileViewer';

interface AdminPanelProps {
  user: User;
  onLogout: () => void;
}

export default function AdminPanel({ user, onLogout }: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'gestores' | 'municipios' | 'arquivos' | 'periodos'>('dashboard');
  const [gestores, setGestores] = useState<User[]>([]);
  const [municipios, setMunicipios] = useState(getMunicipios());
  const [files, setFiles] = useState(getFiles());
  const [showAddGestor, setShowAddGestor] = useState(false);
  const [showAddMunicipio, setShowAddMunicipio] = useState(false);
  const [newGestor, setNewGestor] = useState({ name: '', email: '', password: '', municipioId: '' });
  const [newMunicipio, setNewMunicipio] = useState({ nome: '', estado: '' });
  const [viewingFiles, setViewingFiles] = useState(false);

  useEffect(() => {
    refreshData();
  }, []);

  const refreshData = () => {
    setGestores(getUsers().filter(u => u.role === 'gestor'));
    setMunicipios(getMunicipios());
    setFiles(getFiles());
  };

  const handleAddGestor = (e: React.FormEvent) => {
    e.preventDefault();
    createUser({
      ...newGestor,
      role: 'gestor',
    });
    setNewGestor({ name: '', email: '', password: '', municipioId: '' });
    setShowAddGestor(false);
    refreshData();
  };

  const handleAddMunicipio = (e: React.FormEvent) => {
    e.preventDefault();
    createMunicipio(newMunicipio);
    setNewMunicipio({ nome: '', estado: '' });
    setShowAddMunicipio(false);
    refreshData();
  };

  const handleDeleteGestor = (id: string) => {
    if (confirm('Tem certeza que deseja excluir este gestor?')) {
      deleteUser(id);
      refreshData();
    }
  };

  const handleDeleteMunicipio = (id: string) => {
    if (confirm('Tem certeza que deseja excluir este município?')) {
      deleteMunicipio(id);
      refreshData();
    }
  };

  const periodoAtual = getCurrentPeriodo();
  const diasRestantes = periodoAtual ? getDaysUntilDeadline(periodoAtual) : null;

  if (viewingFiles) {
    return <FileViewer user={user} onBack={() => setViewingFiles(false)} files={files} municipios={municipios} />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Shield className="w-8 h-8 text-blue-600" />
            <div>
              <h1 className="text-xl font-bold text-gray-800">Painel Administrativo</h1>
              <p className="text-sm text-gray-500">Olá, {user.name}</p>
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
          <div className="flex gap-1 overflow-x-auto">
            {[
              { id: 'dashboard', label: 'Dashboard', icon: Bell },
              { id: 'gestores', label: 'Gestores', icon: UserCheck },
              { id: 'municipios', label: 'Municípios', icon: Building2 },
              { id: 'arquivos', label: 'Arquivos', icon: FileText },
              { id: 'periodos', label: 'Períodos', icon: Calendar },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'border-blue-600 text-blue-600'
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
            <h2 className="text-lg font-semibold text-gray-800">Visão Geral</h2>
            
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-white rounded-xl p-5 shadow-sm border">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <Users className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-800">{gestores.length}</p>
                    <p className="text-sm text-gray-500">Gestores</p>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-xl p-5 shadow-sm border">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <Building2 className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-800">{municipios.length}</p>
                    <p className="text-sm text-gray-500">Municípios</p>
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

            {/* Deadline Alert */}
            {periodoAtual && diasRestantes !== null && diasRestantes <= 7 && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-3">
                <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0" />
                <div>
                  <p className="font-medium text-red-800">Prazo se aproximando!</p>
                  <p className="text-sm text-red-600">
                    O período "{periodoAtual.nome}" encerra em {diasRestantes} dia(s) ({new Date(periodoAtual.dataLimite).toLocaleDateString('pt-BR')}).
                    Municípios que ainda não enviaram devem ser notificados.
                  </p>
                </div>
              </div>
            )}

            {/* Recent Activity */}
            <div className="bg-white rounded-xl shadow-sm border p-5">
              <h3 className="font-semibold text-gray-800 mb-4">Últimos Arquivos Enviados</h3>
              {files.length === 0 ? (
                <p className="text-gray-500 text-sm">Nenhum arquivo enviado ainda.</p>
              ) : (
                <div className="space-y-3">
                  {files.slice(-5).reverse().map(file => {
                    const municipio = municipios.find(m => m.id === file.municipioId);
                    return (
                      <div key={file.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div>
                          <p className="font-medium text-sm text-gray-800">{file.fileName}</p>
                          <p className="text-xs text-gray-500">{municipio?.nome || 'Município'} • {new Date(file.uploadedAt).toLocaleDateString('pt-BR')}</p>
                        </div>
                        <span className={`px-2 py-1 text-xs rounded-full ${
                          file.status === 'aprovado' ? 'bg-green-100 text-green-700' :
                          file.status === 'enviado' ? 'bg-blue-100 text-blue-700' :
                          'bg-yellow-100 text-yellow-700'
                        }`}>
                          {file.status}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'gestores' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-800">Gestores Cadastrados</h2>
              <button
                onClick={() => setShowAddGestor(true)}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
              >
                <Plus className="w-4 h-4" />
                Novo Gestor
              </button>
            </div>

            {showAddGestor && (
              <div className="bg-white rounded-xl shadow-sm border p-5">
                <h3 className="font-semibold text-gray-800 mb-4">Cadastrar Novo Gestor</h3>
                <form onSubmit={handleAddGestor} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Nome</label>
                    <input
                      type="text"
                      value={newGestor.name}
                      onChange={(e) => setNewGestor({...newGestor, name: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                    <input
                      type="email"
                      value={newGestor.email}
                      onChange={(e) => setNewGestor({...newGestor, email: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Senha</label>
                    <input
                      type="password"
                      value={newGestor.password}
                      onChange={(e) => setNewGestor({...newGestor, password: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Município Responsável</label>
                    <select
                      value={newGestor.municipioId}
                      onChange={(e) => setNewGestor({...newGestor, municipioId: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Selecione...</option>
                      {municipios.map(m => (
                        <option key={m.id} value={m.id}>{m.nome} - {m.estado}</option>
                      ))}
                    </select>
                  </div>
                  <div className="md:col-span-2 flex gap-2">
                    <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
                      Cadastrar
                    </button>
                    <button type="button" onClick={() => setShowAddGestor(false)} className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition">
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
                    <th className="text-left px-5 py-3 text-sm font-medium text-gray-600">Município</th>
                    <th className="text-left px-5 py-3 text-sm font-medium text-gray-600">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {gestores.map(gestor => {
                    const municipio = municipios.find(m => m.id === gestor.municipioId);
                    return (
                      <tr key={gestor.id} className="hover:bg-gray-50">
                        <td className="px-5 py-3 text-sm text-gray-800">{gestor.name}</td>
                        <td className="px-5 py-3 text-sm text-gray-600">{gestor.email}</td>
                        <td className="px-5 py-3 text-sm text-gray-600">{municipio?.nome || '—'}</td>
                        <td className="px-5 py-3">
                          <button onClick={() => handleDeleteGestor(gestor.id)} className="text-red-600 hover:text-red-800">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                  {gestores.length === 0 && (
                    <tr>
                      <td colSpan={4} className="px-5 py-8 text-center text-gray-500">Nenhum gestor cadastrado</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'municipios' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-800">Municípios</h2>
              <button
                onClick={() => setShowAddMunicipio(true)}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
              >
                <Plus className="w-4 h-4" />
                Novo Município
              </button>
            </div>

            {showAddMunicipio && (
              <div className="bg-white rounded-xl shadow-sm border p-5">
                <h3 className="font-semibold text-gray-800 mb-4">Cadastrar Novo Município</h3>
                <form onSubmit={handleAddMunicipio} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Nome do Município</label>
                    <input
                      type="text"
                      value={newMunicipio.nome}
                      onChange={(e) => setNewMunicipio({...newMunicipio, nome: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Estado (UF)</label>
                    <input
                      type="text"
                      value={newMunicipio.estado}
                      onChange={(e) => setNewMunicipio({...newMunicipio, estado: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                      maxLength={2}
                      placeholder="Ex: SP"
                      required
                    />
                  </div>
                  <div className="md:col-span-2 flex gap-2">
                    <button type="submit" className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition">
                      Cadastrar
                    </button>
                    <button type="button" onClick={() => setShowAddMunicipio(false)} className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition">
                      Cancelar
                    </button>
                  </div>
                </form>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {municipios.map(municipio => {
                const municipioFiles = files.filter(f => f.municipioId === municipio.id);
                return (
                  <div key={municipio.id} className="bg-white rounded-xl shadow-sm border p-5">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2">
                        <MapPin className="w-5 h-5 text-green-600" />
                        <div>
                          <h3 className="font-semibold text-gray-800">{municipio.nome}</h3>
                          <p className="text-sm text-gray-500">{municipio.estado}</p>
                        </div>
                      </div>
                      <button onClick={() => handleDeleteMunicipio(municipio.id)} className="text-red-600 hover:text-red-800">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="mt-3 pt-3 border-t">
                      <p className="text-sm text-gray-600">{municipioFiles.length} arquivo(s) enviado(s)</p>
                    </div>
                  </div>
                );
              })}
              {municipios.length === 0 && (
                <div className="col-span-full text-center py-8 text-gray-500">
                  Nenhum município cadastrado
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'arquivos' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-800">Todos os Arquivos</h2>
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
                    <th className="text-left px-5 py-3 text-sm font-medium text-gray-600">Município</th>
                    <th className="text-left px-5 py-3 text-sm font-medium text-gray-600">Período</th>
                    <th className="text-left px-5 py-3 text-sm font-medium text-gray-600">Data</th>
                    <th className="text-left px-5 py-3 text-sm font-medium text-gray-600">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {files.map(file => {
                    const municipio = municipios.find(m => m.id === file.municipioId);
                    return (
                      <tr key={file.id} className="hover:bg-gray-50">
                        <td className="px-5 py-3 text-sm text-gray-800 font-medium">{file.fileName}</td>
                        <td className="px-5 py-3 text-sm text-gray-600">{municipio?.nome || '—'}</td>
                        <td className="px-5 py-3 text-sm text-gray-600">{file.periodo}</td>
                        <td className="px-5 py-3 text-sm text-gray-600">{new Date(file.uploadedAt).toLocaleDateString('pt-BR')}</td>
                        <td className="px-5 py-3">
                          <span className={`px-2 py-1 text-xs rounded-full ${
                            file.status === 'aprovado' ? 'bg-green-100 text-green-700' :
                            file.status === 'enviado' ? 'bg-blue-100 text-blue-700' :
                            'bg-yellow-100 text-yellow-700'
                          }`}>
                            {file.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                  {files.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-5 py-8 text-center text-gray-500">Nenhum arquivo enviado</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'periodos' && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-gray-800">Períodos LIRAa</h2>
            <div className="space-y-3">
              {getPeriodos().map(periodo => {
                const daysLeft = getDaysUntilDeadline(periodo);
                return (
                  <div key={periodo.id} className="bg-white rounded-xl shadow-sm border p-5">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-semibold text-gray-800">{periodo.nome}</h3>
                        <p className="text-sm text-gray-500">
                          {new Date(periodo.dataInicio).toLocaleDateString('pt-BR')} até {new Date(periodo.dataLimite).toLocaleDateString('pt-BR')}
                        </p>
                      </div>
                      <div className={`px-3 py-1 rounded-full text-sm font-medium ${
                        daysLeft <= 7 ? 'bg-red-100 text-red-700' :
                        daysLeft <= 30 ? 'bg-yellow-100 text-yellow-700' :
                        'bg-green-100 text-green-700'
                      }`}>
                        {daysLeft > 0 ? `${daysLeft} dias restantes` : 'Encerrado'}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
