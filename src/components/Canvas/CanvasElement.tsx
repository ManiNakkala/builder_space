import { useState } from 'react';
import { useBuilderStore } from '../../store/builderStore';
import { Element } from '../../types/builder';
import { Trash2, Copy } from 'lucide-react';

interface CanvasElementProps {
  element: Element;
}

export default function CanvasElement({ element }: CanvasElementProps) {
  const { selectedElementId, hoveredElementId, selectElement, setHoveredElement, deleteElement, duplicateElement, updateElement } = useBuilderStore();
  const [isEditing, setIsEditing] = useState(false);

  const isSelected = selectedElementId === element.id;
  const isHovered = hoveredElementId === element.id && !isSelected;

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    selectElement(element.id);
  };

  const handleMouseEnter = (e: React.MouseEvent) => {
    e.stopPropagation();
    setHoveredElement(element.id);
  };

  const handleMouseLeave = () => {
    setHoveredElement(null);
  };

  const handleContentChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    updateElement(element.id, { content: e.target.value });
  };

  const handleDoubleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (element.type === 'heading' || element.type === 'text' || element.type === 'button') {
      setIsEditing(true);
    }
  };

  const handleBlur = () => {
    setIsEditing(false);
  };

  const renderElement = () => {
    const baseStyles = {
      ...element.styles,
      position: 'relative' as const,
    };

    const editableContent = isEditing && (element.type === 'heading' || element.type === 'text' || element.type === 'button');

    const commonProps = {
      style: baseStyles,
      onClick: handleClick,
      onMouseEnter: handleMouseEnter,
      onMouseLeave: handleMouseLeave,
      onDoubleClick: handleDoubleClick,
    };

    switch (element.type) {
      case 'container':
        return (
          <div {...commonProps} {...element.attributes}>
            {element.children.map(child => (
              <CanvasElement key={child.id} element={child} />
            ))}
            {element.children.length === 0 && (
              <div className="text-gray-400 text-sm">Drop elements here</div>
            )}
          </div>
        );

      case 'heading':
        return editableContent ? (
          <input
            type="text"
            value={element.content}
            onChange={handleContentChange}
            onBlur={handleBlur}
            autoFocus
            style={baseStyles}
            className="outline-none"
          />
        ) : (
          <h1 {...commonProps} {...element.attributes}>
            {element.content}
          </h1>
        );

      case 'text':
        return editableContent ? (
          <textarea
            value={element.content}
            onChange={handleContentChange}
            onBlur={handleBlur}
            autoFocus
            style={baseStyles}
            className="outline-none resize-none"
            rows={3}
          />
        ) : (
          <p {...commonProps} {...element.attributes}>
            {element.content}
          </p>
        );

      case 'button':
        return editableContent ? (
          <input
            type="text"
            value={element.content}
            onChange={handleContentChange}
            onBlur={handleBlur}
            autoFocus
            style={baseStyles}
            className="outline-none text-center"
          />
        ) : (
          <button {...commonProps} {...element.attributes}>
            {element.content}
          </button>
        );

      case 'image':
        return (
          <img
            {...commonProps}
            src={element.content || element.attributes.src}
            alt={element.attributes.alt}
            {...element.attributes}
          />
        );

      case 'input':
        return <input {...commonProps} {...element.attributes} />;

      case 'textarea':
        return <textarea {...commonProps} {...element.attributes} />;

      case 'form':
        return (
          <form {...commonProps} {...element.attributes}>
            {element.children.map(child => (
              <CanvasElement key={child.id} element={child} />
            ))}
          </form>
        );

      case 'section':
        return (
          <section {...commonProps} {...element.attributes}>
            {element.children.map(child => (
              <CanvasElement key={child.id} element={child} />
            ))}
          </section>
        );

      case 'header':
        return (
          <header {...commonProps} {...element.attributes}>
            {element.children.map(child => (
              <CanvasElement key={child.id} element={child} />
            ))}
          </header>
        );

      case 'footer':
        return (
          <footer {...commonProps} {...element.attributes}>
            {element.content}
            {element.children.map(child => (
              <CanvasElement key={child.id} element={child} />
            ))}
          </footer>
        );

      case 'nav':
        return (
          <nav {...commonProps} {...element.attributes}>
            {element.children.map(child => (
              <CanvasElement key={child.id} element={child} />
            ))}
          </nav>
        );

      case 'article':
        return (
          <article {...commonProps} {...element.attributes}>
            {element.children.map(child => (
              <CanvasElement key={child.id} element={child} />
            ))}
          </article>
        );

      case 'video':
        return (
          <video {...commonProps} {...element.attributes} src={element.content}>
            Your browser does not support the video tag.
          </video>
        );

      case 'table':
        return (
          <table {...commonProps} {...element.attributes}>
            <tbody>
              <tr>
                <td style={{ padding: '12px', border: '1px solid #e5e7eb' }}>Cell 1</td>
                <td style={{ padding: '12px', border: '1px solid #e5e7eb' }}>Cell 2</td>
              </tr>
            </tbody>
          </table>
        );

      default:
        return <div {...commonProps}>{element.content}</div>;
    }
  };

  return (
    <div
      className={`relative transition-all ${
        isSelected ? 'ring-2 ring-blue-500' : isHovered ? 'ring-2 ring-blue-300' : ''
      }`}
      style={{ display: 'inline-block', width: '100%' }}
    >
      {renderElement()}

      {isSelected && (
        <div className="absolute -top-8 left-0 flex gap-1 bg-blue-500 text-white px-2 py-1 rounded text-xs z-10">
          <span className="capitalize">{element.type}</span>
          <button
            onClick={(e) => {
              e.stopPropagation();
              duplicateElement(element.id);
            }}
            className="ml-2 hover:bg-blue-600 p-1 rounded"
            title="Duplicate"
          >
            <Copy size={12} />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              deleteElement(element.id);
            }}
            className="hover:bg-blue-600 p-1 rounded"
            title="Delete"
          >
            <Trash2 size={12} />
          </button>
        </div>
      )}
    </div>
  );
}
