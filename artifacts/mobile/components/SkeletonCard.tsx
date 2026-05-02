import React, { useEffect, useRef } from "react";
import { Animated, StyleSheet, View } from "react-native";

import { useColors } from "@/hooks/useColors";

interface Props {
  width?: number;
  count?: number;
}

function SingleSkeleton({ width, colors }: { width: number; colors: ReturnType<typeof useColors> }) {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(anim, { toValue: 1, duration: 900, useNativeDriver: true }),
        Animated.timing(anim, { toValue: 0, duration: 900, useNativeDriver: true }),
      ])
    ).start();
  }, [anim]);

  const opacity = anim.interpolate({ inputRange: [0, 1], outputRange: [0.4, 0.9] });

  return (
    <Animated.View style={{ opacity, marginRight: 12 }}>
      <View
        style={{
          width,
          height: width * 1.5,
          borderRadius: 10,
          backgroundColor: colors.skeleton,
        }}
      />
      <View
        style={{
          width: width * 0.75,
          height: 10,
          borderRadius: 5,
          backgroundColor: colors.skeleton,
          marginTop: 8,
          alignSelf: "flex-end",
        }}
      />
    </Animated.View>
  );
}

export function SkeletonRow({ width = 120, count = 4 }: Props) {
  const colors = useColors();
  return (
    <View style={styles.row}>
      {Array.from({ length: count }).map((_, i) => (
        <SingleSkeleton key={i} width={width} colors={colors} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row-reverse",
    paddingHorizontal: 16,
  },
});
