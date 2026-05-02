import { useQuery } from "@tanstack/react-query";
import { router } from "expo-router";
import React from "react";
import {
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";

import { useColors } from "@/hooks/useColors";
import { tmdb } from "@/lib/tmdb";
import { HeroSlider } from "@/components/HeroSlider";
import { SectionRow } from "@/components/SectionRow";
import { SkeletonRow } from "@/components/SkeletonCard";
import { useApp } from "@/context/AppContext";
import { ContinueWatchingRow } from "@/components/ContinueWatchingRow";

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { continueWatching } = useApp();

  const { data: trending, isLoading: trendingLoading, refetch: refetchTrending } = useQuery({
    queryKey: ["trending", "movie"],
    queryFn: () => tmdb.movies.trending("week"),
  });

  const { data: popular, isLoading: popularLoading, refetch: refetchPopular } = useQuery({
    queryKey: ["popular", "movie"],
    queryFn: () => tmdb.movies.popular(),
  });

  const { data: topRated, isLoading: topRatedLoading, refetch: refetchTopRated } = useQuery({
    queryKey: ["topRated", "movie"],
    queryFn: () => tmdb.movies.topRated(),
  });

  const { data: tvTrending, isLoading: tvLoading, refetch: refetchTv } = useQuery({
    queryKey: ["trending", "tv"],
    queryFn: () => tmdb.tv.trending("week"),
  });

  const { data: nowPlaying, refetch: refetchNow } = useQuery({
    queryKey: ["nowPlaying"],
    queryFn: () => tmdb.movies.nowPlaying(),
  });

  const [refreshing, setRefreshing] = React.useState(false);

  const handleRefresh = async () => {
    setRefreshing(true);
    await Promise.all([refetchTrending(), refetchPopular(), refetchTopRated(), refetchTv(), refetchNow()]);
    setRefreshing(false);
  };

  const topPadding = Platform.OS === "web" ? 67 : insets.top;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{ paddingBottom: Platform.OS === "web" ? 34 : insets.bottom + 80 }}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={colors.primary} />
      }
    >
      <View style={[styles.header, { paddingTop: topPadding + 10, backgroundColor: colors.headerBg }]}>
        <Text style={[styles.logo, { color: colors.primary }]}>🎬 سينما</Text>
      </View>

      {trendingLoading ? (
        <View style={[styles.heroSkeleton, { backgroundColor: colors.skeleton }]} />
      ) : (
        <HeroSlider movies={trending?.results ?? []} />
      )}

      {continueWatching.length > 0 && (
        <ContinueWatchingRow items={continueWatching} />
      )}

      <View style={styles.sections}>
        <Text style={[styles.sectionHeader, { color: colors.foreground }]}>الأفلام</Text>

        {popularLoading ? (
          <SkeletonRow count={5} />
        ) : (
          <SectionRow
            title="الأكثر مشاهدة"
            data={popular?.results ?? []}
            type="movie"
            onSeeAll={() => router.push({ pathname: "/browse", params: { category: "popular", type: "movie" } })}
          />
        )}

        {topRatedLoading ? (
          <SkeletonRow count={5} />
        ) : (
          <SectionRow
            title="الأعلى تقييماً"
            data={topRated?.results ?? []}
            type="movie"
            onSeeAll={() => router.push({ pathname: "/browse", params: { category: "top_rated", type: "movie" } })}
          />
        )}

        <SectionRow
          title="الآن في السينمات"
          data={nowPlaying?.results ?? []}
          type="movie"
          onSeeAll={() => router.push({ pathname: "/browse", params: { category: "now_playing", type: "movie" } })}
        />

        <Text style={[styles.sectionHeader, { color: colors.foreground }]}>المسلسلات</Text>

        {tvLoading ? (
          <SkeletonRow count={5} />
        ) : (
          <SectionRow
            title="الأكثر رواجاً"
            data={tvTrending?.results ?? []}
            type="tv"
            onSeeAll={() => router.push({ pathname: "/browse", params: { category: "trending", type: "tv" } })}
          />
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  logo: {
    fontSize: 22,
    fontWeight: "900",
    textAlign: "right",
  },
  heroSkeleton: {
    height: 220,
    margin: 16,
    borderRadius: 16,
  },
  sections: {
    paddingTop: 8,
  },
  sectionHeader: {
    fontSize: 20,
    fontWeight: "800",
    textAlign: "right",
    paddingHorizontal: 16,
    marginBottom: 16,
    marginTop: 8,
  },
});
