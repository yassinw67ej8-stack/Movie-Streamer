import React from "react";
import {
  Alert,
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
import { useApp } from "@/context/AppContext";
import { STREAM_SERVERS } from "@/lib/servers";

export default function SettingsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const {
    preferredServer,
    setPreferredServer,
    setAuthenticated,
    isAuthenticated,
    clearSearchHistory,
    watchlist,
    continueWatching,
  } = useApp();

  const topPadding = Platform.OS === "web" ? 67 : insets.top;

  const handleLogout = () => {
    Alert.alert("تسجيل الخروج", "هل تريد تسجيل الخروج؟", [
      { text: "إلغاء", style: "cancel" },
      { text: "خروج", style: "destructive", onPress: () => setAuthenticated(false) },
    ]);
  };

  const handleClearHistory = () => {
    Alert.alert("مسح سجل البحث", "هل أنت متأكد؟", [
      { text: "إلغاء", style: "cancel" },
      { text: "مسح", style: "destructive", onPress: clearSearchHistory },
    ]);
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{
        paddingBottom: Platform.OS === "web" ? 34 : insets.bottom + 80,
      }}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View
        style={[
          styles.header,
          { paddingTop: topPadding + 10, backgroundColor: colors.headerBg },
        ]}
      >
        <Text style={[styles.screenTitle, { color: colors.foreground }]}>الإعدادات</Text>
      </View>

      <View style={styles.content}>
        {/* Stats */}
        <View style={[styles.statsRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: colors.primary }]}>
              {watchlist.length}
            </Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>
              قائمتي
            </Text>
          </View>
          <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: colors.primary }]}>
              {continueWatching.length}
            </Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>
              شاهدت
            </Text>
          </View>
          <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: isAuthenticated ? "#22c55e" : colors.destructive }]}>
              {isAuthenticated ? "✓" : "✗"}
            </Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>
              الوصول
            </Text>
          </View>
        </View>

        {/* Server Selection */}
        <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>
          سيرفر المشاهدة الافتراضي
        </Text>
        <View
          style={[
            styles.card,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          {STREAM_SERVERS.map((server, idx) => {
            const isActive = preferredServer === server.id;
            return (
              <Pressable
                key={server.id}
                style={[
                  styles.serverRow,
                  idx < STREAM_SERVERS.length - 1 && {
                    borderBottomWidth: StyleSheet.hairlineWidth,
                    borderBottomColor: colors.border,
                  },
                ]}
                onPress={() => setPreferredServer(server.id)}
              >
                {/* Radio */}
                <View
                  style={[
                    styles.radio,
                    {
                      borderColor: isActive ? colors.primary : colors.border,
                    },
                  ]}
                >
                  {isActive && (
                    <View
                      style={[styles.radioDot, { backgroundColor: colors.primary }]}
                    />
                  )}
                </View>

                {/* Name */}
                <Text
                  style={[
                    styles.serverName,
                    {
                      color: isActive ? colors.foreground : colors.mutedForeground,
                      fontWeight: isActive ? "700" : "400",
                    },
                  ]}
                >
                  {server.name}
                </Text>

                {/* Badges */}
                <View style={styles.serverBadges}>
                  {server.hasAds && (
                    <View
                      style={[
                        styles.badge,
                        { backgroundColor: "#f9731622", borderColor: "#f9731644" },
                      ]}
                    >
                      <Text style={[styles.badgeText, { color: "#f97316" }]}>إعلانات</Text>
                    </View>
                  )}
                  {isActive && (
                    <View
                      style={[
                        styles.badge,
                        {
                          backgroundColor: colors.primary + "22",
                          borderColor: colors.primary + "44",
                        },
                      ]}
                    >
                      <Text style={[styles.badgeText, { color: colors.primary }]}>
                        مفعّل
                      </Text>
                    </View>
                  )}
                </View>
              </Pressable>
            );
          })}
        </View>

        {/* Data Actions */}
        <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>
          البيانات
        </Text>
        <View
          style={[
            styles.card,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <Pressable
            style={[
              styles.menuRow,
              {
                borderBottomWidth: StyleSheet.hairlineWidth,
                borderBottomColor: colors.border,
              },
            ]}
            onPress={handleClearHistory}
          >
            <Feather name="trash-2" size={18} color={colors.destructive} />
            <Text style={[styles.menuText, { color: colors.destructive }]}>
              مسح سجل البحث
            </Text>
          </Pressable>
          {isAuthenticated && (
            <Pressable style={styles.menuRow} onPress={handleLogout}>
              <Feather name="log-out" size={18} color={colors.destructive} />
              <Text style={[styles.menuText, { color: colors.destructive }]}>
                تسجيل الخروج
              </Text>
            </Pressable>
          )}
        </View>

        <Text style={[styles.footer, { color: colors.mutedForeground }]}>
          تطبيق سينما v1.0 — بيانات من TMDB
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 16, paddingBottom: 14 },
  screenTitle: { fontSize: 24, fontWeight: "800", textAlign: "right" },
  content: { padding: 16, gap: 8 },
  statsRow: {
    flexDirection: "row",
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 16,
    marginBottom: 8,
  },
  statItem: { flex: 1, alignItems: "center", gap: 4 },
  statValue: { fontSize: 26, fontWeight: "800" },
  statLabel: { fontSize: 12 },
  statDivider: { width: 1, height: 40, alignSelf: "center" },
  sectionTitle: {
    fontSize: 12,
    fontWeight: "700",
    textAlign: "right",
    marginTop: 16,
    marginBottom: 6,
    letterSpacing: 0.6,
    textTransform: "uppercase",
  },
  card: {
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: "hidden",
  },
  serverRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 13,
    gap: 12,
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  radioDot: { width: 10, height: 10, borderRadius: 5 },
  serverName: { flex: 1, fontSize: 14, textAlign: "right" },
  serverBadges: { flexDirection: "row", gap: 6 },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
  },
  badgeText: { fontSize: 10, fontWeight: "700" },
  menuRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 14,
    gap: 12,
  },
  menuText: { fontSize: 15 },
  footer: { fontSize: 12, textAlign: "center", marginTop: 24 },
});
