import { router, useLocalSearchParams } from "expo-router";
import * as Haptics from "expo-haptics";
import React, { useRef, useState, useCallback } from "react";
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
import { WebView } from "react-native-webview";
import { Feather } from "@expo/vector-icons";

import { useColors } from "@/hooks/useColors";
import { STREAM_SERVERS, AD_BLOCK_SCRIPT } from "@/lib/servers";
import { useApp } from "@/context/AppContext";

export default function WatchScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const {
    id: rawId,
    type: rawType,
    season: rawSeason,
    episode: rawEpisode,
    title: rawTitle,
    poster: rawPoster,
  } = useLocalSearchParams<{
    id: string;
    type: string;
    season?: string;
    episode?: string;
    title?: string;
    poster?: string;
  }>();

  const id = Number(rawId);
  const type = rawType as "movie" | "tv";
  const season = Number(rawSeason ?? 1);
  const episode = Number(rawEpisode ?? 1);

  const { preferredServer, setPreferredServer, addToContinueWatching } = useApp();
  const [activeServerId, setActiveServerId] = useState(preferredServer);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const webViewRef = useRef<WebView>(null);
  const topPadding = Platform.OS === "web" ? 67 : insets.top;

  const activeServer = STREAM_SERVERS.find((s) => s.id === activeServerId) ?? STREAM_SERVERS[0];

  const streamUrl =
    type === "movie"
      ? activeServer.getMovieUrl(id)
      : activeServer.getTVUrl(id, season, episode);

  const handleServerChange = useCallback(async (serverId: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setActiveServerId(serverId);
    await setPreferredServer(serverId);
    setIsLoading(true);
    setHasError(false);
  }, [setPreferredServer]);

  const handleLoad = useCallback(() => {
    setIsLoading(false);
    addToContinueWatching({
      id,
      type,
      title: rawTitle ?? String(id),
      poster_path: rawPoster ?? null,
      lastWatchedAt: Date.now(),
      season: type === "tv" ? season : undefined,
      episode: type === "tv" ? episode : undefined,
      serverId: activeServerId,
    });
  }, [id, type, rawTitle, rawPoster, season, episode, activeServerId, addToContinueWatching]);

  const handleError = useCallback(() => {
    setIsLoading(false);
    setHasError(true);
  }, []);

  if (Platform.OS === "web") {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={[styles.header, { paddingTop: topPadding + 8 }]}>
          <Pressable style={styles.backBtn} onPress={() => router.back()}>
            <Feather name="arrow-right" size={22} color={colors.foreground} />
          </Pressable>
          <Text style={[styles.headerTitle, { color: colors.foreground }]}>
            {type === "tv" ? `الحلقة ${episode} - موسم ${season}` : "مشاهدة الفيلم"}
          </Text>
        </View>
        <View style={styles.webNotSupported}>
          <Feather name="smartphone" size={48} color={colors.mutedForeground} />
          <Text style={[styles.webNotSupportedText, { color: colors.mutedForeground }]}>
            المشاهدة متاحة على تطبيق الجوال فقط
          </Text>
          <Text style={[styles.webNotSupportedUrl, { color: colors.primary }]}>{streamUrl}</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: "#000" }]}>
      <View style={[styles.header, { paddingTop: topPadding + 8, backgroundColor: "rgba(0,0,0,0.8)" }]}>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Feather name="arrow-right" size={22} color="#fff" />
        </Pressable>
        <Text style={[styles.headerTitle, { color: "#fff" }]}>
          {type === "tv" ? `الحلقة ${episode} - موسم ${season}` : "مشاهدة الفيلم"}
        </Text>
        <View style={[styles.serverBadge, { backgroundColor: colors.primary + "33" }]}>
          <Text style={[styles.serverBadgeText, { color: colors.primary }]}>{activeServer.name}</Text>
        </View>
      </View>

      <View style={styles.playerArea}>
        {hasError ? (
          <View style={styles.errorContainer}>
            <Feather name="wifi-off" size={48} color="#ffffff44" />
            <Text style={styles.errorText}>تعذّر تحميل هذا السيرفر</Text>
            <Text style={styles.errorSub}>جرّب سيرفراً آخر من القائمة أدناه</Text>
          </View>
        ) : (
          <>
            <WebView
              ref={webViewRef}
              source={{ uri: streamUrl }}
              style={styles.webView}
              allowsFullscreenVideo
              mediaPlaybackRequiresUserAction={false}
              allowsInlineMediaPlayback
              javaScriptEnabled
              domStorageEnabled
              injectedJavaScript={AD_BLOCK_SCRIPT}
              onLoadEnd={handleLoad}
              onError={handleError}
              onHttpError={handleError}
              userAgent="Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1"
              setSupportMultipleWindows={false}
              onShouldStartLoadWithRequest={(request) => {
                if (request.url === streamUrl) return true;
                const allowedDomains = [
                  activeServer.id,
                  "vidsrc", "vidlink", "vidfast", "embed.su", "autoembed",
                  "cdn", "player", "stream", "video", "hls", "m3u8",
                ];
                const isAllowed = allowedDomains.some((d) => request.url.includes(d));
                return isAllowed;
              }}
            />
            {isLoading && (
              <View style={styles.loadingOverlay}>
                <ActivityIndicator size="large" color="#E50914" />
                <Text style={styles.loadingText}>جارٍ التحميل...</Text>
              </View>
            )}
          </>
        )}
      </View>

      <View style={[styles.serverSelector, { backgroundColor: "#111" }]}>
        <Text style={styles.serverLabel}>اختر السيرفر:</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.serverList} inverted>
          {STREAM_SERVERS.map((server) => (
            <Pressable
              key={server.id}
              style={[
                styles.serverChip,
                {
                  backgroundColor: activeServerId === server.id ? colors.primary : "#222",
                  borderColor: activeServerId === server.id ? colors.primary : "#333",
                },
              ]}
              onPress={() => handleServerChange(server.id)}
            >
              <Text style={[styles.serverChipText, { color: activeServerId === server.id ? "#fff" : "#aaa" }]}>
                {server.name}
              </Text>
              {server.quality && (
                <Text style={[styles.serverQuality, { color: activeServerId === server.id ? "#ffffff88" : "#555" }]}>
                  {server.quality}
                </Text>
              )}
            </Pressable>
          ))}
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row-reverse",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 10,
    gap: 12,
  },
  backBtn: { padding: 4 },
  headerTitle: { flex: 1, fontSize: 15, fontWeight: "600", textAlign: "right" },
  serverBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  serverBadgeText: { fontSize: 12, fontWeight: "700" },
  playerArea: { flex: 1, backgroundColor: "#000" },
  webView: { flex: 1, backgroundColor: "#000" },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.8)",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  loadingText: { color: "#fff", fontSize: 14 },
  errorContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    padding: 32,
  },
  errorText: { color: "#fff", fontSize: 18, fontWeight: "700" },
  errorSub: { color: "#aaa", fontSize: 14, textAlign: "center" },
  serverSelector: {
    paddingVertical: 12,
    paddingHorizontal: 4,
    borderTopWidth: 1,
    borderTopColor: "#222",
  },
  serverLabel: { color: "#888", fontSize: 12, textAlign: "right", paddingHorizontal: 14, marginBottom: 8 },
  serverList: { paddingHorizontal: 12, gap: 8 },
  serverChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: "center",
    minWidth: 80,
  },
  serverChipText: { fontSize: 13, fontWeight: "600" },
  serverQuality: { fontSize: 10, marginTop: 1 },
  webNotSupported: { flex: 1, alignItems: "center", justifyContent: "center", gap: 16, padding: 32 },
  webNotSupportedText: { fontSize: 16, textAlign: "center" },
  webNotSupportedUrl: { fontSize: 12, textAlign: "center" },
});
