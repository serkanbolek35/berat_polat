import type { CatalogData, Generation, Pkg, Variant } from '../hooks/useCatalog'

export const active = <T extends { isActive?: boolean }>(xs: T[]) => xs.filter((x) => x.isActive !== false)

type Years = { startYear?: number | null; endYear?: number | null }
export const yearsOverlap = (a: Years, b: Years) =>
  (a.startYear ?? -Infinity) <= (b.endYear ?? Infinity) && (b.startYear ?? -Infinity) <= (a.endYear ?? Infinity)

export const variantsFor = (variants: Variant[], generationId: string) => active(variants).filter((v) => v.generationId === generationId)

/**
 * Seçili araca uygun paketler: aynı model; nesil seçiliyse o nesle bağlı paketler (nesli olmayanlar yıl aralığı çakışıyorsa);
 * sürüm seçiliyse ve paket belirli sürümlere bağlıysa yalnızca o sürümler.
 */
export function packagesFor(pkgs: Pkg[], modelId: string, gen?: Generation, variant?: Variant): Pkg[] {
  return active(pkgs).filter((p) =>
    p.modelId === modelId &&
    (!gen || (p.generationId ? p.generationId === gen.id : yearsOverlap(p, gen))) &&
    (!variant || !p.variantIds?.length || p.variantIds.includes(variant.id)))
}

export interface Selection { categoryId?: string; brandId?: string; modelId?: string; generationId?: string; variantId?: string; packageId?: string }
export interface Derived { category?: string; brand?: string; model?: string; generation?: string; variant?: string; package?: string; errors: string[] }

/** Kimliklerden okunabilir adları türetir ve üst-alt ilişkisinin tutarlılığını doğrular. */
export function deriveVehicleCatalogFields(sel: Selection, c: CatalogData): Derived {
  const errors: string[] = []
  const category = c.categories.find((x) => x.id === sel.categoryId)
  const brand = c.brands.find((x) => x.id === sel.brandId)
  const model = c.models.find((x) => x.id === sel.modelId)
  const gen = c.generations.find((x) => x.id === sel.generationId)
  const variant = c.variants.find((x) => x.id === sel.variantId)
  const pkg = c.packages.find((x) => x.id === sel.packageId)
  if (sel.brandId && !brand) errors.push('Marka katalogda bulunamadı.')
  if (sel.modelId && !model) errors.push('Model katalogda bulunamadı.')
  if (brand && model && model.brandId !== brand.id) errors.push('Model, seçili markaya ait değil.')
  if (model && gen && gen.modelId !== model.id) errors.push('Nesil, seçili modele ait değil.')
  if (gen && variant && variant.generationId !== gen.id) errors.push('Sürüm, seçili nesle ait değil.')
  if (model && pkg && pkg.modelId !== model.id) errors.push('Paket, seçili modele ait değil.')
  if (gen && pkg && pkg.generationId && pkg.generationId !== gen.id) errors.push('Paket, seçili nesle ait değil.')
  return { category: category?.name, brand: brand?.name, model: model?.name, generation: gen?.name, variant: variant?.name, package: pkg?.name, errors }
}

/** Eski (yalnızca ad içeren) ilanları katalog kimliklerine eşler; o an yüklü olan kayıtlarla ilerleyebildiği kadar çözer. */
export function matchLegacy(n: { category?: string; brand?: string; model?: string; generation?: string; variant?: string; package?: string }, c: CatalogData): Selection {
  const eq = (a?: string, b?: string) => !!a && !!b && a.trim().toLocaleLowerCase('tr') === b.trim().toLocaleLowerCase('tr')
  const out: Selection = {}
  out.categoryId = c.categories.find((x) => eq(x.name, n.category))?.id
  const brand = c.brands.find((x) => eq(x.name, n.brand)); out.brandId = brand?.id
  const model = brand ? c.models.find((x) => x.brandId === brand.id && eq(x.name, n.model)) : undefined; out.modelId = model?.id
  const gen = model ? c.generations.find((x) => x.modelId === model.id && eq(x.name, n.generation)) : undefined; out.generationId = gen?.id
  out.variantId = gen ? c.variants.find((x) => x.generationId === gen.id && eq(x.name, n.variant))?.id : undefined
  out.packageId = model ? c.packages.find((x) => x.modelId === model.id && eq(x.name, n.package) && (!gen || !x.generationId || x.generationId === gen.id))?.id : undefined
  return out
}
