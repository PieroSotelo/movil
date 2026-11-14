# Los Queens Agro S.A.C. — Aplicación Móvil

Sistema Móvil Integrado de Gestión Agrícola desarrollado con **React Native**, **Expo SDK 58**, **TypeScript** y **Expo Router**.

---

## 📋 Descripción del Proyecto

Aplicación móvil empresarial diseñada para la gestión integral de operaciones agrícolas de **Los Queens Agro S.A.C.** Permite administrar en tiempo real los catálogos de **Productos**, el padrón de **Proveedores** homologados y el registro de **Personas** (clientes y personal administrativo), con soporte en línea y sincronización fuera de línea (offline).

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
- **📊 Excel .xlsx (`xlsx` + `expo-file-system/legacy`):** Libro de cálculo con hoja de *Resumen de KPIs* y hoja de *Detalle Operativo* con datos numéricos listos para análisis.
- **📑 CSV (`expo-file-system/legacy`):** Archivo delimitado por comas con firma BOM UTF-8 (`\uFEFF`) para compatibilidad en Excel sin errores de codificación en tildes y caracteres especiales.

---

## 🛠️ Tecnologías Utilizadas

- **Framework:** React Native 0.88 / Expo SDK 58
- **Enrutamiento:** Expo Router (`app/`)
- **Lenguaje:** TypeScript 6.0 (modo estricto)
- **Persistencia y Caché:** AsyncStorage (`@react-native-async-storage/async-storage`)
- **Exportación:** `expo-print`, `expo-sharing`, `expo-file-system`, `xlsx`
- **Iconos:** `@expo/vector-icons` (Ionicons)
- **Calidad de Código:** ESLint 9 (`eslint-config-expo`), TypeScript Compiler (`tsc`)

---

## 🚀 Instrucciones de Ejecución

### Prerrequisitos
- Node.js >= 22.13.0
- npm o bun

### Instalación de Dependencias
```bash
npm install
```

### Iniciar Servidor de Desarrollo
```bash
npx expo start
```
- Presiona `w` para abrir en el navegador web.
- Presiona `a` para abrir en emulador Android o escanea el código QR con Expo Go en tu dispositivo móvil.

### Verificación de Calidad
```bash
# Comprobación de tipos TypeScript
npx tsc --noEmit

# Análisis estático de código
npx eslint .
```

---

## 📁 Estructura del Módulo de Reportes

```
├── app/
│   └── (tabs)/
│       ├── _layout.tsx           # Pestañas de navegación con acceso a Reportes
│       ├── index.tsx             # Panel de Inicio con KPI y acceso directo
│       ├── products.tsx          # Gestión de Productos con botón a Reportes
│       ├── suppliers.tsx         # Gestión de Proveedores con botón a Reportes
│       ├── people.tsx            # Gestión de Personas con botón a Reportes
│       └── reportes.tsx          # Pantalla principal del Módulo de Reportes
├── components/
│   └── reportes/
│       ├── ReporteGeneralCard.tsx    # Fotografía ejecutiva y tarjetas KPI
│       ├── ReporteDetalladoList.tsx  # Tabla móvil con buscador reactivo y chips
│       └── EstadisticasPanel.tsx     # Barras porcentuales e indicadores destacados
└── services/
    └── reportes/
        ├── estadisticasService.ts    # Fórmulas de cálculo estadístico (filter, reduce, sort)
        ├── pdfExportService.ts       # Plantillas HTML y compilación a PDF
        ├── excelExportService.ts     # Generación de libros XLSX multihoja
        ├── csvExportService.ts       # Generación de CSV con BOM UTF-8
        └── dataSyncService.ts        # Orquestación de datos con sincronización offline
```

