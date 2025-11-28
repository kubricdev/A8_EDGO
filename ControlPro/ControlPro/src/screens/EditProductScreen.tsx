import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ActivityIndicator, ScrollView } from 'react-native';
import { useDispatch } from 'react-redux';
import { AppDispatch } from '../store/store';
import { updateProduct } from '../services/firebaseService';
import { fetchProducts } from '../store/slices/productsSlice';

export default function EditProductScreen({ route, navigation }: any) {
  const dispatch = useDispatch<AppDispatch>();
  const product = route?.params?.product;

  const [name, setName] = useState<string>(product?.name ?? '');
  const [category, setCategory] = useState<string>(product?.category ?? '');
  const [currentStock, setCurrentStock] = useState<string>(String(product?.currentStock ?? 0));
  const [minStock, setMinStock] = useState<string>(String(product?.minStock ?? 0));
  const [price, setPrice] = useState<string>(String(product?.price ?? 0));
  const [barcode, setBarcode] = useState<string>(product?.barcode ?? '');
  const [supplier, setSupplier] = useState<string>(product?.supplier ?? '');
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Error', 'Nombre es obligatorio');
      return;
    }

    const current = Number(currentStock);
    const min = Number(minStock);
    const pr = Number(price);

    if ([current, min, pr].some((n) => Number.isNaN(n))) {
      Alert.alert('Error', 'Stock y precio deben ser números válidos');
      return;
    }
    if (current < 0 || min < 0 || pr < 0) {
      Alert.alert('Error', 'Valores no pueden ser negativos');
      return;
    }

    setLoading(true);
    try {
      await updateProduct(product.id, {
        name: name.trim(),
        category: category.trim() || 'General',
        currentStock: current,
        minStock: min,
        price: pr,
        barcode: barcode.trim() || undefined,
        supplier: supplier.trim() || undefined,
      });
      await dispatch(fetchProducts());
      Alert.alert('Éxito', 'Producto actualizado');
      navigation.goBack();
    } catch (e: any) {
      const code = e?.code ? String(e.code) : undefined;
      const msg = e?.message ? String(e.message) : 'No se pudo actualizar el producto';
      Alert.alert('Error', code ? `${msg} (${code})` : msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Editar Producto</Text>

      <TextInput style={styles.input} placeholder="Nombre" value={name} onChangeText={setName} editable={!loading} />
      <TextInput style={styles.input} placeholder="Categoría" value={category} onChangeText={setCategory} editable={!loading} />
      <TextInput style={styles.input} placeholder="Proveedor" value={supplier} onChangeText={setSupplier} editable={!loading} />
      <TextInput style={styles.input} placeholder="Stock actual" value={currentStock} onChangeText={setCurrentStock} keyboardType="number-pad" editable={!loading} />
      <TextInput style={styles.input} placeholder="Stock mínimo" value={minStock} onChangeText={setMinStock} keyboardType="number-pad" editable={!loading} />
      <TextInput style={styles.input} placeholder="Precio" value={price} onChangeText={setPrice} keyboardType="decimal-pad" editable={!loading} />
      <TextInput style={styles.input} placeholder="Código de barras" value={barcode} onChangeText={setBarcode} editable={!loading} />

      <TouchableOpacity style={[styles.button, loading && styles.buttonDisabled]} onPress={handleSave} disabled={loading}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Guardar cambios</Text>}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: '#f8f9fa',
    flexGrow: 1,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#2196F3',
    textAlign: 'center',
  },
  input: {
    backgroundColor: 'white',
    padding: 14,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e1e5e9',
    fontSize: 16,
  },
  button: {
    backgroundColor: '#2196F3',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

