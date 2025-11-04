import { useBuilderStore } from '../../store/builderStore';
import { Element } from '../../types/builder';
import { X, ChevronRight, ChevronDown, Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';

interface LayersPanelProps {
  onClose: () => void;
}

interface LayerItemProps {
  element: Element;
  depth: number;
}

function LayerItem({ element, depth }: LayerItemProps) {
  const { selectedElementId, selectElement } = useBuilderStore();
  const [isExpanded, setIsExpanded] = useState(true);
  const [isVisible, setIsVisible] = useState(true);

  const hasChildren = element.children.length > 0;
  const isSelected = selectedElementId === element.id;

  return (
    <div>
      <div
        className={`flex items-center gap-2 py-2 px-3 cursor-pointer hover:bg-gray-50 transition-colors ${
          isSelected ? 'bg-blue-50 border-l-2 border-blue-500' : ''
        }`}
        style={{ paddingLeft: `${depth * 16 + 12}px` }}
        onClick={() => selectElement(element.id)}
      >
        {hasChildren && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              setIsExpanded(!isExpanded);
            }}
            className="text-gray-400 hover:text-gray-600"
          >
            {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
          </button>
        )}
        {!hasChildren && <div className="w-[14px]" />}

        <span className="flex-1 text-sm font-medium text-gray-700 capitalize">
          {element.type}
        </span>

        <button
          onClick={(e) => {
            e.stopPropagation();
            setIsVisible(!isVisible);
          }}
          className="text-gray-400 hover:text-gray-600"
        >
          {isVisible ? <Eye size={14} /> : <EyeOff size={14} />}
        </button>
      </div>

      {hasChildren && isExpanded && (
        <div>
          {element.children.map((child) => (
            <LayerItem key={child.id} element={child} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function LayersPanel({ onClose }: LayersPanelProps) {
  const { elements } = useBuilderStore();

  return (
    <div className="fixed inset-0 bg-black bg-opacity-30 z-50 flex items-center justify-center">
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-md max-h-[80vh] flex flex-col">
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Layers</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          {elements.length === 0 ? (
            <div className="flex items-center justify-center h-full text-gray-400 p-8">
              <p className="text-sm text-center">No elements yet. Start building!</p>
            </div>
          ) : (
            <div className="py-2">
              {elements.map((element) => (
                <LayerItem key={element.id} element={element} depth={0} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
