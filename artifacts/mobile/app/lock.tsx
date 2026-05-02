import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";

import { useColors } from "@/hooks/useColors";
import { useApp } from "@/context/AppContext";

const VERIFY_URL = "https://api.jsonbin.io/v3/b/password";
const LOCAL_PASSWORD = "cinema2024";

export default function LockScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { setAuthenticated } = useApp();
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleUnlock = async () => {
    if (!password.trim()) {
      setError("الرجاء إدخال كلمة المرور");
      return;
    }
    setLoading(true);
    setError("");
    try {
      let serverPassword = LOCAL_PASSWORD;
      try {
        const res = await fetch(VERIFY_URL, {
          headers: { "X-Master-Key": "$2a$10$placeholder" },
          signal: AbortSignal.timeout(4000),
        });
        if (res.ok) {
          const data = await res.json();
          serverPassword = data?.record?.password ?? LOCAL_PASSWORD;
        }
      } catch {
        serverPassword = LOCAL_PASSWORD;
      }

      if (password.trim() === serverPassword) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        setAuthenticated(true);
        router.replace("/");
      } else {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        setError("كلمة المرور غير صحيحة");
        setPassword("");
      }
    } catch {
      setError("حدث خطأ، حاول مرة أخرى");
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient colors={["#0a0a0a", "#1a0000", "#0a0a0a"]} style={styles.container} locations={[0, 0.5, 1]}>
      <View style={[styles.content, { paddingTop: insets.top + 40, paddingBottom: insets.bottom + 40 }]}>
        <View style={styles.logoSection}>
          <View style={[styles.logoCircle, { backgroundColor: colors.primary + "22", borderColor: colors.primary + "44" }]}>
            <Feather name="film" size={40} color={colors.primary} />
          </View>
          <Text style={styles.appName}>سينما</Text>
          <Text style={styles.tagline}>مشاهدة لا تنتهي</Text>
        </View>

        <View style={styles.lockSection}>
          <View style={[styles.inputWrapper, { backgroundColor: "#1a1a1a", borderColor: error ? colors.destructive : "#333" }]}>
            <Pressable onPress={() => setShowPassword(!showPassword)} style={styles.eyeBtn}>
              <Feather name={showPassword ? "eye-off" : "eye"} size={18} color="#666" />
            </Pressable>
            <TextInput
              style={styles.input}
              placeholder="أدخل كلمة المرور"
              placeholderTextColor="#555"
              value={password}
              onChangeText={(t) => { setPassword(t); setError(""); }}
              secureTextEntry={!showPassword}
              textAlign="right"
              onSubmitEditing={handleUnlock}
              returnKeyType="done"
              autoFocus
            />
            <Feather name="lock" size={18} color="#666" />
          </View>

          {error ? (
            <Text style={[styles.errorText, { color: colors.destructive }]}>{error}</Text>
          ) : null}

          <Pressable
            style={({ pressed }) => [
              styles.unlockBtn,
              { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 },
            ]}
            onPress={handleUnlock}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <>
                <Feather name="unlock" size={18} color="#fff" />
                <Text style={styles.unlockBtnText}>دخول</Text>
              </>
            )}
          </Pressable>

          <Text style={styles.hint}>كلمة المرور الافتراضية: cinema2024</Text>
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { flex: 1, paddingHorizontal: 32, justifyContent: "space-between" },
  logoSection: { alignItems: "center", gap: 12 },
  logoCircle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  appName: { color: "#fff", fontSize: 36, fontWeight: "900", letterSpacing: 2 },
  tagline: { color: "#666", fontSize: 15 },
  lockSection: { gap: 14 },
  inputWrapper: {
    flexDirection: "row-reverse",
    alignItems: "center",
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderWidth: 1.5,
    gap: 12,
  },
  input: { flex: 1, color: "#fff", fontSize: 16, textAlign: "right" },
  eyeBtn: { padding: 2 },
  errorText: { fontSize: 13, textAlign: "center" },
  unlockBtn: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 15,
    borderRadius: 14,
  },
  unlockBtnText: { color: "#fff", fontSize: 16, fontWeight: "700" },
  hint: { color: "#444", fontSize: 12, textAlign: "center" },
});
