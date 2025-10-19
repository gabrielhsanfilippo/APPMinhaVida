import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert, Modal } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../../../utils/colors';
import { useAuth } from '../../../contexts/AuthContext';
import ModuleHeader from '../../../components/ModuleHeader';
import api from '../../../utils/api';

const CASA_COLOR = '#A8D5E2';

export default function CasaSettings() {
  const router = useRouter();
  const { user } = useAuth();
  const [categories, setCategories] = useState<any[]>([]);
  const [rooms, setRooms] = useState<any[]>([]);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [showRoomModal, setShowRoomModal] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newRoomName, setNewRoomName] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [categoriesRes, roomsRes] = await Promise.all([
        api.get('/casa/categories'),
        api.get('/casa/rooms'),
      ]);
      setCategories(categoriesRes.data);
      setRooms(roomsRes.data);
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const addCategory = async () => {
    if (!newCategoryName.trim()) {
      Alert.alert('Erro', 'Digite o nome da categoria');
      return;
    }

    try {
      await api.post('/casa/categories', null, { params: { name: newCategoryName.trim() } });
      setNewCategoryName('');
      setShowCategoryModal(false);
      await loadData();
      Alert.alert('Sucesso', 'Categoria adicionada');
    } catch (error) {
      console.error('Error adding category:', error);
      Alert.alert('Erro', 'Não foi possível adicionar a categoria');
    }
  };

  const deleteCategory = async (categoryId: string) => {
    Alert.alert('Confirmar', 'Deseja realmente excluir esta categoria?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: async () => {
          try {
            await api.delete(`/casa/categories/${categoryId}`);
            await loadData();
            Alert.alert('Sucesso', 'Categoria excluída');
          } catch (error) {
            console.error('Error deleting category:', error);
            Alert.alert('Erro', 'Não foi possível excluir a categoria');
          }
        },
      },
    ]);
  };

  const addRoom = async () => {
    if (!newRoomName.trim()) {
      Alert.alert('Erro', 'Digite o nome do cômodo');
      return;
    }

    try {
      await api.post('/casa/rooms', null, { params: { name: newRoomName.trim() } });
      setNewRoomName('');
      setShowRoomModal(false);
      await loadData();
      Alert.alert('Sucesso', 'Cômodo adicionado');
    } catch (error) {
      console.error('Error adding room:', error);
      Alert.alert('Erro', 'Não foi possível adicionar o cômodo');
    }
  };

  const deleteRoom = async (roomId: string) => {
    Alert.alert('Confirmar', 'Deseja realmente excluir este cômodo?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: async () => {
          try {
            await api.delete(`/casa/rooms/${roomId}`);
            await loadData();
            Alert.alert('Sucesso', 'Cômodo excluído');
          } catch (error) {
            console.error('Error deleting room:', error);
            Alert.alert('Erro', 'Não foi possível excluir o cômodo');
          }
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <ModuleHeader title="Configurações - Minha Casa" color={CASA_COLOR} />

      <ScrollView style={styles.content}>
        {/* Categorias */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Categorias</Text>
            <TouchableOpacity
              style={[styles.addButton, { backgroundColor: CASA_COLOR }]}
              onPress={() => setShowCategoryModal(true)}
            >
              <Ionicons name="add" size={20} color={COLORS.white} />
              <Text style={styles.addButtonText}>Adicionar</Text>
            </TouchableOpacity>
          </View>

          {categories.length === 0 ? (
            <Text style={styles.emptyText}>Nenhuma categoria cadastrada</Text>
          ) : (
            categories.map((category) => (
              <View key={category.id} style={styles.item}>
                <View style={[styles.itemIcon, { backgroundColor: CASA_COLOR }]}>
                  <Ionicons name="pricetag" size={20} color={COLORS.white} />
                </View>
                <Text style={styles.itemName}>{category.name}</Text>
                <TouchableOpacity
                  onPress={() => deleteCategory(category.id)}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <Ionicons name="trash-outline" size={20} color={COLORS.danger} />
                </TouchableOpacity>
              </View>
            ))
          )}
        </View>

        {/* Cômodos */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Cômodos</Text>
            <TouchableOpacity
              style={[styles.addButton, { backgroundColor: CASA_COLOR }]}
              onPress={() => setShowRoomModal(true)}
            >
              <Ionicons name="add" size={20} color={COLORS.white} />
              <Text style={styles.addButtonText}>Adicionar</Text>
            </TouchableOpacity>
          </View>

          {rooms.length === 0 ? (
            <Text style={styles.emptyText}>Nenhum cômodo cadastrado</Text>
          ) : (
            rooms.map((room) => (
              <View key={room.id} style={styles.item}>
                <View style={[styles.itemIcon, { backgroundColor: CASA_COLOR }]}>
                  <Ionicons name="home" size={20} color={COLORS.white} />
                </View>
                <Text style={styles.itemName}>{room.name}</Text>
                <TouchableOpacity
                  onPress={() => deleteRoom(room.id)}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <Ionicons name="trash-outline" size={20} color={COLORS.danger} />
                </TouchableOpacity>
              </View>
            ))
          )}
        </View>
      </ScrollView>

      {/* Modal Adicionar Categoria */}
      <Modal visible={showCategoryModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Nova Categoria</Text>
            <TextInput
              style={styles.input}
              value={newCategoryName}
              onChangeText={setNewCategoryName}
              placeholder="Nome da categoria"
              placeholderTextColor={COLORS.textSecondary}
              autoFocus
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.button, styles.cancelButton]}
                onPress={() => {
                  setShowCategoryModal(false);
                  setNewCategoryName('');
                }}
              >
                <Text style={styles.cancelButtonText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.button, styles.confirmButton, { backgroundColor: user?.accent_color || COLORS.primary }]}
                onPress={addCategory}
              >
                <Text style={styles.confirmButtonText}>Adicionar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal Adicionar Cômodo */}
      <Modal visible={showRoomModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Novo Cômodo</Text>
            <TextInput
              style={styles.input}
              value={newRoomName}
              onChangeText={setNewRoomName}
              placeholder="Nome do cômodo"
              placeholderTextColor={COLORS.textSecondary}
              autoFocus
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.button, styles.cancelButton]}
                onPress={() => {
                  setShowRoomModal(false);
                  setNewRoomName('');
                }}
              >
                <Text style={styles.cancelButtonText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.button, styles.confirmButton, { backgroundColor: user?.accent_color || COLORS.primary }]}
                onPress={addRoom}
              >
                <Text style={styles.confirmButtonText}>Adicionar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
  section: {
    marginBottom: SPACING.xl,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.xl,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.md,
  },
  addButtonText: {
    color: COLORS.white,
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
  },
  emptyText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
    textAlign: 'center',
    paddingVertical: SPACING.xl,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    gap: SPACING.md,
  },
  itemIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  itemName: {
    flex: 1,
    fontSize: FONT_SIZES.md,
    fontWeight: '500',
    color: COLORS.text,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: BORDER_RADIUS.lg,
    borderTopRightRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
  },
  modalTitle: {
    fontSize: FONT_SIZES.xl,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  input: {
    backgroundColor: COLORS.background,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  button: {
    flex: 1,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cancelButtonText: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
  },
  confirmButton: {},
  confirmButtonText: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.white,
  },
});
