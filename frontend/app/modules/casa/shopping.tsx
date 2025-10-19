import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl, Alert, TextInput, Modal } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../../../utils/colors';
import { useAuth } from '../../../contexts/AuthContext';
import ModuleHeader from '../../../components/ModuleHeader';
import api from '../../../utils/api';

const SHOPPING_COLOR = '#B4E7B7';

export default function Shopping() {
  const router = useRouter();
  const { user } = useAuth();
  const [items, setItems] = useState<any[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showMoveToStockModal, setShowMoveToStockModal] = useState(false);
  const [showEditQuantityModal, setShowEditQuantityModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [newItemName, setNewItemName] = useState('');
  const [newItemQuantity, setNewItemQuantity] = useState('1');
  const [stockQuantity, setStockQuantity] = useState('1');
  const [editQuantity, setEditQuantity] = useState('1');

  useEffect(() => {
    loadItems();
  }, []);

  const loadItems = async () => {
    try {
      const response = await api.get('/casa/shopping');
      setItems(response.data);
    } catch (error) {
      console.error('Error loading shopping list:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadItems();
    setRefreshing(false);
  };

  const handleItemPress = (item: any) => {
    router.push(`/modules/casa/edit-shopping?id=${item.id}` as any);
  };

  const toggleChecked = async (item: any, currentStatus: boolean, event: any) => {
    event.stopPropagation();
    if (!currentStatus) {
      setSelectedItem(item);
      setStockQuantity(item.quantity?.toString() || '1');
      setShowMoveToStockModal(true);
    } else {
      try {
        await api.put(`/casa/shopping/${item.id}`, { checked: false });
        await loadItems();
      } catch (error) {
        console.error('Error toggling item:', error);
      }
    }
  };

  const handleMoveToStock = async (moveToStock: boolean) => {
    if (!selectedItem) return;

    try {
      await api.put(`/casa/shopping/${selectedItem.id}`, { checked: true });

      if (moveToStock) {
        const quantity = parseInt(stockQuantity) || 1;
        
        const stockResponse = await api.get('/casa/stock');
        const existingItem = stockResponse.data.find(
          (item: any) => item.name.toLowerCase() === selectedItem.name.toLowerCase()
        );

        if (existingItem) {
          await api.put(`/casa/stock/${existingItem.id}`, {
            quantity: existingItem.quantity + quantity,
          });
          Alert.alert('Sucesso', `${quantity} unidade(s) adicionada(s) ao estoque`);
        } else {
          await api.post('/casa/stock', {
            name: selectedItem.name,
            quantity,
            category: selectedItem.category,
          });
          Alert.alert('Sucesso', 'Item adicionado ao estoque');
        }
      }

      await loadItems();
    } catch (error) {
      console.error('Error handling purchase:', error);
      Alert.alert('Erro', 'Não foi possível processar a compra');
    } finally {
      setShowMoveToStockModal(false);
      setSelectedItem(null);
      setStockQuantity('1');
    }
  };

  const openEditQuantity = (item: any, event: any) => {
    event.stopPropagation();
    setSelectedItem(item);
    setEditQuantity(item.quantity?.toString() || '1');
    setShowEditQuantityModal(true);
  };

  const updateQuantity = async () => {
    if (!selectedItem) return;

    try {
      const quantity = parseInt(editQuantity) || 1;
      await api.put(`/casa/shopping/${selectedItem.id}`, { quantity });
      await loadItems();
      setShowEditQuantityModal(false);
      setSelectedItem(null);
    } catch (error) {
      console.error('Error updating quantity:', error);
      Alert.alert('Erro', 'Não foi possível atualizar a quantidade');
    }
  };

  const deleteItem = async (itemId: string, event: any) => {
    event.stopPropagation();
    Alert.alert('Confirmar', 'Deseja realmente excluir este item?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: async () => {
          try {
            await api.delete(`/casa/shopping/${itemId}`);
            await loadItems();
            Alert.alert('Sucesso', 'Item excluído com sucesso');
          } catch (error) {
            console.error('Error deleting item:', error);
            Alert.alert('Erro', 'Não foi possível excluir o item');
          }
        },
      },
    ]);
  };

  const addItem = async () => {
    if (!newItemName.trim()) {
      Alert.alert('Erro', 'Digite o nome do item');
      return;
    }

    try {
      const quantity = parseInt(newItemQuantity) || 1;
      await api.post('/casa/shopping', {
        name: newItemName.trim(),
        quantity,
        checked: false,
      });
      setNewItemName('');
      setNewItemQuantity('1');
      setShowAddModal(false);
      await loadItems();
    } catch (error) {
      console.error('Error adding item:', error);
      Alert.alert('Erro', 'Não foi possível adicionar o item');
    }
  };

  const uncheckedItems = items.filter((item) => !item.checked);
  const checkedItems = items.filter((item) => item.checked);

  return (
    <View style={styles.container}>
      <ModuleHeader title="Lista de Compras" color={SHOPPING_COLOR} />

      <ScrollView
        style={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {items.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="cart-outline" size={64} color={COLORS.textSecondary} />
            <Text style={styles.emptyText}>Lista vazia</Text>
            <Text style={styles.emptySubtext}>Adicione itens para comprar</Text>
          </View>
        ) : (
          <>
            {uncheckedItems.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>A Comprar ({uncheckedItems.length})</Text>
                {uncheckedItems.map((item) => (
                  <TouchableOpacity
                    key={item.id}
                    style={styles.itemCard}
                    onPress={() => handleItemPress(item)}
                    activeOpacity={0.7}
                  >
                    <TouchableOpacity
                      style={styles.checkbox}
                      onPress={(e) => toggleChecked(item, item.checked, e)}
                    >
                      <View style={styles.checkboxUnchecked} />
                    </TouchableOpacity>
                    <View style={styles.itemInfo}>
                      <Text style={styles.itemName}>{item.name}</Text>
                      <TouchableOpacity 
                        style={styles.quantityBadge}
                        onPress={(e) => openEditQuantity(item, e)}
                      >
                        <Text style={styles.quantityText}>Qtd: {item.quantity || 1}</Text>
                        <Ionicons name="create-outline" size={14} color={COLORS.textSecondary} />
                      </TouchableOpacity>
                    </View>
                    <TouchableOpacity 
                      onPress={(e) => deleteItem(item.id, e)}
                      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    >
                      <Ionicons name="trash-outline" size={20} color={COLORS.danger} />
                    </TouchableOpacity>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            {checkedItems.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Comprados ({checkedItems.length})</Text>
                {checkedItems.map((item) => (
                  <TouchableOpacity
                    key={item.id}
                    style={[styles.itemCard, styles.checkedCard]}
                    onPress={() => handleItemPress(item)}
                    activeOpacity={0.7}
                  >
                    <TouchableOpacity
                      style={styles.checkbox}
                      onPress={(e) => toggleChecked(item, item.checked, e)}
                    >
                      <View style={styles.checkboxChecked}>
                        <Ionicons name="checkmark" size={16} color={COLORS.white} />
                      </View>
                    </TouchableOpacity>
                    <View style={styles.itemInfo}>
                      <Text style={[styles.itemName, styles.checkedText]}>{item.name}</Text>
                      <Text style={styles.quantityTextSmall}>Qtd: {item.quantity || 1}</Text>
                    </View>
                    <TouchableOpacity 
                      onPress={(e) => deleteItem(item.id, e)}
                      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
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
        onPress={() => setShowAddModal(true)}
      >
        <Ionicons name="add" size={32} color={COLORS.white} />
      </TouchableOpacity>

      <Modal visible={showAddModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Adicionar Item</Text>
            <TextInput
              style={styles.input}
              value={newItemName}
              onChangeText={setNewItemName}
              placeholder="Nome do item"
              placeholderTextColor={COLORS.textSecondary}
              autoFocus
            />
            <View style={styles.quantityInputRow}>
              <Text style={styles.quantityLabel}>Quantidade:</Text>
              <TextInput
                style={styles.quantityInputField}
                value={newItemQuantity}
                onChangeText={setNewItemQuantity}
                keyboardType="numeric"
                placeholder="1"
                placeholderTextColor={COLORS.textSecondary}
              />
            </View>
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.button, styles.cancelButton]}
                onPress={() => {
                  setShowAddModal(false);
                  setNewItemName('');
                  setNewItemQuantity('1');
                }}
              >
                <Text style={styles.cancelButtonText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.button, styles.addButton, { backgroundColor: user?.accent_color || COLORS.primary }]}
                onPress={addItem}
              >
                <Text style={styles.addButtonText}>Adicionar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={showEditQuantityModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContentCenter}>
            <Ionicons name="create-outline" size={48} color={SHOPPING_COLOR} style={styles.modalIcon} />
            <Text style={styles.modalTitle}>Editar Quantidade</Text>
            <Text style={styles.modalText}>{selectedItem?.name}</Text>
            
            <View style={styles.quantityInput}>
              <Text style={styles.quantityLabel}>Quantidade:</Text>
              <TextInput
                style={styles.quantityField}
                value={editQuantity}
                onChangeText={setEditQuantity}
                keyboardType="numeric"
                placeholder="1"
                placeholderTextColor={COLORS.textSecondary}
                autoFocus
              />
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.button, styles.cancelButton]}
                onPress={() => {
                  setShowEditQuantityModal(false);
                  setSelectedItem(null);
                }}
              >
                <Text style={styles.cancelButtonText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.button, styles.confirmButton, { backgroundColor: user?.accent_color || COLORS.primary }]}
                onPress={updateQuantity}
              >
                <Text style={styles.confirmButtonText}>Salvar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={showMoveToStockModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContentCenter}>
            <Ionicons name="checkmark-circle" size={48} color={COLORS.success} style={styles.modalIcon} />
            <Text style={styles.modalTitle}>Item Comprado!</Text>
            <Text style={styles.modalText}>
              Deseja adicionar "{selectedItem?.name}" ao estoque?
            </Text>
            
            <View style={styles.quantityInput}>
              <Text style={styles.quantityLabel}>Quantidade:</Text>
              <TextInput
                style={styles.quantityField}
                value={stockQuantity}
                onChangeText={setStockQuantity}
                keyboardType="numeric"
                placeholder="1"
                placeholderTextColor={COLORS.textSecondary}
              />
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.button, styles.cancelButton]}
                onPress={() => handleMoveToStock(false)}
              >
                <Text style={styles.cancelButtonText}>Não adicionar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.button, styles.confirmButton, { backgroundColor: user?.accent_color || COLORS.primary }]}
                onPress={() => handleMoveToStock(true)}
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
  itemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    gap: SPACING.md,
  },
  checkedCard: {
    opacity: 0.6,
  },
  checkbox: {
    padding: SPACING.xs,
  },
  checkboxUnchecked: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: COLORS.border,
  },
  checkboxChecked: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.success,
    justifyContent: 'center',
    alignItems: 'center',
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
    fontWeight: '500',
  },
  checkedText: {
    textDecorationLine: 'line-through',
    color: COLORS.textSecondary,
  },
  quantityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    marginTop: SPACING.xs,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    backgroundColor: COLORS.background,
    borderRadius: BORDER_RADIUS.sm,
    alignSelf: 'flex-start',
  },
  quantityText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  quantityTextSmall: {
    fontSize: FONT_SIZES.xs,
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
  modalContentCenter: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    margin: SPACING.lg,
    alignItems: 'center',
  },
  modalIcon: {
    marginBottom: SPACING.md,
  },
  modalTitle: {
    fontSize: FONT_SIZES.xl,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.sm,
    textAlign: 'center',
  },
  modalText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: SPACING.lg,
    lineHeight: 22,
  },
  quantityInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    marginBottom: SPACING.md,
  },
  quantityInput: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    marginBottom: SPACING.lg,
    width: '100%',
  },
  quantityLabel: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
  },
  quantityField: {
    flex: 1,
    backgroundColor: COLORS.background,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  quantityInputField: {
    flex: 1,
    backgroundColor: COLORS.background,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.sm,
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
    borderWidth: 1,
    borderColor: COLORS.border,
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
    width: '100%',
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
  addButton: {},
  addButtonText: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.white,
  },
  confirmButton: {},
  confirmButtonText: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.white,
  },
});
