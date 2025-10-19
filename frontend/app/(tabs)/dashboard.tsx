import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../contexts/AuthContext';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../../utils/colors';
import { AVAILABLE_MODULES } from '../../utils/modules';
import api from '../../utils/api';

export default function Dashboard() {
  const { user } = useAuth();
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState<any>({});

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const response = await api.get('/calendar/events');
      const events = response.data.events || [];
      
      setStats({
        upcomingEvents: events.length,
        pendingTasks: 0,
        activeModules: user?.active_modules?.length || 0,
      });
    } catch (error) {
      console.error('Error loading dashboard:', error);
      setStats({
        upcomingEvents: 0,
        pendingTasks: 0,
        activeModules: user?.active_modules?.length || 0,
      });
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadDashboardData();
    setRefreshing(false);
  };

  const activeModules = AVAILABLE_MODULES.filter((m) =>
    user?.active_modules?.includes(m.id)
  );

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <View style={styles.header}>
        <Text style={styles.greeting}>Bem-vindo de volta!</Text>
        <Text style={styles.userName}>{user?.name}</Text>
      </View>

      {user?.role === 'admin' && (
        <TouchableOpacity
          style={[styles.adminBanner, { backgroundColor: COLORS.warning }]}
          onPress={() => router.push('/admin/dashboard')}
        >
          <Ionicons name="shield-checkmark" size={24} color={COLORS.white} />
          <Text style={styles.adminText}>Painel de Administrador</Text>
          <Ionicons name="chevron-forward" size={24} color={COLORS.white} />
        </TouchableOpacity>
      )}

      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Ionicons name="calendar" size={32} color={user?.accent_color || COLORS.primary} />
          <Text style={styles.statNumber}>{stats.upcomingEvents || 0}</Text>
          <Text style={styles.statLabel}>Próximos Eventos</Text>
        </View>

        <View style={styles.statCard}>
          <Ionicons name="checkmark-circle" size={32} color={user?.accent_color || COLORS.primary} />
          <Text style={styles.statNumber}>{stats.pendingTasks || 0}</Text>
          <Text style={styles.statLabel}>Tarefas Pendentes</Text>
        </View>

        <View style={styles.statCard}>
          <Ionicons name="apps" size={32} color={user?.accent_color || COLORS.primary} />
          <Text style={styles.statNumber}>{stats.activeModules || 0}</Text>
          <Text style={styles.statLabel}>Módulos Ativos</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Seus Módulos</Text>
        {activeModules.length === 0 ? (
          <TouchableOpacity
            style={styles.emptyState}
            onPress={() => router.push('/(tabs)/modules')}
          >
            <Ionicons name="add-circle" size={48} color={COLORS.textSecondary} />
            <Text style={styles.emptyStateText}>
              Nenhum módulo ativo ainda
            </Text>
            <Text style={styles.emptyStateSubtext}>
              Toque aqui para adicionar módulos
            </Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.modulesGrid}>
            {activeModules.map((module) => (
              <TouchableOpacity
                key={module.id}
                style={[styles.moduleCard, { backgroundColor: module.color }]}
                onPress={() => {
                  const routes: any = {
                    'casa': '/modules/casa',
                    'rotinas': '/modules/rotinas',
                    'treinos': '/modules/treinos',
                    'pets': '/modules/pets',
                    'financas': '/modules/financas',
                    'saude': '/modules/saude',
                    'hobbies': '/modules/hobbies',
                    'viagens': '/modules/viagens',
                    'caderno': '/modules/caderno',
                  };
                  router.push(routes[module.id] as any);
                }}
              >
                <Ionicons name={module.icon as any} size={32} color={COLORS.white} />
                <Text style={styles.moduleName}>{module.name}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Acesso Rápido</Text>
        <TouchableOpacity
          style={styles.quickAccessCard}
          onPress={() => router.push('/(tabs)/calendar')}
        >
          <Ionicons name="calendar" size={24} color={user?.accent_color || COLORS.primary} />
          <Text style={styles.quickAccessText}>Ver Agenda Completa</Text>
          <Ionicons name="chevron-forward" size={24} color={COLORS.textSecondary} />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.quickAccessCard}
          onPress={() => router.push('/(tabs)/profile')}
        >
          <Ionicons name="settings" size={24} color={user?.accent_color || COLORS.primary} />
          <Text style={styles.quickAccessText}>Editar Perfil</Text>
          <Ionicons name="chevron-forward" size={24} color={COLORS.textSecondary} />
        </TouchableOpacity>
      </View>
    </ScrollView>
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
  greeting: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
  },
  userName: {
    fontSize: FONT_SIZES.xxl,
    fontWeight: 'bold',
    color: COLORS.text,
    marginTop: SPACING.xs,
  },
  adminBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    margin: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
  },
  adminText: {
    flex: 1,
    marginLeft: SPACING.md,
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.white,
  },
  statsContainer: {
    flexDirection: 'row',
    padding: SPACING.md,
    justifyContent: 'space-between',
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
    marginHorizontal: SPACING.xs,
  },
  statNumber: {
    fontSize: FONT_SIZES.xl,
    fontWeight: 'bold',
    color: COLORS.text,
    marginTop: SPACING.sm,
  },
  statLabel: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
    textAlign: 'center',
  },
  section: {
    padding: SPACING.md,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  emptyState: {
    backgroundColor: COLORS.white,
    padding: SPACING.xl,
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
  },
  emptyStateText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
    marginTop: SPACING.md,
    fontWeight: '600',
  },
  emptyStateSubtext: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  modulesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -SPACING.xs,
  },
  moduleCard: {
    width: '47%',
    aspectRatio: 1,
    margin: SPACING.xs,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  moduleName: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.white,
    marginTop: SPACING.sm,
    textAlign: 'center',
  },
  quickAccessCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    marginBottom: SPACING.sm,
  },
  quickAccessText: {
    flex: 1,
    marginLeft: SPACING.md,
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
    fontWeight: '500',
  },
});
