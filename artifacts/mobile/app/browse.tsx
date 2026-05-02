import { useQuery } from "@tanstack/react-query";
import { router, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";

import { useColors } from "@/hooks/useColors";
import { tmdb } from "@/lib/tmdb";
import { MovieCard } from "@/components/MovieCard";

const CATEGORY_NAMES: Record<string, string> = {
  popular: "الأكثر مشاهدة",
  top_rated: "الأعلى تقييماً",
  now_playing: "الآن في السينمات",
  upcoming: "قادمًا قريباً",
  trending: "الأكثر رواجاً",
};

export default function BrowseScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { category, type: rawType } = useLocalSearchParams<{ category: string; type: string }>();
  const type = (rawType ?? "movie") as "movie" | "tv";
  const [page, setPage] = useState(1);

  const fetcher = () => {
    if (type === "movie") {
      switch (category) {
        case "popular": return tmdb.movies.popular(page);
        case "top_rated": return tmdb.movies.topRated(page);
        case "now_playing": return tmdb.movies.nowPlaying(page);
        case "upcoming": return tmdb.movies.upcoming(page);
        default: return tmdb.movies.trending("week");
      }
    } else {
      switch (category) {
        case "popular": return tmdb.tv.popular(page);
        case "top_rated": return tmdb.tv.topRated(page);
        default: return tmdb.tv.trending("week");
      }
    }
  };

  const { data, isLoading } = useQuery({
    queryKey: ["browse", type, category, page],
    queryFn: fetcher,
  });

  const topPadding = Platform.OS === "web" ? 67 : insets.top;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPadding + 8, backgroundColor: colors.headerBg }]}>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Feather name="arrow-right" size={22} color={colors.foreground} />
        </Pressable>
        <Text style={[styles.title, { color: colors.foreground }]}>
          {CATEGORY_NAMES[category] ?? category}
        </Text>
        <View style={{ width: 30 }} />
      </View>

      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <FlatList
          data={data?.results ?? []}
          keyExtractor={(i) => String(i.id)}
          numColumns={3}
          contentContainerStyle={[
            styles.grid,
            { paddingBottom: Platform.OS === "web" ? 34 : insets.bottom + 20 },
          ]}
          renderItem={({ item }) => (
            <View style={styles.gridItem}>
              <MovieCard item={item} type={type} width={108} />
            </View>
          )}
          ListFooterComponent={
            data && page < data.total_pages ? (
              <Pressable
                style={[styles.loadMoreBtn, { backgroundColor: colors.secondary }]}
                onPress={() => setPage((p) => p + 1)}
              >
                <Text style={[styles.loadMoreText, { color: colors.foreground }]}>تحميل المزيد</Text>
              </Pressable>
            ) : null
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row-reverse",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 12,
    gap: 12,
  },
  backBtn: { width: 30, alignItems: "flex-end" },
  title: { flex: 1, fontSize: 18, fontWeight: "700", textAlign: "center" },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  grid: { padding: 10 },
  gridItem: { flex: 1 / 3, padding: 4 },
  loadMoreBtn: { margin: 16, padding: 14, borderRadius: 12, alignItems: "center" },
  loadMoreText: { fontSize: 15, fontWeight: "600" },
});
