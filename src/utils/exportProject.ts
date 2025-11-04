import JSZip from 'jszip';

export const downloadProjectAsZip = async () => {
  const zip = new JSZip();

  const srcFolder = zip.folder('src');
  const publicFolder = zip.folder('public');

  srcFolder?.file(
    'index.css',
    `@tailwind base;
@tailwind components;
@tailwind utilities;

* {
  box-sizing: border-box;
}

body {
  margin: 0;
  padding: 0;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
}

button {
  transition: all 0.2s ease;
}

button:hover {
  opacity: 0.9;
}

input, textarea {
  transition: all 0.2s ease;
}

input:focus, textarea:focus {
  outline: none;
  ring-offset: 0;
}`
  );

  srcFolder?.file(
    'main.tsx',
    `import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.tsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
`
  );

  srcFolder?.file(
    'App.tsx',
    `import { useBuilderStore } from './store/builderStore'
import Toolbar from './components/Toolbar/Toolbar'
import Sidebar from './components/Sidebar/Sidebar'
import Canvas from './components/Canvas/Canvas'
import PropertiesPanel from './components/PropertiesPanel/PropertiesPanel'

function App() {
  return (
    <div className="h-screen flex flex-col bg-gray-50">
      <Toolbar />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <Canvas />
        <PropertiesPanel />
      </div>
    </div>
  )
}

export default App
`
  );

  srcFolder?.file(
    'vite-env.d.ts',
    `/// <reference types="vite/client" />`
  );

  const typesFolder = srcFolder?.folder('types');
  typesFolder?.file(
    'builder.ts',
    `export type ElementType =
  | 'container'
  | 'heading'
  | 'text'
  | 'button'
  | 'image'
  | 'input'
  | 'textarea'
  | 'form'
  | 'section'
  | 'header'
  | 'footer'
  | 'nav'
  | 'article'
  | 'video'
  | 'table'

export interface Element {
  id: string
  type: ElementType
  content: string
  styles: React.CSSProperties
  attributes: Record<string, string>
  children: Element[]
  parentId: string | null
}

export interface BuilderState {
  elements: Element[]
  selectedElementId: string | null
  hoveredElementId: string | null
  viewport: 'desktop' | 'tablet' | 'mobile'
  history: Element[][]
  historyIndex: number
}

export type CSSProperty = {
  label: string
  property: keyof React.CSSProperties
  type: 'text' | 'number' | 'color' | 'select'
  options?: string[]
  unit?: string
}
`
  );

  const storeFolder = srcFolder?.folder('store');
  storeFolder?.file(
    'builderStore.ts',
    `import { create } from 'zustand'
import { Element, BuilderState, ElementType } from '../types/builder'
import { defaultStyles, defaultContent, defaultAttributes } from '../utils/defaultStyles'

interface BuilderStore extends BuilderState {
  addElement: (type: ElementType, parentId: string | null) => void
  updateElement: (id: string, updates: Partial<Element>) => void
  deleteElement: (id: string) => void
  selectElement: (id: string | null) => void
  setHoveredElement: (id: string | null) => void
  setViewport: (viewport: 'desktop' | 'tablet' | 'mobile') => void
  duplicateElement: (id: string) => void
  undo: () => void
  redo: () => void
  saveHistory: () => void
  exportHTML: () => string
}

const generateId = () => \`element-\${Date.now()}-\${Math.random().toString(36).substr(2, 9)}\`

const findElementById = (elements: Element[], id: string): Element | null => {
  for (const element of elements) {
    if (element.id === id) return element
    const found = findElementById(element.children, id)
    if (found) return found
  }
  return null
}

const deleteElementById = (elements: Element[], id: string): Element[] => {
  return elements
    .filter(el => el.id !== id)
    .map(el => ({
      ...el,
      children: deleteElementById(el.children, id)
    }))
}

const updateElementById = (elements: Element[], id: string, updates: Partial<Element>): Element[] => {
  return elements.map(el => {
    if (el.id === id) {
      return { ...el, ...updates }
    }
    return {
      ...el,
      children: updateElementById(el.children, id, updates)
    }
  })
}

const duplicateElementById = (element: Element): Element => {
  return {
    ...element,
    id: generateId(),
    children: element.children.map(child => duplicateElementById(child))
  }
}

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
    }

    set(state => {
      let newElements: Element[]

      if (parentId === null) {
        newElements = [...state.elements, newElement]
      } else {
        const addToParent = (elements: Element[]): Element[] => {
          return elements.map(el => {
            if (el.id === parentId) {
              return {
                ...el,
                children: [...el.children, newElement]
              }
            }
            return {
              ...el,
              children: addToParent(el.children)
            }
          })
        }
        newElements = addToParent(state.elements)
      }

      return {
        elements: newElements,
        selectedElementId: newElement.id,
      }
    })

    get().saveHistory()
  },

  updateElement: (id: string, updates: Partial<Element>) => {
    set(state => ({
      elements: updateElementById(state.elements, id, updates)
    }))
  },

  deleteElement: (id: string) => {
    set(state => ({
      elements: deleteElementById(state.elements, id),
      selectedElementId: state.selectedElementId === id ? null : state.selectedElementId,
    }))
    get().saveHistory()
  },

  selectElement: (id: string | null) => {
    set({ selectedElementId: id })
  },

  setHoveredElement: (id: string | null) => {
    set({ hoveredElementId: id })
  },

  setViewport: (viewport: 'desktop' | 'tablet' | 'mobile') => {
    set({ viewport })
  },

  duplicateElement: (id: string) => {
    const state = get()
    const element = findElementById(state.elements, id)
    if (!element) return

    const duplicated = duplicateElementById(element)

    set(state => {
      if (element.parentId === null) {
        return {
          elements: [...state.elements, duplicated]
        }
      } else {
        const addToParent = (elements: Element[]): Element[] => {
          return elements.map(el => {
            if (el.id === element.parentId) {
              return {
                ...el,
                children: [...el.children, duplicated]
              }
            }
            return {
              ...el,
              children: addToParent(el.children)
            }
          })
        }
        return {
          elements: addToParent(state.elements)
        }
      }
    })

    get().saveHistory()
  },

  saveHistory: () => {
    set(state => {
      const newHistory = state.history.slice(0, state.historyIndex + 1)
      newHistory.push(JSON.parse(JSON.stringify(state.elements)))
      return {
        history: newHistory,
        historyIndex: newHistory.length - 1
      }
    })
  },

  undo: () => {
    set(state => {
      if (state.historyIndex > 0) {
        return {
          elements: JSON.parse(JSON.stringify(state.history[state.historyIndex - 1])),
          historyIndex: state.historyIndex - 1,
          selectedElementId: null,
        }
      }
      return state
    })
  },

  redo: () => {
    set(state => {
      if (state.historyIndex < state.history.length - 1) {
        return {
          elements: JSON.parse(JSON.stringify(state.history[state.historyIndex + 1])),
          historyIndex: state.historyIndex + 1,
          selectedElementId: null,
        }
      }
      return state
    })
  },

  exportHTML: () => {
    const state = get()

    const generateHTML = (elements: Element[], indent = 2): string => {
      return elements.map(el => {
        const spacing = ' '.repeat(indent)
        const styleString = Object.entries(el.styles)
          .map(([key, value]) => {
            const cssKey = key.replace(/([A-Z])/g, '-$1').toLowerCase()
            return \`\${cssKey}: \${value}\`
          })
          .join('; ')

        const attrs = Object.entries(el.attributes)
          .map(([key, value]) => \`\${key}="\${value}"\`)
          .join(' ')

        const tag = el.type === 'container' ? 'div' : el.type === 'heading' ? 'h1' : el.type === 'text' ? 'p' : el.type

        if (el.children.length > 0) {
          return \`\${spacing}<\${tag} style="\${styleString}" \${attrs}>\\n\${el.content ? spacing + '  ' + el.content + '\\n' : ''}\${generateHTML(el.children, indent + 2)}\${spacing}</\${tag}>\`
        } else {
          return \`\${spacing}<\${tag} style="\${styleString}" \${attrs}>\${el.content}</\${tag}>\`
        }
      }).join('\\n')
    }

    return \`<!DOCTYPE html>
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
\${generateHTML(state.elements)}
</body>
</html>\`
  },
}))
`
  );

  const utilsFolder = srcFolder?.folder('utils');
  utilsFolder?.file(
    'defaultStyles.ts',
    `import { ElementType } from '../types/builder'

export const defaultStyles: Record<ElementType, React.CSSProperties> = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    padding: '24px',
    backgroundColor: '#ffffff',
    borderRadius: '8px',
    border: '1px solid #e5e7eb',
    minHeight: '100px',
    minWidth: '200px',
  },
  heading: {
    fontSize: '32px',
    fontWeight: '700',
    color: '#111827',
    lineHeight: '1.2',
    margin: '0',
  },
  text: {
    fontSize: '16px',
    fontWeight: '400',
    color: '#374151',
    lineHeight: '1.6',
    margin: '0',
  },
  button: {
    padding: '12px 24px',
    fontSize: '16px',
    fontWeight: '600',
    color: '#ffffff',
    backgroundColor: '#3b82f6',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
  },
  image: {
    width: '100%',
    maxWidth: '400px',
    height: 'auto',
    borderRadius: '8px',
    objectFit: 'cover',
  },
  input: {
    padding: '10px 14px',
    fontSize: '16px',
    color: '#111827',
    backgroundColor: '#ffffff',
    border: '1px solid #d1d5db',
    borderRadius: '6px',
    outline: 'none',
    transition: 'all 0.2s ease',
    width: '100%',
    maxWidth: '400px',
  },
  textarea: {
    padding: '10px 14px',
    fontSize: '16px',
    color: '#111827',
    backgroundColor: '#ffffff',
    border: '1px solid #d1d5db',
    borderRadius: '6px',
    outline: 'none',
    transition: 'all 0.2s ease',
    width: '100%',
    maxWidth: '400px',
    minHeight: '100px',
    resize: 'vertical',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    padding: '24px',
    backgroundColor: '#f9fafb',
    borderRadius: '8px',
    border: '1px solid #e5e7eb',
  },
  section: {
    padding: '48px 24px',
    backgroundColor: '#ffffff',
    minHeight: '200px',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '16px 24px',
    backgroundColor: '#ffffff',
    borderBottom: '1px solid #e5e7eb',
  },
  footer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '24px',
    backgroundColor: '#f9fafb',
    borderTop: '1px solid #e5e7eb',
  },
  nav: {
    display: 'flex',
    alignItems: 'center',
    gap: '24px',
    padding: '12px 24px',
    backgroundColor: '#ffffff',
  },
  article: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    padding: '24px',
    backgroundColor: '#ffffff',
    borderRadius: '8px',
  },
  video: {
    width: '100%',
    maxWidth: '640px',
    height: 'auto',
    borderRadius: '8px',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    backgroundColor: '#ffffff',
    borderRadius: '8px',
    overflow: 'hidden',
  },
}

export const defaultContent: Record<ElementType, string> = {
  container: '',
  heading: 'Heading Text',
  text: 'This is a text element. Click to edit.',
  button: 'Click Me',
  image: 'https://images.pexels.com/photos/1181675/pexels-photo-1181675.jpeg?auto=compress&cs=tinysrgb&w=400',
  input: '',
  textarea: '',
  form: '',
  section: '',
  header: '',
  footer: 'Footer Content',
  nav: '',
  article: '',
  video: 'https://www.w3schools.com/html/mov_bbb.mp4',
  table: '',
}

export const defaultAttributes: Record<ElementType, Record<string, string>> = {
  container: {},
  heading: {},
  text: {},
  button: { type: 'button' },
  image: { alt: 'Image', src: '' },
  input: { type: 'text', placeholder: 'Enter text...' },
  textarea: { placeholder: 'Enter text...' },
  form: {},
  section: {},
  header: {},
  footer: {},
  nav: {},
  article: {},
  video: { controls: 'true', src: '' },
  table: {},
}
`
  );

  zip.file('package.json', `{
  "name": "website-builder",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "lint": "eslint .",
    "preview": "vite preview",
    "typecheck": "tsc --noEmit -p tsconfig.app.json"
  },
  "dependencies": {
    "@supabase/supabase-js": "^2.57.4",
    "lucide-react": "^0.344.0",
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "zustand": "^5.0.8"
  },
  "devDependencies": {
    "@eslint/js": "^9.9.1",
    "@types/react": "^18.3.5",
    "@types/react-dom": "^18.3.0",
    "@vitejs/plugin-react": "^4.3.1",
    "autoprefixer": "^10.4.18",
    "eslint": "^9.9.1",
    "eslint-plugin-react-hooks": "^5.1.0-rc.0",
    "eslint-plugin-react-refresh": "^0.4.11",
    "globals": "^15.9.0",
    "postcss": "^8.4.35",
    "tailwindcss": "^3.4.1",
    "typescript": "^5.5.3",
    "typescript-eslint": "^8.3.0",
    "vite": "^5.4.2"
  }
}
`);

  zip.file('tsconfig.json', `{
  "files": ["src/vite-env.d.ts"],
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "esModuleInterop": true,

    "allowSyntheticDefaultImports": true,
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
`);

  zip.file('vite.config.ts', `import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
})
`);

  zip.file('index.html', `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/vite.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Website Builder</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
`);

  zip.file('.gitignore', `# Logs
logs
*.log
npm-debug.log*
yarn-debug.log*
yarn-error.log*
pnpm-debug.log*
lerna-debug.log*

node_modules
dist
dist-ssr
*.local

# Editor directories and files
.vscode/*
!.vscode/extensions.json
.idea
.DS_Store
*.suo
*.ntvs*
*.njsproj
*.sln
*.sw?
`);

  const blob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'website-builder.zip';
  a.click();
  URL.revokeObjectURL(url);
};
