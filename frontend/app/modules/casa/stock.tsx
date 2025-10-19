import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl, Alert, Modal, TextInput } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../../../utils/colors';
import { useAuth } from '../../../contexts/AuthContext';
import ModuleHeader from '../../../components/ModuleHeader';
import DatePickerInput from '../../../components/DatePickerInput';
import api from '../../../utils/api';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const STOCK_COLOR = '#A8D5E2';

export default function Stock() {
  const router = useRouter();
  const { user } = useAuth();
  const [items, setItems] = useState<any[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [showZeroModal, setShowZeroModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [showBulkExpirationModal, setShowBulkExpirationModal] = useState(false);
  const [bulkExpirationDate, setBulkExpirationDate] = useState<Date | null>(null);
  
  // Filtros
  const [categories, setCategories] = useState<any[]>([]);
  const [rooms, setRooms] = useState<any[]>([]);
  const [filterType, setFilterType] = useState<'all' | 'expired' | 'expiring' | 'category' | 'room'>('all');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedRoom, setSelectedRoom] = useState<string | null>(null);
  const [showFilterMenu, setShowFilterMenu] = useState(false);

  useEffect(() => {
    loadItems();
  }, []);

  const loadItems = async () => {
    try {
      const response = await api.get('/casa/stock');
      setItems(response.data);
    } catch (error) {
      console.error('Error loading stock:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadItems();
    setRefreshing(false);
  };

  const handleItemPress = (item: any) => {
    if (selectionMode) {
      toggleItemSelection(item.id);
    } else {
      router.push(`/modules/casa/edit-stock?id=${item.id}` as any);
    }
  };

  const handleItemLongPress = (item: any) => {
    if (!selectionMode) {
      setSelectionMode(true);
      setSelectedItems([item.id]);
    }
  };

  const toggleItemSelection = (itemId: string) => {
    setSelectedItems(prev => 
      prev.includes(itemId) 
        ? prev.filter(id => id !== itemId)
        : [...prev, itemId]
    );
  };

  const exitSelectionMode = () => {
    setSelectionMode(false);
    setSelectedItems([]);
  };

  const selectAll = () => {
    setSelectedItems(items.map(item => item.id));
  };

  const bulkDelete = () => {
    Alert.alert(
      'Confirmar',
      `Deseja excluir ${selectedItems.length} ${selectedItems.length === 1 ? 'item' : 'itens'}?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            try {
              await Promise.all(
                selectedItems.map(id => api.delete(`/casa/stock/${id}`))
              );
              Alert.alert('Sucesso', `${selectedItems.length} ${selectedItems.length === 1 ? 'item excluído' : 'itens excluídos'}`);
              exitSelectionMode();
              await loadItems();
            } catch (error) {
              console.error('Error deleting items:', error);
              Alert.alert('Erro', 'Não foi possível excluir os itens');
            }
          },
        },
      ]
    );
  };

  const openBulkExpirationModal = () => {
    setBulkExpirationDate(null);
    setShowBulkExpirationModal(true);
  };

  const bulkUpdateExpiration = async () => {
    if (!bulkExpirationDate) {
      Alert.alert('Erro', 'Selecione uma data de validade');
      return;
    }

    try {
      const expirationDateStr = bulkExpirationDate.toISOString().split('T')[0];
      await Promise.all(
        selectedItems.map(id => {
          const item = items.find(i => i.id === id);
          return api.put(`/casa/stock/${id}`, {
            ...item,
            expiration_date: expirationDateStr,
          });
        })
      );
      Alert.alert('Sucesso', `Data de validade atualizada para ${selectedItems.length} ${selectedItems.length === 1 ? 'item' : 'itens'}`);
      setShowBulkExpirationModal(false);
      exitSelectionMode();
      await loadItems();
    } catch (error) {
      console.error('Error updating expiration:', error);
      Alert.alert('Erro', 'Não foi possível atualizar a data de validade');
    }
  };

  const updateQuantity = async (item: any, newQuantity: number) => {
    if (newQuantity === 0) {
      setSelectedItem(item);
      setShowZeroModal(true);
      return;
    }

    try {
      await api.put(`/casa/stock/${item.id}`, { quantity: newQuantity });
      await loadItems();
    } catch (error) {
      console.error('Error updating quantity:', error);
      Alert.alert('Erro', 'Não foi possível atualizar a quantidade');
    }
  };

  const handleZeroQuantity = async (addToShopping: boolean) => {
    if (!selectedItem) return;

    try {
      if (addToShopping) {
        await api.post('/casa/shopping', {
          name: selectedItem.name,
          category: selectedItem.category,
          quantity: 1,
          checked: false,
        });
        await api.delete(`/casa/stock/${selectedItem.id}`);
        Alert.alert('Sucesso', 'Item removido do estoque e adicionado à lista de compras');
      } else {
        await api.delete(`/casa/stock/${selectedItem.id}`);
        Alert.alert('Sucesso', 'Item removido do estoque');
      }

      await loadItems();
    } catch (error) {
      console.error('Error handling zero quantity:', error);
      Alert.alert('Erro', 'Não foi possível processar a ação');
    } finally {
      setShowZeroModal(false);
      setSelectedItem(null);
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
            await api.delete(`/casa/stock/${itemId}`);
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

  const isExpiringSoon = (expirationDate: string) => {
    if (!expirationDate) return false;
    const expDate = new Date(expirationDate);
    const today = new Date();
    const diffDays = Math.ceil((expDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    return diffDays <= 7 && diffDays >= 0;
  };

  const isExpired = (expirationDate: string) => {
    if (!expirationDate) return false;
    const expDate = new Date(expirationDate);
    const today = new Date();
    return expDate < today;
  };

  return (
    <View style={styles.container}>
      <ModuleHeader title="Estoque de Casa" color={STOCK_COLOR} />

      {selectionMode && (
        <View style={styles.selectionBar}>
          <TouchableOpacity onPress={exitSelectionMode} style={styles.selectionButton}>
            <Ionicons name="close" size={24} color={COLORS.text} />
          </TouchableOpacity>
          <Text style={styles.selectionText}>
            {selectedItems.length} {selectedItems.length === 1 ? 'selecionado' : 'selecionados'}
          </Text>
          <View style={styles.selectionActions}>
            <TouchableOpacity onPress={selectAll} style={styles.actionButton}>
              <Ionicons name="checkbox-outline" size={20} color={COLORS.primary} />
              <Text style={styles.actionButtonText}>Todos</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={openBulkExpirationModal} style={styles.actionButton}>
              <Ionicons name="calendar-outline" size={20} color={COLORS.primary} />
              <Text style={styles.actionButtonText}>Validade</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={bulkDelete} style={styles.actionButton}>
              <Ionicons name="trash-outline" size={20} color={COLORS.danger} />
              <Text style={[styles.actionButtonText, { color: COLORS.danger }]}>Excluir</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      <ScrollView
        style={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {items.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="cube-outline" size={64} color={COLORS.textSecondary} />
            <Text style={styles.emptyText}>Nenhum item no estoque</Text>
            <Text style={styles.emptySubtext}>Adicione itens para começar</Text>
          </View>
        ) : (
          items.map((item) => (
            <TouchableOpacity
              key={item.id}
              onPress={() => handleItemPress(item)}
              onLongPress={() => handleItemLongPress(item)}
              activeOpacity={0.7}
            >
              <View
                style={[
                  styles.itemCard,
                  isExpired(item.expiration_date) && styles.expiredCard,
                  isExpiringSoon(item.expiration_date) && styles.expiringCard,
                  selectionMode && selectedItems.includes(item.id) && styles.selectedCard,
                ]}
              >
                {selectionMode && (
                  <View style={styles.checkbox}>
                    {selectedItems.includes(item.id) ? (
                      <Ionicons name="checkbox" size={24} color={STOCK_COLOR} />
                    ) : (
                      <Ionicons name="square-outline" size={24} color={COLORS.border} />
                    )}
                  </View>
                )}
                <View style={styles.itemHeader}>
                  <View style={styles.itemInfo}>
                    <Text style={styles.itemName}>{item.name}</Text>
                    {item.category && (
                      <Text style={styles.itemCategory}>{item.category}</Text>
                    )}
                    {item.expiration_date && (
                      <Text
                        style={[
                          styles.itemExpiration,
                          isExpired(item.expiration_date) && styles.expiredText,
                          isExpiringSoon(item.expiration_date) && styles.expiringText,
                        ]}
                      >
                        {isExpired(item.expiration_date) ? '⚠️ Vencido: ' : '📅 Validade: '}
                        {format(new Date(item.expiration_date), "dd/MM/yyyy", { locale: ptBR })}
                      </Text>
                    )}
                  </View>
                  {!selectionMode && (
                    <TouchableOpacity 
                      onPress={(e) => deleteItem(item.id, e)}
                      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    >
                      <Ionicons name="trash-outline" size={24} color={COLORS.danger} />
                    </TouchableOpacity>
                  )}
                </View>

                {!selectionMode && (
                  <View style={styles.quantityControl}>
                    <TouchableOpacity
                      style={styles.quantityButton}
                      onPress={(e) => {
                        e.stopPropagation();
                        updateQuantity(item, Math.max(0, item.quantity - 1));
                      }}
                    >
                      <Ionicons name="remove" size={20} color={COLORS.white} />
                    </TouchableOpacity>
                    <Text style={styles.quantity}>{item.quantity}</Text>
                    <TouchableOpacity
                      style={styles.quantityButton}
                      onPress={(e) => {
                        e.stopPropagation();
                        updateQuantity(item, item.quantity + 1);
                      }}
                    >
                      <Ionicons name="add" size={20} color={COLORS.white} />
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>

      {!selectionMode && (
        <TouchableOpacity
          style={[styles.fab, { backgroundColor: user?.accent_color || COLORS.primary }]}
          onPress={() => router.push('/modules/casa/add-stock' as any)}
        >
          <Ionicons name="add" size={32} color={COLORS.white} />
        </TouchableOpacity>
      )}

      <Modal visible={showZeroModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Ionicons name="alert-circle" size={48} color={COLORS.warning} style={styles.modalIcon} />
            <Text style={styles.modalTitle}>Estoque Zerado</Text>
            <Text style={styles.modalText}>
              O item "{selectedItem?.name}" chegou a zero e será removido do estoque.{"\n\n"}
              Deseja adicionar à lista de compras?
            </Text>
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.button, styles.cancelButton]}
                onPress={() => handleZeroQuantity(false)}
              >
                <Text style={styles.cancelButtonText}>Não, só remover</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.button, styles.confirmButton, { backgroundColor: user?.accent_color || COLORS.primary }]}
                onPress={() => handleZeroQuantity(true)}
              >
                <Text style={styles.confirmButtonText}>Sim, adicionar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={showBulkExpirationModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Ionicons name="calendar" size={48} color={STOCK_COLOR} style={styles.modalIcon} />
            <Text style={styles.modalTitle}>Atualizar Validade</Text>
            <Text style={styles.modalText}>
              Atualizar data de validade para {selectedItems.length} {selectedItems.length === 1 ? 'item' : 'itens'}
            </Text>
            <DatePickerInput
              label="Nova data de validade"
              value={bulkExpirationDate}
              onChange={setBulkExpirationDate}
              mode="date"
              minimumDate={new Date()}
              required
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.button, styles.cancelButton]}
                onPress={() => setShowBulkExpirationModal(false)}
              >
                <Text style={styles.cancelButtonText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.button, styles.confirmButton, { backgroundColor: user?.accent_color || COLORS.primary }]}
                onPress={bulkUpdateExpiration}
              >
                <Text style={styles.confirmButtonText}>Atualizar</Text>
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
  selectionBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    padding: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  selectionButton: {
    marginRight: SPACING.md,
  },
  selectionText: {
    flex: 1,
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
  },
  selectionActions: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
  },
  actionButtonText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.primary,
    fontWeight: '600',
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
  itemCard: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    borderLeftWidth: 4,
    borderLeftColor: STOCK_COLOR,
  },
  selectedCard: {
    borderColor: STOCK_COLOR,
    borderWidth: 2,
    borderLeftWidth: 4,
  },
  expiredCard: {
    borderLeftColor: COLORS.danger,
    backgroundColor: '#FFF5F5',
  },
  expiringCard: {
    borderLeftColor: COLORS.warning,
    backgroundColor: '#FFFBF0',
  },
  checkbox: {
    position: 'absolute',
    top: SPACING.sm,
    right: SPACING.sm,
    zIndex: 10,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.md,
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.text,
  },
  itemCategory: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  itemExpiration: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  expiredText: {
    color: COLORS.danger,
    fontWeight: '600',
  },
  expiringText: {
    color: COLORS.warning,
    fontWeight: '600',
  },
  quantityControl: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.md,
  },
  quantityButton: {
    backgroundColor: STOCK_COLOR,
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantity: {
    fontSize: FONT_SIZES.xl,
    fontWeight: 'bold',
    color: COLORS.text,
    minWidth: 50,
    textAlign: 'center',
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
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.lg,
  },
  modalContent: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    width: '100%',
    maxWidth: 400,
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
  confirmButton: {},
  confirmButtonText: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.white,
  },
});
