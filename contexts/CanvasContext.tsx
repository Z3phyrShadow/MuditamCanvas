import React, { createContext, useState, useRef } from 'react';
import { CanvasComponent } from '../types/canvas';

export const CanvasContext = createContext({
  selectedComponent: null as CanvasComponent | null,
  setSelectedComponent: (component: CanvasComponent | null) => {},
  updateComponent: { current: (component: CanvasComponent) => {} },
});

export const CanvasProvider = ({ children }) => {
  const [selectedComponent, setSelectedComponent] = useState<CanvasComponent | null>(null);
  const updateComponent = useRef((component: CanvasComponent) => {});

  return (
    <CanvasContext.Provider value={{ selectedComponent, setSelectedComponent, updateComponent }}>
      {children}
    </CanvasContext.Provider>
  );
};