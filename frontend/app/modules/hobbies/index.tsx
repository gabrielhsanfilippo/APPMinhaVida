import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../../../utils/colors';
import { useAuth } from '../../../contexts/AuthContext';
import ModuleHeader from '../../../components/ModuleHeader';
import api from '../../../utils/api';

export default function HobbiesIndex() {
  const router = useRouter();
  const { user } = useAuth();
  const [hobbies, setHobbies] = useState<any[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadHobbies();
  }, []);

  const loadHobbies = async () => {
    try {
      const response = await api.get('/hobbies');
      setHobbies(response.data);
    } catch (error) {
      console.error('Error loading hobbies:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadHobbies();
    setRefreshing(false);
  };

  const getStatusColor = (status: string) => {
    const colors: any = {
      want_to: '#FFC107',
      in_progress: '#2196F3',
      completed: '#4CAF50',
      abandoned: '#9E9E9E',
    };
    return colors[status] || COLORS.textSecondary;
  };

  const getStatusName = (status: string) => {
    const names: any = {
      want_to: 'Quero ver',
      in_progress: 'Em andamento',
      completed: 'Concluído',
      abandoned: 'Abandonado',
    };
    return names[status] || status;
  };

  return (
    <View style={styles.container}>
      <ModuleHeader title="Meus Hobbies" color="#FFFFD2" />

      <ScrollView
        style={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {hobbies.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="game-controller-outline" size={64} color={COLORS.textSecondary} />
            <Text style={styles.emptyText}>Nenhum hobby cadastrado</Text>
            <Text style={styles.emptySubtext}>Adicione filmes, séries, livros, jogos...</Text>
          </View>
        ) : (
          hobbies.map((hobby) => (
            <View key={hobby.id} style={styles.hobbyCard}>
              <View style={styles.hobbyHeader}>
                <Text style={styles.hobbyName}>{hobby.name}</Text>
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(hobby.status) }]}>
                  <Text style={styles.statusText}>{getStatusName(hobby.status)}</Text>
                </View>
              </View>
              <Text style={styles.hobbyType}>{hobby.type}</Text>
              {hobby.rating && (
                <View style={styles.rating}>
                  {[...Array(5)].map((_, i) => (
                    <Ionicons
                      key={i}
                      name={i < hobby.rating ? 'star' : 'star-outline'}
                      size={16}
                      color="#FFD700"
                    />
                  ))}
                </View>
              )}
            </View>
          ))
        )}
      </ScrollView>

      <TouchableOpacity
        style={[styles.fab, { backgroundColor: user?.accent_color || COLORS.primary }]}
        onPress={() => router.push('/modules/hobbies/add-hobby' as any)}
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
  hobbyCard: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  hobbyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  hobbyName: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.text,
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    borderRadius: BORDER_RADIUS.sm,
  },
  statusText: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
    color: COLORS.white,
  },
  hobbyType: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    textTransform: 'capitalize',
    marginBottom: SPACING.xs,
  },
  rating: {
    flexDirection: 'row',
    gap: 2,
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
