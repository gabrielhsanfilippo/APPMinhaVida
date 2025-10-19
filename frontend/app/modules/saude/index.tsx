import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../../../utils/colors';
import { useAuth } from '../../../contexts/AuthContext';
import ModuleHeader from '../../../components/ModuleHeader';

export default function SaudeIndex() {
  const router = useRouter();
  const { user } = useAuth();

  return (
    <View style={styles.container}>
      <ModuleHeader title="Minha Saúde" color="#FCBAD3" />

      <ScrollView style={styles.content}>
        <View style={styles.infoCard}>
          <Ionicons name="fitness" size={48} color="#FCBAD3" />
          <Text style={styles.infoTitle}>Módulo de Saúde</Text>
          <Text style={styles.infoDescription}>
            Aqui você poderá gerenciar a saúde de todos os membros da família, incluindo:
          </Text>
          <View style={styles.featuresList}>
            <Text style={styles.featureItem}>• Informações pessoais e medidas</Text>
            <Text style={styles.featureItem}>• Histórico de vacinas</Text>
            <Text style={styles.featureItem}>• Medicamentos recorrentes</Text>
            <Text style={styles.featureItem}>• Upload de exames</Text>
            <Text style={styles.featureItem}>• Gráficos de evolução</Text>
            <Text style={styles.featureItem}>• Fotos de progresso</Text>
          </View>
          <Text style={styles.developmentText}>🚧 Em desenvolvimento</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    flex: 1,
    padding: SPACING.md,
  },
  infoCard: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.xl,
    alignItems: 'center',
  },
  infoTitle: {
    fontSize: FONT_SIZES.xl,
    fontWeight: 'bold',
    color: COLORS.text,
    marginTop: SPACING.md,
    marginBottom: SPACING.md,
  },
  infoDescription: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: SPACING.md,
  },
  featuresList: {
    alignSelf: 'stretch',
    marginTop: SPACING.md,
  },
  featureItem: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  developmentText: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.warning,
    marginTop: SPACING.lg,
  },
});
