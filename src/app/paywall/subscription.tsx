import { Colors } from '@/constants/Colors';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { moderateScale } from 'react-native-size-matters';

export default function SubscriptionScreen() {
  const [loading, setLoading] = useState(false);

  const handleStartTrial = () => {
    setLoading(true);
    // will setup the stripe paymebt here
    setTimeout(() => {
      setLoading(false);
      Alert.alert(
        "Trial Started!", 
        "Welcome to Appetaste Premium.",
        [{ text: "OK", onPress: () => router.replace('/(tabs)/home') }]
      );
    }, 1000);
  };

  const handleContinueFree = () => {
    router.replace('/(tabs)/home');
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        
        <View style={styles.header}>
          <Text style={styles.title}>Unlock Your Perfect Food Matches</Text>
          <Text style={styles.subtitle}>
            Get the most out of your taste profile.
          </Text>
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.planName}>Free Plan</Text>
            <Ionicons name="gift-outline" size={moderateScale(24)} color="#666" />
          </View>
          
          <View style={styles.featureList}>
            <FeatureItem text="15 dish views per day" />
            <FeatureItem text="Save up to 5 dishes" />
            <FeatureItem text="Basic filters" />
          </View>
        </View>

        <View style={[styles.card, styles.premiumCard]}>
          <View style={styles.cardHeader}>
            <Text style={[styles.planName, { color: Colors.light.secondary }]}>
              Premium
            </Text>
            <Ionicons name="star" size={moderateScale(24)} color={Colors.light.secondary} />
          </View>

          <View style={styles.featureList}>
            <FeatureItem text="Unlimited dish views" highlight />
            <FeatureItem text="Unlimited saves" highlight />
            <FeatureItem text="All filters (Mood, Diet)" highlight />
            <FeatureItem text="No ads" highlight />
          </View>

          <TouchableOpacity 
            style={styles.trialButton}
            onPress={handleStartTrial}
            disabled={loading}
          >
            <Text style={styles.trialButtonText}>
              {loading ? 'Processing...' : 'Start 14-Day Free Trial'}
            </Text>
          </TouchableOpacity>

          <Text style={styles.termsText}>
            Then £4.99/month. Cancel anytime.
          </Text>
        </View>

        <TouchableOpacity onPress={handleContinueFree} style={styles.footerLink}>
          <Text style={styles.linkText}>Continue with Free</Text>
        </TouchableOpacity>

      </ScrollView>
    </View>
  );
}

function FeatureItem({ text, highlight = false }: { text: string, highlight?: boolean }) {
  return (
    <View style={styles.featureItem}>
      <Ionicons 
        name="checkmark-circle-outline" 
        size={moderateScale(20)} 
        color={highlight ? Colors.light.secondary : '#999'} 
      />
      <Text style={[styles.featureText, highlight && styles.featureTextBold]}>
        {text}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  scrollContent: {
    padding: moderateScale(24),
    paddingTop: moderateScale(60),
    paddingBottom: moderateScale(40),
  },
  header: {
    marginBottom: moderateScale(30),
    alignItems: 'center',
  },
  title: {
    fontFamily: 'Poppins-Bold',
    fontSize: moderateScale(22), 
    color: '#1A1A1A',
    textAlign: 'center',
    marginBottom: moderateScale(8),
  },
  subtitle: {
    fontFamily: 'Poppins-Regular',
    fontSize: moderateScale(14),
    color: '#666',
    textAlign: 'center',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: moderateScale(16),
    padding: moderateScale(24),
    marginBottom: moderateScale(20),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#eee',
  },
  premiumCard: {
    borderColor: Colors.light.secondary,
    borderWidth: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: moderateScale(16),
  },
  planName: {
    fontFamily: 'Poppins-Bold',
    fontSize: moderateScale(18),
    color: '#333',
  },
  featureList: {
    gap: moderateScale(10),
    marginBottom: moderateScale(20),
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: moderateScale(10),
  },
  featureText: {
    fontFamily: 'Poppins-Regular',
    fontSize: moderateScale(14),
    color: '#666',
  },
  featureTextBold: {
    color: '#333',
    fontFamily: 'Poppins-SemiBold',
  },
  trialButton: {
    backgroundColor: '#1A1A1A',
    height: moderateScale(50),
    borderRadius: moderateScale(25),
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: moderateScale(5),
  },
  trialButtonText: {
    fontFamily: 'Poppins-SemiBold',
    color: '#fff',
    fontSize: moderateScale(15),
  },
  termsText: {
    fontFamily: 'Poppins-Regular',
    fontSize: moderateScale(11),
    color: '#888',
    textAlign: 'center',
    marginTop: moderateScale(12),
  },
  footerLink: {
    alignItems: 'center',
    marginTop: moderateScale(10),
    padding: moderateScale(10),
  },
  linkText: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: moderateScale(15),
    color: '#666',
    textDecorationLine: 'underline',
  },
});