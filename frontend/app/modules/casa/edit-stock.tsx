import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Alert, KeyboardAvoidingView, Platform } from 'react-native';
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
  const [expirationDate, setExpirationDate] = useState<Date | null>(null);
  const [barcode, setBarcode] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadItem();
  }, []);

  const loadItem = async () => {
    try {
      const response = await api.get('/casa/stock');
      const item = response.data.find((i: any) => i.id === itemId);
      if (item) {
        setName(item.name || '');
        setQuantity(item.quantity?.toString() || '1');
        setCategory(item.category || '');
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
        category: category.trim() || undefined,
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
            <Text style={styles.label}>Categoria</Text>
            <TextInput
              style={styles.input}
              value={category}
              onChangeText={setCategory}
              placeholder="Ex: Grãos, Laticínios, Limpeza..."
              placeholderTextColor={COLORS.textSecondary}
            />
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
  label: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.sm,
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
});
