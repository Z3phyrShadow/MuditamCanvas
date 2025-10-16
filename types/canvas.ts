export interface CanvasComponent {
  id: string;
  name: string;
  type: 'Text' | 'Image' | 'Price' | 'Container';
  x?: number;
  y?: number;
  props?: any;
  children?: CanvasComponent[];
}