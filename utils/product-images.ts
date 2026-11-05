import { getStoredValue, setStoredValue } from './storage';

const PRODUCT_IMAGES_KEY = '@los-queens-agro/product-images';

type ProductImages = Record<string, string>;

export async function getProductImages(): Promise<ProductImages> {
  return (await getStoredValue<ProductImages>(PRODUCT_IMAGES_KEY)) ?? {};
}

export async function setProductImage(productId: string, uri: string | null): Promise<void> {
  const images = await getProductImages();
  if (uri) images[productId] = uri;
  else delete images[productId];
  await setStoredValue(PRODUCT_IMAGES_KEY, images);
}
