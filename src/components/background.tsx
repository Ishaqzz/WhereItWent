// Deep gradient background with two soft colour blobs (spec section 8),
// exposed as the blur target for glass surfaces.
import { BlurTargetView } from 'expo-blur';
import {
  createContext,
  useContext,
  useRef,
  type ComponentRef,
  type ReactNode,
  type RefObject,
} from 'react';
import { StyleSheet, View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';

const BlurTargetContext = createContext<
  RefObject<ComponentRef<typeof View> | null> | null
>(null);

export function Background({ children }: { children: ReactNode }) {
  const { colors, isDark } = useTheme();
  const blurTarget = useRef<ComponentRef<typeof View>>(null);

  return (
    <View style={styles.fill}>
      <BlurTargetView
        ref={blurTarget}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      >
        <View
          style={[
            styles.fill,
            { backgroundColor: isDark ? colors.background : colors.backgroundAlt },
          ]}
        />
        <View
          style={[styles.blob, { backgroundColor: colors.blobA, top: -90, right: -70 }]}
        />
        <View
          style={[styles.blob, { backgroundColor: colors.blobB, bottom: -130, left: -90 }]}
        />
      </BlurTargetView>
      <BlurTargetContext.Provider value={blurTarget}>
        {children}
      </BlurTargetContext.Provider>
    </View>
  );
}

export function useBlurTarget(): RefObject<ComponentRef<typeof View> | null> | null {
  return useContext(BlurTargetContext);
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  blob: {
    position: 'absolute',
    width: 340,
    height: 340,
    borderRadius: 170,
  },
});