import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { 
  addProduct, 
  getProducts, 
  updateProduct, 
  deleteProduct 
} from '../../services/firebaseService';


interface Product {
  id: string;
  name: string;
  category: string;
  currentStock: number;
  minStock: number;
  price: number;
  barcode?: string;
}

interface ProductsState {
  items: Product[];
  loading: boolean;
  error: string | null;
}

const initialState: ProductsState = {
  items: [],
  loading: false,
  error: null,
};

export const fetchProducts = createAsyncThunk(
  'products/fetchProducts',
  async () => {
    const products = await getProducts();
    return products;
  }
);

const productsSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.items = (action.payload as any[]).map((p) => {
          const created = (p?.createdAt && typeof p.createdAt === 'object' && typeof p.createdAt.toMillis === 'function')
            ? p.createdAt.toMillis()
            : p?.createdAt ?? null;
          return { ...p, createdAt: created } as any;
        });
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Error al cargar productos';
      });
  },
});

export const { clearError } = productsSlice.actions;
export default productsSlice.reducer;
