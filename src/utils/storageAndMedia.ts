import { CmsPageId, LpbStoreState } from '../types/lpb';

export const MAX_MEDIA_BYTES = 200 * 1024; // 200 Ko après compression

export interface CompressedImageResult {
  dataUrl: string;
  sizeBytes: number;
  width: number;
  height: number;
}

function dataUrlByteSize(dataUrl: string): number {
  const commaIdx = dataUrl.indexOf(',');
  if (commaIdx < 0) return dataUrl.length;
  const base64 = dataUrl.slice(commaIdx + 1);
  return Math.ceil((base64.length * 3) / 4);
}

/**
 * Redimensionne et compresse une image locale en Data URL <= 200 Ko
 * pour stockage sécurisé dans localStorage (sans prétendre simuler Cloudflare R2).
 */
export async function compressImageToDataUrl(
  file: File,
  maxBytes: number = MAX_MEDIA_BYTES
): Promise<CompressedImageResult> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Seuls les fichiers image (JPG, PNG, WebP) sont acceptés.');
  }

  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') resolve(reader.result);
      else reject(new Error('Impossible de lire le fichier image.'));
    };
    reader.onerror = () => reject(new Error('Erreur de lecture du fichier image.'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Image corrompue ou format non pris en charge.'));
    el.src = rawDataUrl;
  });

  const maxDimensions = [1200, 960, 760, 580];
  const qualities = [0.82, 0.72, 0.62, 0.52, 0.42];

  for (const maxDim of maxDimensions) {
    const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Votre navigateur ne permet pas la compression d’image locale.');
    }
    ctx.fillStyle = '#FAF9F6';
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);

    for (const quality of qualities) {
      const candidate = canvas.toDataURL('image/jpeg', quality);
      const sizeBytes = dataUrlByteSize(candidate);
      if (sizeBytes <= maxBytes) {
        return { dataUrl: candidate, sizeBytes, width, height };
      }
    }
  }

  throw new Error(
    `L’image dépasse la limite de ${Math.round(maxBytes / 1024)} Ko même après compression. Choisissez un visuel plus léger.`
  );
}

/**
 * Recense toutes les utilisations d'un média dans le catalogue, les collections,
 * les univers et le CMS (publié + brouillon) pour empêcher toute suppression cassante.
 */
export function getMediaUsageReferences(assetUrl: string, state: LpbStoreState): string[] {
  const usages: string[] = [];

  for (const product of state.products) {
    if (product.images.some((img) => img.url === assetUrl)) {
      usages.push(`Produit : ${product.title}`);
    }
  }

  for (const col of state.collections) {
    if (col.imageUrl === assetUrl) {
      usages.push(`Collection : ${col.name}`);
    }
  }

  for (const uni of state.universes) {
    if (uni.imageUrl === assetUrl) {
      usages.push(`Univers : ${uni.name}`);
    }
  }

  const pageIds = Object.keys(state.cmsPages || {}) as CmsPageId[];
  for (const pageId of pageIds) {
    const page = state.cmsPages[pageId];
    if (!page) continue;

    for (const sec of page.published.sections) {
      if (sec.imageUrl === assetUrl) {
        usages.push(`CMS ${page.label} (publié) : ${sec.label}`);
      }
    }
    for (const sec of page.draft.sections) {
      if (sec.imageUrl === assetUrl) {
        const alreadyListed = usages.includes(`CMS ${page.label} (publié) : ${sec.label}`);
        if (!alreadyListed) {
          usages.push(`CMS ${page.label} (brouillon) : ${sec.label}`);
        }
      }
    }
  }

  return usages;
}

export function estimateStateSizeKb(state: LpbStoreState): number {
  try {
    const bytes = new Blob([JSON.stringify(state)]).size;
    return Math.round((bytes / 1024) * 10) / 10;
  } catch {
    return Math.round((JSON.stringify(state).length / 1024) * 10) / 10;
  }
}

export interface SchemaValidationResult {
  ok: boolean;
  state?: LpbStoreState;
  error?: string;
}

/**
 * Valide un fichier JSON importé avant de remplacer l'état local.
 */
export function validateImportedDemoState(raw: unknown): SchemaValidationResult {
  if (!raw || typeof raw !== 'object') {
    return { ok: false, error: 'Le fichier JSON doit contenir un objet de données valide.' };
  }

  const data = raw as Partial<LpbStoreState>;

  if (data.schemaId !== 'lpb-demo:v1') {
    return {
      ok: false,
      error:
        'Schéma non reconnu : la clé "schemaId": "lpb-demo:v1" est requise pour l’importation.',
    };
  }

  if (!data.settings || typeof data.settings !== 'object' || !data.settings.boutique || !data.settings.fulfillment) {
    return {
      ok: false,
      error: 'La section "settings" (boutique et paramètres de commande) est incomplète.',
    };
  }

  if (!Array.isArray(data.products) || data.products.length === 0) {
    return {
      ok: false,
      error: 'Le catalogue "products" doit contenir au moins un produit valide.',
    };
  }

  for (const prod of data.products) {
    if (
      !prod ||
      typeof prod.id !== 'string' ||
      typeof prod.title !== 'string' ||
      typeof prod.priceCents !== 'number' ||
      !Array.isArray(prod.variants) ||
      prod.variants.length === 0
    ) {
      return {
        ok: false,
        error: `Structure produit invalide détectée (${prod?.title || prod?.id || 'inconnu'}).`,
      };
    }
  }

  if (!Array.isArray(data.collections) || !Array.isArray(data.mediaLibrary)) {
    return {
      ok: false,
      error: 'Les collections ou la médiathèque sont manquantes dans le fichier importé.',
    };
  }

  const requiredPages: CmsPageId[] = [
    'accueil',
    'notre-maison',
    'creations-sur-mesure',
    'boutique-contact',
    'faq',
  ];
  if (!data.cmsPages || typeof data.cmsPages !== 'object') {
    return { ok: false, error: 'La structure "cmsPages" est absente du fichier JSON.' };
  }
  for (const pageId of requiredPages) {
    const page = data.cmsPages[pageId];
    if (!page || !page.published || !page.draft || !Array.isArray(page.published.sections)) {
      return {
        ok: false,
        error: `La page CMS prédéfinie "${pageId}" est manquante ou invalide.`,
      };
    }
  }

  if (
    !Array.isArray(data.demoOrders) ||
    !Array.isArray(data.customRequests) ||
    !Array.isArray(data.contactMessages)
  ) {
    return {
      ok: false,
      error: 'Les collections de commandes, demandes sur mesure ou messages sont invalides.',
    };
  }

  return { ok: true, state: data as LpbStoreState };
}
