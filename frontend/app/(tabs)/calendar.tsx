import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../contexts/AuthContext';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../../utils/colors';
import api from '../../utils/api';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isToday } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export default function Calendar() {
  const { user } = useAuth();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [events, setEvents] = useState<any[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadEvents();
  }, [currentDate]);

  const loadEvents = async () => {
    try {
      const response = await api.get('/calendar/events');
      setEvents(response.data.events || []);
    } catch (error) {
      console.error('Error loading events:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadEvents();
    setRefreshing(false);
  };

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const eventsForSelectedDate = events.filter((event) => {
    if (!event.date) return false;
    const eventDate = new Date(event.date);
    return isSameDay(eventDate, selectedDate);
  });

  const hasEventsOnDay = (day: Date) => {
    return events.some((event) => {
      if (!event.date) return false;
      const eventDate = new Date(event.date);
      return isSameDay(eventDate, day);
    });
  };

  const getModuleColor = (module: string) => {
    const colors: any = {
      casa: '#FF6B6B',
      rotinas: '#4ECDC4',
      treinos: '#95E1D3',
      pets: '#F38181',
      financas: '#AA96DA',
      saude: '#FCBAD3',
      hobbies: '#FFFFD2',
      viagens: '#A8E6CF',
      caderno: '#FFD3B6',
    };
    return colors[module] || COLORS.primary;
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Super Agenda</Text>
        <Text style={styles.subtitle}>Todos os seus compromissos em um só lugar</Text>
      </View>

      <ScrollView
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <View style={styles.calendarHeader}>
          <TouchableOpacity
            onPress={() => setCurrentDate(new Date(currentDate.setMonth(currentDate.getMonth() - 1)))}
          >
            <Ionicons name="chevron-back" size={24} color={COLORS.text} />
          </TouchableOpacity>
          <Text style={styles.monthYear}>
            {format(currentDate, 'MMMM yyyy', { locale: ptBR })}
          </Text>
          <TouchableOpacity
            onPress={() => setCurrentDate(new Date(currentDate.setMonth(currentDate.getMonth() + 1)))}
          >
            <Ionicons name="chevron-forward" size={24} color={COLORS.text} />
          </TouchableOpacity>
        </View>

        <View style={styles.weekDays}>
          {['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map((day, index) => (
            <Text key={index} style={styles.weekDay}>
              {day}
            </Text>
          ))}
        </View>

        <View style={styles.daysGrid}>
          {daysInMonth.map((day, index) => {
            const selected = isSameDay(day, selectedDate);
            const today = isToday(day);
            const hasEvents = hasEventsOnDay(day);

            return (
              <TouchableOpacity
                key={index}
                style={[
                  styles.dayCell,
                  selected && { backgroundColor: user?.accent_color || COLORS.primary },
                  today && !selected && styles.todayCell,
                ]}
                onPress={() => setSelectedDate(day)}
              >
                <Text
                  style={[
                    styles.dayText,
                    selected && styles.dayTextSelected,
                    today && !selected && styles.dayTextToday,
                  ]}
                >
                  {format(day, 'd')}
                </Text>
                {hasEvents && (
                  <View
                    style={[
                      styles.eventDot,
                      selected && { backgroundColor: COLORS.white },
                    ]}
                  />
                )}
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.eventsSection}>
          <Text style={styles.eventsTitle}>
            {format(selectedDate, "d 'de' MMMM", { locale: ptBR })}
          </Text>

          {eventsForSelectedDate.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="calendar-outline" size={48} color={COLORS.textSecondary} />
              <Text style={styles.emptyStateText}>Nenhum evento neste dia</Text>
            </View>
          ) : (
            eventsForSelectedDate.map((event, index) => (
              <View
                key={index}
                style={[
                  styles.eventCard,
                  { borderLeftColor: getModuleColor(event.module) },
                ]}
              >
                <View style={styles.eventHeader}>
                  <Text style={styles.eventTitle}>{event.title}</Text>
                  <View
                    style={[
                      styles.eventBadge,
                      { backgroundColor: getModuleColor(event.module) },
                    ]}
                  >
                    <Text style={styles.eventBadgeText}>{event.module}</Text>
                  </View>
                </View>
                {event.time && (
                  <Text style={styles.eventTime}>
                    <Ionicons name="time-outline" size={14} /> {event.time}
                  </Text>
                )}
                <Text style={styles.eventType}>{event.type}</Text>
              </View>
            ))
          )}
        </View>

        <View style={styles.legend}>
          <Text style={styles.legendTitle}>Módulos:</Text>
          <View style={styles.legendItems}>
            {['casa', 'rotinas', 'treinos', 'pets', 'financas', 'saude', 'viagens'].map((module) => (
              <View key={module} style={styles.legendItem}>
                <View
                  style={[styles.legendColor, { backgroundColor: getModuleColor(module) }]}
                />
                <Text style={styles.legendText}>{module}</Text>
              </View>
            ))}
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
  header: {
    padding: SPACING.lg,
    paddingTop: 60,
    backgroundColor: COLORS.white,
  },
  title: {
    fontSize: FONT_SIZES.xxl,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  subtitle: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  calendarHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.md,
    backgroundColor: COLORS.white,
    marginTop: SPACING.sm,
  },
  monthYear: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.text,
    textTransform: 'capitalize',
  },
  weekDays: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    paddingHorizontal: SPACING.md,
    paddingBottom: SPACING.sm,
  },
  weekDay: {
    flex: 1,
    textAlign: 'center',
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  daysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    backgroundColor: COLORS.white,
    padding: SPACING.xs,
  },
  dayCell: {
    width: '14.28%',
    aspectRatio: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.xs,
  },
  todayCell: {
    borderWidth: 2,
    borderColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.sm,
  },
  dayText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
  },
  dayTextSelected: {
    color: COLORS.white,
    fontWeight: 'bold',
  },
  dayTextToday: {
    color: COLORS.primary,
    fontWeight: 'bold',
  },
  eventDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.primary,
    marginTop: 2,
  },
  eventsSection: {
    padding: SPACING.md,
  },
  eventsTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.md,
    textTransform: 'capitalize',
  },
  emptyState: {
    backgroundColor: COLORS.white,
    padding: SPACING.xl,
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
  },
  emptyStateText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
    marginTop: SPACING.md,
  },
  eventCard: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    borderLeftWidth: 4,
  },
  eventHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  eventTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
    flex: 1,
  },
  eventBadge: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    borderRadius: BORDER_RADIUS.sm,
  },
  eventBadgeText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.white,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  eventTime: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },
  eventType: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    textTransform: 'capitalize',
  },
  legend: {
    backgroundColor: COLORS.white,
    padding: SPACING.md,
    margin: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
  },
  legendTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  legendItems: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: SPACING.md,
    marginBottom: SPACING.xs,
  },
  legendColor: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: SPACING.xs,
  },
  legendText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
    textTransform: 'capitalize',
  },
});
