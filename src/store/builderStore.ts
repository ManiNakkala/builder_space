import { create } from 'zustand';
import { Element, BuilderState, ElementType } from '../types/builder';
import { defaultStyles, defaultContent, defaultAttributes } from '../utils/defaultStyles';

interface BuilderStore extends BuilderState {
  addElement: (type: ElementType, parentId: string | null) => void;
  updateElement: (id: string, updates: Partial<Element>) => void;
  deleteElement: (id: string) => void;
  selectElement: (id: string | null) => void;
  setHoveredElement: (id: string | null) => void;
  setViewport: (viewport: 'desktop' | 'tablet' | 'mobile') => void;
  duplicateElement: (id: string) => void;
  undo: () => void;
  redo: () => void;
  saveHistory: () => void;
  exportHTML: () => string;
}

const generateId = () => `element-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

const findElementById = (elements: Element[], id: string): Element | null => {
  for (const element of elements) {
    if (element.id === id) return element;
    const found = findElementById(element.children, id);
    if (found) return found;
  }
  return null;
};

const deleteElementById = (elements: Element[], id: string): Element[] => {
  return elements
    .filter(el => el.id !== id)
    .map(el => ({
      ...el,
      children: deleteElementById(el.children, id)
    }));
};

const updateElementById = (elements: Element[], id: string, updates: Partial<Element>): Element[] => {
  return elements.map(el => {
    if (el.id === id) {
      return { ...el, ...updates };
    }
    return {
      ...el,
      children: updateElementById(el.children, id, updates)
    };
  });
};

const duplicateElementById = (element: Element): Element => {
  return {
    ...element,
    id: generateId(),
    children: element.children.map(child => duplicateElementById(child))
  };
};

export const useBuilderStore = create<BuilderStore>((set, get) => ({
  elements: [],
  selectedElementId: null,
  hoveredElementId: null,
  viewport: 'desktop',
  history: [[]],
  historyIndex: 0,

  addElement: (type: ElementType, parentId: string | null) => {
    const newElement: Element = {
      id: generateId(),
      type,
      content: defaultContent[type],
      styles: defaultStyles[type],
      attributes: defaultAttributes[type],
      children: [],
      parentId,
    };

    set(state => {
      let newElements: Element[];

      if (parentId === null) {
        newElements = [...state.elements, newElement];
      } else {
        const addToParent = (elements: Element[]): Element[] => {
          return elements.map(el => {
            if (el.id === parentId) {
              return {
                ...el,
                children: [...el.children, newElement]
              };
            }
            return {
              ...el,
              children: addToParent(el.children)
            };
          });
        };
        newElements = addToParent(state.elements);
      }

      return {
        elements: newElements,
        selectedElementId: newElement.id,
      };
    });

    get().saveHistory();
  },

  updateElement: (id: string, updates: Partial<Element>) => {
    set(state => ({
      elements: updateElementById(state.elements, id, updates)
    }));
  },

  deleteElement: (id: string) => {
    set(state => ({
      elements: deleteElementById(state.elements, id),
      selectedElementId: state.selectedElementId === id ? null : state.selectedElementId,
    }));
    get().saveHistory();
  },

  selectElement: (id: string | null) => {
    set({ selectedElementId: id });
  },

  setHoveredElement: (id: string | null) => {
    set({ hoveredElementId: id });
  },

  setViewport: (viewport: 'desktop' | 'tablet' | 'mobile') => {
    set({ viewport });
  },

  duplicateElement: (id: string) => {
    const state = get();
    const element = findElementById(state.elements, id);
    if (!element) return;

    const duplicated = duplicateElementById(element);

    set(state => {
      if (element.parentId === null) {
        return {
          elements: [...state.elements, duplicated]
        };
      } else {
        const addToParent = (elements: Element[]): Element[] => {
          return elements.map(el => {
            if (el.id === element.parentId) {
              return {
                ...el,
                children: [...el.children, duplicated]
              };
            }
            return {
              ...el,
              children: addToParent(el.children)
            };
          });
        };
        return {
          elements: addToParent(state.elements)
        };
      }
    });

    get().saveHistory();
  },

  saveHistory: () => {
    set(state => {
      const newHistory = state.history.slice(0, state.historyIndex + 1);
      newHistory.push(JSON.parse(JSON.stringify(state.elements)));
      return {
        history: newHistory,
        historyIndex: newHistory.length - 1
      };
    });
  },

  undo: () => {
    set(state => {
      if (state.historyIndex > 0) {
        return {
          elements: JSON.parse(JSON.stringify(state.history[state.historyIndex - 1])),
          historyIndex: state.historyIndex - 1,
          selectedElementId: null,
        };
      }
      return state;
    });
  },

  redo: () => {
    set(state => {
      if (state.historyIndex < state.history.length - 1) {
        return {
          elements: JSON.parse(JSON.stringify(state.history[state.historyIndex + 1])),
          historyIndex: state.historyIndex + 1,
          selectedElementId: null,
        };
      }
      return state;
    });
  },

  exportHTML: () => {
    const state = get();

    const generateHTML = (elements: Element[], indent = 2): string => {
      return elements.map(el => {
        const spacing = ' '.repeat(indent);
        const styleString = Object.entries(el.styles)
          .map(([key, value]) => {
            const cssKey = key.replace(/([A-Z])/g, '-$1').toLowerCase();
            return `${cssKey}: ${value}`;
          })
          .join('; ');

        const attrs = Object.entries(el.attributes)
          .map(([key, value]) => `${key}="${value}"`)
          .join(' ');

        const tag = el.type === 'container' ? 'div' : el.type === 'heading' ? 'h1' : el.type === 'text' ? 'p' : el.type;

        if (el.children.length > 0) {
          return `${spacing}<${tag} style="${styleString}" ${attrs}>\n${el.content ? spacing + '  ' + el.content + '\n' : ''}${generateHTML(el.children, indent + 2)}${spacing}</${tag}>`;
        } else {
          return `${spacing}<${tag} style="${styleString}" ${attrs}>${el.content}</${tag}>`;
        }
      }).join('\n');
    };

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>My Website</title>
  <style>
    * {
      box-sizing: border-box;
    }
    body {
      margin: 0;
      padding: 0;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
    }
  </style>
</head>
<body>
${generateHTML(state.elements)}
</body>
</html>`;
  },
}));
