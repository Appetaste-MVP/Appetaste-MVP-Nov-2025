import { Colors } from '@/constants/Colors';
import { supabase } from '@/lib/supabase';
import Slider from '@react-native-community/slider';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { moderateScale } from 'react-native-size-matters';

const ALLERGENS_LIST = [
  "Milk", "Eggs", "Gluten", "Peanuts", "Tree Nuts", 
  "Soy", "Fish", "Crustaceans", "Molluscs", "Celery", 
  "Mustard", "Sesame", "Sulphites", "Lupin"
];

const TASTE_LABELS = {
  sweet: [
    { range: [0, 10], label: "No Sweet" },
    { range: [11, 30], label: "Light Sweet" },
    { range: [31, 60], label: "Moderate Sweet" },
    { range: [61, 85], label: "Very Sweet" },
    { range: [86, 100], label: "Extremely Sweet" }
  ],
  salty: [
    { range: [0, 10], label: "No Salt" },
    { range: [11, 30], label: "Light Salt" },
    { range: [31, 60], label: "Moderate Salt" },
    { range: [61, 85], label: "Very Salty" },
    { range: [86, 100], label: "Extremely Salty" }
  ],
  savoury: [
    { range: [0, 10], label: "No Savoury" },
    { range: [11, 30], label: "Light Savoury" },
    { range: [31, 60], label: "Moderate Savoury" },
    { range: [61, 85], label: "Very Savoury" },
    { range: [86, 100], label: "Extremely Savoury" }
  ],
  bitter: [
    { range: [0, 10], label: "No Bitter" },
    { range: [11, 30], label: "Light Bitter" },
    { range: [31, 60], label: "Moderate Bitter" },
    { range: [61, 85], label: "Very Bitter" },
    { range: [86, 100], label: "Extremely Bitter" }
  ],
  sour: [
    { range: [0, 10], label: "No Sour" },
    { range: [11, 30], label: "Light Sour" },
    { range: [31, 60], label: "Moderate Sour" },
    { range: [61, 85], label: "Very Sour" },
    { range: [86, 100], label: "Extremely Sour" }
  ],
  spice: [
    { range: [0, 0], label: "No Spice" },
    { range: [1, 20], label: "Mild Heat" },
    { range: [21, 50], label: "Medium Spice" },
    { range: [51, 80], label: "Spicy" },
    { range: [81, 100], label: "Extremely Spicy" }
  ]
};

