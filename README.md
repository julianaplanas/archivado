# Archivado

**Archivado** es una aplicación React Native construida con Expo que te ayuda a registrar y revisar privadamente las cosas que ya has hecho — no tareas por completar. Es un rastreador de recuerdos personales, no una herramienta de productividad.

### 💡 Concepto

Esto no es una lista de verificación. Es un archivo personal.  
Libros que has leído, lugares donde has comido, personas con las que has salido, comidas que has disfrutado.  
Un registro íntimo y emocional de tus experiencias.

> _¿Qué quieres guardar hoy?_

---

### 🛠️ Stack Tecnológico

- React Native con Expo
- React Navigation para navegación entre pantallas
- AsyncStorage para persistencia local de datos
- Expo Image Picker para selección de fotos
- Componentes funcionales con React hooks

---

### 📦 Características

- **Pantalla de Bienvenida**: Hermosa pantalla de inicio con introducción de la aplicación
- **Agregar Recuerdo**: Formulario para crear nuevos recuerdos con:
  - Título (requerido)
  - Selector de fecha
  - Selección de categoría (Comida, Película, Libro, Cita, Lugar, Persona)
  - Notas (texto multilínea)
  - Imagen opcional desde la galería
  - **Campos adicionales personalizables** (Calificación, Pensamientos, Compartido con, etc.)
  - **Categorías personalizadas** (puedes agregar nuevas categorías)
- **Lista de Recuerdos**: Ver todos los recuerdos guardados ordenados por fecha (más recientes primero)
- **Filtros Avanzados**: Filtrar por categoría y fecha (Hoy, Esta Semana, Este Mes, Este Año)
- **Eliminar Recuerdos**: Remover recuerdos no deseados con confirmación
- **Almacenamiento Local**: Todos los datos persisten localmente usando AsyncStorage
- **Autenticación de Usuario**: Cada dispositivo tiene un ID único para preservar datos
- **Diseño Emocional**: Colores suaves, esquinas redondeadas y UX reflexiva
- **Interfaz en Español**: Toda la aplicación está completamente en español

---

### 🚀 Configuración e Instalación

#### Prerrequisitos

- Node.js (v16 o superior)
- npm o yarn
- Expo CLI (instalado globalmente o vía npx)
- iOS Simulator (para desarrollo iOS) o Android Studio (para desarrollo Android)

#### Pasos de Instalación

1. **Clona o navega al directorio del proyecto**
   ```bash
   cd archivado
   ```

2. **Instala las dependencias**
   ```bash
   npm install
   ```

3. **Inicia el servidor de desarrollo**
   ```bash
   npm start
   # o
   npx expo start
   ```

4. **Ejecuta en tu plataforma preferida**
   - **iOS Simulator**: Presiona `i` en la terminal o escanea el código QR con la app Expo Go
   - **Android Emulator**: Presiona `a` en la terminal o escanea el código QR con la app Expo Go
   - **Dispositivo Físico**: Instala la app Expo Go y escanea el código QR

#### Comandos Alternativos

```bash
# Ejecutar directamente en iOS
npm run ios

# Ejecutar directamente en Android
npm run android

# Ejecutar en web (funcionalidad limitada)
npm run web
```

---

### 🌐 Compartir la Aplicación

#### Opción 1: Web Local (Mismo WiFi)
```bash
# Ejecuta el script de despliegue
./deploy.sh

# O manualmente:
npx expo export
cd dist && python3 -m http.server 8000
```
**URL para compartir**: `http://192.168.1.15:8000`

#### Opción 2: Expo Go (Aplicación Móvil)
1. Tus amigos instalan **Expo Go** desde App Store/Google Play
2. Ejecuta: `npx expo start`
3. Comparte el código QR que aparece
4. Ellos escanean el código con Expo Go

