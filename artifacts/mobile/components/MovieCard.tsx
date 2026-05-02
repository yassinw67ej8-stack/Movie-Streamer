import { Image } from "expo-image";
import { router } from "expo-router";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Feather } from "@expo/vector-icons";

import { useColors } from "@/hooks/useColors";
import { tmdbImage, Movie, TVShow } from "@/lib/tmdb";

interface Props {
  item: Movie | TVShow;
  type: "movie" | "tv";
  width?: number;
  showTitle?: boolean;
}

export function MovieCard({ item, type, width = 120, showTitle = true }: Props) {
  const colors = useColors();
  const title = "title" in item ? item.title : item.name;
  const posterUrl = tmdbImage(item.poster_path, "w300");
  const rating = item.vote_average?.toFixed(1);

  return (
    <Pressable
      style={({ pressed }) => [
        styles.container,
        { width, opacity: pressed ? 0.85 : 1 },
      ]}
      onPress={() => router.push({ pathname: "/detail", params: { id: item.id, type } })}
    >
      <View style={[styles.poster, { width, height: width * 1.5, borderRadius: colors.radius, backgroundColor: colors.skeleton }]}>
        {posterUrl ? (
          <Image
            source={{ uri: posterUrl }}
            style={[styles.image, { borderRadius: colors.radius }]}
            contentFit="cover"
            transition={200}
          />
        ) : (
          <View style={[styles.placeholder, { borderRadius: colors.radius, backgroundColor: colors.secondary }]}>
            <Feather name="film" size={32} color={colors.mutedForeground} />
          </View>
        )}
        <View style={[styles.ratingBadge, { backgroundColor: "rgba(0,0,0,0.75)" }]}>
          <Feather name="star" size={9} color="#F5C518" />
          <Text style={styles.ratingText}>{rating}</Text>
        </View>
      </View>
      {showTitle && (
        <Text
          style={[styles.title, { color: colors.foreground }]}
          numberOfLines={2}
        >
          {title}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    marginRight: 12,
  },
  poster: {
    overflow: "hidden",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  placeholder: {
    width: "100%",
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
  },
  ratingBadge: {
    position: "absolute",
    bottom: 6,
    right: 6,
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 6,
  },
  ratingText: {
    color: "#F5C518",
    fontSize: 10,
    fontWeight: "700",
  },
  title: {
    fontSize: 12,
    fontWeight: "500",
    marginTop: 6,
    lineHeight: 16,
  },
});
