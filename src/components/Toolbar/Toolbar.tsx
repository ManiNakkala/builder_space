import { useBuilderStore } from '../../store/builderStore';
import { Monitor, Tablet, Smartphone, Undo, Redo, Download, Layers, Package } from 'lucide-react';
import { useState } from 'react';
import LayersPanel from './LayersPanel';
import { downloadProjectAsZip } from '../../utils/exportProject';

export default function Toolbar() {
  const { viewport, setViewport, undo, redo, exportHTML, historyIndex, history } = useBuilderStore();
  const [showLayers, setShowLayers] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const handleDownload = () => {
    const html = exportHTML();
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'website.html';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadProject = async () => {
    setIsExporting(true);
    try {
      await downloadProjectAsZip();
    } finally {
      setIsExporting(false);
    }
  };

  const canUndo = historyIndex > 0;
  const canRedo = historyIndex < history.length - 1;

  return (
    <>
      <div className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6">
        <div className="flex items-center gap-4">
          <h1 className="text-xl font-bold text-gray-900">Website Builder</h1>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setViewport('desktop')}
              className={`p-2 rounded transition-all ${
                viewport === 'desktop'
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
              title="Desktop View"
            >
              <Monitor size={18} />
            </button>
            <button
              onClick={() => setViewport('tablet')}
              className={`p-2 rounded transition-all ${
                viewport === 'tablet'
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
              title="Tablet View"
            >
              <Tablet size={18} />
            </button>
            <button
              onClick={() => setViewport('mobile')}
              className={`p-2 rounded transition-all ${
                viewport === 'mobile'
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
              title="Mobile View"
            >
              <Smartphone size={18} />
            </button>
          </div>

          <div className="w-px h-6 bg-gray-300" />

          <button
            onClick={undo}
            disabled={!canUndo}
            className={`p-2 rounded-lg transition-all ${
              canUndo
                ? 'text-gray-700 hover:bg-gray-100'
                : 'text-gray-300 cursor-not-allowed'
            }`}
            title="Undo"
          >
            <Undo size={18} />
          </button>

          <button
            onClick={redo}
            disabled={!canRedo}
            className={`p-2 rounded-lg transition-all ${
              canRedo
                ? 'text-gray-700 hover:bg-gray-100'
                : 'text-gray-300 cursor-not-allowed'
            }`}
            title="Redo"
          >
            <Redo size={18} />
          </button>

          <div className="w-px h-6 bg-gray-300" />

          <button
            onClick={() => setShowLayers(!showLayers)}
            className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg transition-all"
            title="Toggle Layers"
          >
            <Layers size={18} />
            Layers
          </button>

          <button
            onClick={handleDownload}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all shadow-sm font-medium text-sm"
          >
            <Download size={18} />
            Export HTML
          </button>

          <button
            onClick={handleDownloadProject}
            disabled={isExporting}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-all shadow-sm font-medium text-sm disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Package size={18} />
            {isExporting ? 'Exporting...' : 'Download Code'}
          </button>
        </div>
      </div>

      {showLayers && (
        <LayersPanel onClose={() => setShowLayers(false)} />
      )}
    </>
  );
}
