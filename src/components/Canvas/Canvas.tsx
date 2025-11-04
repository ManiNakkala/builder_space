import { useBuilderStore } from '../../store/builderStore';
import CanvasElement from './CanvasElement';

export default function Canvas() {
  const { elements, viewport, selectElement } = useBuilderStore();

  const viewportStyles = {
    desktop: { width: '100%', maxWidth: '100%' },
    tablet: { width: '768px', maxWidth: '768px' },
    mobile: { width: '375px', maxWidth: '375px' },
  };

  return (
    <div className="flex-1 bg-gray-100 p-8 overflow-auto">
      <div
        className="mx-auto bg-white shadow-lg min-h-screen transition-all duration-300"
        style={viewportStyles[viewport]}
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            selectElement(null);
          }
        }}
      >
        {elements.length === 0 ? (
          <div className="flex items-center justify-center h-64 text-gray-400">
            <p>Drag components here to start building</p>
          </div>
        ) : (
          elements.map(element => (
            <CanvasElement key={element.id} element={element} />
          ))
        )}
      </div>
    </div>
  );
}
