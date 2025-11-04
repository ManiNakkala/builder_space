import { useBuilderStore } from '../../store/builderStore';
import { Element } from '../../types/builder';
import { X } from 'lucide-react';
import { useState } from 'react';

const findElementById = (elements: Element[], id: string): Element | null => {
  for (const element of elements) {
    if (element.id === id) return element;
    const found = findElementById(element.children, id);
    if (found) return found;
  }
  return null;
};

export default function PropertiesPanel() {
  const { elements, selectedElementId, selectElement, updateElement } = useBuilderStore();
  const [activeTab, setActiveTab] = useState<'styles' | 'attributes'>('styles');

  if (!selectedElementId) {
    return (
      <div className="w-80 bg-white border-l border-gray-200 p-6 overflow-y-auto">
        <div className="flex items-center justify-center h-full text-gray-400">
          <p className="text-sm text-center">Select an element to edit properties</p>
        </div>
      </div>
    );
  }

  const element = findElementById(elements, selectedElementId);

  if (!element) return null;

  const handleStyleChange = (property: string, value: string) => {
    updateElement(element.id, {
      styles: {
        ...element.styles,
        [property]: value,
      },
    });
  };

  const handleAttributeChange = (attribute: string, value: string) => {
    updateElement(element.id, {
      attributes: {
        ...element.attributes,
        [attribute]: value,
      },
    });
  };

  const handleContentChange = (value: string) => {
    updateElement(element.id, { content: value });
  };

  const styleInputs = [
    { label: 'Width', property: 'width', type: 'text', placeholder: 'auto, 100px, 100%' },
    { label: 'Height', property: 'height', type: 'text', placeholder: 'auto, 100px, 100%' },
    { label: 'Padding', property: 'padding', type: 'text', placeholder: '10px, 10px 20px' },
    { label: 'Margin', property: 'margin', type: 'text', placeholder: '10px, 10px 20px' },
    { label: 'Background', property: 'backgroundColor', type: 'color' },
    { label: 'Text Color', property: 'color', type: 'color' },
    { label: 'Font Size', property: 'fontSize', type: 'text', placeholder: '16px' },
    { label: 'Font Weight', property: 'fontWeight', type: 'select', options: ['300', '400', '500', '600', '700', '800'] },
    { label: 'Border', property: 'border', type: 'text', placeholder: '1px solid #000' },
    { label: 'Border Radius', property: 'borderRadius', type: 'text', placeholder: '4px, 50%' },
    { label: 'Display', property: 'display', type: 'select', options: ['block', 'flex', 'inline-block', 'inline', 'grid', 'none'] },
    { label: 'Flex Direction', property: 'flexDirection', type: 'select', options: ['row', 'column', 'row-reverse', 'column-reverse'] },
    { label: 'Justify Content', property: 'justifyContent', type: 'select', options: ['flex-start', 'center', 'flex-end', 'space-between', 'space-around', 'space-evenly'] },
    { label: 'Align Items', property: 'alignItems', type: 'select', options: ['flex-start', 'center', 'flex-end', 'stretch', 'baseline'] },
    { label: 'Gap', property: 'gap', type: 'text', placeholder: '16px' },
    { label: 'Box Shadow', property: 'boxShadow', type: 'text', placeholder: '0 2px 4px rgba(0,0,0,0.1)' },
    { label: 'Opacity', property: 'opacity', type: 'text', placeholder: '1' },
    { label: 'Cursor', property: 'cursor', type: 'select', options: ['auto', 'pointer', 'default', 'text', 'move', 'not-allowed'] },
  ];

  return (
    <div className="w-80 bg-white border-l border-gray-200 overflow-y-auto">
      <div className="sticky top-0 bg-white border-b border-gray-200 p-4 z-10">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
            Properties
          </h2>
          <button
            onClick={() => selectElement(null)}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex gap-2 bg-gray-100 p-1 rounded-lg">
          <button
            onClick={() => setActiveTab('styles')}
            className={`flex-1 py-1.5 px-3 text-xs font-medium rounded transition-all ${
              activeTab === 'styles'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Styles
          </button>
          <button
            onClick={() => setActiveTab('attributes')}
            className={`flex-1 py-1.5 px-3 text-xs font-medium rounded transition-all ${
              activeTab === 'attributes'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Attributes
          </button>
        </div>
      </div>

      <div className="p-4 space-y-4">
        {activeTab === 'styles' ? (
          <>
            {(element.type === 'heading' || element.type === 'text' || element.type === 'button') && (
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-2">
                  Content
                </label>
                <textarea
                  value={element.content}
                  onChange={(e) => handleContentChange(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all resize-none"
                  rows={3}
                />
              </div>
            )}

            {element.type === 'image' && (
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-2">
                  Image URL
                </label>
                <input
                  type="text"
                  value={element.content}
                  onChange={(e) => handleContentChange(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  placeholder="https://..."
                />
              </div>
            )}

            {styleInputs.map(({ label, property, type, placeholder, options }) => (
              <div key={property}>
                <label className="block text-xs font-medium text-gray-600 mb-2">
                  {label}
                </label>
                {type === 'select' ? (
                  <select
                    value={String(element.styles[property as keyof React.CSSProperties] || '')}
                    onChange={(e) => handleStyleChange(property, e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  >
                    <option value="">Default</option>
                    {options?.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                ) : type === 'color' ? (
                  <div className="flex gap-2">
                    <input
                      type="color"
                      value={String(element.styles[property as keyof React.CSSProperties] || '#000000')}
                      onChange={(e) => handleStyleChange(property, e.target.value)}
                      className="w-12 h-10 border border-gray-300 rounded-lg cursor-pointer"
                    />
                    <input
                      type="text"
                      value={String(element.styles[property as keyof React.CSSProperties] || '')}
                      onChange={(e) => handleStyleChange(property, e.target.value)}
                      className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      placeholder="#000000"
                    />
                  </div>
                ) : (
                  <input
                    type="text"
                    value={String(element.styles[property as keyof React.CSSProperties] || '')}
                    onChange={(e) => handleStyleChange(property, e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    placeholder={placeholder}
                  />
                )}
              </div>
            ))}
          </>
        ) : (
          <>
            {Object.entries(element.attributes).map(([key, value]) => (
              <div key={key}>
                <label className="block text-xs font-medium text-gray-600 mb-2 capitalize">
                  {key}
                </label>
                <input
                  type="text"
                  value={value}
                  onChange={(e) => handleAttributeChange(key, e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                />
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );
}
