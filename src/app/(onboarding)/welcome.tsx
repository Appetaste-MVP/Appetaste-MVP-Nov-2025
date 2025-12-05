import { Colors } from "@/constants/Colors";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React from "react";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { moderateScale } from "react-native-size-matters";

export default function WelcomeScreen() {
  const handleGetStarted = () => {
    router.push("/(onboarding)/permissions");
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />

      <View style={styles.centerContent}>
        <View style={styles.logoPlaceholder}>
          <Image
            source={require("@/assets/images/logo.png")}
            style={styles.logo}
          />
        </View>
        <Text style={styles.companyName}>Appetaste</Text>
      </View>

      <View style={styles.footer}>
        <TouchableOpacity style={styles.button} onPress={handleGetStarted}>
          <Text style={styles.buttonText}>Get Started</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.primary,
    justifyContent: "space-between",
    padding: moderateScale(30),
  },
  centerContent: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  logoPlaceholder: {
    width: moderateScale(120),
    height: moderateScale(120),
    justifyContent: "center",
    alignItems: "center",
  },
  logo: {
    width: "100%",
    height: "100%",
    resizeMode: "contain",
  },
  companyName: {
    fontSize: moderateScale(28),
    letterSpacing: moderateScale(1),
    fontFamily: "Poppins-SemiBold",
  },
  footer: {
    width: "100%",
    marginBottom: moderateScale(20),
  },
  button: {
    backgroundColor: Colors.light.secondary,
    height: moderateScale(56),
    borderRadius: moderateScale(28),
    justifyContent: "center",
    alignItems: "center",
    shadowColor: Colors.light.secondary,
    shadowOffset: { width: 0, height: moderateScale(4) },
    shadowOpacity: 0.3,
    shadowRadius: moderateScale(8),
    elevation: 4,
  },
  buttonText: {
    color: "#fff",
    fontSize: moderateScale(18),
    fontFamily: "Poppins-SemiBold",
  },
});
