import { router } from "expo-router";
import React from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { Feather } from "@expo/vector-icons";

import { useColors } from "@/hooks/useColors";
import { MovieCard } from "./MovieCard";
import { Movie, TVShow } from "@/lib/tmdb";

interface Props {
  title: string;
  data: (Movie | TVShow)[];
  type: "movie" | "tv";
  onSeeAll?: () => void;
  cardWidth?: number;
}

export function SectionRow({ title, data, type, onSeeAll, cardWidth = 120 }: Props) {
  const colors = useColors();

  if (!data || data.length === 0) return null;

  return (
    <View style={styles.section}>
      <View style={styles.header}>
        <Pressable style={styles.seeAll} onPress={onSeeAll}>
          <Feather name="chevron-left" size={14} color={colors.primary} />
          <Text style={[styles.seeAllText, { color: colors.primary }]}>الكل</Text>
        </Pressable>
        <Text style={[styles.title, { color: colors.foreground }]}>{title}</Text>
      </View>
      <FlatList
        data={data}
        renderItem={({ item }) => (
          <MovieCard item={item} type={type} width={cardWidth} />
        )}
        keyExtractor={(i) => String(i.id)}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.list}
        inverted
      />
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginBottom: 24,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  title: {
    fontSize: 17,
    fontWeight: "700",
    textAlign: "right",
  },
  seeAll: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  seeAllText: {
    fontSize: 13,
    fontWeight: "600",
  },
  list: {
    paddingHorizontal: 16,
    flexDirection: "row-reverse",
  },
});
