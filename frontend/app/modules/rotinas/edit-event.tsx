import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../../../utils/colors';
import { useAuth } from '../../../contexts/AuthContext';
import ModuleHeader from '../../../components/ModuleHeader';
import DatePickerInput from '../../../components/DatePickerInput';
import api from '../../../utils/api';

export default function EditEvent() {
  const router = useRouter();
  const { user } = useAuth();
  const params = useLocalSearchParams();
  const eventId = params.id as string;

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState<Date | null>(null);
  const [time, setTime] = useState<Date | null>(null);
  const [location, setLocation] = useState('');
  const [eventType, setEventType] = useState<'appointment' | 'birthday'>('appointment');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadEvent();
  }, []);

  const loadEvent = async () => {
    try {
      const response = await api.get('/events');
      const event = response.data.find((e: any) => e.id === eventId);
      if (event) {
        setTitle(event.title || '');
        setDescription(event.description || '');
        setLocation(event.location || '');
        setEventType(event.event_type || 'appointment');
        
        if (event.date) {
          setDate(new Date(event.date));
        }
        
        if (event.time) {
          const [hours, minutes] = event.time.split(':');
          const timeDate = new Date();
          timeDate.setHours(parseInt(hours), parseInt(minutes));
          setTime(timeDate);
        }
      }
    } catch (error) {
      console.error('Error loading event:', error);
      Alert.alert('Erro', 'Não foi possível carregar o evento');
    }
  };

  const handleSubmit = async () => {
    if (!title.trim() || !date) {
      Alert.alert('Erro', 'Preencha título e data');
      return;
    }

    setLoading(true);
    try {
      const dateStr = date.toISOString().split('T')[0];
      const timeStr = time ? `${time.getHours().toString().padStart(2, '0')}:${time.getMinutes().toString().padStart(2, '0')}` : undefined;

      await api.put(`/events/${eventId}`, {
        title: title.trim(),
        description: description.trim() || undefined,
        date: dateStr,
        time: timeStr,
        location: location.trim() || undefined,
        event_type: eventType,
        reminders: [],
      });

      Alert.alert('Sucesso', 'Evento atualizado');
      router.back();
    } catch (error) {
      console.error('Error updating event:', error);
      Alert.alert('Erro', 'Não foi possível atualizar o evento');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ModuleHeader title="Editar Evento" color="#4ECDC4" />

      <ScrollView style={styles.content}>
        <View style={styles.form}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Título *</Text>
            <TextInput
              style={styles.input}
              value={title}
              onChangeText={setTitle}
              placeholder="Ex: Reunião, Aniversário..."
              placeholderTextColor={COLORS.textSecondary}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Descrição</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={description}
              onChangeText={setDescription}
              placeholder="Detalhes do evento..."
              placeholderTextColor={COLORS.textSecondary}
              multiline
              numberOfLines={3}
            />
          </View>

          <View style={styles.typeSelector}>
            <TouchableOpacity
              style={[styles.typeButton, eventType === 'appointment' && styles.typeButtonActive]}
              onPress={() => setEventType('appointment')}
            >
              <Ionicons
                name="calendar"
                size={20}
                color={eventType === 'appointment' ? COLORS.white : COLORS.text}
              />
              <Text style={[styles.typeButtonText, eventType === 'appointment' && styles.typeButtonTextActive]}>
                Compromisso
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.typeButton, eventType === 'birthday' && styles.typeButtonActive]}
              onPress={() => setEventType('birthday')}
            >
              <Ionicons
                name="gift"
                size={20}
                color={eventType === 'birthday' ? COLORS.white : COLORS.text}
              />
              <Text style={[styles.typeButtonText, eventType === 'birthday' && styles.typeButtonTextActive]}>
                Aniversário
              </Text>
            </TouchableOpacity>
          </View>

          <DatePickerInput
            label="Data"
            value={date}
            onChange={setDate}
            mode="date"
            required
          />

          <DatePickerInput
            label="Hora"
            value={time}
            onChange={setTime}
            mode="time"
          />

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Local</Text>
            <TextInput
              style={styles.input}
              value={location}
              onChangeText={setLocation}
              placeholder="Ex: Escritório, Casa..."
              placeholderTextColor={COLORS.textSecondary}
            />
          </View>

          <TouchableOpacity
            style={[
              styles.submitButton,
              { backgroundColor: user?.accent_color || COLORS.primary },
              loading && styles.submitButtonDisabled,
            ]}
            onPress={handleSubmit}
            disabled={loading}
          >
            <Text style={styles.submitButtonText}>{loading ? 'Salvando...' : 'Salvar Alterações'}</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    flex: 1,
  },
  form: {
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
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  typeSelector: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginBottom: SPACING.lg,
  },
  typeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.xs,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.white,
    borderWidth: 2,
    borderColor: COLORS.border,
  },
  typeButtonActive: {
    backgroundColor: '#4ECDC4',
    borderColor: '#4ECDC4',
  },
  typeButtonText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.text,
  },
  typeButtonTextActive: {
    color: COLORS.white,
  },
  submitButton: {
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
    marginTop: SPACING.lg,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    color: COLORS.white,
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
  },
});
