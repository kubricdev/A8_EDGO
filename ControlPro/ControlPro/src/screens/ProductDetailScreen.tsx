import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { useDispatch } from 'react-redux';
import { AppDispatch } from '../store/store';
import { deleteProduct } from '../services/firebaseService';
import { fetchProducts } from '../store/slices/productsSlice';

export default function ProductDetailScreen({ route, navigation }: any) {
  const dispatch = useDispatch<AppDispatch>();
  const product = route?.params?.product;

  const created = product?.createdAt ? new Date(product.createdAt) : null;

  const handleDelete = () => {
    Alert.alert('Eliminar Producto', `¿Eliminar "${product?.name}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteProduct(product.id);
            await dispatch(fetchProducts());
            navigation.goBack();
          } catch (e: any) {
            const code = e?.code ? String(e.code) : undefined;
            const msg = e?.message ? String(e.message) : 'No se pudo eliminar';
            Alert.alert('Error', code ? `${msg} (${code})` : msg);
          }
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{product?.name}</Text>
      <Text style={styles.text}>Categoría: {product?.category || 'General'}</Text>
      <Text style={styles.text}>Proveedor: {product?.supplier || 'N/D'}</Text>
      <Text style={styles.text}>Stock: {product?.currentStock} (mín {product?.minStock})</Text>
      <Text style={styles.text}>Precio: ${Number(product?.price || 0).toFixed(2)}</Text>
      <Text style={styles.text}>Código: {product?.barcode || 'N/D'}</Text>
      <Text style={styles.text}>Creado: {created ? created.toLocaleString() : 'N/D'}</Text>

      <View style={styles.actions}>
        <TouchableOpacity style={[styles.button, styles.primary]} onPress={() => navigation.navigate('EditProduct', { product })}>
          <Text style={styles.buttonText}>Editar</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.button, styles.danger]} onPress={handleDelete}>
          <Text style={styles.buttonText}>Eliminar</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f8f9fa',
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#2196F3',
  },
  text: {
    fontSize: 16,
    color: '#333',
    marginBottom: 8,
  },
  actions: {
    flexDirection: 'row',
    marginTop: 24,
  },
  button: {
    flex: 1,
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginRight: 10,
  },
  primary: {
    backgroundColor: '#2196F3',
  },
  danger: {
    backgroundColor: '#f44336',
    marginRight: 0,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

