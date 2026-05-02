import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  Dimensions,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
  ViewToken,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { useColors } from "@/hooks/useColors";
import { tmdbImage, Movie } from "@/lib/tmdb";
import { useApp } from "@/context/AppContext";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

interface Props {
  movies: Movie[];
}

export function HeroSlider({ movies }: Props) {
  const colors = useColors();
  const [activeIndex, setActiveIndex] = useState(0);
  const { isInWatchlist, addToWatchlist, removeFromWatchlist } = useApp();
  const flatRef = useRef<FlatList>(null);

  const visibilityConfig = { itemVisiblePercentThreshold: 60 };

  const onViewableItemsChanged = useRef(
    ({ viewableItems }: { viewableItems: ViewToken[] }) => {
      if (viewableItems.length > 0) {
        setActiveIndex(viewableItems[0].index ?? 0);
      }
    }
  );

  useEffect(() => {
    const interval = setInterval(() => {
      if (movies.length === 0) return;
      const next = (activeIndex + 1) % Math.min(movies.length, 8);
      flatRef.current?.scrollToIndex({ index: next, animated: true });
      setActiveIndex(next);
    }, 5000);
    return () => clearInterval(interval);
  }, [activeIndex, movies.length]);

  const renderItem = ({ item }: { item: Movie }) => {
    const backdropUrl = tmdbImage(item.backdrop_path ?? item.poster_path, "w780");
    const inWatchlist = isInWatchlist(item.id, "movie");

    return (
      <Pressable
        style={styles.slide}
        onPress={() => router.push({ pathname: "/detail", params: { id: item.id, type: "movie" } })}
      >
        <Image
          source={{ uri: backdropUrl ?? "" }}
          style={styles.backdrop}
          contentFit="cover"
          transition={300}
        />
        <LinearGradient
          colors={["transparent", "rgba(0,0,0,0.5)", colors.background]}
          style={styles.gradient}
          locations={[0.3, 0.65, 1]}
        />
        <View style={styles.info}>
          <Text style={styles.heroTitle} numberOfLines={2}>{item.title}</Text>
          <View style={styles.metaRow}>
            <View style={styles.ratingRow}>
              <Feather name="star" size={13} color="#F5C518" />
              <Text style={styles.ratingText}>{item.vote_average.toFixed(1)}</Text>
            </View>
            <Text style={[styles.year, { color: colors.mutedForeground }]}>
              {item.release_date?.slice(0, 4)}
            </Text>
          </View>
          <Text style={[styles.overview, { color: colors.mutedForeground }]} numberOfLines={2}>
            {item.overview}
          </Text>
          <View style={styles.actions}>
            <Pressable
              style={[styles.watchBtn, { backgroundColor: colors.primary }]}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                router.push({ pathname: "/watch", params: { id: item.id, type: "movie" } });
              }}
            >
              <Feather name="play" size={16} color="#fff" />
              <Text style={styles.watchBtnText}>مشاهدة</Text>
            </Pressable>
            <Pressable
              style={[styles.iconBtn, { backgroundColor: "rgba(255,255,255,0.15)" }]}
              onPress={async () => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                if (inWatchlist) {
                  await removeFromWatchlist(item.id, "movie");
                } else {
                  await addToWatchlist({
                    id: item.id,
                    type: "movie",
                    title: item.title,
                    poster_path: item.poster_path,
                    vote_average: item.vote_average,
                    addedAt: Date.now(),
                    overview: item.overview,
                  });
                }
              }}
            >
              <Feather name={inWatchlist ? "bookmark" : "bookmark"} size={18} color={inWatchlist ? "#F5C518" : "#fff"} />
            </Pressable>
          </View>
        </View>
      </Pressable>
    );
  };

  const displayed = movies.slice(0, 8);

  return (
    <View style={styles.wrapper}>
      <FlatList
        ref={flatRef}
        data={displayed}
        renderItem={renderItem}
        keyExtractor={(i) => String(i.id)}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onViewableItemsChanged={onViewableItemsChanged.current}
        viewabilityConfig={visibilityConfig}
        scrollEventThrottle={16}
      />
      <View style={styles.dots}>
        {displayed.map((_, i) => (
          <View
            key={i}
            style={[
              styles.dot,
              {
                backgroundColor: i === activeIndex ? colors.primary : "rgba(255,255,255,0.4)",
                width: i === activeIndex ? 18 : 6,
              },
            ]}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { position: "relative" },
  slide: { width: SCREEN_WIDTH, height: SCREEN_WIDTH * 0.58 },
  backdrop: { width: "100%", height: "100%" },
  gradient: { ...StyleSheet.absoluteFillObject },
  info: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    paddingBottom: 32,
  },
  heroTitle: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "800",
    textAlign: "right",
    marginBottom: 6,
  },
  metaRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 10,
    marginBottom: 6,
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  ratingText: { color: "#F5C518", fontSize: 13, fontWeight: "700" },
  year: { fontSize: 13 },
  overview: {
    fontSize: 13,
    lineHeight: 18,
    textAlign: "right",
    marginBottom: 12,
  },
  actions: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 10,
  },
  watchBtn: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 25,
  },
  watchBtnText: { color: "#fff", fontSize: 14, fontWeight: "700" },
  iconBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
  },
  dots: {
    position: "absolute",
    bottom: 8,
    left: 0,
    right: 0,
    flexDirection: "row-reverse",
    justifyContent: "center",
    gap: 4,
  },
  dot: {
    height: 6,
    borderRadius: 3,
  },
});
