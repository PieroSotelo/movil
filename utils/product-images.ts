import { getStoredValue, setStoredValue } from './storage';

const PRODUCT_IMAGES_KEY = '@los-queens-agro/product-images';

type ProductImages = Record<string, string>;

export async function getProductImages(): Promise<ProductImages> {
  return (await getStoredValue<ProductImages>(PRODUCT_IMAGES_KEY)) ?? {};
}

export async function setProductImage(
  productId: string,
  uri: string | null,
): Promise<ProductImages> {
  const images = await getProductImages();
  const nextImages = { ...images };
  if (uri) nextImages[productId] = uri;
  else delete nextImages[productId];
  await setStoredValue(PRODUCT_IMAGES_KEY, nextImages);
  return nextImages;
}
