import { Image } from "expo-image";
import { router } from "expo-router";
import React from "react";
import {
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { useColors } from "@/hooks/useColors";
import { tmdbImage } from "@/lib/tmdb";
import { useApp } from "@/context/AppContext";
import { WatchlistItem } from "@/lib/storage";

export default function WatchlistScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { watchlist, removeFromWatchlist } = useApp();
  const topPadding = Platform.OS === "web" ? 67 : insets.top;

  const renderItem = ({ item }: { item: WatchlistItem }) => {
    const posterUrl = tmdbImage(item.poster_path, "w200");
    return (
      <Pressable
        style={[styles.item, { backgroundColor: colors.card, borderColor: colors.border }]}
        onPress={() => router.push({ pathname: "/detail", params: { id: item.id, type: item.type } })}
      >
        <View style={[styles.poster, { backgroundColor: colors.secondary }]}>
          {posterUrl ? (
            <Image source={{ uri: posterUrl }} style={styles.posterImg} contentFit="cover" transition={200} />
          ) : (
            <Feather name="film" size={24} color={colors.mutedForeground} />
          )}
        </View>
        <View style={styles.info}>
          <Text style={[styles.title, { color: colors.foreground }]} numberOfLines={2}>{item.title}</Text>
          <View style={styles.meta}>
            <View style={[styles.badge, { backgroundColor: item.type === "movie" ? colors.primary : "#1a6b3c" }]}>
              <Text style={styles.badgeText}>{item.type === "movie" ? "فيلم" : "مسلسل"}</Text>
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
          {item.overview && (
            <Text style={[styles.overview, { color: colors.mutedForeground }]} numberOfLines={2}>
              {item.overview}
            </Text>
          )}
          <View style={styles.actions}>
            <Pressable
              style={[styles.watchBtn, { backgroundColor: colors.primary }]}
              onPress={() => router.push({ pathname: "/watch", params: { id: item.id, type: item.type } })}
            >
              <Feather name="play" size={13} color="#fff" />
              <Text style={styles.watchBtnText}>مشاهدة</Text>
            </Pressable>
            <Pressable
              onPress={async () => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                await removeFromWatchlist(item.id, item.type);
              }}
              style={styles.removeBtn}
            >
              <Feather name="trash-2" size={16} color={colors.destructive} />
            </Pressable>
          </View>
        </View>
      </Pressable>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPadding + 10, backgroundColor: colors.headerBg }]}>
        <Text style={[styles.screenTitle, { color: colors.foreground }]}>قائمة المشاهدة</Text>
        <Text style={[styles.count, { color: colors.mutedForeground }]}>{watchlist.length} عنوان</Text>
      </View>

      <FlatList
        data={watchlist}
        keyExtractor={(i) => `${i.type}-${i.id}`}
        renderItem={renderItem}
        contentContainerStyle={[
          styles.list,
          { paddingBottom: Platform.OS === "web" ? 34 : insets.bottom + 80 },
        ]}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Feather name="bookmark" size={56} color={colors.mutedForeground} />
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>قائمتك فارغة</Text>
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              أضف الأفلام والمسلسلات التي تريد مشاهدتها لاحقاً
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 16, paddingBottom: 14 },
  screenTitle: { fontSize: 24, fontWeight: "800", textAlign: "right" },
  count: { fontSize: 13, textAlign: "right", marginTop: 2 },
  list: { padding: 12, gap: 10 },
  item: {
    flexDirection: "row-reverse",
    borderRadius: 12,
    overflow: "hidden",
    borderWidth: StyleSheet.hairlineWidth,
    padding: 10,
    gap: 12,
  },
  poster: {
    width: 70,
    height: 105,
    borderRadius: 8,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  posterImg: { width: "100%", height: "100%" },
  info: { flex: 1, gap: 5 },
  title: { fontSize: 15, fontWeight: "600", textAlign: "right" },
  meta: { flexDirection: "row-reverse", alignItems: "center", gap: 8 },
  badge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 4 },
  badgeText: { color: "#fff", fontSize: 11, fontWeight: "700" },
  ratingRow: { flexDirection: "row", alignItems: "center", gap: 3 },
  ratingText: { fontSize: 12 },
  overview: { fontSize: 12, lineHeight: 17, textAlign: "right" },
  actions: { flexDirection: "row-reverse", alignItems: "center", gap: 10, marginTop: 4 },
  watchBtn: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
  },
  watchBtnText: { color: "#fff", fontSize: 12, fontWeight: "700" },
  removeBtn: { padding: 6 },
  empty: { alignItems: "center", paddingTop: 100, gap: 12, paddingHorizontal: 32 },
  emptyTitle: { fontSize: 18, fontWeight: "700" },
  emptyText: { fontSize: 14, textAlign: "center", lineHeight: 20 },
});