export default function TasteProfileScreen() {
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const params = useLocalSearchParams();
  const isEditing = params.from === 'profile';
  const [tastes, setTastes] = useState({
    sweet: 50,
    salty: 50,
    savoury: 50,
    bitter: 50,
    sour: 50,
    spice: 0,
  });

  const [selectedAllergens, setSelectedAllergens] = useState<string[]>([]);

  useEffect(() => {
    if (isEditing) {
      fetchExistingPreferences();
    } else {
      setInitialLoading(false);
    }
  }, []);

  async function fetchExistingPreferences() {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { data } = await supabase
        .from('user_preferences')
        .select('*')
        .eq('user_id', user.id)
        .single();
      
      if (data) {
        setTastes({
          sweet: data.sweet_level ?? 50,
          salty: data.salty_level ?? 50,
          savoury: data.savoury_level ?? 50,
          bitter: data.bitter_level ?? 50,
          sour: data.sour_level ?? 50,
          spice: data.spice_level ?? 0,
        });
        setSelectedAllergens(data.allergens || []);
      }
    }
    setInitialLoading(false);
  }

  const toggleAllergen = (item: string) => {
    if (selectedAllergens.includes(item)) {
      setSelectedAllergens(prev => prev.filter(i => i !== item));
    } else {
      setSelectedAllergens(prev => [...prev, item]);
    }
  };

  const handleSliderChange = (key: keyof typeof tastes, value: number) => {
    setTastes(prev => ({ ...prev, [key]: Math.round(value) }));
  };

  const getTasteLabel = (tasteKey: keyof typeof tastes, value: number): string => {
    const labels = TASTE_LABELS[tasteKey];
    for (const { range, label } of labels) {
      if (value >= range[0] && value <= range[1]) {
        return label;
      }
    }
    return "Moderate";
  };

  async function savePreferences() {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      Alert.alert("Error", "No user found.");
      router.replace('/(auth)/login');
      return;
    }

    const { error } = await supabase
      .from('user_preferences')
      .upsert({
        user_id: user.id,
        sweet_level: tastes.sweet,
        salty_level: tastes.salty,
        savoury_level: tastes.savoury,
        bitter_level: tastes.bitter,
        sour_level: tastes.sour,
        spice_level: tastes.spice,
        allergens: selectedAllergens,
        updated_at: new Date(),
      });

    if (error) {
      Alert.alert('Error Saving', error.message);
    } else {
      if (isEditing) {
        router.back(); 
      } else {
        router.replace('/paywall/subscription'); 
      }
    }
    setLoading(false);
  }

  if (initialLoading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator color={Colors.light.secondary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      
      <View style={styles.header}>
        <Text style={styles.title}>Your Taste Fingerprint</Text>
        <Text style={styles.subtitle}>
          Set your preferences to help us find your perfect meal.
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {Object.entries(tastes).map(([key, value]) => (
          <View key={key} style={styles.sliderCard}>
            <View style={styles.labelRow}>
              <Text style={styles.label}>
                {key.charAt(0).toUpperCase() + key.slice(1)}
              </Text>
              <Text style={styles.valueText}>
                {getTasteLabel(key as keyof typeof tastes, value)}
              </Text>
            </View>
            <Slider
              style={styles.slider}
              minimumValue={0}
              maximumValue={100}
              step={1}
              minimumTrackTintColor={Colors.light.secondary}
              maximumTrackTintColor="#E0E0E0"
              thumbTintColor={Colors.light.secondary}
              value={value}
              onValueChange={(val) => handleSliderChange(key as any, val)}
            />
          </View>
        ))}

        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>Allergens & Diet</Text>
          <Text style={styles.sectionSubtitle}>Select any you need to AVOID:</Text>
          <View style={styles.chipContainer}>
            {ALLERGENS_LIST.map((item) => {
              const isSelected = selectedAllergens.includes(item);
              return (
                <TouchableOpacity
                  key={item}
                  style={[styles.chip, isSelected && styles.chipSelected]}
                  onPress={() => toggleAllergen(item)}
                >
                  <Text style={[styles.chipText, isSelected && styles.chipTextSelected]}>
                    {item}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity style={styles.button} onPress={savePreferences} disabled={loading}>
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>
              {isEditing ? 'Update Profile' : 'Save Profile'}
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: {
    paddingHorizontal: moderateScale(20),
    paddingTop: moderateScale(60),
    paddingBottom: moderateScale(15),
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#f5f5f5',
  },
  title: {
    fontFamily: 'Poppins-Bold',
    fontSize: moderateScale(20),
    color: '#1A1A1A',
    marginBottom: moderateScale(4),
  },
  subtitle: {
    fontFamily: 'Poppins-Regular',
    fontSize: moderateScale(13),
    color: '#666',
  },
  scrollContent: { padding: moderateScale(20), paddingBottom: moderateScale(40) },
  sliderCard: {
    backgroundColor: '#FAFAFA',
    borderRadius: moderateScale(12),
    padding: moderateScale(12),
    marginBottom: moderateScale(16),
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  labelRow: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center',
    marginBottom: moderateScale(6) 
  },
  label: { 
    fontFamily: 'Poppins-SemiBold', 
    fontSize: moderateScale(16), 
    color: '#333' 
  },
  valueText: { 
    fontFamily: 'Poppins-SemiBold', 
    fontSize: moderateScale(10), 
    color: Colors.light.secondary,
    textAlign: 'right',
    flexShrink: 1,
    flexWrap: 'wrap',
    maxWidth: '50%',
  },
  percentageText: {
    fontFamily: 'Poppins-Regular',
    fontSize: moderateScale(11),
    color: '#999',
    textAlign: 'center',
    marginTop: moderateScale(4),
  },
  slider: { width: '100%', height: moderateScale(20) },
  
  sectionContainer: { marginTop: moderateScale(20), marginBottom: moderateScale(20) },
  sectionTitle: {
    fontFamily: 'Poppins-Bold',
    fontSize: moderateScale(18),
    color: '#1A1A1A',
    marginBottom: moderateScale(4),
  },
  sectionSubtitle: {
    fontFamily: 'Poppins-Regular',
    fontSize: moderateScale(13),
    color: '#666',
    marginBottom: moderateScale(12),
  },
  chipContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: moderateScale(8) },
  chip: {
    paddingHorizontal: moderateScale(16),
    paddingVertical: moderateScale(8),
    borderRadius: moderateScale(20),
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  chipSelected: { backgroundColor: Colors.light.secondary, borderColor: Colors.light.secondary },
  chipText: { fontFamily: 'Poppins-Regular', fontSize: moderateScale(13), color: '#666' },
  chipTextSelected: { color: '#fff', fontFamily: 'Poppins-SemiBold' },
  footer: { padding: moderateScale(20), borderTopWidth: 1, borderTopColor: '#f0f0f0', backgroundColor: '#fff' },
  button: {
    backgroundColor: Colors.light.secondary,
    height: moderateScale(50),
    borderRadius: moderateScale(25),
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: Colors.light.secondary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 3,
  },
  buttonText: { fontFamily: 'Poppins-SemiBold', color: '#fff', fontSize: moderateScale(16) },
});