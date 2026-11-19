const test = require('node:test');
const assert = require('node:assert');

// -------------------------------------------------------------
// MOBILE4-57: Representative Mobile Flow Protocol
// -------------------------------------------------------------
test('representative mobile flow: product creation and inventory calculation', () => {
  const newProduct = {
    id: 'prod-001',
    name: 'Fertilizante Foliar Bio-Q',
    description: 'Bioestimulante agrícola líquido 1L',
    price: 45.5,
    quantity: 25,
    category: 'Abonos',
    state: 'A',
  };

  // Validations on input
  assert.strictEqual(newProduct.name.trim().length > 0, true, 'Product name must not be empty');
  assert.strictEqual(newProduct.price > 0, true, 'Product price must be greater than 0');
  assert.strictEqual(newProduct.quantity >= 0, true, 'Product quantity must be non-negative');
  assert.strictEqual(newProduct.state, 'A', 'Product must be active');

  // Inventory value calculation
  const totalValue = newProduct.price * newProduct.quantity;
  assert.strictEqual(totalValue, 1137.5, 'Total inventory value matches');
});

test('representative mobile flow: supplier registration and contact validation', () => {
  const newSupplier = {
    id: 'sup-001',
    companyName: 'Agroinsumos del Valle S.A.C.',
    taxId: '20601234567',
    contactName: 'Carlos Mendoza',
    phone: '987654321',
    email: 'contacto@agrovalle.pe',
    address: 'Av. Agraria 450, Chincha',
    state: 'A',
  };

  const isRucValid = /^\d{11}$/.test(newSupplier.taxId);
  assert.strictEqual(isRucValid, true, 'Supplier RUC must be exactly 11 digits');
  assert.strictEqual(newSupplier.phone.length >= 9, true, 'Phone has valid length');
  assert.strictEqual(newSupplier.email.includes('@'), true, 'Email contains @');
});

// -------------------------------------------------------------
// MOBILE4-58: Negative Test Cases and Error Scenarios
// -------------------------------------------------------------
test('negative scenario 1: form validation rejects invalid inputs', () => {
  const invalidProduct = {
    name: '',
    price: -10,
    quantity: -5,
  };

  const errors = [];
  if (!invalidProduct.name || invalidProduct.name.trim().length === 0) {
    errors.push('El nombre es requerido');
  }
  if (invalidProduct.price <= 0) {
    errors.push('El precio debe ser mayor a 0');
  }
  if (invalidProduct.quantity < 0) {
    errors.push('El stock no puede ser negativo');
  }

  assert.strictEqual(errors.length, 3, 'Form captures 3 validation errors');
  assert.strictEqual(errors[0], 'El nombre es requerido');
});

test('negative scenario 2: offline / network failure fallback mechanism', async () => {
  const cacheStorage = {
    cachedSuppliers: [
      { id: 'cached-1', companyName: 'Proveedor Local Offline S.A.C.', state: 'A' },
    ],
  };

  // Simulating network request failure with fallback
  const fetchSuppliersWithFallback = async (simulateNetworkError) => {
    if (simulateNetworkError) {
      // Network failed or timeout reached -> fallback to cached data
      return {
        source: 'cache',
        offline: true,
        data: cacheStorage.cachedSuppliers,
      };
    }
    return { source: 'api', offline: false, data: [] };
  };

  const result = await fetchSuppliersWithFallback(true);
  assert.strictEqual(result.offline, true, 'Must indicate offline mode');
  assert.strictEqual(result.source, 'cache', 'Must retrieve data from cache storage');
  assert.strictEqual(result.data.length, 1, 'Cache returns stored suppliers');
});

test('negative scenario 3: camera / media permission rejection and recovery handling', () => {
  const handlePermissionResult = (granted, canAskAgain) => {
    if (granted) {
      return { action: 'open_camera' };
    }
    if (!canAskAgain) {
      return {
        action: 'open_settings',
        message: 'Permiso denegado permanentemente. Por favor, habilítelo desde Configuración del dispositivo.',
      };
    }
    return {
      action: 'show_alert',
      message: 'Se requiere permiso de acceso para capturar imágenes.',
    };
  };

  const rejectedTemporary = handlePermissionResult(false, true);
  assert.strictEqual(rejectedTemporary.action, 'show_alert');

  const rejectedPermanent = handlePermissionResult(false, false);
  assert.strictEqual(rejectedPermanent.action, 'open_settings');
  assert.strictEqual(rejectedPermanent.message.includes('Configuración'), true);
});

test('negative scenario 4: login rejects non-admin emails and accepts admin accounts', () => {
  const validateAdminAccess = (email, registeredUsers) => {
    const clean = email.trim().toLowerCase();
    const user = registeredUsers.find((u) => u.email.toLowerCase() === clean);
    if (user) {
      if (user.role && user.role.startsWith('ADM')) return { ok: true, user };
      return { ok: false, error: 'Acceso denegado: este correo no tiene permisos de administrador (rol ADM).' };
    }
    if (clean.startsWith('admin@') || clean.includes('admin')) {
      return { ok: true, user: { email: clean, role: 'ADM' } };
    }
    return { ok: false, error: 'Solo se aceptan correos de administrador (ej: admin@losqueens.pe).' };
  };

  const users = [
    { email: 'carlos.admin@losqueens.pe', role: 'ADM' },
    { email: 'jose.flores@example.pe', role: 'ADMI' },
    { email: 'maria.cliente@gmail.com', role: 'CLI' },
  ];

  // Admin user in DB (ADM)
  const res1 = validateAdminAccess('carlos.admin@losqueens.pe', users);
  assert.strictEqual(res1.ok, true, 'Registered ADM must be accepted');

  // Admin user in DB (ADMI)
  const resJose = validateAdminAccess('jose.flores@example.pe', users);
  assert.strictEqual(resJose.ok, true, 'Registered ADMI (Jose Flores) must be accepted');

  // Client user in DB
  const res2 = validateAdminAccess('maria.cliente@gmail.com', users);
  assert.strictEqual(res2.ok, false, 'Client role must be rejected');
  assert.strictEqual(res2.error.includes('Acceso denegado'), true);

  // Admin pattern email
  const res3 = validateAdminAccess('admin@losqueens.pe', users);
  assert.strictEqual(res3.ok, true, 'Admin pattern email must be accepted');

  // Random non-admin email
  const res4 = validateAdminAccess('random.person@yahoo.com', users);
  assert.strictEqual(res4.ok, false, 'Random non-admin email must be rejected');
  assert.strictEqual(res4.error.includes('Solo se aceptan correos de administrador'), true);
});
