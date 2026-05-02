import { useQuery } from "@tanstack/react-query";
import React, { useState, useCallback } from "react";
import {
  ActivityIndicator,
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { Image } from "expo-image";
import { router } from "expo-router";

import { useColors } from "@/hooks/useColors";
import { tmdb, tmdbImage } from "@/lib/tmdb";
import { useApp } from "@/context/AppContext";

export default function SearchScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { searchHistory, addSearchHistory, clearSearchHistory } = useApp();
  const [query, setQuery] = useState("");
  const [submitted, setSubmitted] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["search", submitted],
    queryFn: () => tmdb.search.multi(submitted),
    enabled: submitted.length > 1,
  });

  const handleSearch = useCallback(async (q: string) => {
    const trimmed = q.trim();
    if (!trimmed) return;
    setSubmitted(trimmed);
    await addSearchHistory(trimmed);
  }, [addSearchHistory]);

  const results = data?.results.filter((r) => r.media_type !== "person") ?? [];
  const topPadding = Platform.OS === "web" ? 67 : insets.top;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPadding + 10, backgroundColor: colors.headerBg }]}>
        <View style={[styles.searchBar, { backgroundColor: colors.secondary, borderColor: colors.border }]}>
          <TextInput
            style={[styles.input, { color: colors.foreground }]}
            placeholder="ابحث عن فيلم أو مسلسل..."
            placeholderTextColor={colors.mutedForeground}
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={() => handleSearch(query)}
            returnKeyType="search"
            textAlign="right"
            autoCorrect={false}
          />
          {query.length > 0 ? (
            <Pressable onPress={() => { setQuery(""); setSubmitted(""); }}>
              <Feather name="x" size={18} color={colors.mutedForeground} />
            </Pressable>
          ) : (
            <Feather name="search" size={18} color={colors.mutedForeground} />
          )}
        </View>
      </View>

      {submitted.length < 2 ? (
        <View style={styles.historySection}>
          <View style={styles.historyHeader}>
            <Pressable onPress={clearSearchHistory}>
              <Text style={[styles.clearText, { color: colors.primary }]}>مسح الكل</Text>
            </Pressable>
            <Text style={[styles.historyTitle, { color: colors.foreground }]}>عمليات البحث السابقة</Text>
          </View>
          <FlatList
            data={searchHistory}
            keyExtractor={(i, idx) => `${i}-${idx}`}
            renderItem={({ item }) => (
              <Pressable
                style={[styles.historyItem, { borderBottomColor: colors.border }]}
                onPress={() => { setQuery(item); handleSearch(item); }}
              >
                <Feather name="clock" size={14} color={colors.mutedForeground} />
                <Text style={[styles.historyText, { color: colors.foreground }]}>{item}</Text>
              </Pressable>
            )}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Feather name="search" size={48} color={colors.mutedForeground} />
                <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>ابحث عن أفلامك المفضلة</Text>
              </View>
            }
          />
        </View>
      ) : isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <FlatList
          data={results}
          keyExtractor={(i) => `${i.media_type}-${i.id}`}
          contentContainerStyle={[styles.resultsList, { paddingBottom: Platform.OS === "web" ? 34 : insets.bottom + 80 }]}
          renderItem={({ item }) => {
            const isMovie = item.media_type === "movie";
            const title = isMovie ? item.title : item.name;
            const posterUrl = tmdbImage(item.poster_path, "w200");
            return (
              <Pressable
                style={[styles.resultItem, { borderBottomColor: colors.border }]}
                onPress={() => router.push({ pathname: "/detail", params: { id: item.id, type: item.media_type } })}
              >
                <View style={[styles.resultPoster, { backgroundColor: colors.secondary }]}>
                  {posterUrl ? (
                    <Image source={{ uri: posterUrl }} style={styles.posterImg} contentFit="cover" transition={200} />
                  ) : (
                    <Feather name="film" size={20} color={colors.mutedForeground} />
                  )}
                </View>
                <View style={styles.resultInfo}>
                  <Text style={[styles.resultTitle, { color: colors.foreground }]} numberOfLines={2}>{title}</Text>
                  <View style={styles.resultMeta}>
                    <View style={[styles.typeBadge, { backgroundColor: isMovie ? colors.primary : "#1a6b3c" }]}>
                      <Text style={styles.typeBadgeText}>{isMovie ? "فيلم" : "مسلسل"}</Text>
                    </View>
                    {item.vote_average > 0 && (
                      <View style={styles.ratingRow}>
                        <Feather name="star" size={11} color="#F5C518" />
                        <Text style={[styles.ratingText, { color: colors.mutedForeground }]}>
                          {item.vote_average.toFixed(1)}
                        </Text>
                      </View>
                    )}
                  </View>
                  <Text style={[styles.overview, { color: colors.mutedForeground }]} numberOfLines={2}>
                    {item.overview}
                  </Text>
                </View>
              </Pressable>
            );
          }}
          ListEmptyComponent={
            <View style={styles.center}>
              <Feather name="film" size={48} color={colors.mutedForeground} />
              <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>لا توجد نتائج لـ "{submitted}"</Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 16, paddingBottom: 12 },
  searchBar: {
    flexDirection: "row-reverse",
    alignItems: "center",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    gap: 10,
  },
  input: { flex: 1, fontSize: 15, textAlign: "right" },
  historySection: { flex: 1 },
  historyHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  historyTitle: { fontSize: 16, fontWeight: "700" },
  clearText: { fontSize: 13 },
  historyItem: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 13,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  historyText: { fontSize: 14 },
  resultsList: { paddingTop: 8 },
  resultItem: {
    flexDirection: "row-reverse",
    padding: 12,
    paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 12,
  },
  resultPoster: {
    width: 60,
    height: 90,
    borderRadius: 8,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  posterImg: { width: "100%", height: "100%" },
  resultInfo: { flex: 1, justifyContent: "center", gap: 4 },
  resultTitle: { fontSize: 15, fontWeight: "600", textAlign: "right" },
  resultMeta: { flexDirection: "row-reverse", gap: 8, alignItems: "center" },
  typeBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 4 },
  typeBadgeText: { color: "#fff", fontSize: 11, fontWeight: "700" },
  ratingRow: { flexDirection: "row", alignItems: "center", gap: 3 },
  ratingText: { fontSize: 12 },
  overview: { fontSize: 12, textAlign: "right", lineHeight: 17 },
  center: { flex: 1, alignItems: "center", justifyContent: "center", paddingTop: 80, gap: 12 },
  emptyContainer: { alignItems: "center", paddingTop: 80, gap: 12 },
  emptyText: { fontSize: 15, textAlign: "center" },
});
