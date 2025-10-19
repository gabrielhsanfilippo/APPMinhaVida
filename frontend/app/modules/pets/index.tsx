import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../../../utils/colors';
import { useAuth } from '../../../contexts/AuthContext';
import ModuleHeader from '../../../components/ModuleHeader';
import api from '../../../utils/api';

export default function PetsIndex() {
  const router = useRouter();
  const { user } = useAuth();
  const [pets, setPets] = useState<any[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadPets();
  }, []);

  const loadPets = async () => {
    try {
      const response = await api.get('/pets');
      setPets(response.data);
    } catch (error) {
      console.error('Error loading pets:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadPets();
    setRefreshing(false);
  };

  const getSpeciesIcon = (species: string) => {
    const icons: any = {
      dog: 'paw',
      cat: 'paw',
      bird: 'leaf',
      reptile: 'bug',
      amphibian: 'water',
    };
    return icons[species] || 'paw';
  };

  const getSpeciesName = (species: string) => {
    const names: any = {
      dog: 'Cachorro',
      cat: 'Gato',
      bird: 'Pássaro',
      reptile: 'Réptil',
      amphibian: 'Anfíbio',
    };
    return names[species] || species;
  };

  return (
    <View style={styles.container}>
      <ModuleHeader title="Meus Pets" color="#F38181" />

      <ScrollView
        style={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {pets.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="paw-outline" size={64} color={COLORS.textSecondary} />
            <Text style={styles.emptyText}>Nenhum pet cadastrado</Text>
            <Text style={styles.emptySubtext}>Adicione seu primeiro pet</Text>
          </View>
        ) : (
          pets.map((pet) => (
            <TouchableOpacity
              key={pet.id}
              style={styles.petCard}
              onPress={() => alert(`Detalhes de ${pet.name} - Em desenvolvimento`)}
            >
              <View style={styles.petAvatar}>
                {pet.photo ? (
                  <Image source={{ uri: pet.photo }} style={styles.petPhoto} />
                ) : (
                  <Ionicons name={getSpeciesIcon(pet.species)} size={32} color={COLORS.white} />
                )}
              </View>
              <View style={styles.petInfo}>
                <Text style={styles.petName}>{pet.name}</Text>
                <Text style={styles.petSpecies}>{getSpeciesName(pet.species)}</Text>
                {pet.breed && <Text style={styles.petBreed}>Raça: {pet.breed}</Text>}
              </View>
              <Ionicons name="chevron-forward" size={24} color={COLORS.textSecondary} />
            </TouchableOpacity>
          ))
        )}
      </ScrollView>

      <TouchableOpacity
        style={[styles.fab, { backgroundColor: user?.accent_color || COLORS.primary }]}
        onPress={() => router.push('/modules/pets/add-pet' as any)}
      >
        <Ionicons name="add" size={32} color={COLORS.white} />
      </TouchableOpacity>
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
  petCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    gap: SPACING.md,
  },
  petAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#F38181',
    justifyContent: 'center',
    alignItems: 'center',
  },
  petPhoto: {
    width: 60,
    height: 60,
    borderRadius: 30,
  },
  petInfo: {
    flex: 1,
  },
  petName: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.text,
  },
  petSpecies: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  petBreed: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  fab: {
    position: 'absolute',
    right: SPACING.md,
    bottom: SPACING.md,
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
});
