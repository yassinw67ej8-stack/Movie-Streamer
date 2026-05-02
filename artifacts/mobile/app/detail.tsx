import { useQuery } from "@tanstack/react-query";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";

import { useColors } from "@/hooks/useColors";
import { tmdb, tmdbImage } from "@/lib/tmdb";
import { useApp } from "@/context/AppContext";
import { CastRow } from "@/components/CastRow";
import { SectionRow } from "@/components/SectionRow";

export default function DetailScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { id: rawId, type: rawType } = useLocalSearchParams<{ id: string; type: string }>();
  const id = Number(rawId);
  const type = rawType as "movie" | "tv";
  const { isInWatchlist, addToWatchlist, removeFromWatchlist } = useApp();
  const [selectedSeason, setSelectedSeason] = useState(1);

  const isMovie = type === "movie";

  const { data: details, isLoading } = useQuery({
    queryKey: ["details", type, id],
    queryFn: () => isMovie ? tmdb.movies.details(id) : tmdb.tv.details(id),
    enabled: !!id,
  });

  const { data: credits } = useQuery({
    queryKey: ["credits", type, id],
    queryFn: () => isMovie ? tmdb.movies.credits(id) : tmdb.tv.credits(id),
    enabled: !!id,
  });

  const { data: similar } = useQuery({
    queryKey: ["similar", type, id],
    queryFn: () => isMovie ? tmdb.movies.similar(id) : tmdb.tv.similar(id),
    enabled: !!id,
  });

  const { data: seasonData } = useQuery({
    queryKey: ["season", id, selectedSeason],
    queryFn: () => tmdb.tv.season(id, selectedSeason),
    enabled: !isMovie && !!id,
  });

  if (isLoading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!details) return null;

  const title = "title" in details ? details.title : details.name;
  const year = ("release_date" in details ? details.release_date : details.first_air_date)?.slice(0, 4);
  const backdropUrl = tmdbImage(details.backdrop_path ?? details.poster_path, "w780");
  const posterUrl = tmdbImage(details.poster_path, "w300");
  const inWatchlist = isInWatchlist(id, type);
  const runtime = "runtime" in details ? details.runtime : details.episode_run_time?.[0];
  const tvDetails = !isMovie ? details as any : null;

  const topPadding = Platform.OS === "web" ? 67 : insets.top;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{ paddingBottom: Platform.OS === "web" ? 34 : insets.bottom + 80 }}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.heroSection}>
        <Image
          source={{ uri: backdropUrl ?? "" }}
          style={styles.backdrop}
          contentFit="cover"
          transition={300}
        />
        <LinearGradient
          colors={["rgba(0,0,0,0.4)", colors.background]}
          style={StyleSheet.absoluteFill}
          locations={[0.4, 1]}
        />
        <Pressable
          style={[styles.backBtn, { top: topPadding + 8, backgroundColor: "rgba(0,0,0,0.5)" }]}
          onPress={() => router.back()}
        >
          <Feather name="arrow-right" size={22} color="#fff" />
        </Pressable>
      </View>

      <View style={styles.content}>
        <View style={styles.mainInfo}>
          <View style={[styles.posterThumb, { backgroundColor: colors.secondary }]}>
            {posterUrl && (
              <Image source={{ uri: posterUrl }} style={styles.posterImg} contentFit="cover" transition={200} />
            )}
          </View>
          <View style={styles.infoBlock}>
            <Text style={[styles.title, { color: colors.foreground }]}>{title}</Text>
            <View style={styles.metaRow}>
              {year && <Text style={[styles.metaText, { color: colors.mutedForeground }]}>{year}</Text>}
              {runtime && (
                <Text style={[styles.metaText, { color: colors.mutedForeground }]}>
                  {isMovie ? `${runtime} د` : `${runtime} د/حلقة`}
                </Text>
              )}
            </View>
            <View style={styles.ratingRow}>
              <Feather name="star" size={14} color="#F5C518" />
              <Text style={[styles.rating, { color: colors.foreground }]}>
                {details.vote_average.toFixed(1)}
              </Text>
              <Text style={[styles.voteCount, { color: colors.mutedForeground }]}>
                ({details.vote_count.toLocaleString("ar")})
              </Text>
            </View>
            <View style={styles.genreRow}>
              {details.genres?.slice(0, 3).map((g: any) => (
                <View key={g.id} style={[styles.genreChip, { backgroundColor: colors.secondary }]}>
                  <Text style={[styles.genreText, { color: colors.foreground }]}>{g.name}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        <View style={styles.actionRow}>
          <Pressable
            style={[styles.watchBtn, { backgroundColor: colors.primary }]}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              router.push({
                pathname: "/watch",
                params: { id, type, season: 1, episode: 1, title, poster: details.poster_path ?? "" },
              });
            }}
          >
            <Feather name="play" size={18} color="#fff" />
            <Text style={styles.watchBtnText}>مشاهدة الآن</Text>
          </Pressable>
          <Pressable
            style={[
              styles.iconBtn,
              { backgroundColor: inWatchlist ? colors.gold + "22" : colors.secondary, borderColor: inWatchlist ? colors.gold : colors.border },
            ]}
            onPress={async () => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              if (inWatchlist) {
                await removeFromWatchlist(id, type);
              } else {
                await addToWatchlist({
                  id,
                  type,
                  title,
                  poster_path: details.poster_path,
                  vote_average: details.vote_average,
                  addedAt: Date.now(),
                  overview: details.overview,
                });
              }
            }}
          >
            <Feather name="bookmark" size={20} color={inWatchlist ? colors.gold : colors.mutedForeground} />
          </Pressable>
        </View>

        {details.overview ? (
          <View style={styles.overviewSection}>
            <Text style={[styles.sectionLabel, { color: colors.foreground }]}>القصة</Text>
            <Text style={[styles.overview, { color: colors.mutedForeground }]}>{details.overview}</Text>
          </View>
        ) : null}

        {!isMovie && tvDetails?.seasons && tvDetails.seasons.length > 0 && (
          <View style={styles.seasonsSection}>
            <Text style={[styles.sectionLabel, { color: colors.foreground }]}>المواسم والحلقات</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.seasonTabs} inverted>
              {tvDetails.seasons.filter((s: any) => s.season_number > 0).map((s: any) => (
                <Pressable
                  key={s.id}
                  style={[
                    styles.seasonTab,
                    {
                      backgroundColor: selectedSeason === s.season_number ? colors.primary : colors.secondary,
                    },
                  ]}
                  onPress={() => setSelectedSeason(s.season_number)}
                >
                  <Text style={[styles.seasonTabText, { color: selectedSeason === s.season_number ? "#fff" : colors.foreground }]}>
                    موسم {s.season_number}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
            {seasonData?.episodes && (
              <View style={styles.episodesList}>
                {seasonData.episodes.slice(0, 12).map((ep: any) => (
                  <Pressable
                    key={ep.id}
                    style={[styles.episodeItem, { backgroundColor: colors.card, borderColor: colors.border }]}
                    onPress={() => {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      router.push({
                        pathname: "/watch",
                        params: { id, type, season: selectedSeason, episode: ep.episode_number, title, poster: details.poster_path ?? "" },
                      });
                    }}
                  >
                    <View style={styles.epLeft}>
                      <Pressable
                        style={[styles.playCircle, { backgroundColor: colors.primary }]}
                        onPress={() => router.push({ pathname: "/watch", params: { id, type, season: selectedSeason, episode: ep.episode_number, title, poster: details.poster_path ?? "" } })}
                      >
                        <Feather name="play" size={12} color="#fff" />
                      </Pressable>
                    </View>
                    <View style={styles.epInfo}>
                      <Text style={[styles.epNum, { color: colors.mutedForeground }]}>حلقة {ep.episode_number}</Text>
                      <Text style={[styles.epName, { color: colors.foreground }]} numberOfLines={1}>{ep.name}</Text>
                      {ep.runtime && (
                        <Text style={[styles.epRuntime, { color: colors.mutedForeground }]}>{ep.runtime} دقيقة</Text>
                      )}
                    </View>
                  </Pressable>
                ))}
              </View>
            )}
          </View>
        )}

        {credits?.cast && <CastRow cast={credits.cast} />}

        {similar && similar.results.length > 0 && (
          <SectionRow
            title="قد يعجبك أيضاً"
            data={similar.results}
            type={type}
          />
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  loadingContainer: { flex: 1, alignItems: "center", justifyContent: "center" },
  heroSection: { height: 250, position: "relative" },
  backdrop: { width: "100%", height: "100%" },
  backBtn: {
    position: "absolute",
    right: 16,
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
  },
  content: { paddingHorizontal: 16, paddingTop: 8 },
  mainInfo: { flexDirection: "row-reverse", gap: 14, marginBottom: 16 },
  posterThumb: { width: 90, height: 135, borderRadius: 10, overflow: "hidden", flexShrink: 0 },
  posterImg: { width: "100%", height: "100%" },
  infoBlock: { flex: 1, gap: 6, justifyContent: "center" },
  title: { fontSize: 18, fontWeight: "800", textAlign: "right" },
  metaRow: { flexDirection: "row-reverse", gap: 10, flexWrap: "wrap" },
  metaText: { fontSize: 13 },
  ratingRow: { flexDirection: "row-reverse", alignItems: "center", gap: 4 },
  rating: { fontSize: 15, fontWeight: "700" },
  voteCount: { fontSize: 12 },
  genreRow: { flexDirection: "row-reverse", flexWrap: "wrap", gap: 6 },
  genreChip: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  genreText: { fontSize: 12, fontWeight: "500" },
  actionRow: { flexDirection: "row-reverse", gap: 10, marginBottom: 20 },
  watchBtn: {
    flex: 1,
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 13,
    borderRadius: 12,
  },
  watchBtnText: { color: "#fff", fontSize: 16, fontWeight: "700" },
  iconBtn: {
    width: 50,
    height: 50,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
  },
  overviewSection: { marginBottom: 20 },
  sectionLabel: { fontSize: 16, fontWeight: "700", textAlign: "right", marginBottom: 8 },
  overview: { fontSize: 14, lineHeight: 22, textAlign: "right" },
  seasonsSection: { marginBottom: 20 },
  seasonTabs: { gap: 8, paddingVertical: 4 },
  seasonTab: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20 },
  seasonTabText: { fontSize: 13, fontWeight: "600" },
  episodesList: { marginTop: 12, gap: 8 },
  episodeItem: {
    flexDirection: "row-reverse",
    borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 10,
    gap: 10,
    alignItems: "center",
  },
  epLeft: { alignItems: "center", justifyContent: "center" },
  playCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },
  epInfo: { flex: 1 },
  epNum: { fontSize: 11, textAlign: "right" },
  epName: { fontSize: 14, fontWeight: "600", textAlign: "right" },
  epRuntime: { fontSize: 11, textAlign: "right", marginTop: 2 },
});
