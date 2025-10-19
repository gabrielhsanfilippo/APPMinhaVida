import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../../../utils/colors';
import { useAuth } from '../../../contexts/AuthContext';

export default function CasaIndex() {
  const router = useRouter();
  const { user } = useAuth();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Minha Casa</Text>
        <TouchableOpacity 
          onPress={() => router.push('/modules/casa/settings' as any)} 
          style={styles.settingsButton}
        >
          <Ionicons name="settings-outline" size={24} color={COLORS.text} />
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        <TouchableOpacity
          style={[styles.card, { backgroundColor: '#A8D5E2' }]}
          onPress={() => router.push('/modules/casa/stock' as any)}
        >
          <Ionicons name="cube" size={48} color={COLORS.white} />
          <Text style={styles.cardTitle}>Estoque</Text>
          <Text style={styles.cardDescription}>Gerencie os itens da sua casa</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.card, { backgroundColor: '#B4E7B7' }]}
          onPress={() => router.push('/modules/casa/shopping' as any)}
        >
          <Ionicons name="cart" size={48} color={COLORS.white} />
          <Text style={styles.cardTitle}>Lista de Compras</Text>
          <Text style={styles.cardDescription}>Itens para comprar</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    paddingTop: 60,
    backgroundColor: COLORS.white,
  },
  backButton: {
    marginRight: SPACING.md,
  },
  settingsButton: {
    padding: SPACING.xs,
  },
  title: {
    fontSize: FONT_SIZES.xxl,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  content: {
    flex: 1,
    padding: SPACING.md,
  },
  card: {
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.xl,
    marginBottom: SPACING.md,
    alignItems: 'center',
  },
  cardTitle: {
    fontSize: FONT_SIZES.xl,
    fontWeight: 'bold',
    color: COLORS.white,
    marginTop: SPACING.md,
  },
  cardDescription: {
    fontSize: FONT_SIZES.md,
    color: COLORS.white,
    marginTop: SPACING.xs,
    opacity: 0.9,
  },
});
