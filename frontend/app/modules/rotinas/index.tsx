import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../../../utils/colors';
import { useAuth } from '../../../contexts/AuthContext';
import ModuleHeader from '../../../components/ModuleHeader';
import api from '../../../utils/api';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export default function RotinasIndex() {
  const router = useRouter();
  const { user } = useAuth();
  const [events, setEvents] = useState<any[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadEvents();
  }, []);

  const loadEvents = async () => {
    try {
      const response = await api.get('/events');
      setEvents(response.data);
    } catch (error) {
      console.error('Error loading events:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadEvents();
    setRefreshing(false);
  };

  const handleEventPress = (eventId: string) => {
    router.push(`/modules/rotinas/edit-event?id=${eventId}` as any);
  };

  const deleteEvent = async (eventId: string, event: any) => {
    event.stopPropagation();
    Alert.alert('Confirmar', 'Deseja realmente excluir este evento?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: async () => {
          try {
            await api.delete(`/events/${eventId}`);
            await loadEvents();
            Alert.alert('Sucesso', 'Evento excluído com sucesso');
          } catch (error) {
            console.error('Error deleting event:', error);
            Alert.alert('Erro', 'Não foi possível excluir o evento');
          }
        },
      },
    ]);
  };

  const upcomingEvents = events
    .filter((e) => new Date(e.date) >= new Date())
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const pastEvents = events
    .filter((e) => new Date(e.date) < new Date())
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <View style={styles.container}>
      <ModuleHeader title="Rotinas e Compromissos" color="#4ECDC4" />

      <ScrollView
        style={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {events.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="calendar-outline" size={64} color={COLORS.textSecondary} />
            <Text style={styles.emptyText}>Nenhum evento cadastrado</Text>
            <Text style={styles.emptySubtext}>Adicione compromissos e aniversários</Text>
          </View>
        ) : (
          <>
            {upcomingEvents.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Próximos ({upcomingEvents.length})</Text>
                {upcomingEvents.map((event) => (
                  <TouchableOpacity 
                    key={event.id} 
                    style={styles.eventCard}
                    onPress={() => handleEventPress(event.id)}
                    activeOpacity={0.7}
                  >
                    <View style={[styles.eventIcon, { backgroundColor: '#4ECDC4' }]}>
                      <Ionicons
                        name={event.event_type === 'birthday' ? 'gift' : 'calendar'}
                        size={24}
                        color={COLORS.white}
                      />
                    </View>
                    <View style={styles.eventInfo}>
                      <Text style={styles.eventTitle}>{event.title}</Text>
                      <Text style={styles.eventDate}>
                        {format(new Date(event.date), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}
                      </Text>
                      {event.location && (
                        <Text style={styles.eventLocation}>
                          <Ionicons name="location" size={14} /> {event.location}
                        </Text>
                      )}
                    </View>
                    <TouchableOpacity
                      onPress={(e) => deleteEvent(event.id, e)}
                      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                      style={styles.deleteButton}
                    >
                      <Ionicons name="trash-outline" size={20} color={COLORS.danger} />
                    </TouchableOpacity>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            {pastEvents.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Passados ({pastEvents.length})</Text>
                {pastEvents.map((event) => (
                  <TouchableOpacity 
                    key={event.id} 
                    style={[styles.eventCard, styles.pastEventCard]}
                    onPress={() => handleEventPress(event.id)}
                    activeOpacity={0.7}
                  >
                    <View style={[styles.eventIcon, { backgroundColor: COLORS.textSecondary }]}>
                      <Ionicons
                        name={event.event_type === 'birthday' ? 'gift' : 'calendar'}
                        size={24}
                        color={COLORS.white}
                      />
                    </View>
                    <View style={styles.eventInfo}>
                      <Text style={[styles.eventTitle, styles.pastText]}>{event.title}</Text>
                      <Text style={styles.eventDate}>
                        {format(new Date(event.date), "dd/MM/yyyy", { locale: ptBR })}
                      </Text>
                    </View>
                    <TouchableOpacity
                      onPress={(e) => deleteEvent(event.id, e)}
                      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                      style={styles.deleteButton}
                    >
                      <Ionicons name="trash-outline" size={20} color={COLORS.danger} />
                    </TouchableOpacity>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </>
        )}
      </ScrollView>

      <TouchableOpacity
        style={[styles.fab, { backgroundColor: user?.accent_color || COLORS.primary }]}
        onPress={() => router.push('/modules/rotinas/add-event' as any)}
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
  eventCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    gap: SPACING.md,
  },
  pastEventCard: {
    opacity: 0.7,
  },
  eventIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  eventInfo: {
    flex: 1,
  },
  eventTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
  },
  pastText: {
    color: COLORS.textSecondary,
  },
  eventDate: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  eventLocation: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  deleteButton: {
    padding: SPACING.xs,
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