#### Opción 3: Despliegue en Internet
1. Ve a [Netlify](https://app.netlify.com)
2. Arrastra la carpeta `dist` al área de despliegue
3. Obtén una URL pública instantáneamente
4. Comparte la URL con cualquier persona en el mundo

#### Opción 4: Otros Servicios de Hosting
- **Vercel**: Arrastra la carpeta `dist`
- **GitHub Pages**: Sube la carpeta `dist` a un repositorio
- **Firebase Hosting**: Usa `firebase deploy`

---

### 📱 Estructura de la Aplicación

```
archivado/
├── screens/
│   ├── HomeScreen.js          # Pantalla de bienvenida
│   ├── AddMemoryScreen.js     # Formulario para agregar recuerdo
│   └── MemoriesListScreen.js  # Ver recuerdos guardados
├── components/                # Componentes reutilizables (futuro)
├── utils/
│   └── constants.js          # Constantes de la app y estilos
├── storage/
│   └── memoryStorage.js      # Utilidades de AsyncStorage
├── assets/                   # Imágenes y archivos estáticos
├── App.js                    # Componente principal de la app
└── package.json
```

---

### 🎨 Sistema de Diseño

La aplicación usa un sistema de diseño consistente con:

- **Colores**: Púrpura suave primario (#8B5CF6), ámbar cálido secundario (#F59E0B)
- **Tipografía**: Fuentes limpias y legibles con jerarquía apropiada
- **Espaciado**: Sistema de espaciado consistente (4px, 8px, 16px, 24px, 32px)
- **Radio de Borde**: Esquinas redondeadas para una sensación amigable
- **Sombras**: Sombras sutiles para profundidad y elevación

---

### 🔧 Desarrollo

#### Agregando Nuevas Características

1. Crea nuevas pantallas en el directorio `screens/`
2. Agrega componentes reutilizables en el directorio `components/`
3. Actualiza la navegación en `App.js`
4. Agrega cualquier nueva constante a `utils/constants.js`

#### Estructura de Datos

Los recuerdos se almacenan como objetos con la siguiente estructura:
```javascript
{
  id: "unique_id",
  userId: "user_device_id",
  title: "Título del recuerdo",
  date: "2024-01-01T00:00:00.000Z",
  category: "food|movie|book|date|place|person",
  notes: "Notas opcionales",
  image: "uri_de_imagen_opcional",
  additionalEntries: [
    {
      id: "entry_id",
      label: "Calificación",
      value: "rating",
      type: "number",
      content: "5"
    }
  ],
  createdAt: "2024-01-01T00:00:00.000Z"
}
```

#### Características Avanzadas

- **Categorías Personalizadas**: Los usuarios pueden agregar sus propias categorías
- **Campos Adicionales**: Sistema flexible para agregar campos personalizados a cada recuerdo
- **Filtros Inteligentes**: Filtrar por categoría y rangos de fecha
- **Persistencia de Usuario**: Cada dispositivo mantiene sus datos únicos
- **Navegación Inteligente**: Confirmación antes de cancelar cambios

---

### 📋 Dependencias

Dependencias clave utilizadas en este proyecto:

- `@react-navigation/native` - Framework de navegación
- `@react-navigation/stack` - Navegador de pila
- `@react-native-async-storage/async-storage` - Almacenamiento local de datos
- `expo-image-picker` - Selección de imágenes desde la galería
- `@react-native-picker/picker` - Componente selector desplegable
- `@react-native-community/datetimepicker` - Componente selector de fecha

---

### 🐛 Solución de Problemas

#### Problemas Comunes

1. **Problemas del Metro bundler**: Limpia el caché con `npx expo start --clear`
2. **iOS Simulator no funciona**: Asegúrate de que Xcode esté instalado y actualizado
3. **Problemas del Android Emulator**: Asegúrate de que Android Studio y SDK estén configurados correctamente
4. **Errores de permisos**: Otorga los permisos necesarios cuando se solicite

#### Obtener Ayuda

- Revisa la [documentación de Expo](https://docs.expo.dev/)
- Visita la [documentación de React Native](https://reactnative.dev/)
- Busca problemas existentes o crea nuevos en el repositorio del proyecto

---

### 📄 Licencia

Este proyecto es de código abierto y está disponible bajo la [Licencia MIT](LICENSE).

---

### 🤝 Contribuir

¡Las contribuciones son bienvenidas! Por favor, no dudes en enviar un Pull Request.

---

**Archivado** - Tu archivo personal de recuerdos, diseñado con cuidado y emoción. 