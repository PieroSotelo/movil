/* global __dirname */
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const ts = require('typescript');

const ROOT_DIR = path.resolve(__dirname, '..');

// In-memory mock stores for native modules when running in Node.js
const mockAsyncStorageMap = new Map();
const mockSecureStoreMap = new Map();
const mockAlertMessages = [];
const mockSettingsCalls = [];
let mockPermissionStatus = { status: 'granted', canAskAgain: true };

function registerTsAndMocks() {
  const originalLoad = Module._load;
  Module._load = function patchedLoad(request, parent, isMain) {
    if (request.startsWith('@/')) {
      const target = path.join(ROOT_DIR, request.slice(2));
      return originalLoad.call(this, target, parent, isMain);
    }
    if (request === 'react-native') {
      return {
        Platform: { OS: 'ios', select: (obj) => obj.ios ?? obj.default },
        Alert: {
          alert: (title, message, buttons) => mockAlertMessages.push({ title, message, buttons }),
        },
      };
    }
    if (request === 'expo-constants') {
      return { default: { expoConfig: { hostUri: '127.0.0.1:8082' } } };
    }
    if (request === 'expo-linking') {
      return {
        openSettings: async () => { mockSettingsCalls.push(true); },
      };
    }
    if (request === 'expo-secure-store') {
      return {
        getItemAsync: async (k) => mockSecureStoreMap.get(k) ?? null,
        setItemAsync: async (k, v) => { mockSecureStoreMap.set(k, v); },
        deleteItemAsync: async (k) => { mockSecureStoreMap.delete(k); },
      };
    }
    if (request === '@react-native-async-storage/async-storage') {
      return {
        __esModule: true,
        default: {
          getItem: async (k) => mockAsyncStorageMap.get(k) ?? null,
          setItem: async (k, v) => { mockAsyncStorageMap.set(k, v); },
          removeItem: async (k) => { mockAsyncStorageMap.delete(k); },
        },
      };
    }
    if (request === 'expo-image-picker') {
      return {
        requestCameraPermissionsAsync: async () => mockPermissionStatus,
        requestMediaLibraryPermissionsAsync: async () => mockPermissionStatus,
        launchCameraAsync: async () => ({ canceled: true, assets: [] }),
        launchImageLibraryAsync: async () => ({ canceled: true, assets: [] }),
      };
    }
    return originalLoad.call(this, request, parent, isMain);
  };

  require.extensions['.ts'] = function compileTs(module, filename) {
    const source = fs.readFileSync(filename, 'utf8');
    const { outputText } = ts.transpileModule(source, {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
        esModuleInterop: true,
        strict: true,
      },
      fileName: filename,
    });
    return module._compile(outputText, filename);
  };
}

registerTsAndMocks();

const { validateProduct, validatePerson, validateSupplier } = require('../utils/form-validation.ts');
const { isAdminEmail } = require('../utils/validators.ts');
const { decodePerson } = require('../utils/api-validation.ts');
const { calculateProductStats } = require('../services/reports/statistics.service.ts');
const { getSuppliersWithCache } = require('../services/suppliers.service.ts');
const { SupplierLocalService } = require('../services/supplier-local.service.ts');
const { pickImage } = require('../services/image-picker.service.ts');
const { AuthService } = require('../services/auth.service.ts');
const { APP_ROUTES } = require('../constants/config.ts');
const { getAuthRouteRedirect } = require('../utils/auth-route.ts');
const { getProductImages, setProductImage } = require('../utils/product-images.ts');

test('person response decoding never retains password fields', () => {
  const person = decodePerson({
    id: 'person-001',
    name: 'Ana',
    password: 'a-secret-value',
  });

    assert.strictEqual(Object.prototype.hasOwnProperty.call(person, 'password'), false);
  });

  test('tab routes resolve to actual Expo Router screen files', () => {
    const routes = {
      products: 'products',
      suppliers: 'suppliers',
      people: 'people',
      reports: 'reports',
    };

    for (const [key, screen] of Object.entries(routes)) {
      const route = APP_ROUTES[key];
      assert.strictEqual(route, `/(tabs)/${screen}`);
      assert.strictEqual(
        fs.existsSync(path.join(ROOT_DIR, 'app', '(tabs)', `${screen}.tsx`)),
        true,
        `${route} must resolve to an existing Expo Router screen`,
      );
    }
  });

test('private routes redirect before rendering and do not loop for matching sessions', () => {
  assert.strictEqual(getAuthRouteRedirect(false, 'products'), '/login');
  assert.strictEqual(getAuthRouteRedirect(false, 'login'), null);
  assert.strictEqual(getAuthRouteRedirect(true, 'login'), '/(tabs)');
  assert.strictEqual(getAuthRouteRedirect(true, 'products'), null);
});

