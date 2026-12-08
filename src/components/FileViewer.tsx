import { useState } from 'react';
import { User, Municipio, LiraFile } from '../types';
import { updateFileStatus, deleteFile } from '../store';
import { ArrowLeft, Download, CheckCircle, Trash2, FileText, CheckSquare, Square, DownloadCloud } from 'lucide-react';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';

interface FileViewerProps {
  user: User;
  onBack: () => void;
  files: LiraFile[];
  municipios: Municipio[];
}

export default function FileViewer({ user, onBack, files, municipios }: FileViewerProps) {
  const [selectedFiles, setSelectedFiles] = useState<Set<string>>(new Set());
  const [downloading, setDownloading] = useState(false);
  const [filterMunicipio, setFilterMunicipio] = useState<string>('');
  const [filterStatus, setFilterStatus] = useState<string>('');

  const filteredFiles = files.filter(f => {
    if (filterMunicipio && f.municipioId !== filterMunicipio) return false;
    if (filterStatus && f.status !== filterStatus) return false;
    return true;
  });

  const toggleSelect = (fileId: string) => {
    const newSelected = new Set(selectedFiles);
    if (newSelected.has(fileId)) {
      newSelected.delete(fileId);
    } else {
      newSelected.add(fileId);
    }
    setSelectedFiles(newSelected);
  };

  const selectAll = () => {
    if (selectedFiles.size === filteredFiles.length) {
      setSelectedFiles(new Set());
    } else {
      setSelectedFiles(new Set(filteredFiles.map(f => f.id)));
    }
  };

  const handleApprove = (fileId: string) => {
    updateFileStatus(fileId, 'aprovado');
  };

  const handleDelete = (fileId: string) => {
    if (confirm('Tem certeza que deseja excluir este arquivo?')) {
      deleteFile(fileId);
      const newSelected = new Set(selectedFiles);
      newSelected.delete(fileId);
      setSelectedFiles(newSelected);
    }
  };

  const downloadSingle = (file: LiraFile) => {
    const link = document.createElement('a');
    link.href = file.data;
    link.download = file.fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const downloadSelected = async () => {
    if (selectedFiles.size === 0) return;
    
    setDownloading(true);
    const zip = new JSZip();
    
    const selectedFilesList = files.filter(f => selectedFiles.has(f.id));
    
    for (const file of selectedFilesList) {
      const municipio = municipios.find(m => m.id === file.municipioId);
      const folderName = municipio?.nome || 'municipio';
      
      // Convert base64 to binary
      const base64Data = file.data.split(',')[1];
      const binaryString = atob(base64Data);
      const bytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }
      
      zip.folder(folderName)?.file(file.fileName, bytes);
    }
    
    const content = await zip.generateAsync({ type: 'blob' });
    saveAs(content, `LIRAa_Arquivos_${new Date().toISOString().split('T')[0]}.zip`);
    setDownloading(false);
  };

  const downloadAll = async () => {
    if (filteredFiles.length === 0) return;
    
    setDownloading(true);
    const zip = new JSZip();
    
    for (const file of filteredFiles) {
      const municipio = municipios.find(m => m.id === file.municipioId);
      const folderName = municipio?.nome || 'municipio';
      
      const base64Data = file.data.split(',')[1];
      const binaryString = atob(base64Data);
      const bytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }
      
      zip.folder(folderName)?.file(file.fileName, bytes);
    }
    
    const content = await zip.generateAsync({ type: 'blob' });
    saveAs(content, `LIRAa_Todos_Arquivos_${new Date().toISOString().split('T')[0]}.zip`);
    setDownloading(false);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={onBack} className="p-2 hover:bg-gray-100 rounded-lg transition">
              <ArrowLeft className="w-5 h-5 text-gray-600" />
            </button>
            <div>
              <h1 className="text-xl font-bold text-gray-800">Gerenciar Arquivos</h1>
              <p className="text-sm text-gray-500">Visualize, aprove e faça download dos arquivos LIRAa</p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6 space-y-4">
        {/* Filters & Actions */}
        <div className="bg-white rounded-xl shadow-sm border p-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex-1 min-w-[200px]">
              <select
                value={filterMunicipio}
                onChange={(e) => setFilterMunicipio(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500"
              >
                <option value="">Todos os Municípios</option>
                {municipios.map(m => (
                  <option key={m.id} value={m.id}>{m.nome} - {m.estado}</option>
                ))}
              </select>
            </div>
            <div className="min-w-[150px]">
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500"
              >
                <option value="">Todos os Status</option>
                <option value="pendente">Pendente</option>
                <option value="enviado">Enviado</option>
                <option value="aprovado">Aprovado</option>
              </select>
            </div>
            <div className="flex gap-2">
              {selectedFiles.size > 0 && (
                <button
                  onClick={downloadSelected}
                  disabled={downloading}
                  className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition text-sm disabled:opacity-50"
                >
                  <Download className="w-4 h-4" />
                  Baixar Selecionados ({selectedFiles.size})
                </button>
              )}
              <button
                onClick={downloadAll}
                disabled={downloading || filteredFiles.length === 0}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition text-sm disabled:opacity-50"
              >
                <DownloadCloud className="w-4 h-4" />
                Baixar Todos ({filteredFiles.length})
              </button>
            </div>
          </div>
        </div>

        {/* Files Table */}
        <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left px-4 py-3 w-10">
                  <button onClick={selectAll} className="text-gray-400 hover:text-gray-600">
                    {selectedFiles.size === filteredFiles.length && filteredFiles.length > 0 ? (
                      <CheckSquare className="w-5 h-5 text-purple-600" />
                    ) : (
                      <Square className="w-5 h-5" />
                    )}
                  </button>
                </th>
                <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">Arquivo</th>
                <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">Município</th>
                <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">Período</th>
                <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">Data</th>
                <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">Status</th>
                <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filteredFiles.map(file => {
                const municipio = municipios.find(m => m.id === file.municipioId);
                return (
                  <tr key={file.id} className={`hover:bg-gray-50 ${selectedFiles.has(file.id) ? 'bg-purple-50' : ''}`}>
                    <td className="px-4 py-3">
                      <button onClick={() => toggleSelect(file.id)}>
                        {selectedFiles.has(file.id) ? (
                          <CheckSquare className="w-5 h-5 text-purple-600" />
                        ) : (
                          <Square className="w-5 h-5 text-gray-400" />
                        )}
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-gray-400" />
                        <span className="text-sm font-medium text-gray-800">{file.fileName}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">{municipio?.nome || '—'}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{file.periodo}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{new Date(file.uploadedAt).toLocaleDateString('pt-BR')}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        file.status === 'aprovado' ? 'bg-green-100 text-green-700' :
                        file.status === 'enviado' ? 'bg-blue-100 text-blue-700' :
                        'bg-yellow-100 text-yellow-700'
                      }`}>
                        {file.status === 'aprovado' ? '✓ OK' : file.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => downloadSingle(file)}
                          className="p-1.5 text-blue-600 hover:bg-blue-50 rounded transition"
                          title="Download"
                        >
                          <Download className="w-4 h-4" />
                        </button>
                        {file.status !== 'aprovado' && (
                          <button
                            onClick={() => handleApprove(file.id)}
                            className="p-1.5 text-green-600 hover:bg-green-50 rounded transition"
                            title="Aprovar"
                          >
                            <CheckCircle className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          onClick={() => handleDelete(file.id)}
                          className="p-1.5 text-red-600 hover:bg-red-50 rounded transition"
                          title="Excluir"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filteredFiles.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-gray-500">
                    Nenhum arquivo encontrado
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Summary */}
        <div className="flex items-center justify-between text-sm text-gray-500">
          <span>{filteredFiles.length} arquivo(s) encontrado(s)</span>
          <span>{selectedFiles.size} selecionado(s)</span>
        </div>
      </main>
    </div>
  );
}
