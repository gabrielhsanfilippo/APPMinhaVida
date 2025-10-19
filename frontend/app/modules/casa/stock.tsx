import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl, Alert, Modal, TextInput } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../../../utils/colors';
import { useAuth } from '../../../contexts/AuthContext';
import ModuleHeader from '../../../components/ModuleHeader';
import api from '../../../utils/api';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const STOCK_COLOR = '#A8D5E2'; // Azul pastel

export default function Stock() {
  const router = useRouter();
  const { user } = useAuth();
  const [items, setItems] = useState<any[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [showZeroModal, setShowZeroModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState<any>(null);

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

  const updateQuantity = async (item: any, newQuantity: number) => {
    // Se chegou a zero, mostrar modal de confirmação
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
        // Adicionar à lista de compras com quantidade 1
        await api.post('/casa/shopping', {
          name: selectedItem.name,
          category: selectedItem.category,
          quantity: 1,
          checked: false,
        });
        // Deletar do estoque
        await api.delete(`/casa/stock/${selectedItem.id}`);
        Alert.alert('Sucesso', 'Item removido do estoque e adicionado à lista de compras');
      } else {
        // Apenas deletar do estoque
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

  const deleteItem = async (itemId: string) => {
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
            <View
              key={item.id}
              style={[
                styles.itemCard,
                isExpired(item.expiration_date) && styles.expiredCard,
                isExpiringSoon(item.expiration_date) && styles.expiringCard,
              ]}
            >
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
                <TouchableOpacity 
                  onPress={() => deleteItem(item.id)}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <Ionicons name="trash-outline" size={24} color={COLORS.danger} />
                </TouchableOpacity>
              </View>

              <View style={styles.quantityControl}>
                <TouchableOpacity
                  style={styles.quantityButton}
                  onPress={() => updateQuantity(item, Math.max(0, item.quantity - 1))}
                >
                  <Ionicons name="remove" size={20} color={COLORS.white} />
                </TouchableOpacity>
                <Text style={styles.quantity}>{item.quantity}</Text>
                <TouchableOpacity
                  style={styles.quantityButton}
                  onPress={() => updateQuantity(item, item.quantity + 1)}
                >
                  <Ionicons name="add" size={20} color={COLORS.white} />
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
      </ScrollView>

      <TouchableOpacity
        style={[styles.fab, { backgroundColor: user?.accent_color || COLORS.primary }]}
        onPress={() => router.push('/modules/casa/add-stock' as any)}
      >
        <Ionicons name="add" size={32} color={COLORS.white} />
      </TouchableOpacity>

      {/* Modal quando quantidade chega a zero */}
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
  itemCard: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    borderLeftWidth: 4,
    borderLeftColor: STOCK_COLOR,
  },
  expiredCard: {
    borderLeftColor: COLORS.danger,
    backgroundColor: '#FFF5F5',
  },
  expiringCard: {
    borderLeftColor: COLORS.warning,
    backgroundColor: '#FFFBF0',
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
