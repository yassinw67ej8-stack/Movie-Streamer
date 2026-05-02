import { Image } from "expo-image";
import React from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";
import { Feather } from "@expo/vector-icons";

import { useColors } from "@/hooks/useColors";
import { Cast, tmdbImage } from "@/lib/tmdb";

interface Props {
  cast: Cast[];
}

export function CastRow({ cast }: Props) {
  const colors = useColors();
  if (!cast || cast.length === 0) return null;

  return (
    <View style={styles.section}>
      <Text style={[styles.title, { color: colors.foreground }]}>طاقم العمل</Text>
      <FlatList
        data={cast.slice(0, 15)}
        keyExtractor={(i) => String(i.id)}
        horizontal
        showsHorizontalScrollIndicator={false}
        inverted
        contentContainerStyle={styles.list}
        renderItem={({ item }) => {
          const photoUrl = tmdbImage(item.profile_path, "w200");
          return (
            <View style={styles.castItem}>
              <View style={[styles.avatar, { backgroundColor: colors.secondary }]}>
                {photoUrl ? (
                  <Image
                    source={{ uri: photoUrl }}
                    style={styles.avatarImg}
                    contentFit="cover"
                    transition={200}
                  />
                ) : (
                  <Feather name="user" size={24} color={colors.mutedForeground} />
                )}
              </View>
              <Text style={[styles.name, { color: colors.foreground }]} numberOfLines={2}>
                {item.name}
              </Text>
              <Text style={[styles.char, { color: colors.mutedForeground }]} numberOfLines={1}>
                {item.character}
              </Text>
            </View>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  section: { marginBottom: 24 },
  title: {
    fontSize: 16,
    fontWeight: "700",
    textAlign: "right",
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  list: { paddingHorizontal: 16 },
  castItem: {
    width: 72,
    marginRight: 12,
    alignItems: "center",
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 6,
  },
  avatarImg: { width: "100%", height: "100%" },
  name: { fontSize: 11, fontWeight: "600", textAlign: "center", lineHeight: 14 },
  char: { fontSize: 10, textAlign: "center", marginTop: 2 },
});