test('product image updates are immutable and return the persisted map', async () => {
  const before = await getProductImages();
  const added = await setProductImage('product-001', 'data:image/test');

  assert.deepStrictEqual(before, {});
  assert.deepStrictEqual(added, { 'product-001': 'data:image/test' });
  assert.deepStrictEqual(await getProductImages(), added);

  const snapshot = await getProductImages();
  const removed = await setProductImage('product-001', null);

  assert.deepStrictEqual(snapshot, { 'product-001': 'data:image/test' });
  assert.deepStrictEqual(removed, {});
  assert.deepStrictEqual(await getProductImages(), {});
});

// -------------------------------------------------------------
// MOBILE4-57: Representative Mobile Flow Protocol (Real Modules)
// -------------------------------------------------------------
test('representative mobile flow: product validation and inventory statistics', () => {
  const validProductInput = {
    categoryId: 'cat-001',
    supplierId: 'sup-001',
    name: 'Fertilizante Foliar Bio-Q',
    description: 'Bioestimulante agrícola líquido 1L',
    mediaUnit: 'L',
    unitPrice: '45.50',
    quantity: '25',
    expirationDate: '2099-12-31',
  };

  const errors = validateProduct(validProductInput);
  assert.deepStrictEqual(errors, {}, 'Valid product input must pass validateProduct without errors');

  const stats = calculateProductStats([
    {
      id: 'prod-001',
      categoryId: 'cat-001',
      supplierId: 'sup-001',
      name: validProductInput.name,
      description: validProductInput.description,
      mediaUnit: validProductInput.mediaUnit,
      unitPrice: Number(validProductInput.unitPrice),
      quantity: Number(validProductInput.quantity),
      expirationDate: '2099-12-31T00:00:00',
      state: 'A',
      createdDate: null,
      updateDate: null,
      deletedDate: null,
      restoredDate: null,
    },
  ]);

  assert.strictEqual(stats.totalRecords, 1);
  assert.strictEqual(stats.totalInventoryValue, 1137.5, 'Total inventory value matches 45.50 * 25');
});

test('representative mobile flow: supplier validation passes with valid data', () => {
  const errors = validateSupplier({
    commercialName: 'Agroinsumos del Valle SAC',
    ruc: '20601234567',
    phone: '987654321',
    email: 'contacto@example.test',
    ubigeoCode: '150101',
    address: 'Av. Agraria 450, Chincha',
  });

  assert.deepStrictEqual(errors, {}, 'Valid supplier input must pass validateSupplier');
});

// -------------------------------------------------------------
// MOBILE4-58: Negative Test Cases and Error Scenarios (Real Modules)
// -------------------------------------------------------------
test('negative scenario 1: real form validators reject invalid product, supplier, and person inputs', () => {
  const productErrors = validateProduct({
    categoryId: '',
    supplierId: '',
    name: '',
    mediaUnit: 'INVALID',
    unitPrice: '-10',
    quantity: '-5',
    expirationDate: '2020-01-01',
  });

  assert.ok(productErrors.name, 'Product name error reported');
  assert.ok(productErrors.unitPrice, 'Product price error reported');
  assert.ok(productErrors.quantity, 'Product quantity error reported');
  assert.ok(productErrors.expirationDate, 'Product expiration error reported');

  const supplierErrors = validateSupplier({
    commercialName: '',
    ruc: '12345',
    phone: '999',
    email: 'correo-sin-arroba',
    ubigeoCode: '15',
    address: '',
  });
  assert.ok(supplierErrors.commercialName);
  assert.ok(supplierErrors.ruc);
  assert.ok(supplierErrors.email);

  const personErrors = validatePerson(
    {
      ubigeoCode: '150101',
      role: 'CLI',
      name: 'Juan',
      lastName: 'Perez',
      documentType: 'DNI',
      documentNumber: '12345678',
      password: '123',
    },
    false
  );
  assert.ok(personErrors.password, 'Short password must be rejected');

  const longPasswordErrors = validatePerson(
    {
      ubigeoCode: '150101',
      role: 'CLI',
      name: 'Juan',
      lastName: 'Perez',
      documentType: 'DNI',
      documentNumber: '12345678',
      password: 'a'.repeat(65),
    },
    false
  );
  assert.ok(longPasswordErrors.password, 'Overly long password must be rejected');
});

test('product validation rejects missing numeric and required date fields', () => {
  const errors = validateProduct({
    categoryId: 'cat-001',
    supplierId: 'sup-001',
    name: 'Fertilizante',
    mediaUnit: 'L',
    unitPrice: '',
    quantity: '',
    expirationDate: '',
  });

  assert.ok(errors.unitPrice);
  assert.ok(errors.quantity);
  assert.ok(errors.expirationDate);
});

