# Los Queens Agro S.A.C. — Aplicación Móvil (`vg-ms-los-queens-agro-mobile`)

Sistema Móvil Integrado de Gestión Agrícola desarrollado con **React Native**, **Expo SDK 57**, **TypeScript** y **Expo Router**.

---

## 📋 Descripción del Proyecto

Aplicación móvil empresarial diseñada para la gestión integral de operaciones agrícolas de **Los Queens Agro S.A.C.** Permite administrar en tiempo real los catálogos de **Productos**, el padrón de **Proveedores** homologados y el registro de **Personas** (clientes y personal administrativo), con soporte en línea y sincronización fuera de línea (offline).

---

## ⚙️ Configuración de Entorno y API

La aplicación cuenta con una arquitectura de red centralizada con control de tiempo de espera (`API_TIMEOUT_MS = 10000`) y fallback resiliente a almacenamiento local mediante `@react-native-async-storage/async-storage`.

### Variables de Entorno y Conectividad
- **API en Expo Go:** Se usa el host de desarrollo detectado por Expo; como último recurso, la aplicación usa `http://192.168.1.6:8082`.
- **API en Web:** Por defecto, las solicitudes usan el mismo origen del sitio. Si el backend está en otro origen, configura `EXPO_PUBLIC_API_URL` en `.env.local` con el origen del backend (sin `/api`), por ejemplo `EXPO_PUBLIC_API_URL=http://localhost:8081`.
- **API en otras instalaciones:** Configura `EXPO_PUBLIC_API_URL` con un origen accesible desde el dispositivo o despliega frontend y API bajo el mismo origen.
- **Variable de configuración:** Definida centralizadamente en `constants/config.ts` (`API_BASE_URL` y `API_TIMEOUT_MS`).
- **Deep Linking y Esquema (`app.json`):** El esquema `vg-ms-los-queens-agro-mobile` coincide con `name` y `slug` en `app.json` (`APP_SCHEME` en `constants/config.ts`) y enlaza mediante Expo Router (`vg-ms-los-queens-agro-mobile://`) con las rutas de archivos `/(tabs)`, `/(tabs)/products`, `/(tabs)/suppliers`, `/(tabs)/people`, `/(tabs)/reports` y `/login`. Los segmentos de grupo `/(tabs)` organizan la navegación y no aparecen en las URL web resultantes.
- **Puerto de desarrollo:** Estandarizado en el puerto `8082` para el servidor de desarrollo Expo y los comandos multiplataforma.
- **Políticas de Transporte:**
  - Cancelación preventiva mediante `AbortController` al superar los 10 segundos de espera.
  - Tipado estricto de solicitudes (`T` genérico en `request<T>`).
  - Persistencia y caché offline transparente: si el servidor no responde o el dispositivo no cuenta con conexión, se consumen los datos locales previamente sincronizados.

---

## 🚀 Instrucciones de Ejecución

### Prerrequisitos
- Node.js >= 22.13.0
- npm o bun

### Instalación de Dependencias
```bash
npm install
```

### Iniciar Servidor de Desarrollo (Puerto 8082)
```bash
# Iniciar servidor Expo en puerto 8082
npm start

# Opciones por plataforma (todas enlazadas al puerto 8082)
npm run android
npm run ios
npm run web
```
- Presiona `w` para abrir en el navegador web.
- Presiona `a` para abrir en emulador Android o escanea el código QR con Expo Go en tu dispositivo móvil.

### Verificación de Calidad y Pruebas
```bash
# Comprobación de compatibilidad efectiva de dependencias Expo
npm run check

# Comprobación estricta de tipos TypeScript
npx tsc --noEmit

# Análisis estático de código sin advertencias ni errores
npx eslint .

# Ejecución de la suite de pruebas unitarias y de integración
npm test
```

---

## 🧪 Protocolo Reproducible: Flujo Principal Representativo (MOBILE4-57)

