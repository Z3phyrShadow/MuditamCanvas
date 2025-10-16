import React, { useContext, useRef, useState } from 'react';
import { ActivityIndicator, Button, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated,
{
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';
import { useRouter } from 'expo-router';

import Container from '../../components/Container';
import MyImage from '../../components/Image';
import Price from '../../components/Price';
import PropertiesPanel from '../../components/PropertiesPanel';
import MyText from '../../components/Text';
import { CanvasContext } from '../../contexts/CanvasContext';
import { CanvasComponent } from '../../types/canvas';

// The components available to be dragged
const PRIMITIVE_COMPONENTS: CanvasComponent[] = [
  { id: '1', name: 'Text', type: 'Text', props: { text: 'Product Name' } },
  { id: '2', name: 'Image', type: 'Image', props: { source: { uri: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?q=80&w=2940&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D' }, width: 150, height: 150 } },
  { id: '3', name: 'Price', type: 'Price', props: { value: '99.99' } },
  { id: '4', name: 'Container', type: 'Container', props: { style: { flexDirection: 'column', width: 200, height: 300 } }, children: [] },
];

const Draggable = ({ component, onRemove, onDragEnd, children, parentDimensions, canvasDimensions }: { component: CanvasComponent, onRemove: () => void, onDragEnd: (id: string, x: number, y: number) => void, children?: React.ReactNode, parentDimensions?: { width: number, height: number }, canvasDimensions?: { width: number, height: number } }) => {
  const { setSelectedComponent } = useContext(CanvasContext);
  const translateX = useSharedValue(component.x || 0);
  const translateY = useSharedValue(component.y || 0);

  const panGesture = Gesture.Pan()
    .onUpdate((event) => {
      const newX = event.translationX + (component.x || 0);
      const newY = event.translationY + (component.y || 0);

      if (component.type === 'Container') {
        if (canvasDimensions) {
          const componentWidth = component.props.style.width || 0;
          const componentHeight = component.props.style.height || 0;
          translateX.value = Math.max(0, Math.min(newX, canvasDimensions.width - componentWidth));
          translateY.value = Math.max(0, Math.min(newY, canvasDimensions.height - componentHeight));
        }
      } else if (parentDimensions) {
        const componentWidth = component.props.width || 0;
        const componentHeight = component.props.height || 0;
        translateX.value = Math.max(0, Math.min(newX, parentDimensions.width - componentWidth));
        translateY.value = Math.max(0, Math.min(newY, parentDimensions.height - componentHeight));
      } else {
        translateX.value = newX;
        translateY.value = newY;
      }
    })
    .onEnd((event) => {
      if (onDragEnd) {
        onDragEnd(component.id, translateX.value, translateY.value);
      }
    });

  const tapGesture = Gesture.Tap().onEnd(() => {
    setSelectedComponent(component);
  });

  const animatedStyle = useAnimatedStyle(() => {
    const style: any = {
      transform: [
        { translateX: translateX.value },
        { translateY: translateY.value },
      ],
    };
    if (component.type === 'Container' && component.props && component.props.style) {
      style.width = component.props.style.width;
      style.height = component.props.style.height;
    }
    return style;
  });

  const renderComponent = () => {
    switch (component.type) {
      case 'Text':
        return <MyText {...component.props} />;
      case 'Image':
        return <MyImage {...component.props} />;
      case 'Price':
        return <Price {...component.props} />;
      case 'Container':
        return <Container {...component.props}>{children}</Container>;
      default:
        return null;
    }
  }

  return (
    <Animated.View style={[styles.canvasComponent, animatedStyle]}>
      {component.type === 'Image' ? (
        <>
          <GestureDetector gesture={panGesture}>
            <View style={styles.dragHandle} />
          </GestureDetector>
          <GestureDetector gesture={tapGesture}>
            <View>{renderComponent()}</View>
          </GestureDetector>
        </>
      ) : (
        <GestureDetector gesture={Gesture.Exclusive(panGesture, tapGesture)}>
          <View>{renderComponent()}</View>
        </GestureDetector>
      )}
      <Pressable onPress={onRemove} style={styles.removeButton}>
        <Text style={styles.removeButtonText}>X</Text>
      </Pressable>
    </Animated.View>
  );
};

const findComponent = (component: CanvasComponent, id: string): CanvasComponent | null => {
  if (component.id === id) {
    return component;
  }
  if (component.children) {
    for (const child of component.children) {
      const found = findComponent(child, id);
      if (found) {
        return found;
      }
    }
  }
  return null;
};

const removeComponent = (component: CanvasComponent, id: string): boolean => {
  if (component.children) {
    for (let i = 0; i < component.children.length; i++) {
      if (component.children[i].id === id) {
        component.children.splice(i, 1);
        return true;
      }
      if (removeComponent(component.children[i], id)) {
        return true;
      }
    }
  }
  return false;
};

const Canvas = () => {
  const router = useRouter();
  const [rootComponent, setRootComponent] = useState<CanvasComponent>({
    id: 'root',
    name: 'Root',
    type: 'Container',
    props: { style: { flex: 1, backgroundColor: 'white' } },
    children: [],
  });
  const [canvasDimensions, setCanvasDimensions] = useState({ width: 0, height: 0 });
  const { selectedComponent, setSelectedComponent, updateComponent } = useContext(CanvasContext);
  const [loading, setLoading] = useState(false);
  const [generatedCode, setGeneratedCode] = useState<string | null>(null);
  const [isModalVisible, setIsModalVisible] = useState(false);

  const handleAddComponent = (component: CanvasComponent, parentId?: string) => {
    const newComponent = { ...component, id: Date.now().toString(), x: 0, y: 0 };
    const newRoot = { ...rootComponent };
    const parent = findComponent(newRoot, parentId || (selectedComponent && selectedComponent.type === 'Container' ? selectedComponent.id : 'root'));
    if (parent && parent.children) {
      parent.children.push(newComponent);
      setRootComponent(newRoot);
    }
  };

  const handleRemoveComponent = (id: string) => {
    const newRoot = { ...rootComponent };
    if (removeComponent(newRoot, id)) {
      setRootComponent(newRoot);
    }
  };

  const handleDragEnd = (id: string, x: number, y: number) => {
    const newRoot = { ...rootComponent };
    const component = findComponent(newRoot, id);
    if (component) {
      component.x = x;
      component.y = y;
      setRootComponent(newRoot);
    }
  };


  updateComponent.current = (updatedComponent: CanvasComponent) => {
    const newRoot = { ...rootComponent };
    const component = findComponent(newRoot, updatedComponent.id);
    if (component) {
      Object.assign(component, updatedComponent);
      setRootComponent(newRoot);
    }
  };

  const generateCode = async () => {
    setLoading(true);

    const componentMap = {
      Text: 'MyText',
      Image: 'MyImage',
      Price: 'Price',
      Container: 'Container',
    };

    const getSortedChildren = (component: CanvasComponent): CanvasComponent[] => {
      const sortedChildren = [...(component.children || [])];
      const flexDirection = component.props?.style?.flexDirection || 'column';

      switch (flexDirection) {
        case 'column':
          sortedChildren.sort((a, b) => (a.y || 0) - (b.y || 0));
          break;
        case 'column-reverse':
          sortedChildren.sort((a, b) => (b.y || 0) - (a.y || 0));
          break;
        case 'row':
          sortedChildren.sort((a, b) => (a.x || 0) - (b.x || 0));
          break;
        case 'row-reverse':
          sortedChildren.sort((a, b) => (b.x || 0) - (a.x || 0));
          break;
        default:
          sortedChildren.sort((a, b) => (a.y || 0) - (b.y || 0));
      }
      return sortedChildren;
    }

    const generateComponentCode = (component: CanvasComponent, isRoot = false): string => {
      if (isRoot && component.type === 'Container') {
        const sortedChildren = getSortedChildren(component);
        return sortedChildren.map(c => generateComponentCode(c, false)).join('\n');
      }

      const componentName = componentMap[component.type];
      if (!componentName) {
        return '';
      }

      let props = '';
      if (component.props) {
        props = Object.entries(component.props)
          .map(([key, value]) => {
            if (key === 'style') {
              return `style={${JSON.stringify(value)}}`;
            }
            if (typeof value === 'string') {
              return `${key}="${value}"`;
            } else if (typeof value === 'object') {
              return `${key}={${JSON.stringify(value)}}`;
            }
            return `${key}={${value}}`;
          })
          .join(' ');
      }

      let children = '';
      if (component.children) {
        const sortedChildren = getSortedChildren(component);
        children = sortedChildren.map(c => generateComponentCode(c, false)).join('\n');
      }

      if (children) {
        return `<${componentName} ${props}>${children}</${componentName}>`;
      }

      return `<${componentName} ${props} />`;
    };

    const code = `
      import React from 'react';
      import { View, StyleSheet } from 'react-native';
      import MyText from './MyText';
      import MyImage from './MyImage';
      import Price from './Price';
      import Container from './Container';

      const MyCard = () => {
        return (
          <View style={styles.container}>
            ${generateComponentCode(rootComponent, true)}
          </View>
        );
      };

      const styles = StyleSheet.create({
        container: {
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
        },
      });

      export default MyCard;
    `;

    setGeneratedCode(code);
    setIsModalVisible(true);
    setLoading(false);
  };

  const renderComponentTree = (component: CanvasComponent, parentDimensions?: { width: number, height: number }): React.ReactNode => {
    const children = component.children ? component.children.map(child => renderComponentTree(child, component.props.style)) : [];
    if (component.id === 'root') {
      return <>{children}</>;
    }
    return (
      <Draggable
        key={component.id}
        component={component}
        onRemove={() => handleRemoveComponent(component.id)}
        onDragEnd={handleDragEnd}
        parentDimensions={parentDimensions}
        canvasDimensions={canvasDimensions}
      >
        {children}
      </Draggable>
    );
  };

  return (
    <GestureHandlerRootView style={styles.container}>
      {/* Component Palette */}
      <View style={styles.palette}>
        <Text style={styles.paletteTitle}>Components</Text>
        {PRIMITIVE_COMPONENTS.map((component) => (
          <Pressable key={component.id} style={styles.paletteItem} onPress={() => handleAddComponent(component)}>
            <Text>{component.name}</Text>
          </Pressable>
        ))}
        <Pressable style={[styles.paletteItem, styles.generateButton]} onPress={generateCode} disabled={loading}>
          {loading ? <ActivityIndicator color="white" /> : <Text style={styles.generateButtonText}>Generate</Text>}</Pressable>
      </View>

      <View style={{ flex: 1, flexDirection: 'row' }}>
        {/* Canvas */}
        <View style={styles.canvas} onLayout={(event) => setCanvasDimensions(event.nativeEvent.layout)}>
          {renderComponentTree(rootComponent, canvasDimensions)}
        </View>

        {/* Properties Panel */}
        <PropertiesPanel />
      </View>


      {/* Code Modal */}
      <Modal
        animationType="slide"
        transparent={false}
        visible={isModalVisible}
        onRequestClose={() => {
          setIsModalVisible(!isModalVisible);
        }}>
        <View style={styles.modalContainer}>
          <ScrollView>
            <Text style={styles.codeText}>{generatedCode}</Text>
          </ScrollView>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-around', paddingVertical: 10 }}>
            <Button title="Close" onPress={() => setIsModalVisible(false)} />
            <Button
              title="Preview"
              onPress={() => {
                setIsModalVisible(false);
                router.push({
                  pathname: '/(tabs)/preview',
                  params: { code: generatedCode },
                });
              }}
            />
          </View>
        </View>
      </Modal>
    </GestureHandlerRootView>
  );
};

const CanvasScreen = () => {
  const [selectedComponent, setSelectedComponent] = useState<CanvasComponent | null>(null);
  const updateComponent = useRef((_component: CanvasComponent) => {});

  return (
    <CanvasContext.Provider value={{ selectedComponent, setSelectedComponent, updateComponent }}>
      <Canvas />
    </CanvasContext.Provider>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: 'white',
  },
  palette: {
    width: 200,
    backgroundColor: '#f0f0f0',
    padding: 10,
    borderRightWidth: 1,
    borderRightColor: '#ddd',
  },
  paletteTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  paletteItem: {
    backgroundColor: 'white',
    padding: 10,
    marginBottom: 10,
    borderRadius: 5,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  generateButton: {
    backgroundColor: '#007BFF',
  },
  generateButtonText: {
    color: 'white',
  },
  canvas: {
    flex: 1,
    padding: 10,
  },
  canvasPlaceholder: {
    flex: 1,
    textAlign: 'center',
    paddingTop: 50,
    color: 'gray',
    fontSize: 18,
  },
  canvasComponent: {
    position: 'absolute',
  },
  modalContainer: {
    flex: 1,
    padding: 20,
    paddingTop: 50,
  },
  codeText: {
    fontFamily: 'monospace',
    fontSize: 12,
  },
  dragHandle: {
    position: 'absolute',
    top: -10,
    left: -10,
    width: 20,
    height: 20,
    backgroundColor: 'blue',
    borderRadius: 10,
  },
  removeButton: {
    position: 'absolute',
    top: -10,
    right: -10,
    backgroundColor: 'red',
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  removeButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  resizableContainer: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    position: 'relative',
  },
  resizeHandle: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 20,
    height: 20,
    backgroundColor: 'gray',
  },
});

export default CanvasScreen;
