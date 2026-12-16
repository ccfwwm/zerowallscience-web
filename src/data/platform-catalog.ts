import catalog from './platform-catalog.json';

export interface PlatformModule {
  module_id: string;
  title: string;
  summary: string;
  category: string;
  category_label: string;
  inputs: string[];
  outputs: string[];
  packages: string[];
  validation_status: string;
  available: boolean;
  image_source?: string;
  preview_image: string | null;
  preview_html: string | null;
  detail: string;
  research_questions: string[];
  input_guide: string;
  output_guide: string;
  workflow: string[];
  notes: string[];
  prompt: string;
  accent: string;
}

export interface PlatformCatalogSnapshot {
  snapshotVersion: string;
  source: string;
  syncedAt: string;
  modules: PlatformModule[];
}

export const platformCatalog = catalog as PlatformCatalogSnapshot;
export const platformModules = platformCatalog.modules;
export const platformCategories = [...new Map(platformModules.map(module => [module.category, { value: module.category, label: module.category_label }])).values()];
export const moduleById = new Map(platformModules.map(module => [module.module_id, module]));
