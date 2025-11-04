import { useBuilderStore } from '../../store/builderStore';
import { ElementType } from '../../types/builder';
import {
  Box,
  Type,
  FileText,
  MousePointer,
  Image,
  Video,
  FormInput,
  TextCursorInput,
  LayoutGrid,
  PanelTop,
  PanelBottom,
  Navigation,
  FileCode,
  Table,
} from 'lucide-react';

const components: { type: ElementType; icon: React.ReactNode; label: string }[] = [
  { type: 'container', icon: <Box size={20} />, label: 'Container' },
  { type: 'section', icon: <LayoutGrid size={20} />, label: 'Section' },
  { type: 'header', icon: <PanelTop size={20} />, label: 'Header' },
  { type: 'footer', icon: <PanelBottom size={20} />, label: 'Footer' },
  { type: 'nav', icon: <Navigation size={20} />, label: 'Navigation' },
  { type: 'article', icon: <FileCode size={20} />, label: 'Article' },
  { type: 'heading', icon: <Type size={20} />, label: 'Heading' },
  { type: 'text', icon: <FileText size={20} />, label: 'Text' },
  { type: 'button', icon: <MousePointer size={20} />, label: 'Button' },
  { type: 'image', icon: <Image size={20} />, label: 'Image' },
  { type: 'video', icon: <Video size={20} />, label: 'Video' },
  { type: 'input', icon: <FormInput size={20} />, label: 'Input' },
  { type: 'textarea', icon: <TextCursorInput size={20} />, label: 'Textarea' },
  { type: 'form', icon: <FileCode size={20} />, label: 'Form' },
  { type: 'table', icon: <Table size={20} />, label: 'Table' },
];

export default function Sidebar() {
  const { addElement, selectedElementId } = useBuilderStore();

  const handleAddElement = (type: ElementType) => {
    addElement(type, selectedElementId);
  };

  return (
    <div className="w-64 bg-white border-r border-gray-200 p-4 overflow-y-auto">
      <h2 className="text-sm font-semibold text-gray-700 mb-4 uppercase tracking-wide">
        Components
      </h2>

      {selectedElementId && (
        <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-xs text-blue-700 font-medium">
            Selected element: Click a component to add it inside
          </p>
        </div>
      )}

      <div className="space-y-2">
        {components.map(({ type, icon, label }) => (
          <button
            key={type}
            onClick={() => handleAddElement(type)}
            className="w-full flex items-center gap-3 p-3 bg-gray-50 hover:bg-blue-50 border border-gray-200 hover:border-blue-300 rounded-lg transition-all duration-200 group"
          >
            <span className="text-gray-600 group-hover:text-blue-600 transition-colors">
              {icon}
            </span>
            <span className="text-sm font-medium text-gray-700 group-hover:text-blue-700 transition-colors">
              {label}
            </span>
          </button>
        ))}
      </div>

      <div className="mt-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
        <h3 className="text-xs font-semibold text-gray-600 mb-2">Tips</h3>
        <ul className="text-xs text-gray-500 space-y-1">
          <li>• Select an element to add inside it</li>
          <li>• Double-click text to edit</li>
          <li>• Use properties panel to style</li>
        </ul>
      </div>
    </div>
  );
}
