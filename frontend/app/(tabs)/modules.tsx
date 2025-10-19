import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../contexts/AuthContext';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../../utils/colors';
import { AVAILABLE_MODULES } from '../../utils/modules';

export default function Modules() {
  const { user, updateProfile } = useAuth();
  const [selectedModules, setSelectedModules] = useState<string[]>(user?.active_modules || []);

  const toggleModule = (moduleId: string) => {
    setSelectedModules((prev) => {
      if (prev.includes(moduleId)) {
        return prev.filter((id) => id !== moduleId);
      } else {
        return [...prev, moduleId];
      }
    });
  };

  const saveModules = async () => {
    try {
      await updateProfile({ active_modules: selectedModules });
      Alert.alert('Sucesso', 'Módulos atualizados com sucesso!');
    } catch (error: any) {
      Alert.alert('Erro', error.message);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Meus Módulos</Text>
        <Text style={styles.subtitle}>Selecione os módulos que deseja usar</Text>
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.grid}>
          {AVAILABLE_MODULES.map((module) => {
            const isActive = selectedModules.includes(module.id);

            return (
              <TouchableOpacity
                key={module.id}
                style={[
                  styles.moduleCard,
                  isActive && styles.moduleCardActive,
                  { borderColor: module.color },
                ]}
                onPress={() => toggleModule(module.id)}
              >
                {isActive && (
                  <View style={[styles.checkmark, { backgroundColor: module.color }]}>
                    <Ionicons name="checkmark" size={16} color={COLORS.white} />
                  </View>
                )}
                <View style={[styles.iconContainer, { backgroundColor: module.color }]}>
                  <Ionicons name={module.icon as any} size={32} color={COLORS.white} />
                </View>
                <Text style={styles.moduleName}>{module.name}</Text>
                <Text style={styles.moduleDescription}>{module.description}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          {selectedModules.length} de {AVAILABLE_MODULES.length} módulos selecionados
        </Text>
        <TouchableOpacity
          style={[
            styles.saveButton,
            { backgroundColor: user?.accent_color || COLORS.primary },
          ]}
          onPress={saveModules}
        >
          <Text style={styles.saveButtonText}>Salvar Seleção</Text>
        </TouchableOpacity>
      </View>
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
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  content: {
    flex: 1,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: SPACING.md,
  },
  moduleCard: {
    width: '47%',
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    margin: '1.5%',
    borderWidth: 2,
    borderColor: COLORS.border,
    position: 'relative',
  },
  moduleCardActive: {
    borderWidth: 3,
  },
  checkmark: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  moduleName: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  moduleDescription: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  footer: {
    backgroundColor: COLORS.white,
    padding: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  footerText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: SPACING.sm,
  },
  saveButton: {
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
  },
  saveButtonText: {
    color: COLORS.white,
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
  },
});
