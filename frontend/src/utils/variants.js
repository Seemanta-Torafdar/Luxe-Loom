/**
 * Product variant resolution utility.
 * Resolves per-color imagery, per-size/color pricing, SKU, stock, and fit specs
 * for any catalog item while remaining backwards-compatible with Admin-created items.
 */

function toSkuSegment(label = '') {
  const words = String(label)
    .replace(/[^a-zA-Z0-9\s]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return 'STD';
  if (words.length === 1) return words[0].slice(0, 3).toUpperCase();
  return words
    .slice(0, 3)
    .map((w) => w[0])
    .join('')
    .toUpperCase();
}

export function resolveProductVariant(product, selectedSize, selectedColor) {
  if (!product) return null;

  const size =
    product.sizes?.length && product.sizes.includes(selectedSize)
      ? selectedSize
      : product.sizes?.[0] || 'Standard';
  const colorObj =
    product.colors?.find((c) => c.name === selectedColor) ||
    product.colors?.[0] || { name: 'Default', hex: '#183D35' };
  const color = colorObj.name;
  const colorHex = colorObj.hex || '#183D35';

  const variantOptions = product.variantOptions || {};
  const sizeConfig = variantOptions.sizePricing?.[size] || {};
  const colorConfig = variantOptions.colorMedia?.[color] || {};
  const matrixConfig = variantOptions.variantMatrix?.[`${size}__${color}`] || {};

  // Dynamic CNY pricing (base + size override + optional color delta + optional matrix override)
  const sizeChinaPrice =
    sizeConfig.chinaPriceCny !== undefined ? sizeConfig.chinaPriceCny : product.chinaPriceCny;
  const colorDeltaCny = colorConfig.chinaDeltaCny || 0;
  const chinaPriceCny =
    matrixConfig.chinaPriceCny !== undefined
      ? matrixConfig.chinaPriceCny
      : Number(sizeChinaPrice) + Number(colorDeltaCny);

  const baseOriginal =
    sizeConfig.originalCnyPrice !== undefined
      ? sizeConfig.originalCnyPrice
      : product.originalCnyPrice;
  const originalCnyPrice =
    baseOriginal !== undefined ? Number(baseOriginal) + Number(colorDeltaCny) : undefined;

  const discountPercent =
    originalCnyPrice && originalCnyPrice > chinaPriceCny
      ? Math.round(((originalCnyPrice - chinaPriceCny) / originalCnyPrice) * 100)
      : product.discountPercent || 0;

  const shippingBdt =
    sizeConfig.shippingBdt !== undefined ? sizeConfig.shippingBdt : product.shippingBdt ?? 300;
  const serviceChargeBdt =
    sizeConfig.serviceChargeBdt !== undefined
      ? sizeConfig.serviceChargeBdt
      : product.serviceChargeBdt ?? 200;
  const estimatedDelivery =
    sizeConfig.estimatedDelivery || product.estimatedDelivery || '10–14 Days (Air Cargo)';

  // Variant stock resolution
  const baseStock = Number(product.stock) || 0;
  let stock = baseStock;
  if (matrixConfig.stock !== undefined) {
    stock = matrixConfig.stock;
  } else if (colorConfig.stock !== undefined || sizeConfig.stockDelta !== undefined) {
    const colorStock = colorConfig.stock !== undefined ? colorConfig.stock : baseStock;
    const delta = sizeConfig.stockDelta || 0;
    stock = Math.max(0, colorStock + delta);
  }

  let availability = product.availability || 'In Stock';
  if (matrixConfig.availability) {
    availability = matrixConfig.availability;
  } else if (stock <= 0) {
    availability = 'Out of Stock';
  } else if (product.availability === 'Pre-Order') {
    availability = 'Pre-Order';
  } else if (stock <= 6) {
    availability = 'Low Stock';
  } else {
    availability = 'In Stock';
  }

  // SKU derivation
  const colorCode = colorConfig.skuCode || toSkuSegment(color);
  const sizeCode = sizeConfig.skuCode || toSkuSegment(size);
  const sku = matrixConfig.sku || `${product.sku}-${colorCode}-${sizeCode}`;

  // Color-synced studio photography + gallery assembly
  const colorIndex = Math.max(
    0,
    (product.colors || []).findIndex((c) => c.name === color)
  );
  const fallbackImg =
    product.images?.[colorIndex % Math.max(1, product.images?.length || 1)] ||
    product.images?.[0] ||
    '/images/silk-scarf.jpg';
  const activeImage = colorConfig.image || fallbackImg;

  // Build deduplicated ordered gallery items paired with color metadata when known
  const galleryEntries = [];
  const seenSrc = new Set();
  const pushEntry = (src, mappedColor) => {
    if (!src || seenSrc.has(src)) return;
    seenSrc.add(src);
    galleryEntries.push({ src, colorName: mappedColor || null });
  };

  pushEntry(activeImage, color);
  if (Array.isArray(colorConfig.images)) {
    colorConfig.images.forEach((img) => pushEntry(img, color));
  }
  (product.colors || []).forEach((c) => {
    const mapped = variantOptions.colorMedia?.[c.name]?.image;
    if (mapped) pushEntry(mapped, c.name);
  });
  (product.images || []).forEach((img) => pushEntry(img, null));

  // Merge base specifications with live selected variant rows
  const variantSpecs = [
    { label: 'Selected Color', value: colorConfig.finishNote ? `${color} (${colorConfig.finishNote})` : color },
    ...(product.sizes?.length ? [{ label: 'Selected Size / Edition', value: size }] : []),
    ...(sizeConfig.measurement ? [{ label: 'Dimensions / Fit', value: sizeConfig.measurement }] : []),
    ...(Array.isArray(sizeConfig.specs) ? sizeConfig.specs : []),
  ];

  const existingLabels = new Set(variantSpecs.map((s) => s.label.toLowerCase()));
  const baseSpecs = (product.specifications || []).filter(
    (s) => !existingLabels.has(s.label.toLowerCase())
  );
  const specifications = [...variantSpecs, ...baseSpecs];

  return {
    size,
    color,
    colorHex,
    sku,
    stock,
    availability,
    chinaPriceCny,
    originalCnyPrice,
    discountPercent,
    shippingBdt,
    serviceChargeBdt,
    estimatedDelivery,
    activeImage,
    galleryEntries,
    galleryImages: galleryEntries.map((g) => g.src),
    sizeMeasurement: sizeConfig.measurement || '',
    specifications,
  };
}

/**
 * Returns per-size summary (CNY price, stock, measurement) for interactive size selectors.
 */
export function getSizeOptionSummary(product, size, selectedColor) {
  return resolveProductVariant(product, size, selectedColor);
}

// Keeps light studio shades (e.g., Warm Ivory, Pearl Gold) rich enough for backdrop & wordmark tints
const LIGHT_TINT_OVERRIDES = {
  '#F7F5EF': '#C2AD88',
  '#E9E2D0': '#C6A86E',
  '#DDD6C7': '#BCA682',
  '#8EB2A4': '#5A8D7B',
};

export function getShowcaseTint(hex = '#183D35') {
  const upper = String(hex).toUpperCase();
  return LIGHT_TINT_OVERRIDES[upper] || hex;
}

/**
 * Returns per-color summary (preview image, CNY delta, stock) for interactive color swatches.
 */
export function getColorOptionSummary(product, colorName, selectedSize) {
  return resolveProductVariant(product, selectedSize, colorName);
}