Este protocolo describe el ciclo operativo estándar para validar la funcionalidad móvil representativa de punta a punta:

### Paso 1: Autenticación y Control de Sesión
- **Pantalla:** `app/login.tsx`
- **Datos de Entrada:**
  - Correo electrónico: `<correo-administrador-registrado>` (valor de prueba ficticio, ej. `usuario.ejemplo@empresa.test`)
  - Acción: Pulsar botón "Ingresar" (`accessibilityRole="button"`).
- **Resultado Esperado:**
  - Validación de rol administrador (`ADM`) a través de `AuthService`.
  - Almacenamiento seguro de la sesión en `utils/secure-storage.ts` (`expo-secure-store` en nativo).
  - Redirección automática y protección de rutas en `app/_layout.tsx` hacia el panel principal `app/(tabs)/index.tsx`.

### Paso 2: Registro de Producto en Catálogo Agrícola
- **Pantalla:** `app/(tabs)/products.tsx`
- **Datos de Entrada:**
  - Pulsar botón "Nuevo Producto".
  - Nombre: `Fertilizante Foliar Bio-Q`
  - Descripción: `Bioestimulante agrícola líquido concentrado 1L`
  - Categoría: `Abonos`
  - Precio Unitario (S/): `45.50`
  - Cantidad en Stock: `25`
  - Estado: `Activo` (`A`)
  - Imagen: Seleccionar imagen desde la galería o usar placeholder predeterminado.
  - Acción: Pulsar "Guardar Producto".
- **Resultado Esperado:**
  - Cierre del modal reactivo con animación fluida.
  - Presentación de retroalimentación inmediata mediante `ToastFeedback` con tipo `success`: *"Producto registrado correctamente"*.
  - El nuevo ítem aparece en el listado con su badge de estado y su valor total valorizado actualizado.

### Paso 3: Monitoreo y Validación en Módulo de Reportes
- **Pantalla:** `app/(tabs)/reports.tsx`
- **Datos de Entrada:**
  - Seleccionar la pestaña "Productos".
- **Resultado Esperado:**
  - `GeneralReportCard` refleja el incremento en el total de productos y el recálculo del valor total de inventario (`45.50 * 25 = S/ 1,137.50`).
  - `StatisticsPanel` actualiza la barra de distribución por categoría (`Abonos`).
  - `DetailedReportList` lista el registro con su clave estable generada.
  - Opciones de exportación oficial (`PDF`, `Excel`, `CSV`) operativas para descarga o compartición mediante `expo-sharing`.

---

## ⚠️ Protocolo Reproducible: Casos Negativos y Manejo de Errores (MOBILE4-58)

### Caso Negativo 1: Red Fallida y Fallback Automático a Persistencia Local
- **Escenario:** Interrupción de conectividad con el microservicio backend.
- **Pasos:**
  1. Detener el servidor backend o activar el Modo Avión en el dispositivo.
  2. Abrir la pestaña de "Proveedores" o "Productos" y forzar recarga (pull-to-refresh).
- **Resultado Esperado:**
  - La petición en `services/api.ts` alcanza el timeout de 10 segundos o falla por red.
  - La app no se bloquea ni genera pantallas en blanco.
  - Se activa el mecanismo de recuperación en `services/reports/data-sync.service.ts` leyendo los datos de almacenamiento local (`utils/storage.ts`).
  - Se despliega una notificación no intrusiva (`ToastFeedback` tipo `warning`) informando que se está trabajando con datos almacenados localmente.

### Caso Negativo 2: Validación de Datos en Formulario Inválido
- **Escenario:** Intento de envío de datos incompletos o con formato erróneo.
- **Pasos:**
  1. Abrir modal de nuevo proveedor en `app/(tabs)/suppliers.tsx`.
  2. Dejar el campo "Razón Social" vacío.
  3. Ingresar un RUC incompleto: `12345` (menos de 11 dígitos numéricos).
  4. Ingresar un correo inválido: `correo-sin-arroba`.
  5. Pulsar "Guardar Proveedor".
