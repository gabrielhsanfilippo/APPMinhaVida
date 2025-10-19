import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../../../utils/colors';
import { useAuth } from '../../../contexts/AuthContext';
import ModuleHeader from '../../../components/ModuleHeader';
import api from '../../../utils/api';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export default function ViagensIndex() {
  const router = useRouter();
  const { user } = useAuth();
  const [trips, setTrips] = useState<any[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadTrips();
  }, []);

  const loadTrips = async () => {
    try {
      const response = await api.get('/trips');
      setTrips(response.data);
    } catch (error) {
      console.error('Error loading trips:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadTrips();
    setRefreshing(false);
  };

  const upcomingTrips = trips.filter((t) => t.status === 'upcoming');
  const completedTrips = trips.filter((t) => t.status === 'completed');

  return (
    <View style={styles.container}>
      <ModuleHeader title="Minhas Viagens" color="#A8E6CF" />

      <ScrollView
        style={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {trips.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="airplane-outline" size={64} color={COLORS.textSecondary} />
            <Text style={styles.emptyText}>Nenhuma viagem cadastrada</Text>
            <Text style={styles.emptySubtext}>Planeje sua próxima aventura!</Text>
          </View>
        ) : (
          <>
            {upcomingTrips.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Próximas Viagens ({upcomingTrips.length})</Text>
                {upcomingTrips.map((trip) => (
                  <TouchableOpacity
                    key={trip.id}
                    style={styles.tripCard}
                    onPress={() => alert(`Detalhes da viagem - Em desenvolvimento`)}
                  >
                    <View style={styles.tripIcon}>
                      <Ionicons name="airplane" size={24} color={COLORS.white} />
                    </View>
                    <View style={styles.tripInfo}>
                      <Text style={styles.tripDestination}>{trip.destination}</Text>
                      <Text style={styles.tripCountry}>{trip.country}</Text>
                      <Text style={styles.tripDate}>
                        {format(new Date(trip.start_date), "dd/MM/yyyy", { locale: ptBR })} -{' '}
                        {format(new Date(trip.end_date), "dd/MM/yyyy", { locale: ptBR })}
                      </Text>
                    </View>
                    <Ionicons name="chevron-forward" size={24} color={COLORS.textSecondary} />
                  </TouchableOpacity>
                ))}
              </View>
            )}

            {completedTrips.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Viagens Realizadas ({completedTrips.length})</Text>
                {completedTrips.map((trip) => (
                  <TouchableOpacity
                    key={trip.id}
                    style={[styles.tripCard, styles.completedCard]}
                    onPress={() => alert(`Detalhes da viagem - Em desenvolvimento`)}
                  >
                    <View style={[styles.tripIcon, { backgroundColor: COLORS.success }]}>
                      <Ionicons name="checkmark" size={24} color={COLORS.white} />
                    </View>
                    <View style={styles.tripInfo}>
                      <Text style={styles.tripDestination}>{trip.destination}</Text>
                      <Text style={styles.tripCountry}>{trip.country}</Text>
                      <Text style={styles.tripDate}>
                        {format(new Date(trip.start_date), "dd/MM/yyyy", { locale: ptBR })}
                      </Text>
                    </View>
                    <Ionicons name="chevron-forward" size={24} color={COLORS.textSecondary} />
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </>
        )}
      </ScrollView>

      <TouchableOpacity
        style={[styles.fab, { backgroundColor: user?.accent_color || COLORS.primary }]}
        onPress={() => router.push('/modules/viagens/add-trip' as any)}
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
  section: {
    marginBottom: SPACING.lg,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  tripCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    gap: SPACING.md,
  },
  completedCard: {
    opacity: 0.8,
  },
  tripIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#A8E6CF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  tripInfo: {
    flex: 1,
  },
  tripDestination: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.text,
  },
  tripCountry: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  tripDate: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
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
