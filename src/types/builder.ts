export type ElementType =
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
  | 'table';

export interface Element {
  id: string;
  type: ElementType;
  content: string;
  styles: React.CSSProperties;
  attributes: Record<string, string>;
  children: Element[];
  parentId: string | null;
}

export interface BuilderState {
  elements: Element[];
  selectedElementId: string | null;
  hoveredElementId: string | null;
  viewport: 'desktop' | 'tablet' | 'mobile';
  history: Element[][];
  historyIndex: number;
}

export type CSSProperty = {
  label: string;
  property: keyof React.CSSProperties;
  type: 'text' | 'number' | 'color' | 'select';
  options?: string[];
  unit?: string;
};
