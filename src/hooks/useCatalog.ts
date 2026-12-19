import { useEffect, useState } from 'react'
import { collection, onSnapshot, query, where, type Query } from 'firebase/firestore'
import { db } from '../lib/firebase'

/** Normalleştirilmiş katalog: Kategori → Marka → Model → Nesil/Şasi → Motor/Sürüm → Paket */
export interface Category { id: string; name: string; order?: number; isActive?: boolean }
export interface Brand { id: string; name: string; slug?: string; categoryIds?: string[]; isActive?: boolean; catalogStatus?: 'derin' | 'kismi' | 'yalnizca-model' }
export interface Model { id: string; name: string; brandId: string; categoryIds?: string[]; isActive?: boolean }
export interface Generation { id: string; name: string; brandId?: string; modelId: string; bodyType?: string; startYear?: number | null; endYear?: number | null; note?: string; verified?: boolean; isActive?: boolean }
export interface Variant { id: string; name: string; brandId?: string; modelId: string; generationId: string; fuelType?: string; powerKw?: number; powerHp?: number; powerPs?: number; engineCc?: number; batteryKwh?: number; drive?: string; note?: string; verified?: boolean; source?: string; isActive?: boolean }
export interface Pkg { id: string; name: string; brandId?: string; modelId: string; generationId?: string | null; variantIds?: string[]; startYear?: number | null; endYear?: number | null; market?: string | null; verified?: boolean; source?: string; isActive?: boolean }
export interface Equip { id: string; name: string; group: string }
export interface CatalogData { categories: Category[]; brands: Brand[]; models: Model[]; generations: Generation[]; variants: Variant[]; packages: Pkg[] }

type Named = { name: string; order?: number }
const sortRows = <T extends Named>(rows: T[]) => rows.sort((a, b) => (a.order ?? 9999) - (b.order ?? 9999) || a.name.localeCompare(b.name, 'tr'))

/** build() null dönerse dinlenmez (üst seçim yapılmadıysa gereksiz okuma yapılmaz). */
function useRows<T extends Named>(key: string, build: () => Query | null): T[] {
  const [rows, setRows] = useState<T[]>([])
  useEffect(() => {
    const q = build()
    if (!q) { setRows([]); return }
    return onSnapshot(q, (s) => setRows(sortRows(s.docs.map((d) => ({ id: d.id, ...d.data() }) as unknown as T))), () => {})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])
  return rows
}
const all = (name: string) => () => query(collection(db, name))
const byModel = (name: string, modelId: string) => () => (modelId ? query(collection(db, name), where('modelId', '==', modelId)) : null)

/**
 * Kategoriler ve markalar her zaman; model yalnızca seçili marka, nesil/sürüm/paket yalnızca seçili model için okunur.
 * Pasif kayıtlar da döner; genel site ve formlar `active()` ile süzer, yönetim paneli hepsini görür.
 */
export function useCatalogScoped(brandId: string, modelId: string): CatalogData {
  return {
    categories: useRows<Category & Named>('c', all('vehicleCategories')),
    brands: useRows<Brand & Named>('b', all('vehicleBrands')),
    models: useRows<Model & Named>(`m:${brandId}`, () => (brandId ? query(collection(db, 'vehicleModels'), where('brandId', '==', brandId)) : null)),
    generations: useRows<Generation & Named>(`g:${modelId}`, byModel('vehicleGenerations', modelId)),
    variants: useRows<Variant & Named>(`v:${modelId}`, byModel('vehicleVariants', modelId)),
    packages: useRows<Pkg & Named>(`p:${modelId}`, byModel('vehiclePackages', modelId)),
  }
}

export function useEquipment() { return useRows<Equip & Named>('e', all('vehicleEquipment')) }
