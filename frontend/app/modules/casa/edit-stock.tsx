import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Alert, KeyboardAvoidingView, Platform, Modal } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../../../utils/colors';
import { useAuth } from '../../../contexts/AuthContext';
import ModuleHeader from '../../../components/ModuleHeader';
import DatePickerInput from '../../../components/DatePickerInput';
import api from '../../../utils/api';

const STOCK_COLOR = '#A8D5E2';

export default function EditStock() {
  const router = useRouter();
  const { user } = useAuth();
  const params = useLocalSearchParams();
  const itemId = params.id as string;

  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [category, setCategory] = useState('');
  const [room, setRoom] = useState('');
  const [expirationDate, setExpirationDate] = useState<Date | null>(null);
  const [barcode, setBarcode] = useState('');
  const [loading, setLoading] = useState(false);

  const [categories, setCategories] = useState<any[]>([]);
  const [rooms, setRooms] = useState<any[]>([]);
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);
  const [showRoomPicker, setShowRoomPicker] = useState(false);
  const [showAddCategoryModal, setShowAddCategoryModal] = useState(false);
  const [showAddRoomModal, setShowAddRoomModal] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newRoomName, setNewRoomName] = useState('');

  useEffect(() => {
    loadData();
    loadItem();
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

  const loadItem = async () => {
    try {
      const response = await api.get('/casa/stock');
      const item = response.data.find((i: any) => i.id === itemId);
      if (item) {
        setName(item.name || '');
        setQuantity(item.quantity?.toString() || '1');
        setCategory(item.category || '');
        setRoom(item.room || '');
        setBarcode(item.barcode || '');
        if (item.expiration_date) {
          setExpirationDate(new Date(item.expiration_date));
        }
      }
    } catch (error) {
      console.error('Error loading item:', error);
      Alert.alert('Erro', 'Não foi possível carregar o item');
    }
  };

  const addNewCategory = async () => {
    if (!newCategoryName.trim()) {
      Alert.alert('Erro', 'Digite o nome da categoria');
      return;
    }

    try {
      const response = await api.post(`/casa/categories?name=${encodeURIComponent(newCategoryName.trim())}`);
      await loadData();
      setCategory(response.data.name);
      setNewCategoryName('');
      setShowAddCategoryModal(false);
      Alert.alert('Sucesso', 'Categoria adicionada');
    } catch (error) {
      console.error('Error adding category:', error);
      Alert.alert('Erro', 'Não foi possível adicionar a categoria');
    }
  };

  const addNewRoom = async () => {
    if (!newRoomName.trim()) {
      Alert.alert('Erro', 'Digite o nome do cômodo');
      return;
    }

    try {
      const response = await api.post(`/casa/rooms?name=${encodeURIComponent(newRoomName.trim())}`);
      await loadData();
      setRoom(response.data.name);
      setNewRoomName('');
      setShowAddRoomModal(false);
      Alert.alert('Sucesso', 'Cômodo adicionado');
    } catch (error) {
      console.error('Error adding room:', error);
      Alert.alert('Erro', 'Não foi possível adicionar o cômodo');
    }
  };

  const handleSubmit = async () => {
    if (!name.trim()) {
      Alert.alert('Erro', 'Digite o nome do item');
      return;
    }

    setLoading(true);
    try {
      const expirationDateStr = expirationDate ? expirationDate.toISOString().split('T')[0] : undefined;
      
      await api.put(`/casa/stock/${itemId}`, {
        name: name.trim(),
        quantity: parseInt(quantity) || 1,
        category: category || undefined,
        room: room || undefined,
        expiration_date: expirationDateStr,
        barcode: barcode.trim() || undefined,
      });

      Alert.alert('Sucesso', 'Item atualizado');
      router.back();
    } catch (error) {
      console.error('Error updating item:', error);
      Alert.alert('Erro', 'Não foi possível atualizar o item');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ModuleHeader title="Editar Item" color={STOCK_COLOR} />

      <ScrollView style={styles.content}>
        <View style={styles.form}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Nome do Item *</Text>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder="Ex: Arroz, Feijão, Macarrão..."
              placeholderTextColor={COLORS.textSecondary}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Quantidade *</Text>
            <TextInput
              style={styles.input}
              value={quantity}
              onChangeText={setQuantity}
              keyboardType="numeric"
              placeholder="1"
              placeholderTextColor={COLORS.textSecondary}
            />
          </View>

          <View style={styles.inputGroup}>
            <View style={styles.labelRow}>
              <Text style={styles.label}>Categoria</Text>
              <TouchableOpacity
                style={styles.addButton}
                onPress={() => setShowAddCategoryModal(true)}
              >
                <Ionicons name="add-circle" size={20} color={STOCK_COLOR} />
                <Text style={[styles.addButtonText, { color: STOCK_COLOR }]}>Nova</Text>
              </TouchableOpacity>
            </View>
            <TouchableOpacity
              style={styles.picker}
              onPress={() => setShowCategoryPicker(true)}
            >
              <Text style={category ? styles.pickerText : styles.pickerPlaceholder}>
                {category || 'Selecione uma categoria'}
              </Text>
              <Ionicons name="chevron-down" size={20} color={COLORS.textSecondary} />
            </TouchableOpacity>
          </View>

          <View style={styles.inputGroup}>
            <View style={styles.labelRow}>
              <Text style={styles.label}>Cômodo</Text>
              <TouchableOpacity
                style={styles.addButton}
                onPress={() => setShowAddRoomModal(true)}
              >
                <Ionicons name="add-circle" size={20} color={STOCK_COLOR} />
                <Text style={[styles.addButtonText, { color: STOCK_COLOR }]}>Novo</Text>
              </TouchableOpacity>
            </View>
            <TouchableOpacity
              style={styles.picker}
              onPress={() => setShowRoomPicker(true)}
            >
              <Text style={room ? styles.pickerText : styles.pickerPlaceholder}>
                {room || 'Selecione um cômodo'}
              </Text>
              <Ionicons name="chevron-down" size={20} color={COLORS.textSecondary} />
            </TouchableOpacity>
          </View>

          <DatePickerInput
            label="Data de Validade"
            value={expirationDate}
            onChange={setExpirationDate}
            mode="date"
            minimumDate={new Date()}
          />

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Código de Barras</Text>
            <TextInput
              style={styles.input}
              value={barcode}
              onChangeText={setBarcode}
              placeholder="Digite ou escaneie"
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
            <Text style={styles.submitButtonText}>
              {loading ? 'Salvando...' : 'Salvar Alterações'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Modals - Same as add-stock */}
      <Modal visible={showCategoryPicker} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Selecionar Categoria</Text>
              <TouchableOpacity onPress={() => setShowCategoryPicker(false)}>
                <Ionicons name="close" size={24} color={COLORS.text} />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.pickerList}>
              <TouchableOpacity
                style={styles.pickerItem}
                onPress={() => {
                  setCategory('');
                  setShowCategoryPicker(false);
                }}
              >
                <Text style={styles.pickerItemText}>Nenhuma</Text>
              </TouchableOpacity>
              {categories.map((cat) => (
                <TouchableOpacity
                  key={cat.id}
                  style={styles.pickerItem}
                  onPress={() => {
                    setCategory(cat.name);
                    setShowCategoryPicker(false);
                  }}
                >
                  <Ionicons name="pricetag" size={20} color={STOCK_COLOR} />
                  <Text style={styles.pickerItemText}>{cat.name}</Text>
                  {category === cat.name && (
                    <Ionicons name="checkmark" size={20} color={COLORS.success} />
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      <Modal visible={showRoomPicker} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Selecionar Cômodo</Text>
              <TouchableOpacity onPress={() => setShowRoomPicker(false)}>
                <Ionicons name="close" size={24} color={COLORS.text} />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.pickerList}>
              <TouchableOpacity
                style={styles.pickerItem}
                onPress={() => {
                  setRoom('');
                  setShowRoomPicker(false);
                }}
              >
                <Text style={styles.pickerItemText}>Nenhum</Text>
              </TouchableOpacity>
              {rooms.map((r) => (
                <TouchableOpacity
                  key={r.id}
                  style={styles.pickerItem}
                  onPress={() => {
                    setRoom(r.name);
                    setShowRoomPicker(false);
                  }}
                >
                  <Ionicons name="home" size={20} color={STOCK_COLOR} />
                  <Text style={styles.pickerItemText}>{r.name}</Text>
                  {room === r.name && (
                    <Ionicons name="checkmark" size={20} color={COLORS.success} />
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      <Modal visible={showAddCategoryModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContentSmall}>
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
                  setShowAddCategoryModal(false);
                  setNewCategoryName('');
                }}
              >
                <Text style={styles.cancelButtonText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.button, styles.confirmButton, { backgroundColor: STOCK_COLOR }]}
                onPress={addNewCategory}
              >
                <Text style={styles.confirmButtonText}>Adicionar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={showAddRoomModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContentSmall}>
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
                  setShowAddRoomModal(false);
                  setNewRoomName('');
                }}
              >
                <Text style={styles.cancelButtonText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.button, styles.confirmButton, { backgroundColor: STOCK_COLOR }]}
                onPress={addNewRoom}
              >
                <Text style={styles.confirmButtonText}>Adicionar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  label: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  addButtonText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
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
  picker: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  pickerText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
  },
  pickerPlaceholder: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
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
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: BORDER_RADIUS.lg,
    borderTopRightRadius: BORDER_RADIUS.lg,
    maxHeight: '70%',
  },
  modalContentSmall: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    margin: SPACING.lg,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  modalTitle: {
    fontSize: FONT_SIZES.xl,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  pickerList: {
    maxHeight: 400,
  },
  pickerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    padding: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  pickerItemText: {
    flex: 1,
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginTop: SPACING.md,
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