- **Resultado Esperado:**
  - Intercepción inmediata en el cliente antes de emitir cualquier petición HTTP.
  - Resaltado visual en los inputs con color de peligro (`Theme.colors.danger`).
  - Mensajes de error específicos bajo cada control indicando la regla violada (ej. *"El RUC debe tener exactamente 11 dígitos numéricos"*).
  - Bloqueo del guardado manteniendo intacta la información ya digitada por el usuario.

### Caso Negativo 3: Rechazo de Permisos de Cámara y Galería
- **Escenario:** Denegación temporal o permanente de permisos del sistema operativo al capturar fotografías.
- **Pasos:**
  1. En el formulario de producto, pulsar sobre el área de fotografía.
  2. En el cuadro de diálogo del sistema operativo, seleccionar "Denegar".
- **Resultado Esperado:**
  - Si el permiso se rechaza temporalmente (`canAskAgain: true`): Se muestra una alerta contextual informando que el acceso es necesario para adjuntar evidencias fotográficas.
  - Si el permiso se rechaza permanentemente (`canAskAgain: false`): La aplicación muestra una alerta con instrucciones claras para su rehabilitación y un botón **Abrir ajustes** que invoca `Linking.openSettings()` para redirigir al usuario a los ajustes de la aplicación.

---

## 📊 Módulo de Reportes y Analítica Ejecutiva

El módulo de reportes implementa los requerimientos de la evaluación técnica final (S15 - EE3) y las directrices del Manual Técnico:

### 1. Entidades Cubiertas
- **🌿 Productos (Inventario Agrícola):**
  - **Reporte General:** Total de productos, activos, inactivos, disponibles (>5), stock bajo (1 a 5), agotados (0) y valor total de inventario (S/).
  - **Reporte Detallado:** Tabla móvil con buscador instantáneo, chips de filtro por estado/stock, precios unitarios, existencias y badges de estado.
  - **Estadísticas e Indicadores:** Distribución por categoría, distribución por unidad de medida (KG, L, SACO), producto más costoso y producto de mayor stock.
- **🏢 Proveedores (Abastecimiento Homologado):**
  - **Reporte General:** Total proveedores, activos, tasa de operatividad (%), contactos con teléfono, correo electrónico y completitud de contacto directo.
  - **Reporte Detallado:** Nombre comercial, RUC, teléfonos de campo, correos, ubigeo y dirección fiscal.
  - **Estadísticas e Indicadores:** Distribución por región geográfica (departamento/ubigeo), tasa de homologación y proveedor más reciente.
- **👥 Personas (Usuarios y Clientes):**
  - **Reporte General:** Total usuarios registrados, clientes agrícolas (CLI), administradores (ADM), tipo de documento (DNI vs CE) y tasa de actividad.
  - **Reporte Detallado:** Nombre completo, documento de identidad, rol, teléfono, correo y dirección.
  - **Estadísticas e Indicadores:** Proporción de roles (% CLI vs % ADM), distribución por documento y contactabilidad.
- **📈 Reporte Ejecutivo Consolidado:**
  - Resumen gerencial que integra las tres entidades con semáforo de gestión empresarial, patrimonio valorizado de existencias y ranking de existencias.

### 2. Formatos de Exportación
- **📄 PDF (`expo-print` + `expo-sharing`):** Documento oficial formateado con membrete corporativo, colores institucionales (`#0F3D2E`, `#C9A227`), tarjetas de KPIs, resumen ejecutivo y tablas estructuradas.
- **📊 Excel .xlsx (`xlsx` + `expo-file-system`):** Libro de cálculo con hoja de *Resumen de KPIs* y hoja de *Detalle Operativo* con datos numéricos listos para análisis.
- **📑 CSV (`expo-file-system`):** Archivo delimitado por comas con firma BOM UTF-8 (`\uFEFF`) para compatibilidad en Excel sin errores de codificación en tildes y caracteres especiales.