test('negative scenario 2: real getSuppliersWithCache falls back to cache or preserves error when cache is empty', async () => {
  const originalFetch = globalThis.fetch;
  mockAsyncStorageMap.clear();

  // Case A: Network failure with empty cache MUST throw error (not return empty list)
  globalThis.fetch = async () => {
    throw new Error('Network request failed');
  };
  await assert.rejects(
    () => getSuppliersWithCache(),
    (err) => err instanceof Error && err.message.includes('No se pudo conectar'),
    'Network failure with empty cache must reject so UI renders ErrorState'
  );

  // Case B: Network failure with populated cache returns cached data + networkError
  await SupplierLocalService.setCachedSuppliers([
    {
      id: 'cached-1',
      commercialName: 'Proveedor Local Offline SAC',
      phone: '987654321',
      email: 'offline@example.test',
      ubigeoCode: '150101',
      ruc: '20123456789',
      address: 'Av. Central 100',
      state: 'A',
      createdDate: null,
      updateDate: null,
      deletedDate: null,
      restoredDate: null,
    },
  ]);

  const offlineResult = await getSuppliersWithCache();
  assert.strictEqual(offlineResult.isOffline, true);
  assert.strictEqual(offlineResult.suppliers.length, 1);
  assert.ok(offlineResult.networkError, 'Offline result preserves network error reason');

  globalThis.fetch = originalFetch;
});

test('negative scenario 3: real image-picker permission rejection is detected', async () => {
  mockAlertMessages.length = 0;
  mockSettingsCalls.length = 0;
  mockPermissionStatus = { status: 'denied', canAskAgain: false };

  const selectedImage = await pickImage('library', 'adjuntar un logo del proveedor');
  assert.strictEqual(selectedImage, null);
  const blockedPermissionAlert = mockAlertMessages.at(-1);
  assert.strictEqual(blockedPermissionAlert.title, 'Permiso de galería requerido');
  assert.strictEqual(
    blockedPermissionAlert.buttons.some((button) => button.text === 'Abrir ajustes'),
    true,
    'Blocked permission offers a direct route to app settings',
  );
  blockedPermissionAlert.buttons.find((button) => button.text === 'Abrir ajustes').onPress();
  await new Promise((resolve) => setImmediate(resolve));
  assert.strictEqual(mockSettingsCalls.length, 1);

  mockPermissionStatus = { status: 'denied', canAskAgain: true };
  await pickImage('camera', 'fotografiar la ficha del proveedor');
  assert.strictEqual(mockAlertMessages.at(-1).title, 'Permiso de cámara requerido');
  assert.strictEqual(
    mockAlertMessages.at(-1).message,
    'Para fotografiar la ficha del proveedor, permite el acceso a la cámara.',
  );

  mockPermissionStatus = { status: 'granted', canAskAgain: true };
});

test('supplier drafts never persist or return credential-like fields', async () => {
  const draft = {
    commercialName: 'Proveedor Demo',
    ruc: '20123456789',
    phone: '987654321',
    email: 'demo@example.test',
    ubigeoCode: '150101',
    address: 'Av. Central 100',
    photoUri: null,
    isEditing: false,
    password: 'must-not-be-saved',
    accessToken: 'must-not-be-saved',
  };

  await SupplierLocalService.saveSupplierDraft(draft);
  const storedValue = JSON.parse(mockAsyncStorageMap.get('@los_queens_agro:supplier_form_draft'));
  mockAsyncStorageMap.set(
    '@los_queens_agro:supplier_form_draft',
    JSON.stringify({ ...storedValue, password: 'legacy-secret', accessToken: 'legacy-token' }),
  );
  const loadedDraft = await SupplierLocalService.getSupplierDraft();

  assert.strictEqual(Object.hasOwn(storedValue, 'password'), false);
  assert.strictEqual(Object.hasOwn(storedValue, 'accessToken'), false);
  assert.strictEqual(Object.hasOwn(loadedDraft, 'password'), false);
  assert.strictEqual(Object.hasOwn(loadedDraft, 'accessToken'), false);
  assert.strictEqual(loadedDraft.commercialName, draft.commercialName);
});

test('negative scenario 4: real AuthService rejects non-admin users and stores session securely', async () => {
  const originalFetch = globalThis.fetch;
  mockSecureStoreMap.clear();

  globalThis.fetch = async () =>
    new Response(
      JSON.stringify([
        { id: '1', name: 'Carlos', lastName: 'Admin', email: 'carlos.admin@example.test', role: 'ADM' },
        { id: '2', name: 'Maria', lastName: 'Cliente', email: 'maria.cliente@example.test', role: 'CLI' },
      ]),
      { status: 200, headers: { 'content-type': 'application/json' } }
    );

  const adminUser = await AuthService.signIn('carlos.admin@example.test');
  assert.strictEqual(adminUser.role, 'ADM');
  const stored = await AuthService.getCurrentUser();
  assert.strictEqual(stored?.email, 'carlos.admin@example.test');

  await assert.rejects(
    () => AuthService.signIn('maria.cliente@example.test'),
    (err) => err instanceof Error && err.message.includes('Acceso denegado')
  );

  assert.strictEqual(isAdminEmail('usuario@example.test'), false);
  assert.strictEqual(isAdminEmail('admin.demo@example.test'), true);

  await AuthService.signOut();
  assert.strictEqual(await AuthService.getCurrentUser(), null);

  globalThis.fetch = originalFetch;
});
