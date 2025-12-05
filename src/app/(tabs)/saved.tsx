import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

export default function SavedScreen() {
  return (
    <View style={styles.container}>
      <View style={styles.iconContainer}>
        <Ionicons name="heart" size={60} color="#DDD" />
      </View>
      <Text style={styles.text}>No Saved Dishes Yet</Text>
      <Text style={styles.subText}>
        When you like a dish, it will appear here.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  iconContainer: {
    marginBottom: 20,
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#FAFAFA',
    justifyContent: 'center',
    alignItems: 'center',
  },
  text: {
    fontFamily: 'Poppins-Bold',
    fontSize: 20,
    color: '#333',
  },
  subText: {
    fontFamily: 'Poppins-Regular',
    fontSize: 14,
    color: '#999',
    marginTop: 8,
  }
});