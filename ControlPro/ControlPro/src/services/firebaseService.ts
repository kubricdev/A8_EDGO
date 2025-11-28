import { 
  collection,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../config/firebase';

export interface Product {
  id: string;
  name: string;
  category: string;
  currentStock: number;
  minStock: number;
  price: number;
  barcode?: string;
  createdAt?: any;
  createdBy?: string;
  supplier?: string;
}

const PRODUCTS_COLLECTION = 'products';

function parsePriceToNumber(v: any): number {
  if (typeof v === 'number') return v;
  if (typeof v === 'string') {
    const matched = v.match(/[0-9]+(\.[0-9]+)?/);
    return matched ? Number(matched[0]) : 0;
  }
  return 0;
}

function parseIntSafe(v: any): number {
  if (typeof v === 'number') return v;
  if (typeof v === 'string') {
    const matched = v.match(/[0-9]+/);
    return matched ? Number(matched[0]) : 0;
  }
  return 0;
}

export async function getProducts(): Promise<Product[]> {
  const colRef = collection(db, PRODUCTS_COLLECTION);
  const snapshot = await getDocs(colRef);
  return snapshot.docs.map((d) => {
    const raw = d.data() as any;
    const createdMillis = raw.createdAt?.toMillis ? raw.createdAt.toMillis() : (raw.createdAt ?? null);
    const normalized: Product = {
      id: d.id,
      name: raw.name ?? raw.nombre ?? 'Sin nombre',
      category: raw.category ?? 'General',
      currentStock: raw.currentStock ?? parseIntSafe(raw.unidades),
      minStock: raw.minStock ?? 0,
      price: parsePriceToNumber(raw.price ?? raw.precio),
      barcode: raw.barcode ?? raw.codigo,
      createdAt: createdMillis,
      createdBy: raw.createdBy,
      supplier: raw.supplier ?? raw.proveedor,
    };
    return normalized;
  });
}

export interface AddProductInput {
  name: string;
  category: string;
  currentStock: number;
  minStock: number;
  price: number;
  barcode?: string;
  createdBy?: string;
  nombre?: string;
  precio?: string;
  proveedor?: string;
  unidades?: string;
  codigo?: string;
}

export async function addProduct(input: AddProductInput): Promise<string> {
  const colRef = collection(db, PRODUCTS_COLLECTION);
  const docData = {
    name: input.name,
    category: input.category,
    currentStock: input.currentStock,
    minStock: input.minStock,
    price: input.price,
    barcode: input.barcode,
    createdBy: input.createdBy,
    createdAt: serverTimestamp(),
    nombre: input.nombre,
    precio: input.precio,
    proveedor: input.proveedor,
    unidades: input.unidades,
    codigo: input.codigo,
  };
  const docRef = await addDoc(colRef, docData as any);
  return docRef.id;
}

export async function updateProduct(id: string, updates: Partial<Product>): Promise<void> {
  const ref = doc(db, PRODUCTS_COLLECTION, id);
  await updateDoc(ref, updates as any);
}

export async function deleteProduct(id: string): Promise<void> {
  const ref = doc(db, PRODUCTS_COLLECTION, id);
  await deleteDoc(ref);
}
