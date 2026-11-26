export async function convertImageUriToDataUrl(uri: string): Promise<string> {
  const response = await fetch(uri);
  if (!response.ok) {
    throw new Error(`No se pudo leer la imagen seleccionada (HTTP ${response.status}).`);
  }

  const blob = await response.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        reject(new Error('No se pudo preparar la imagen para guardarla localmente.'));
        return;
      }
      resolve(reader.result);
    };
    reader.onerror = () => reject(new Error('No se pudo preparar la imagen para guardarla localmente.'));
    reader.onabort = () => reject(new Error('La preparación de la imagen fue cancelada.'));
    reader.readAsDataURL(blob);
  });
}
