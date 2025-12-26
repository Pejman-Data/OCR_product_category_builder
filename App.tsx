
import React, { useState, useCallback, useRef } from 'react';
import { 
  Upload, 
  Trash2, 
  Play, 
  Download, 
  Database, 
  Layers, 
  CheckCircle2, 
  AlertCircle,
  Image as ImageIcon,
  Loader2,
  Table as TableIcon,
  RefreshCw,
  Zap,
  Cpu,
  Workflow
} from 'lucide-react';
import { FlatHierarchyEntry, AppStatus, HierarchyNode } from './types';
import { processImagesWithGemini } from './services/geminiService';
import { mergeHierarchies, buildTree, convertToCSV } from './utils/hierarchyUtils';
import { TreeVisualization } from './components/TreeVisualization';

const App: React.FC = () => {
  const [images, setImages] = useState<{ id: string; url: string; base64: string; name: string }[]>([]);
  const [status, setStatus] = useState<AppStatus>('idle');
  const [results, setResults] = useState<FlatHierarchyEntry[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [processingProgress, setProcessingProgress] = useState(0);
  const [currentBatch, setCurrentBatch] = useState(0);
  const [totalBatches, setTotalBatches] = useState(0);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        setImages(prev => [...prev, {
          id: Math.random().toString(36).substr(2, 9),
          url: URL.createObjectURL(file),
          base64: base64,
          name: file.name
        }]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (id: string) => {
    setImages(prev => prev.filter(img => img.id !== id));
  };

  const clearWorkspace = () => {
    setImages([]);
    setResults([]);
    setStatus('idle');
    setError(null);
    setProcessingProgress(0);
  };

  const processAllImages = async () => {
    if (images.length === 0) return;
    
    setStatus('processing');
    setError(null);
    setProcessingProgress(0);
    
    const batchSize = 3;
    const numBatches = Math.ceil(images.length / batchSize);
    setTotalBatches(numBatches);
    const allResults: FlatHierarchyEntry[] = [];
    
    try {
      for (let i = 0; i < images.length; i += batchSize) {
        setCurrentBatch(Math.floor(i / batchSize) + 1);
        const batch = images.slice(i, i + batchSize).map(img => img.base64);
        const batchResult = await processImagesWithGemini(batch);
        allResults.push(...batchResult);
        setProcessingProgress(Math.min(100, Math.round(((i + batchSize) / images.length) * 100)));
      }
      
      const merged = mergeHierarchies(allResults);
      setResults(merged);
      setStatus('completed');
    } catch (err: any) {
      setError(err.message || 'An error occurred during processing.');
      setStatus('error');
    }
  };

  const downloadCSV = () => {
    const csvContent = convertToCSV(results);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `abb_hierarchy_${new Date().getTime()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const treeRoots = buildTree(results);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8 font-sans">
      {/* Header */}
      <header className="mb-12 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-3">
            <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-2.5 rounded-xl shadow-lg shadow-blue-900/40">
              <Database className="text-white" size={28} />
            </div>
            <h1 className="text-4xl font-extrabold tracking-tight text-white">
              Hierarchy <span className="text-blue-500">Architect</span>
            </h1>
          </div>
          <p className="text-slate-400 max-w-2xl text-lg leading-relaxed">
            Multi-layered product tree reconstruction for industrial catalogs. 
            Automated batch processing with stateful cross-image consolidation.
          </p>
        </div>
        
        <div className="flex items-center gap-3">
          {images.length > 0 && (
            <button
              onClick={clearWorkspace}
              className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-300 px-4 py-2.5 rounded-lg border border-slate-700 transition-all text-sm font-medium"
            >
              <RefreshCw size={16} />
              Reset Workspace
            </button>
          )}
          {status === 'completed' && (
            <button
              onClick={downloadCSV}
              className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-6 py-3 rounded-xl font-bold transition-all shadow-xl shadow-emerald-900/30"
            >
              <Download size={20} />
              Export Master CSV
            </button>
          )}
        </div>
      </header>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Sidebar: Queue & Instructions */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Architecture Strategy Panel */}
          <div className="bg-indigo-600/10 border border-indigo-500/30 rounded-2xl p-5">
            <h3 className="text-indigo-400 font-bold text-sm uppercase tracking-wider mb-4 flex items-center gap-2">
              <Workflow size={16} />
              Strategy Overview
            </h3>
            <div className="space-y-4">
              <div className="flex gap-3">
                <div className="mt-1 flex-shrink-0 w-6 h-6 rounded-full bg-indigo-500/20 flex items-center justify-center text-[10px] font-bold text-indigo-400">01</div>
                <div>
                  <p className="text-xs font-bold text-slate-200">Vision Layer (OCR)</p>
                  <p className="text-[11px] text-slate-400 leading-tight">Batch extraction of text fragments, indentation levels, and expansion states.</p>
                </div>
              </div>
              <div className="flex gap-3">
                <div className="mt-1 flex-shrink-0 w-6 h-6 rounded-full bg-indigo-500/20 flex items-center justify-center text-[10px] font-bold text-indigo-400">02</div>
                <div>
                  <p className="text-xs font-bold text-slate-200">Cohesive Layer (Merging)</p>
                  <p className="text-[11px] text-slate-400 leading-tight">Stateful consolidation of overlapping nodes into a master path map.</p>
                </div>
              </div>
              <div className="flex gap-3">
                <div className="mt-1 flex-shrink-0 w-6 h-6 rounded-full bg-indigo-500/20 flex items-center justify-center text-[10px] font-bold text-indigo-400">03</div>
                <div>
                  <p className="text-xs font-bold text-slate-200">Final Schema (CSV)</p>
                  <p className="text-[11px] text-slate-400 leading-tight">Conversion to standardized CSV with validated breadcrumb paths.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Queue Panel */}
          <div className="bg-slate-800 border border-slate-700 rounded-2xl overflow-hidden shadow-xl">
            <div className="p-4 border-b border-slate-700 bg-slate-800/50 flex items-center justify-between">
              <h2 className="font-bold text-sm uppercase tracking-widest text-slate-400 flex items-center gap-2">
                <ImageIcon size={18} className="text-blue-500" />
                Source Images
              </h2>
              <span className="text-[10px] bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded-full font-bold border border-blue-500/30">
                {images.length}
              </span>
            </div>
            
            <div className="p-4">
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="group border-2 border-dashed border-slate-700 hover:border-blue-500/50 hover:bg-blue-500/5 rounded-xl p-8 transition-all cursor-pointer flex flex-col items-center justify-center gap-3 mb-4"
              >
                <div className="bg-slate-700 group-hover:bg-blue-600/20 p-3 rounded-full transition-colors">
                  <Upload size={24} className="text-slate-300 group-hover:text-blue-400" />
                </div>
                <div className="text-center">
                  <p className="font-semibold text-slate-200 text-sm">Upload Screenshots</p>
                  <p className="text-[10px] text-slate-500 mt-1 uppercase tracking-tighter">Indentation-focused images</p>
                </div>
                <input 
                  type="file" 
                  multiple 
                  accept="image/*" 
                  className="hidden" 
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                />
              </div>

              <div className="space-y-2 max-h-[300px] overflow-auto pr-1 custom-scrollbar">
                {images.map(img => (
                  <div key={img.id} className="group relative bg-slate-900/50 hover:bg-slate-900 rounded-lg p-2 border border-slate-700/50 flex items-center gap-3 transition-colors">
                    <img src={img.url} className="w-10 h-10 object-cover rounded shadow-inner border border-slate-700" alt="Thumbnail" />
                    <div className="flex-1 min-w-0">
                      <p className="text-[11px] font-mono text-slate-300 truncate">{img.name}</p>
                      <p className="text-[9px] text-slate-500 uppercase font-bold">Ready</p>
                    </div>
                    <button 
                      onClick={() => removeImage(img.id)}
                      className="text-slate-500 hover:text-red-400 p-1.5 rounded hover:bg-red-400/10 transition-colors opacity-0 group-hover:opacity-100"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
                {images.length === 0 && (
                  <div className="text-center py-12 flex flex-col items-center gap-2 opacity-50">
                    <div className="w-12 h-12 rounded-full border border-slate-700 flex items-center justify-center">
                      <ImageIcon size={20} className="text-slate-600" />
                    </div>
                    <p className="text-xs text-slate-500 font-medium">No sources loaded</p>
                  </div>
                )}
              </div>
            </div>

            <div className="p-4 bg-slate-900/30 border-t border-slate-700">
              <button
                disabled={images.length === 0 || status === 'processing'}
                onClick={processAllImages}
                className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700/50 disabled:text-slate-500 text-white py-3.5 rounded-xl font-black uppercase tracking-widest text-xs transition-all shadow-lg shadow-blue-900/30 active:scale-95"
              >
                {status === 'processing' ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    Batch {currentBatch}/{totalBatches}
                  </>
                ) : (
                  <>
                    <Zap size={18} className="fill-current" />
                    Execute Integration
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Output & Workbench */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Workbench States */}
          {status === 'idle' && (
            <div className="bg-slate-800/40 border border-slate-700 border-dashed rounded-3xl p-16 flex flex-col items-center justify-center text-center gap-6 min-h-[500px]">
              <div className="bg-slate-700/30 p-8 rounded-full text-slate-600 border border-slate-700">
                <Cpu size={64} strokeWidth={1} />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-white">Reconstruction Engine Idle</h3>
                <p className="text-slate-400 mt-2 max-w-md mx-auto leading-relaxed">
                  The specialized OCR architect is ready to map your ABB product hierarchy. 
                  Populate the queue on the left to initialize processing.
                </p>
              </div>
              <div className="flex gap-4">
                <div className="bg-slate-800 px-4 py-2 rounded-lg border border-slate-700 text-[10px] font-bold text-slate-500 uppercase">Wait for Batching</div>
                <div className="bg-slate-800 px-4 py-2 rounded-lg border border-slate-700 text-[10px] font-bold text-slate-500 uppercase">Recursive Merging</div>
              </div>
            </div>
          )}

          {status === 'processing' && (
            <div className="bg-slate-800 border border-slate-700 rounded-3xl p-16 flex flex-col items-center justify-center text-center gap-8 shadow-2xl">
              <div className="relative">
                <div className="absolute inset-0 bg-blue-500 blur-3xl opacity-20 animate-pulse"></div>
                <div className="relative">
                   <Loader2 size={80} className="text-blue-500 animate-spin" strokeWidth={1.5} />
                   <div className="absolute inset-0 flex items-center justify-center text-lg font-black text-white">
                    {processingProgress}%
                   </div>
                </div>
              </div>
              <div className="space-y-2">
                <h3 className="text-2xl font-bold text-white tracking-tight">Integrating Hierarchy Data</h3>
                <p className="text-slate-400 max-w-sm mx-auto">
                  Architecting node <span className="text-blue-400 font-mono">#{Math.floor(results.length)}</span> and resolving parent relationships...
                </p>
              </div>
              <div className="w-full max-w-md bg-slate-900 h-3 rounded-full overflow-hidden border border-slate-700 p-0.5">
                <div 
                  className="bg-gradient-to-r from-blue-600 to-indigo-500 h-full rounded-full transition-all duration-700 ease-out" 
                  style={{ width: `${processingProgress}%` }}
                />
              </div>
              <div className="flex gap-8 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-blue-500"></span> Batching
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-indigo-500"></span> Deduplicating
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-slate-600"></span> Validation
                </div>
              </div>
            </div>
          )}

          {status === 'error' && (
            <div className="bg-red-500/5 border border-red-500/20 rounded-3xl p-12 flex flex-col items-center gap-4 text-center">
              <div className="bg-red-500/20 p-4 rounded-full text-red-500">
                <AlertCircle size={40} />
              </div>
              <div>
                <h3 className="text-xl font-bold text-red-500">Integration Error</h3>
                <p className="text-red-400/70 mt-1 text-sm max-w-sm">{error}</p>
                <button 
                  onClick={() => setStatus('idle')}
                  className="mt-6 bg-red-500 text-white px-6 py-2 rounded-lg font-bold text-xs uppercase tracking-widest hover:bg-red-400 transition-all"
                >
                  Return to Desk
                </button>
              </div>
            </div>
          )}

          {status === 'completed' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-6 duration-700">
              
              {/* Output Stats */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-slate-800 border border-slate-700 p-5 rounded-2xl flex items-center gap-4 hover:border-blue-500/30 transition-colors group">
                  <div className="bg-blue-500/10 p-3 rounded-xl text-blue-400 group-hover:scale-110 transition-transform">
                    <Layers size={22} />
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-500 uppercase tracking-widest font-black">Architecture</p>
                    <p className="text-lg font-bold text-white leading-none mt-1">Consolidated</p>
                  </div>
                </div>
                <div className="bg-slate-800 border border-slate-700 p-5 rounded-2xl flex items-center gap-4 hover:border-emerald-500/30 transition-colors group">
                  <div className="bg-emerald-500/10 p-3 rounded-xl text-emerald-400 group-hover:scale-110 transition-transform">
                    <CheckCircle2 size={22} />
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-500 uppercase tracking-widest font-black">Total Nodes</p>
                    <p className="text-lg font-bold text-white leading-none mt-1">{results.length}</p>
                  </div>
                </div>
                <div className="bg-slate-800 border border-slate-700 p-5 rounded-2xl flex items-center gap-4 hover:border-purple-500/30 transition-colors group">
                  <div className="bg-purple-500/10 p-3 rounded-xl text-purple-400 group-hover:scale-110 transition-transform">
                    <Database size={22} />
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-500 uppercase tracking-widest font-black">Complexity</p>
                    <p className="text-lg font-bold text-white leading-none mt-1">{Math.max(...results.map(r => r.Level), 0)} Levels</p>
                  </div>
                </div>
              </div>

              {/* Visualization Container */}
              <div className="bg-slate-800 border border-slate-700 rounded-3xl overflow-hidden shadow-2xl">
                <div className="p-5 border-b border-slate-700 bg-slate-800/80 flex items-center justify-between">
                  <h2 className="font-bold text-sm uppercase tracking-widest text-slate-300 flex items-center gap-3">
                    <Layers size={20} className="text-blue-500" />
                    Stateful Tree View
                  </h2>
                </div>
                <div className="p-8">
                  <TreeVisualization roots={treeRoots} />
                </div>
              </div>

              {/* Data Preview */}
              <div className="bg-slate-800 border border-slate-700 rounded-3xl overflow-hidden">
                <div className="p-5 border-b border-slate-700 bg-slate-800/80 flex items-center justify-between">
                  <h2 className="font-bold text-sm uppercase tracking-widest text-slate-300 flex items-center gap-3">
                    <TableIcon size={20} className="text-emerald-500" />
                    CSV Data Map
                  </h2>
                  <span className="text-[10px] font-mono text-slate-500 uppercase">First 50 Rows</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead className="bg-slate-900 text-slate-500 uppercase text-[9px] tracking-tighter font-black border-b border-slate-700">
                      <tr>
                        <th className="px-6 py-4">Level</th>
                        <th className="px-6 py-4">Node Name</th>
                        <th className="px-6 py-4">Parent</th>
                        <th className="px-6 py-4">Full Breadcrumb Path</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-700/40">
                      {results.slice(0, 50).map((row, i) => (
                        <tr key={i} className="hover:bg-blue-500/5 transition-colors group">
                          <td className="px-6 py-4">
                            <span className="bg-slate-900 border border-slate-700 text-blue-400 w-6 h-6 rounded flex items-center justify-center font-mono">
                              {row.Level}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <span className="font-bold text-slate-200 group-hover:text-blue-400 transition-colors">{row.Node_Name}</span>
                          </td>
                          <td className="px-6 py-4 text-slate-400 italic">{row.Parent_Node}</td>
                          <td className="px-6 py-4">
                            <span className="text-[10px] font-mono text-slate-600 group-hover:text-slate-500">{row.Full_Path}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {results.length > 50 && (
                    <div className="p-4 bg-slate-900/50 text-center">
                      <p className="text-slate-500 text-[10px] uppercase font-bold tracking-widest">
                        Total {results.length} entries architecture successfully. 
                        Export CSV for full dataset.
                      </p>
                    </div>
                  )}
                </div>
              </div>

            </div>
          )}
        </div>
      </div>

      <footer className="mt-20 py-12 border-t border-slate-800 flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="flex items-center gap-2">
          <Database className="text-slate-700" size={18} />
          <p className="text-slate-600 text-xs font-bold uppercase tracking-widest italic">
            Hierarchy Architect v2.0 <span className="text-slate-800 mx-2">|</span> Specialized Data Engineering Tool
          </p>
        </div>
        <div className="flex gap-8 text-[10px] font-black uppercase tracking-tighter text-slate-700">
          <span className="hover:text-slate-500 cursor-help transition-colors">Documentation</span>
          <span className="hover:text-slate-500 cursor-help transition-colors">API Endpoint</span>
          <span className="hover:text-slate-500 cursor-help transition-colors">Schema Registry</span>
        </div>
      </footer>
    </div>
  );
};

export default App;
