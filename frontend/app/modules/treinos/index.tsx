import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../../../utils/colors';
import { useAuth } from '../../../contexts/AuthContext';
import ModuleHeader from '../../../components/ModuleHeader';
import api from '../../../utils/api';

const DAYS_OF_WEEK = [
  { id: 'monday', name: 'Segunda', short: 'SEG' },
  { id: 'tuesday', name: 'Terça', short: 'TER' },
  { id: 'wednesday', name: 'Quarta', short: 'QUA' },
  { id: 'thursday', name: 'Quinta', short: 'QUI' },
  { id: 'friday', name: 'Sexta', short: 'SEX' },
  { id: 'saturday', name: 'Sábado', short: 'SAB' },
  { id: 'sunday', name: 'Domingo', short: 'DOM' },
];

export default function TreinosIndex() {
  const router = useRouter();
  const { user } = useAuth();
  const [workouts, setWorkouts] = useState<any[]>([]);

  useEffect(() => {
    loadWorkouts();
  }, []);

  const loadWorkouts = async () => {
    try {
      const response = await api.get('/workouts');
      setWorkouts(response.data);
    } catch (error) {
      console.error('Error loading workouts:', error);
    }
  };

  const getWorkoutForDay = (day: string) => {
    return workouts.find((w) => w.day_of_week === day);
  };

  return (
    <View style={styles.container}>
      <ModuleHeader title="Meus Treinos" color="#95E1D3" />

      <ScrollView style={styles.content}>
        <View style={styles.weekGrid}>
          {DAYS_OF_WEEK.map((day) => {
            const workout = getWorkoutForDay(day.id);
            const hasWorkout = workout && workout.exercises && workout.exercises.length > 0;

            return (
              <TouchableOpacity
                key={day.id}
                style={[styles.dayCard, hasWorkout && styles.dayCardActive]}
                onPress={() => router.push(`/modules/treinos/workout-day?day=${day.id}&dayName=${day.name}` as any)}
              >
                <Text style={[styles.dayShort, hasWorkout && styles.dayShortActive]}>{day.short}</Text>
                <Text style={[styles.dayName, hasWorkout && styles.dayNameActive]}>{day.name}</Text>
                {hasWorkout && (
                  <View style={styles.exerciseCount}>
                    <Ionicons name="barbell" size={16} color={COLORS.white} />
                    <Text style={styles.exerciseCountText}>{workout.exercises.length}</Text>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.infoCard}>
          <Ionicons name="information-circle" size={24} color={COLORS.primary} />
          <View style={styles.infoText}>
            <Text style={styles.infoTitle}>Funcionalidade em desenvolvimento</Text>
            <Text style={styles.infoDescription}>
              Em breve você poderá criar treinos detalhados para cada dia da semana, adicionar exercícios por grupo muscular e acompanhar sua evolução!
            </Text>
          </View>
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
  weekGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
    marginBottom: SPACING.lg,
  },
  dayCard: {
    width: '47%',
    aspectRatio: 1,
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: COLORS.border,
  },
  dayCardActive: {
    backgroundColor: '#95E1D3',
    borderColor: '#95E1D3',
  },
  dayShort: {
    fontSize: FONT_SIZES.xl,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  dayShortActive: {
    color: COLORS.white,
  },
  dayName: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  dayNameActive: {
    color: COLORS.white,
  },
  exerciseCount: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    marginTop: SPACING.sm,
    backgroundColor: 'rgba(255,255,255,0.3)',
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    borderRadius: BORDER_RADIUS.sm,
  },
  exerciseCountText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.white,
  },
  infoCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    gap: SPACING.md,
  },
  infoText: {
    flex: 1,
  },
  infoTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  infoDescription: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
});
