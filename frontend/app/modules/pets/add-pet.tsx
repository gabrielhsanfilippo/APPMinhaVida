import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../../../utils/colors';
import { useAuth } from '../../../contexts/AuthContext';
import ModuleHeader from '../../../components/ModuleHeader';
import api from '../../../utils/api';

const SPECIES = [
  { id: 'dog', name: 'Cachorro', icon: 'paw' },
  { id: 'cat', name: 'Gato', icon: 'paw' },
  { id: 'bird', name: 'Pássaro', icon: 'leaf' },
  { id: 'reptile', name: 'Réptil', icon: 'bug' },
  { id: 'amphibian', name: 'Anfíbio', icon: 'water' },
];

export default function AddPet() {
  const router = useRouter();
  const { user } = useAuth();
  const [name, setName] = useState('');
  const [species, setSpecies] = useState('dog');
  const [breed, setBreed] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [weight, setWeight] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!name.trim() || !birthDate.trim()) {
      Alert.alert('Erro', 'Preencha nome e data de nascimento');
      return;
    }

    setLoading(true);
    try {
      const weightValue = parseFloat(weight);
      await api.post('/pets', {
        name: name.trim(),
        species,
        breed: breed.trim() || undefined,
        birth_date: birthDate.trim(),
        weight_history: weightValue ? [{ date: new Date().toISOString(), weight: weightValue }] : [],
        vaccines: [],
        vet_visits: [],
        medications: [],
        vet_contacts: [],
        gallery: [],
      });

      Alert.alert('Sucesso', 'Pet adicionado!');
      router.back();
    } catch (error) {
      console.error('Error adding pet:', error);
      Alert.alert('Erro', 'Não foi possível adicionar o pet');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ModuleHeader title="Adicionar Pet" color="#F38181" />

      <ScrollView style={styles.content}>
        <View style={styles.form}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Nome do Pet *</Text>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder="Ex: Rex, Mimi, Piu..."
              placeholderTextColor={COLORS.textSecondary}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Espécie *</Text>
            <View style={styles.speciesGrid}>
              {SPECIES.map((sp) => (
                <TouchableOpacity
                  key={sp.id}
                  style={[styles.speciesButton, species === sp.id && styles.speciesButtonActive]}
                  onPress={() => setSpecies(sp.id)}
                >
                  <Ionicons
                    name={sp.icon as any}
                    size={24}
                    color={species === sp.id ? COLORS.white : COLORS.text}
                  />
                  <Text style={[styles.speciesText, species === sp.id && styles.speciesTextActive]}>
                    {sp.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Raça</Text>
            <TextInput
              style={styles.input}
              value={breed}
              onChangeText={setBreed}
              placeholder="Ex: Labrador, Persa, Calopsita..."
              placeholderTextColor={COLORS.textSecondary}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Data de Nascimento *</Text>
            <TextInput
              style={styles.input}
              value={birthDate}
              onChangeText={setBirthDate}
              placeholder="AAAA-MM-DD (Ex: 2020-05-15)"
              placeholderTextColor={COLORS.textSecondary}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Peso Atual (kg)</Text>
            <TextInput
              style={styles.input}
              value={weight}
              onChangeText={setWeight}
              placeholder="Ex: 15.5"
              keyboardType="decimal-pad"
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
            <Text style={styles.submitButtonText}>{loading ? 'Adicionando...' : 'Adicionar Pet'}</Text>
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
  speciesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  speciesButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    backgroundColor: COLORS.white,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 2,
    borderColor: COLORS.border,
  },
  speciesButtonActive: {
    backgroundColor: '#F38181',
    borderColor: '#F38181',
  },
  speciesText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.text,
  },
  speciesTextActive: {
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
