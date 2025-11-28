import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ActivityIndicator, ScrollView } from 'react-native';
import { useDispatch } from 'react-redux';
import { AppDispatch } from '../store/store';
import { addProduct } from '../services/firebaseService';
import { auth } from '../config/firebase';
import { fetchProducts } from '../store/slices/productsSlice';

export default function AddProductScreen({ navigation }: any) {
  const dispatch = useDispatch<AppDispatch>();
  const [codigo, setCodigo] = useState('');
  const [nombre, setNombre] = useState('');
  const [precio, setPrecio] = useState('');
  const [proveedor, setProveedor] = useState('');
  const [unidades, setUnidades] = useState('');
  const [categoria, setCategoria] = useState('');
  const [minStock, setMinStock] = useState('0');
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    if (!auth.currentUser) {
      Alert.alert('Autenticación requerida', 'Inicia sesión para guardar productos');
      navigation.navigate('Login');
      return;
    }
    if (!nombre.trim()) {
      Alert.alert('Error', 'Nombre es obligatorio');
      return;
    }

    const current = Number((unidades || '0').replace(/[^0-9]/g, ''));
    const min = Number(minStock);
    const priceNumMatch = (precio || '').match(/[0-9]+(\.[0-9]+)?/);
    const pr = priceNumMatch ? Number(priceNumMatch[0]) : 0;

    if (Number.isNaN(current) || Number.isNaN(min) || Number.isNaN(pr)) {
      Alert.alert('Error', 'Stock y precio deben ser números válidos');
      return;
    }

    if (current < 0 || min < 0 || pr < 0) {
      Alert.alert('Error', 'Valores no pueden ser negativos');
      return;
    }

    setLoading(true);
    try {
      await addProduct({
        name: nombre.trim(),
        category: categoria.trim() || 'General',
        currentStock: current,
        minStock: min,
        price: pr,
        barcode: codigo.trim() || undefined,
        createdBy: auth.currentUser.uid,
        nombre: nombre.trim(),
        precio: precio.trim(),
        proveedor: proveedor.trim() || undefined,
        unidades: unidades.trim() || undefined,
        codigo: codigo.trim() || undefined,
      });

      await dispatch(fetchProducts());
      Alert.alert('Éxito', 'Producto agregado');
      navigation.goBack();
    } catch (e: any) {
      const code = e?.code ? String(e.code) : undefined;
      const msg = e?.message ? String(e.message) : 'No se pudo guardar el producto';
      Alert.alert('Error', code ? `${msg} (${code})` : msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Agregar Producto</Text>

      <TextInput style={styles.input} placeholder="Código" value={codigo} onChangeText={setCodigo} editable={!loading} />

      <TextInput style={styles.input} placeholder="Nombre" value={nombre} onChangeText={setNombre} editable={!loading} />

      <TextInput style={styles.input} placeholder="Proveedor" value={proveedor} onChangeText={setProveedor} editable={!loading} />

      <TextInput style={styles.input} placeholder="Unidades" value={unidades} onChangeText={setUnidades} keyboardType="number-pad" editable={!loading} />

      <TextInput style={styles.input} placeholder="Categoría (opcional)" value={categoria} onChangeText={setCategoria} editable={!loading} />

      <TextInput style={styles.input} placeholder="Stock mínimo" value={minStock} onChangeText={setMinStock} keyboardType="number-pad" editable={!loading} />

      <TextInput style={styles.input} placeholder="Precio (ej. 950 MXN)" value={precio} onChangeText={setPrecio} editable={!loading} />


      <TouchableOpacity
        style={[styles.button, loading && styles.buttonDisabled]}
        onPress={handleSave}
        disabled={loading}
      >
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Guardar</Text>}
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
