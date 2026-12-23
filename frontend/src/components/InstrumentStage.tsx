import React, { createContext, useContext, useMemo, useState } from 'react';
import { View, Image, StyleSheet, LayoutChangeEvent, ViewStyle } from 'react-native';

const PANEL = require('../../assets/images/field-monitor.jpg');
const IMAGE_RATIO = 1024 / 576;
const ScaleContext = createContext(1);

type InstrumentStageProps = {
  children: React.ReactNode;
};

type SlotProps = {
  x: number;
  y: number;
  w: number;
  h: number;
  children?: React.ReactNode;
  style?: ViewStyle;
};

export function useInstrumentScale() {
  return useContext(ScaleContext);
}

export function InstrumentStage({ children }: InstrumentStageProps) {
  const [box, setBox] = useState({ width: 0, height: 0 });

  const frame = useMemo(() => {
    if (!box.width || !box.height) return { width: 0, height: 0, left: 0, top: 0, scale: 1 };
    const boxRatio = box.width / box.height;
    if (boxRatio > IMAGE_RATIO) {
      const height = box.height;
      const width = height * IMAGE_RATIO;
      return { width, height, left: (box.width - width) / 2, top: 0, scale: width / 1024 };
    }
    const width = box.width;
    const height = width / IMAGE_RATIO;
    return { width, height, left: 0, top: (box.height - height) / 2, scale: width / 1024 };
  }, [box.height, box.width]);

  const onLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setBox({ width, height });
  };

  return (
    <View style={styles.stage} onLayout={onLayout}>
      {frame.width > 0 && (
        <View
          style={[
            styles.frame,
            { width: frame.width, height: frame.height, left: frame.left, top: frame.top },
          ]}
        >
          <Image source={PANEL} style={styles.image} resizeMode="stretch" />
          <ScaleContext.Provider value={frame.scale}>
            <View style={StyleSheet.absoluteFill}>{children}</View>
          </ScaleContext.Provider>
        </View>
      )}
    </View>
  );
}

export function InstrumentSlot({ x, y, w, h, children, style }: SlotProps) {
  return (
    <View
      style={[
        styles.slot,
        {
          left: `${x}%`,
          top: `${y}%`,
          width: `${w}%`,
          height: `${h}%`,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  stage: {
    flex: 1,
    backgroundColor: '#050302',
  },
  frame: {
    position: 'absolute',
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  slot: {
    position: 'absolute',
    overflow: 'hidden',
  },
});
