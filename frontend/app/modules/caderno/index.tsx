import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../../../utils/colors';
import { useAuth } from '../../../contexts/AuthContext';
import ModuleHeader from '../../../components/ModuleHeader';
import api from '../../../utils/api';

export default function CadernoIndex() {
  const router = useRouter();
  const { user } = useAuth();
  const [notebooks, setNotebooks] = useState<any[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadNotebooks();
  }, []);

  const loadNotebooks = async () => {
    try {
      const response = await api.get('/notebooks');
      setNotebooks(response.data);
    } catch (error) {
      console.error('Error loading notebooks:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadNotebooks();
    setRefreshing(false);
  };

  return (
    <View style={styles.container}>
      <ModuleHeader title="Meu Caderno" color="#FFD3B6" />

      <ScrollView
        style={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {notebooks.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="book-outline" size={64} color={COLORS.textSecondary} />
            <Text style={styles.emptyText}>Nenhum caderno criado</Text>
            <Text style={styles.emptySubtext}>Comece a organizar suas ideias</Text>
          </View>
        ) : (
          notebooks.map((notebook) => (
            <TouchableOpacity
              key={notebook.id}
              style={styles.notebookCard}
              onPress={() => alert('Abrir caderno - Em desenvolvimento')}
            >
              <View style={[styles.notebookIcon, { backgroundColor: notebook.color || '#FFD3B6' }]}>
                <Ionicons name="book" size={24} color={COLORS.white} />
              </View>
              <View style={styles.notebookInfo}>
                <Text style={styles.notebookName}>{notebook.name}</Text>
                <Text style={styles.notebookCount}>
                  {notebook.sections?.length || 0} seções
                </Text>
              </View>
              {notebook.is_favorite && (
                <Ionicons name="star" size={20} color="#FFD700" />
              )}
              {notebook.is_locked && (
                <Ionicons name="lock-closed" size={20} color={COLORS.textSecondary} />
              )}
              <Ionicons name="chevron-forward" size={24} color={COLORS.textSecondary} />
            </TouchableOpacity>
          ))
        )}
      </ScrollView>

      <TouchableOpacity
        style={[styles.fab, { backgroundColor: user?.accent_color || COLORS.primary }]}
        onPress={() => router.push('/modules/caderno/add-notebook' as any)}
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
  notebookCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    gap: SPACING.md,
  },
  notebookIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  notebookInfo: {
    flex: 1,
  },
  notebookName: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.text,
  },
  notebookCount: {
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
