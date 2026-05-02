import React, { useState } from "react";
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
  useColorScheme,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";

import { useColors } from "@/hooks/useColors";
import { useApp } from "@/context/AppContext";
import { STREAM_SERVERS } from "@/lib/servers";

export default function SettingsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { preferredServer, setPreferredServer, setAuthenticated, isAuthenticated, clearSearchHistory, watchlist } = useApp();
  const colorScheme = useColorScheme();
  const topPadding = Platform.OS === "web" ? 67 : insets.top;

  const handleLogout = () => {
    Alert.alert(
      "تسجيل الخروج",
      "هل تريد تسجيل الخروج من التطبيق؟",
      [
        { text: "إلغاء", style: "cancel" },
        {
          text: "تسجيل الخروج",
          style: "destructive",
          onPress: () => setAuthenticated(false),
        },
      ]
    );
  };

  const handleClearHistory = () => {
    Alert.alert(
      "مسح سجل البحث",
      "هل تريد مسح سجل البحث بالكامل؟",
      [
        { text: "إلغاء", style: "cancel" },
        { text: "مسح", style: "destructive", onPress: clearSearchHistory },
      ]
    );
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{ paddingBottom: Platform.OS === "web" ? 34 : insets.bottom + 80 }}
    >
      <View style={[styles.header, { paddingTop: topPadding + 10, backgroundColor: colors.headerBg }]}>
        <Text style={[styles.screenTitle, { color: colors.foreground }]}>الإعدادات</Text>
      </View>

      <View style={styles.content}>
        <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>سيرفر البث</Text>
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          {STREAM_SERVERS.map((server, idx) => (
            <Pressable
              key={server.id}
              style={[
                styles.serverItem,
                idx < STREAM_SERVERS.length - 1 && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
              ]}
              onPress={() => setPreferredServer(server.id)}
            >
              <View style={[styles.radio, { borderColor: preferredServer === server.id ? colors.primary : colors.border }]}>
                {preferredServer === server.id && (
                  <View style={[styles.radioDot, { backgroundColor: colors.primary }]} />
                )}
              </View>
              <View style={styles.serverInfo}>
                <Text style={[styles.serverName, { color: colors.foreground }]}>{server.name}</Text>
                {server.quality && (
                  <View style={[styles.qualityBadge, { backgroundColor: colors.secondary }]}>
                    <Text style={[styles.qualityText, { color: colors.primary }]}>{server.quality}</Text>
                  </View>
                )}
              </View>
            </Pressable>
          ))}
        </View>

        <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>الإحصائيات</Text>
        <View style={[styles.statsCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: colors.primary }]}>{watchlist.length}</Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>قائمة المشاهدة</Text>
          </View>
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: colors.primary }]}>{isAuthenticated ? "✓" : "✗"}</Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>الوصول</Text>
          </View>
        </View>

        <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>البيانات</Text>
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Pressable
            style={[styles.menuItem, { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border }]}
            onPress={handleClearHistory}
          >
            <Feather name="trash-2" size={18} color={colors.destructive} />
            <Text style={[styles.menuText, { color: colors.destructive }]}>مسح سجل البحث</Text>
          </Pressable>
          {isAuthenticated && (
            <Pressable style={styles.menuItem} onPress={handleLogout}>
              <Feather name="log-out" size={18} color={colors.destructive} />
              <Text style={[styles.menuText, { color: colors.destructive }]}>تسجيل الخروج</Text>
            </Pressable>
          )}
        </View>

        <Text style={[styles.versionText, { color: colors.mutedForeground }]}>
          تطبيق سينما v1.0.0 — مدعوم بـ TMDB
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
  sectionTitle: { fontSize: 12, fontWeight: "600", textAlign: "right", marginTop: 16, marginBottom: 6, letterSpacing: 0.5 },
  card: { borderRadius: 12, borderWidth: StyleSheet.hairlineWidth, overflow: "hidden" },
  statsCard: {
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
  },
  statItem: { flex: 1, alignItems: "center" },
  statValue: { fontSize: 28, fontWeight: "800" },
  statLabel: { fontSize: 12, marginTop: 2 },
  divider: { width: 1, height: 40 },
  serverItem: {
    flexDirection: "row-reverse",
    alignItems: "center",
    padding: 14,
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
  serverInfo: { flex: 1, flexDirection: "row-reverse", alignItems: "center", gap: 8 },
  serverName: { fontSize: 15, fontWeight: "500" },
  qualityBadge: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
  qualityText: { fontSize: 11, fontWeight: "700" },
  menuItem: {
    flexDirection: "row-reverse",
    alignItems: "center",
    padding: 14,
    gap: 12,
  },
  menuText: { fontSize: 15 },
  versionText: { fontSize: 12, textAlign: "center", marginTop: 24 },
});
