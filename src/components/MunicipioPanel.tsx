import { useState, useEffect, useRef } from 'react';
import { User } from '../types';
import { getFilesByMunicipio, addFile, getMunicipioById, getCurrentPeriodo, getDaysUntilDeadline, getNotificationsByUser, markAllNotificationsRead, getUnreadNotifications } from '../store';
import { LiraFile, Notification } from '../types';
import { LogOut, Upload, FileText, Bell, AlertTriangle, CheckCircle, Clock, Calendar, X, BellOff } from 'lucide-react';

interface MunicipioPanelProps {
  user: User;
  onLogout: () => void;
}

export default function MunicipioPanel({ user, onLogout }: MunicipioPanelProps) {
  const [files, setFiles] = useState<LiraFile[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [selectedPeriodo, setSelectedPeriodo] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const municipio = getMunicipioById(user.municipioId || '');
  const periodoAtual = getCurrentPeriodo();
  const diasRestantes = periodoAtual ? getDaysUntilDeadline(periodoAtual) : null;

  useEffect(() => {
    refreshData();
  }, []);

  const refreshData = () => {
    if (user.municipioId) {
      setFiles(getFilesByMunicipio(user.municipioId));
      setNotifications(getNotificationsByUser(user.id));
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = e.target.files;
    if (!selectedFiles || selectedFiles.length === 0) return;

    setUploading(true);
    const periodo = selectedPeriodo || periodoAtual?.nome || 'Sem período';

    for (let i = 0; i < selectedFiles.length; i++) {
      const file = selectedFiles[i];
      const reader = new FileReader();
      
      await new Promise<void>((resolve) => {
        reader.onload = () => {
          addFile({
            municipioId: user.municipioId!,
            fileName: file.name,
            fileSize: file.size,
            fileType: file.type,
            data: reader.result as string,
            uploadedBy: user.id,
            status: 'enviado',
            periodo: periodo,
          });
          resolve();
        };
        reader.readAsDataURL(file);
      });
    }

    setUploading(false);
    setUploadSuccess(true);
    setTimeout(() => setUploadSuccess(false), 3000);
    refreshData();
    
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleMarkAllRead = () => {
    markAllNotificationsRead(user.id);
    refreshData();
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <FileText className="w-8 h-8 text-purple-600" />
            <div>
              <h1 className="text-xl font-bold text-gray-800">Painel do Município</h1>
              <p className="text-sm text-gray-500">
                {user.name} • {municipio?.nome || 'Município'} - {municipio?.estado}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>

              {showNotifications && (
                <div className="absolute right-0 top-12 w-80 bg-white rounded-xl shadow-xl border z-50 max-h-96 overflow-y-auto">
                  <div className="p-3 border-b flex items-center justify-between">
                    <h3 className="font-semibold text-gray-800">Notificações</h3>
                    {unreadCount > 0 && (
                      <button onClick={handleMarkAllRead} className="text-xs text-blue-600 hover:text-blue-800">
                        Marcar todas como lidas
                      </button>
                    )}
                  </div>
                  {notifications.length === 0 ? (
                    <div className="p-4 text-center text-gray-500 text-sm">
                      <BellOff className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                      Nenhuma notificação
                    </div>
                  ) : (
                    <div className="divide-y">
                      {notifications.slice().reverse().map(notif => (
                        <div key={notif.id} className={`p-3 ${!notif.read ? 'bg-blue-50' : ''}`}>
                          <p className="text-sm text-gray-700">{notif.message}</p>
                          <p className="text-xs text-gray-400 mt-1">
                            {new Date(notif.createdAt).toLocaleDateString('pt-BR')}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            <button onClick={onLogout} className="flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition">
              <LogOut className="w-4 h-4" />
              Sair
            </button>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-4xl mx-auto px-4 py-6 space-y-6">
        {/* Deadline Alert */}
        {periodoAtual && diasRestantes !== null && (
          <div className={`rounded-xl p-4 flex items-center gap-3 ${
            diasRestantes <= 3 ? 'bg-red-50 border border-red-200' :
            diasRestantes <= 7 ? 'bg-yellow-50 border border-yellow-200' :
            'bg-green-50 border border-green-200'
          }`}>
            {diasRestantes <= 7 ? (
              <AlertTriangle className={`w-5 h-5 flex-shrink-0 ${diasRestantes <= 3 ? 'text-red-600' : 'text-yellow-600'}`} />
            ) : (
              <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
            )}
            <div>
              <p className={`font-medium ${
                diasRestantes <= 3 ? 'text-red-800' :
                diasRestantes <= 7 ? 'text-yellow-800' :
                'text-green-800'
              }`}>
                {periodoAtual.nome}
              </p>
              <p className={`text-sm ${
                diasRestantes <= 3 ? 'text-red-600' :
                diasRestantes <= 7 ? 'text-yellow-600' :
                'text-green-600'
              }`}>
                {diasRestantes > 0 
                  ? `${diasRestantes} dia(s) restante(s) até o prazo final (${new Date(periodoAtual.dataLimite).toLocaleDateString('pt-BR')})`
                  : 'Prazo encerrado'}
              </p>
            </div>
          </div>
        )}

        {/* Upload Section */}
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Enviar Arquivo LIRAa</h2>
          
          {uploadSuccess && (
            <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg flex items-center gap-2 text-green-700">
              <CheckCircle className="w-5 h-5" />
              <span className="font-medium">✓ Arquivo(s) enviado(s) com sucesso!</span>
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Período de Referência</label>
              <select
                value={selectedPeriodo}
                onChange={(e) => setSelectedPeriodo(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
              >
                <option value="">
                  {periodoAtual ? periodoAtual.nome : 'Selecione o período'}
                </option>
                <option value="1º LIRAa - 2024">1º LIRAa - 2024</option>
                <option value="2º LIRAa - 2024">2º LIRAa - 2024</option>
                <option value="3º LIRAa - 2024">3º LIRAa - 2024</option>
                <option value="1º LIRAa - 2025">1º LIRAa - 2025</option>
                <option value="2º LIRAa - 2025">2º LIRAa - 2025</option>
                <option value="3º LIRAa - 2025">3º LIRAa - 2025</option>
                <option value="1º LIRAa - 2026">1º LIRAa - 2026</option>
                <option value="2º LIRAa - 2026">2º LIRAa - 2026</option>
                <option value="3º LIRAa - 2026">3º LIRAa - 2026</option>
              </select>
            </div>

            <div className="relative border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-purple-400 transition">
              <Upload className="w-10 h-10 text-gray-400 mx-auto mb-3" />
              <p className="text-gray-600 mb-2">Clique no botão abaixo para selecionar arquivos</p>
              <p className="text-sm text-gray-400">PDF, XLS, XLSX, DOC, DOCX, JPG, PNG</p>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                onChange={handleFileUpload}
                className="mt-4 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-purple-50 file:text-purple-700 hover:file:bg-purple-100"
                accept=".pdf,.xls,.xlsx,.doc,.docx,.jpg,.jpeg,.png"
                disabled={uploading}
              />
              {uploading && (
                <div className="mt-3 flex items-center justify-center gap-2 text-purple-600">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-purple-600"></div>
                  <span className="text-sm">Enviando arquivo(s)...</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Files List */}
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Meus Arquivos Enviados</h2>
          
          {files.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <FileText className="w-12 h-12 mx-auto mb-3 text-gray-300" />
              <p>Nenhum arquivo enviado ainda</p>
            </div>
          ) : (
            <div className="space-y-3">
              {files.slice().reverse().map(file => (
                <div key={file.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <FileText className="w-5 h-5 text-purple-600" />
                    <div>
                      <p className="font-medium text-sm text-gray-800">{file.fileName}</p>
                      <p className="text-xs text-gray-500">
                        {file.periodo} • {new Date(file.uploadedAt).toLocaleDateString('pt-BR')}
                        {' • '}{(file.fileSize / 1024).toFixed(1)} KB
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {file.status === 'enviado' && (
                      <span className="flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full">
                        <Clock className="w-3 h-3" />
                        Enviado
                      </span>
                    )}
                    {file.status === 'aprovado' && (
                      <span className="flex items-center gap-1 px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full">
                        <CheckCircle className="w-3 h-3" />
                        ✓ OK
                      </span>
                    )}
                    {file.status === 'pendente' && (
                      <span className="flex items-center gap-1 px-2 py-1 bg-yellow-100 text-yellow-700 text-xs rounded-full">
                        <Clock className="w-3 h-3" />
                        Pendente
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
