import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, TextInput, Modal } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../../../utils/colors';
import { useAuth } from '../../../contexts/AuthContext';
import ModuleHeader from '../../../components/ModuleHeader';
import api from '../../../utils/api';

const WORKOUT_COLOR = '#95E1D3';

const MUSCLE_GROUPS = [
  'Peito', 'Costas', 'Ombros', 'Bíceps', 'Tríceps', 'Pernas', 'Abdômen', 'Cardio'
];

export default function WorkoutDay() {
  const router = useRouter();
  const { user } = useAuth();
  const params = useLocalSearchParams();
  const day = params.day as string;
  const dayName = params.dayName as string;

  const [workout, setWorkout] = useState<any>(null);
  const [isTraining, setIsTraining] = useState(false);
  const [showAddExercise, setShowAddExercise] = useState(false);
  const [exerciseName, setExerciseName] = useState('');
  const [selectedMuscle, setSelectedMuscle] = useState('Peito');
  const [sets, setSets] = useState('3');
  const [reps, setReps] = useState('12');

  useEffect(() => {
    loadWorkout();
  }, []);

  const loadWorkout = async () => {
    try {
      const response = await api.get('/workouts');
      const dayWorkout = response.data.find((w: any) => w.day_of_week === day);
      setWorkout(dayWorkout);
    } catch (error) {
      console.error('Error loading workout:', error);
    }
  };

  const addExercise = async () => {
    if (!exerciseName.trim()) {
      Alert.alert('Erro', 'Digite o nome do exercício');
      return;
    }

    try {
      const exercises = workout?.exercises || [];
      const newExercise = {
        name: exerciseName.trim(),
        muscle_group: selectedMuscle,
        sets: parseInt(sets) || 3,
        reps: parseInt(reps) || 12,
        completed: false,
      };

      if (workout) {
        await api.put(`/workouts/${workout.id}`, {
          exercises: [...exercises, newExercise],
        });
      } else {
        await api.post('/workouts', {
          day_of_week: day,
          exercises: [newExercise],
        });
      }

      setExerciseName('');
      setSets('3');
      setReps('12');
      setShowAddExercise(false);
      await loadWorkout();
      Alert.alert('Sucesso', 'Exercício adicionado!');
    } catch (error) {
      console.error('Error adding exercise:', error);
      Alert.alert('Erro', 'Não foi possível adicionar o exercício');
    }
  };

  const toggleExerciseComplete = async (index: number) => {
    if (!workout) return;

    try {
      const updatedExercises = [...workout.exercises];
      updatedExercises[index] = {
        ...updatedExercises[index],
        completed: !updatedExercises[index].completed,
      };

      await api.put(`/workouts/${workout.id}`, {
        exercises: updatedExercises,
      });

      await loadWorkout();
    } catch (error) {
      console.error('Error updating exercise:', error);
    }
  };

  const startWorkout = () => {
    setIsTraining(true);
    Alert.alert('Treino Iniciado!', 'Bom treino! 💪');
  };

  const stopWorkout = () => {
    Alert.alert(
      'Parar Treino',
      'Deseja realmente parar o treino?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Parar',
          style: 'destructive',
          onPress: () => {
            setIsTraining(false);
            Alert.alert('Treino Parado', 'Ótimo trabalho! 🎉');
          },
        },
      ]
    );
  };

  const deleteExercise = async (index: number) => {
    if (!workout) return;

    Alert.alert(
      'Confirmar',
      'Deseja excluir este exercício?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            try {
              const updatedExercises = workout.exercises.filter((_: any, i: number) => i !== index);
              await api.put(`/workouts/${workout.id}`, {
                exercises: updatedExercises,
              });
              await loadWorkout();
              Alert.alert('Sucesso', 'Exercício excluído');
            } catch (error) {
              console.error('Error deleting exercise:', error);
              Alert.alert('Erro', 'Não foi possível excluir');
            }
          },
        },
      ]
    );
  };

  const exercises = workout?.exercises || [];
  const completedCount = exercises.filter((e: any) => e.completed).length;

  return (
    <View style={styles.container}>
      <ModuleHeader title={`Treino - ${dayName}`} color={WORKOUT_COLOR} />

      <ScrollView style={styles.content}>
        {/* Training Status */}
        {isTraining && (
          <View style={styles.trainingBanner}>
            <View style={styles.trainingInfo}>
              <Ionicons name="fitness" size={24} color={COLORS.white} />
              <Text style={styles.trainingText}>Treino em andamento!</Text>
            </View>
            <TouchableOpacity style={styles.stopButton} onPress={stopWorkout}>
              <Text style={styles.stopButtonText}>Parar</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Progress */}
        {exercises.length > 0 && (
          <View style={styles.progressCard}>
            <Text style={styles.progressText}>
              Progresso: {completedCount}/{exercises.length} exercícios
            </Text>
            <View style={styles.progressBar}>
              <View
                style={[
                  styles.progressFill,
                  { width: `${(completedCount / exercises.length) * 100}%` },
                ]}
              />
            </View>
          </View>
        )}

        {/* Exercises */}
        {exercises.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="barbell-outline" size={64} color={COLORS.textSecondary} />
            <Text style={styles.emptyText}>Nenhum exercício</Text>
            <Text style={styles.emptySubtext}>Adicione exercícios para este dia</Text>
          </View>
        ) : (
          exercises.map((exercise: any, index: number) => (
            <View
              key={index}
              style={[
                styles.exerciseCard,
                exercise.completed && styles.exerciseCardCompleted,
              ]}
            >
              <TouchableOpacity
                style={styles.exerciseMain}
                onPress={() => toggleExerciseComplete(index)}
              >
                <View style={styles.checkbox}>
                  {exercise.completed ? (
                    <Ionicons name="checkmark-circle" size={24} color={COLORS.success} />
                  ) : (
                    <Ionicons name="ellipse-outline" size={24} color={COLORS.border} />
                  )}
                </View>
                <View style={styles.exerciseInfo}>
                  <Text style={[styles.exerciseName, exercise.completed && styles.completedText]}>
                    {exercise.name}
                  </Text>
                  <Text style={styles.exerciseDetails}>
                    {exercise.muscle_group} • {exercise.sets}x{exercise.reps}
                  </Text>
                </View>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => deleteExercise(index)}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Ionicons name="trash-outline" size={20} color={COLORS.danger} />
              </TouchableOpacity>
            </View>
          ))
        )}
      </ScrollView>

      {/* Action Buttons */}
      <View style={styles.actionBar}>
        {!isTraining ? (
          <>
            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: WORKOUT_COLOR, flex: 2 }]}
              onPress={startWorkout}
              disabled={exercises.length === 0}
            >
              <Ionicons name="play" size={20} color={COLORS.white} />
              <Text style={styles.actionButtonText}>Iniciar Treino</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: COLORS.primary, flex: 1 }]}
              onPress={() => setShowAddExercise(true)}
            >
              <Ionicons name="add" size={20} color={COLORS.white} />
            </TouchableOpacity>
          </>
        ) : (
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: COLORS.danger }]}
            onPress={stopWorkout}
          >
            <Ionicons name="stop" size={20} color={COLORS.white} />
            <Text style={styles.actionButtonText}>Parar Treino</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Add Exercise Modal */}
      <Modal visible={showAddExercise} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Adicionar Exercício</Text>
              <TouchableOpacity onPress={() => setShowAddExercise(false)}>
                <Ionicons name="close" size={24} color={COLORS.text} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalForm}>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Nome do Exercício *</Text>
                <TextInput
                  style={styles.input}
                  value={exerciseName}
                  onChangeText={setExerciseName}
                  placeholder="Ex: Supino reto, Agachamento..."
                  placeholderTextColor={COLORS.textSecondary}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Grupo Muscular *</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.muscleScroll}>
                  {MUSCLE_GROUPS.map((muscle) => (
                    <TouchableOpacity
                      key={muscle}
                      style={[
                        styles.muscleChip,
                        selectedMuscle === muscle && styles.muscleChipActive,
                      ]}
                      onPress={() => setSelectedMuscle(muscle)}
                    >
                      <Text
                        style={[
                          styles.muscleChipText,
                          selectedMuscle === muscle && styles.muscleChipTextActive,
                        ]}
                      >
                        {muscle}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>

              <View style={styles.row}>
                <View style={[styles.inputGroup, { flex: 1 }]}>
                  <Text style={styles.label}>Séries *</Text>
                  <TextInput
                    style={styles.input}
                    value={sets}
                    onChangeText={setSets}
                    keyboardType="numeric"
                    placeholder="3"
                    placeholderTextColor={COLORS.textSecondary}
                  />
                </View>
                <View style={[styles.inputGroup, { flex: 1 }]}>
                  <Text style={styles.label}>Repetições *</Text>
                  <TextInput
                    style={styles.input}
                    value={reps}
                    onChangeText={setReps}
                    keyboardType="numeric"
                    placeholder="12"
                    placeholderTextColor={COLORS.textSecondary}
                  />
                </View>
              </View>

              <TouchableOpacity
                style={[styles.submitButton, { backgroundColor: WORKOUT_COLOR }]}
                onPress={addExercise}
              >
                <Text style={styles.submitButtonText}>Adicionar Exercício</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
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
  trainingBanner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: WORKOUT_COLOR,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    marginBottom: SPACING.md,
  },
  trainingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  trainingText: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.white,
  },
  stopButton: {
    backgroundColor: COLORS.danger,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.md,
  },
  stopButtonText: {
    color: COLORS.white,
    fontWeight: '600',
  },
  progressCard: {
    backgroundColor: COLORS.white,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    marginBottom: SPACING.md,
  },
  progressText: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  progressBar: {
    height: 8,
    backgroundColor: COLORS.background,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: WORKOUT_COLOR,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.xl * 2,
  },
  emptyText: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.text,
    marginTop: SPACING.md,
  },
  emptySubtext: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  exerciseCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    gap: SPACING.md,
  },
  exerciseCardCompleted: {
    opacity: 0.6,
  },
  exerciseMain: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  checkbox: {
    padding: SPACING.xs,
  },
  exerciseInfo: {
    flex: 1,
  },
  exerciseName: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
  },
  completedText: {
    textDecorationLine: 'line-through',
    color: COLORS.textSecondary,
  },
  exerciseDetails: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  actionBar: {
    flexDirection: 'row',
    padding: SPACING.md,
    gap: SPACING.md,
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.xs,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
  },
  actionButtonText: {
    color: COLORS.white,
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: BORDER_RADIUS.lg,
    borderTopRightRadius: BORDER_RADIUS.lg,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  modalTitle: {
    fontSize: FONT_SIZES.xl,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  modalForm: {
    padding: SPACING.md,
  },
  inputGroup: {
    marginBottom: SPACING.lg,
  },
  label: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  input: {
    backgroundColor: COLORS.background,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  muscleScroll: {
    flexDirection: 'row',
  },
  muscleChip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginRight: SPACING.sm,
  },
  muscleChipActive: {
    backgroundColor: WORKOUT_COLOR,
    borderColor: WORKOUT_COLOR,
  },
  muscleChipText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.text,
  },
  muscleChipTextActive: {
    color: COLORS.white,
  },
  row: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  submitButton: {
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
    marginTop: SPACING.md,
  },
  submitButtonText: {
    color: COLORS.white,
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
  },
});