---

## 📁 Arquitectura y Estructura de Archivos

```
├── app/
│   ├── (tabs)/
│   │   ├── _layout.tsx               # Navegación por pestañas protegida
│   │   ├── index.tsx                 # Panel de inicio con KPIs y accesos directos
│   │   ├── people.tsx                # Gestión de Personas
│   │   ├── products.tsx              # Gestión de Productos y carga de imágenes
│   │   ├── reports.tsx               # Pantalla principal del Módulo de Reportes
│   │   └── suppliers.tsx             # Gestión de Proveedores con notificaciones
│   ├── _layout.tsx                   # Stack raíz con registro de login y listener de notificaciones
│   └── login.tsx                     # Pantalla de acceso con KeyboardAvoidingView y ScrollView
├── components/
│   ├── common/                       # Controles reutilizables base
│   │   ├── app-button.tsx
│   │   ├── app-header.tsx
│   │   ├── app-input.tsx
│   │   ├── index.ts
│   │   ├── screen-container.tsx
│   │   └── toast-feedback.tsx
│   ├── reports/                      # Componentes del módulo de reportes (kebab-case)
│   │   ├── statistics-panel.tsx      # Gráficos de distribución e indicadores destacados
│   │   ├── index.ts
│   │   ├── detailed-report-list.tsx  # Listados tabulares con buscador y chips
│   │   └── general-report-card.tsx   # Métricas ejecutivas y KPIs consolidados
│   ├── supplier/                     # Componentes especializados de proveedores
│   │   ├── supplier-audit-modal.tsx
│   │   ├── supplier-card.tsx
│   │   └── supplier-form-modal.tsx
│   ├── app-shell.tsx
│   ├── data-table.tsx                # Tabla de datos con claves estables (keyExtractor)
│   ├── entity-form-modal.tsx         # Modales responsivos (minWidth: 160)
│   └── ...
├── constants/
│   ├── colors.ts                     # Paleta de colores institucional
│   ├── config.ts                     # Configuración centralizada de API y timeout
│   ├── fonts.ts
│   └── theme.ts                      # Fuente central unificada de tema
├── hooks/                            # Hooks personalizados en kebab-case
│   ├── index.ts
│   ├── use-auth.ts
│   ├── use-breakpoint.ts
│   ├── use-entity-filter.ts
│   ├── use-person-actions.ts         # Acciones y guardado de personas
│   ├── use-product-actions.ts        # Mutaciones de productos fuera de las pantallas
│   ├── use-report-export.ts
│   ├── use-resource.ts               # Control de carga con guarda de petición y cleanup
│   ├── use-supplier-mutations.ts     # Mutaciones de proveedores fuera de las pantallas
│   └── use-theme.ts
├── services/
│   ├── reports/                      # Servicios de reportes (kebab-case con sufijo .service.ts)
│   │   ├── csv-export.service.ts
│   │   ├── data-sync.service.ts      # Sincronización offline con persistencia encapsulada
│   │   ├── statistics.service.ts
│   │   ├── excel-export.service.ts
│   │   ├── index.ts
│   │   └── pdf-export.service.ts
│   ├── api.ts                        # Cliente HTTP con AbortController y tipado estricto
│   ├── auth.service.ts               # Servicio centralizado de autenticación
│   ├── notification.service.ts       # Ciclo de vida y listeners de notificaciones
│   └── supplier-local.service.ts
├── store/
│   ├── index.ts                      # Punto de entrada uniforme para los stores
│   ├── auth.store.tsx                # Store global de sesión
│   └── theme.store.tsx
├── types/
│   ├── auth.types.ts
│   └── index.ts
└── utils/
    ├── form-validation.ts
    ├── format.ts
    ├── product-images.ts
    ├── storage.ts                    # Persistencia local desacoplada
    └── validators.ts
```
