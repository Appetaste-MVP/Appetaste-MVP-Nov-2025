import { Colors } from "@/constants/Colors";
import { Ionicons } from "@expo/vector-icons";
import * as Location from "expo-location";
import * as Notifications from "expo-notifications";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { moderateScale } from "react-native-size-matters";

export default function PermissionsScreen() {
  const [loading, setLoading] = useState(false);

  const handleContinue = async () => {
    setLoading(true);

    try {
      try {
        await Notifications.requestPermissionsAsync();
      } catch {}

      try {
        await Location.requestForegroundPermissionsAsync();
      } catch {}
    } catch {
    } finally {
      setLoading(false);
      router.push("/(auth)/login");
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <View style={styles.header}>
        <View style={styles.logoContainer}>
          <Image
            source={require("@/assets/images/logo.png")}
            style={styles.logo}
          />
        </View>
        <Text style={styles.subtitle}>
          We help you find the perfect street food match based on your unique
          taste.
        </Text>
      </View>

      <View style={styles.featuresList}>
        <View style={styles.featureItem}>
          <View style={styles.iconBox}>
            <Ionicons
              name="restaurant-outline"
              size={moderateScale(24)}
              color={Colors.light.secondary}
            />
          </View>
          <View style={styles.textBox}>
            <Text style={styles.featureTitle}>Menu-led discovery</Text>
            <Text style={styles.featureDesc}>
              Browse real menus from top markets.
            </Text>
          </View>
        </View>

        <View style={styles.featureItem}>
          <View style={styles.iconBox}>
            <Ionicons
              name="nutrition-outline"
              size={moderateScale(24)}
              color={Colors.light.secondary}
            />
          </View>
          <View style={styles.textBox}>
            <Text style={styles.featureTitle}>Dietary filters built-in</Text>
            <Text style={styles.featureDesc}>
              Gluten-Free, Crustaceans, Mustard and more.
            </Text>
          </View>
        </View>

        <View style={styles.featureItem}>
          <View style={styles.iconBox}>
            <Ionicons
              name="heart-outline"
              size={moderateScale(24)}
              color={Colors.light.secondary}
            />
          </View>
          <View style={styles.textBox}>
            <Text style={styles.featureTitle}>Taste-matched picks</Text>
            <Text style={styles.featureDesc}>
              Dishes scored by your flavor profile.
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.footer}>
        <Text style={styles.permissionNote}>
          We need your location and notifications to give you better results.
        </Text>

        <TouchableOpacity
          style={styles.button}
          onPress={handleContinue}
          disabled={loading}
        >
          <Text style={styles.buttonText}>
            {loading ? "Setting up..." : "Continue"}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    padding: moderateScale(30),
    justifyContent: "space-between",
  },
  header: {
    marginTop: moderateScale(20),
  },
  logoContainer: {
    alignItems: "center",
    marginBottom: moderateScale(20),
    marginTop: moderateScale(20),
  },
  logo: {
    width: moderateScale(70),
    height: moderateScale(70),
    resizeMode: "contain",
  },
  subtitle: {
    fontFamily: "Poppins-Regular",
    fontSize: moderateScale(14),
    color: "transparent",
    lineHeight: moderateScale(22),
    textAlign: "center",
  },
  featuresList: {
    justifyContent: "center",
    alignItems: "center",
    gap: moderateScale(40),
  },
  featureItem: {
    flexDirection: "row",
    alignItems: "center",
  },
  iconBox: {
    width: moderateScale(50),
    height: moderateScale(50),
    borderRadius: moderateScale(25),
    backgroundColor: "transparent",
    justifyContent: "center",
    alignItems: "center",
    marginRight: moderateScale(20),
  },
  textBox: {
    flex: 1,
  },
  featureTitle: {
    fontFamily: "Poppins-SemiBold",
    fontSize: moderateScale(18),
    color: "transparent",
  },
  featureDesc: {
    fontFamily: "Poppins-Regular",
    fontSize: moderateScale(14),
    color: Colors.light.textMuted,
  },
  footer: {
    marginBottom: moderateScale(30),
    alignItems: "center",
  },
  permissionNote: {
    fontFamily: "Poppins-Regular",
    fontSize: moderateScale(12),
    color: "transparent",
    marginBottom: moderateScale(15),
    textAlign: "center",
    paddingHorizontal: moderateScale(20),
  },
  button: {
    backgroundColor: Colors.light.secondary,
    height: moderateScale(56),
    borderRadius: moderateScale(28),
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "transparent",
    shadowOffset: { width: 0, height: moderateScale(4) },
    shadowOpacity: 0,
    shadowRadius: moderateScale(0),
    elevation: 0,
    width: "100%",
  },
  buttonText: {
    fontFamily: "Poppins-SemiBold",
    fontSize: moderateScale(18),
    color: Colors.light.primary,
  },
});
