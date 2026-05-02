import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { Feather } from "@expo/vector-icons";

import { useColors } from "@/hooks/useColors";
import { tmdbImage } from "@/lib/tmdb";
import { ContinueWatchingItem } from "@/lib/storage";

interface Props {
  items: ContinueWatchingItem[];
}

export function ContinueWatchingRow({ items }: Props) {
  const colors = useColors();
  if (!items || items.length === 0) return null;

  return (
    <View style={styles.section}>
      <Text style={[styles.title, { color: colors.foreground }]}>متابعة المشاهدة</Text>
      <FlatList
        data={items}
        horizontal
        inverted
        showsHorizontalScrollIndicator={false}
        keyExtractor={(i) => `${i.type}-${i.id}`}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => {
          const imgUrl = tmdbImage(item.backdrop_path ?? item.poster_path, "w300");
          return (
            <Pressable
              style={[styles.card, { width: 180 }]}
              onPress={() =>
                router.push({
                  pathname: "/watch",
                  params: {
                    id: item.id,
                    type: item.type,
                    season: item.season ?? 1,
                    episode: item.episode ?? 1,
                    title: item.title,
                    poster: item.poster_path ?? "",
                  },
                })
              }
            >
              <View style={[styles.thumb, { backgroundColor: colors.secondary }]}>
                {imgUrl && (
                  <Image source={{ uri: imgUrl }} style={styles.img} contentFit="cover" transition={200} />
                )}
                <LinearGradient
                  colors={["transparent", "rgba(0,0,0,0.7)"]}
                  style={StyleSheet.absoluteFill}
                  locations={[0.5, 1]}
                />
                <View style={[styles.playBtn, { backgroundColor: "rgba(229,9,20,0.9)" }]}>
                  <Feather name="play" size={14} color="#fff" />
                </View>
                {item.type === "tv" && item.season && item.episode && (
                  <View style={[styles.epBadge, { backgroundColor: "rgba(0,0,0,0.75)" }]}>
                    <Text style={styles.epBadgeText}>
                      S{item.season} E{item.episode}
                    </Text>
                  </View>
                )}
              </View>
              <Text style={[styles.cardTitle, { color: colors.foreground }]} numberOfLines={1}>
                {item.title}
              </Text>
            </Pressable>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  section: { marginBottom: 20 },
  title: {
    fontSize: 17,
    fontWeight: "700",
    textAlign: "right",
    paddingHorizontal: 16,
    marginBottom: 10,
  },
  list: { paddingHorizontal: 16, gap: 12 },
  card: { gap: 6 },
  thumb: {
    height: 100,
    borderRadius: 10,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  img: { ...StyleSheet.absoluteFillObject },
  playBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  epBadge: {
    position: "absolute",
    bottom: 6,
    right: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  epBadgeText: { color: "#fff", fontSize: 10, fontWeight: "700" },
  cardTitle: { fontSize: 12, fontWeight: "500", textAlign: "right" },
});
