import { Colors } from '@/constants/Colors';
import { supabase } from '@/lib/supabase';
import { Ionicons } from '@expo/vector-icons';
import { Tabs, router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Platform, Text, View } from 'react-native';



export default function TabLayout() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    checkUser();
  }, []);

  async function checkUser() {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        router.replace('/(onboarding)/welcome');
      } else {
        setIsLoading(false);
      }
    } catch (e) {
      router.replace('/(onboarding)/welcome');
    }
  }

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' }}>
        <ActivityIndicator size="large" color={Colors.light.secondary} />
      </View>
    );
  }

  return (
    <>
      <StatusBar style="dark" />
      <Tabs
        screenOptions={{
          tabBarActiveTintColor: Colors.light.secondary, 
          tabBarInactiveTintColor: '#999',
          headerShown: true,
          tabBarStyle: {
            backgroundColor: '#fff',
            borderTopWidth: 1,
            borderTopColor: '#f0f0f0',
            height: Platform.OS === 'ios' ? 88 : 72, 
            paddingBottom: Platform.OS === 'ios' ? 28 : 12,
            paddingTop: 8,
          },
          tabBarLabelStyle: {
            fontFamily: 'Poppins-Regular',
            fontSize: 12,
            marginTop: -2,
          },
          headerTitleStyle: {
            fontFamily: 'Poppins-Bold',
            color: Colors.light.text,
          },
        }}
      >
         <Tabs.Screen
          name="home"
          options={{
            tabBarLabel: 'Home',
            headerTitle: () => (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Image 
                  source={require('@/assets/images/logo.png')} 
                  style={{ width: 30, height: 30, resizeMode: 'contain' }} 
                />
                <Text style={{ fontFamily: 'Poppins-Bold', fontSize: 20, color: '#1A1A1A' }}>
                  Appetaste
                </Text>
              </View>
            ),
            headerTitleAlign: 'center', 
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="home-outline" size={24} color={color} />
            ),
          }}
        />
        
        <Tabs.Screen
          name="saved"
          options={{
            title: 'Favorites',
            tabBarLabel: 'Saved',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="heart-outline" size={24} color={color} />
            ),
          }}
        />

        <Tabs.Screen
          name="search"
          options={{
            title: 'Discover',
            tabBarLabel: 'Search',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="search-outline" size={24} color={color} />
            ),
          }}
        />

        <Tabs.Screen
          name="profile"
          options={{
            title: 'My Profile',
            tabBarLabel: 'Profile',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="person-outline" size={24} color={color} />
            ),
          }}
        />
      </Tabs>
    </>
  );
}