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
  const title = rawTitle ?? "";

  const { preferredServer, setPreferredServer, addToContinueWatching } = useApp();
  const [activeServerId, setActiveServerId] = useState(preferredServer);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const webViewRef = useRef<WebView>(null);

  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const bottomPadding = Platform.OS === "web" ? 34 : insets.bottom;

  const activeServer = STREAM_SERVERS.find((s) => s.id === activeServerId) ?? STREAM_SERVERS[0];

  const streamUrl =
    type === "movie"
      ? activeServer.getMovieUrl(id, title)
      : activeServer.getTVUrl(id, season, episode, title);

  const handleServerChange = useCallback(
    async (serverId: string) => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      setActiveServerId(serverId);
      await setPreferredServer(serverId);
      setIsLoading(true);
      setHasError(false);
    },
    [setPreferredServer]
  );

  const handleLoad = useCallback(() => {
    setIsLoading(false);
    addToContinueWatching({
      id,
      type,
      title: title || String(id),
      poster_path: rawPoster ?? null,
      lastWatchedAt: Date.now(),
      season: type === "tv" ? season : undefined,
      episode: type === "tv" ? episode : undefined,
      serverId: activeServerId,
    });
  }, [id, type, title, rawPoster, season, episode, activeServerId, addToContinueWatching]);

  const handleError = useCallback(() => {
    setIsLoading(false);
    setHasError(true);
  }, []);

  if (Platform.OS === "web") {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={[styles.header, { paddingTop: topPadding + 8, backgroundColor: colors.headerBg }]}>
          <Pressable style={styles.backBtn} onPress={() => router.back()}>
            <Feather name="arrow-right" size={22} color={colors.foreground} />
          </Pressable>
          <Text style={[styles.headerTitle, { color: colors.foreground }]}>
            {type === "tv" ? `الحلقة ${episode} — موسم ${season}` : title || "مشاهدة"}
          </Text>
        </View>
        <View style={styles.webNotSupported}>
          <Feather name="smartphone" size={52} color={colors.mutedForeground} />
          <Text style={[styles.webNotSupportedTitle, { color: colors.foreground }]}>
            افتح التطبيق على هاتفك
          </Text>
          <Text style={[styles.webNotSupportedText, { color: colors.mutedForeground }]}>
            المشاهدة متاحة على تطبيق الجوال عبر Expo Go
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: "#000" }]}>
      {/* Header */}
      <View
        style={[
          styles.header,
          { paddingTop: topPadding + 8, backgroundColor: "rgba(0,0,0,0.85)" },
        ]}
      >
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Feather name="arrow-right" size={22} color="#fff" />
        </Pressable>
        <Text style={[styles.headerTitle, { color: "#fff" }]} numberOfLines={1}>
          {type === "tv"
            ? `${title || "مسلسل"} — س${season} ح${episode}`
            : title || "مشاهدة"}
        </Text>
        <View
          style={[
            styles.serverBadge,
            {
              backgroundColor: activeServer.hasAds
                ? "#7a2a0022"
                : colors.primary + "22",
            },
          ]}
        >
          <Text
            style={[
              styles.serverBadgeText,
              { color: activeServer.hasAds ? "#f97316" : colors.primary },
            ]}
          >
            {activeServer.name}
          </Text>
        </View>
      </View>

      {/* Player */}
      <View style={styles.playerArea}>
        {hasError ? (
          <View style={styles.errorContainer}>
            <Feather name="wifi-off" size={52} color="#ffffff33" />
            <Text style={styles.errorText}>تعذّر تحميل هذا السيرفر</Text>
            <Text style={styles.errorSub}>جرّب سيرفراً آخر من الأزرار أدناه</Text>
            <Pressable
              style={styles.retryBtn}
              onPress={() => {
                setHasError(false);
                setIsLoading(true);
                webViewRef.current?.reload();
              }}
            >
              <Feather name="refresh-cw" size={14} color="#fff" />
              <Text style={styles.retryText}>إعادة المحاولة</Text>
            </Pressable>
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
              originWhitelist={["*"]}
              onShouldStartLoadWithRequest={(req) => {
                if (req.url === streamUrl) return true;
                const mediaExts = [".m3u8", ".mp4", ".webm", ".ts", ".mkv"];
                if (mediaExts.some((ext) => req.url.includes(ext))) return true;
                const allowedHosts = [
                  "vidfast.pro", "vidrock.net", "vidsrcme.ru", "videasy.net",
                  "vidsrc.cc", "vidlink.pro", "aether.mom", "111movies.com",
                  "vidzee.wtf", "mapple.uk", "nontongo.win",
                  "cdn.", "player.", "stream.", "embed.", "api.",
                ];
                return allowedHosts.some((h) => req.url.includes(h));
              }}
            />
            {isLoading && (
              <View style={styles.loadingOverlay}>
                <View style={styles.loadingCard}>
                  <ActivityIndicator size="large" color="#E50914" />
                  <Text style={styles.loadingText}>جارٍ تحميل {activeServer.name}…</Text>
                </View>
              </View>
            )}
          </>
        )}
      </View>

      {/* Server Selector */}
      <View
        style={[
          styles.serverSelector,
          { backgroundColor: "#111", paddingBottom: bottomPadding + 8 },
        ]}
      >
        <Text style={styles.serverLabel}>اختر السيرفر</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.serverList}
          inverted
        >
          {STREAM_SERVERS.map((server) => {
            const isActive = activeServerId === server.id;
            return (
              <Pressable
                key={server.id}
                style={[
                  styles.serverChip,
                  {
                    backgroundColor: isActive
                      ? server.hasAds
                        ? "#f97316"
                        : colors.primary
                      : "#1e1e1e",
                    borderColor: isActive
                      ? server.hasAds
                        ? "#f97316"
                        : colors.primary
                      : "#2e2e2e",
                  },
                ]}
                onPress={() => handleServerChange(server.id)}
              >
                <Text
                  style={[
                    styles.serverChipText,
                    { color: isActive ? "#fff" : "#888" },
                  ]}
                >
                  {server.name}
                </Text>
                {server.hasAds && (
                  <Text style={styles.adTag}>AD</Text>
                )}
              </Pressable>
            );
          })}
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
    gap: 10,
  },
  backBtn: { padding: 4 },
  headerTitle: { flex: 1, fontSize: 14, fontWeight: "600", textAlign: "right" },
  serverBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    minWidth: 60,
    alignItems: "center",
  },
  serverBadgeText: { fontSize: 11, fontWeight: "800", letterSpacing: 0.5 },
  playerArea: { flex: 1, backgroundColor: "#000" },
  webView: { flex: 1, backgroundColor: "#000" },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.75)",
    alignItems: "center",
    justifyContent: "center",
  },
  loadingCard: {
    alignItems: "center",
    gap: 14,
    backgroundColor: "rgba(255,255,255,0.07)",
    paddingHorizontal: 32,
    paddingVertical: 24,
    borderRadius: 16,
  },
  loadingText: { color: "#ccc", fontSize: 14 },
  errorContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 14,
    padding: 32,
  },
  errorText: { color: "#fff", fontSize: 20, fontWeight: "700" },
  errorSub: { color: "#888", fontSize: 14, textAlign: "center" },
  retryBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 4,
    backgroundColor: "#333",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  retryText: { color: "#fff", fontSize: 14, fontWeight: "600" },
  serverSelector: {
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "#1e1e1e",
  },
  serverLabel: {
    color: "#555",
    fontSize: 11,
    fontWeight: "600",
    textAlign: "right",
    paddingHorizontal: 16,
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  serverList: { paddingHorizontal: 12, gap: 7 },
  serverChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: "center",
    flexDirection: "row",
    gap: 5,
  },
  serverChipText: { fontSize: 12, fontWeight: "700", letterSpacing: 0.3 },
  adTag: {
    fontSize: 9,
    color: "#f97316",
    fontWeight: "800",
    backgroundColor: "#f9731622",
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 3,
  },
  webNotSupported: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
    padding: 40,
  },
  webNotSupportedTitle: { fontSize: 20, fontWeight: "700" },
  webNotSupportedText: { fontSize: 14, textAlign: "center", lineHeight: 22 },
});
