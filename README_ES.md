# API REST con Koa

Una API REST completa construida con Koa.js, MongoDB y autenticación JWT.

## Características

- ✅ **Framework Koa.js** - Framework web moderno para Node.js
- ✅ **Integración MongoDB** - Base de datos NoSQL con Mongoose ODM
- ✅ **Autenticación JWT** - Autenticación segura de usuarios
- ✅ **Validación de Entrada** - Validación de peticiones con Joi
- ✅ **Manejo de Errores** - Gestión integral de errores
- ✅ **Middleware de Seguridad** - CORS, Helmet y más
- ✅ **Gestión de Usuarios** - Registro, login, gestión de perfiles
- ✅ **CRUD de Productos** - Sistema completo de gestión de productos
- ✅ **Búsqueda y Filtrado** - Búsqueda avanzada y filtrado de productos
- ✅ **Paginación** - Paginación eficiente de datos
- ✅ **Acceso Basado en Roles** - Roles de admin y usuario
- ✅ **Documentación API** - Documentación completa de endpoints
- ✅ **Testing** - Pruebas unitarias e integración con Jest

## Inicio Rápido

### Requisitos Previos

- Node.js (v14 o superior)
- MongoDB (instancia local o en la nube)
- npm o yarn

### Instalación

1. **Clonar el repositorio**
   ```bash
   git clone <repository-url>
   cd koa-rest-api
   ```

2. **Instalar dependencias**
   ```bash
   npm install
   ```

3. **Configuración del entorno**
   ```bash
   cp .env.example .env
   ```
   Edita `.env` con tu configuración:
   ```env
   NODE_ENV=development
   PORT=3000
   MONGODB_URI=mongodb://localhost:27017/koa-rest-api
   JWT_SECRET=tu-clave-super-secreta-jwt
   JWT_EXPIRES_IN=24h
   ```

4. **Iniciar el servidor**
   ```bash
   # Modo desarrollo con auto-reinicio
   npm run dev
   
   # Modo producción
   npm start
   ```

5. **Verificar instalación**
   ```bash
   curl http://localhost:3000/health
   ```

## Endpoints de la API

### Autenticación

| Método | Endpoint | Descripción | Acceso |
|--------|----------|-------------|---------|
| POST | `/api/auth/register` | Registrar nuevo usuario | Público |
| POST | `/api/auth/login` | Inicio de sesión | Público |
| POST | `/api/auth/refresh` | Refrescar token JWT | Privado |
| POST | `/api/auth/logout` | Cerrar sesión | Privado |

### Usuarios

| Método | Endpoint | Descripción | Acceso |
|--------|----------|-------------|---------|
| GET | `/api/users/profile` | Obtener perfil del usuario actual | Privado |
| PUT | `/api/users/profile` | Actualizar perfil del usuario actual | Privado |
| GET | `/api/users` | Obtener todos los usuarios | Admin |
| GET | `/api/users/:id` | Obtener usuario por ID | Admin/Propietario |
| PUT | `/api/users/:id` | Actualizar usuario por ID | Admin |
| DELETE | `/api/users/:id` | Eliminar usuario por ID | Admin |

### Productos

| Método | Endpoint | Descripción | Acceso |
|--------|----------|-------------|---------|
| GET | `/api/products` | Obtener todos los productos (con filtros) | Público |
| GET | `/api/products/:id` | Obtener producto por ID | Público |
| POST | `/api/products` | Crear nuevo producto | Privado |
| PUT | `/api/products/:id` | Actualizar producto | Privado (Propietario/Admin) |
| DELETE | `/api/products/:id` | Eliminar producto | Privado (Propietario/Admin) |
| PATCH | `/api/products/:id/stock` | Actualizar stock del producto | Privado (Propietario/Admin) |
| GET | `/api/products/categories` | Obtener todas las categorías | Público |
| GET | `/api/products/search` | Buscar productos | Público |

### Verificación de Salud

| Método | Endpoint | Descripción | Acceso |
|--------|----------|-------------|---------|
| GET | `/health` | Estado de salud del servidor | Público |

## Ejemplos de Peticiones/Respuestas

### Registro de Usuario

**Petición:**
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "juanperez",
    "email": "juan@example.com",
    "password": "ClaveSegura123",
    "firstName": "Juan",
    "lastName": "Pérez"
  }'
```

**Respuesta:**
```json
{
  "message": "Usuario registrado exitosamente",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "64f123abc456def789012345",
    "username": "juanperez",
    "email": "juan@example.com",
    "firstName": "Juan",
    "lastName": "Pérez",
    "role": "user"
  }
}
```

### Inicio de Sesión

**Petición:**
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "juan@example.com",
    "password": "ClaveSegura123"
  }'
```

### Crear Producto

**Petición:**
```bash
curl -X POST http://localhost:3000/api/products \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TU_TOKEN_JWT" \
  -d '{
    "name": "Smartphone X",
    "description": "Último smartphone con características avanzadas",
    "price": 699.99,
    "category": "electronics",
    "brand": "TechBrand",
    "sku": "PHONE-X-001",
    "stock": 50,
    "images": [
      {
        "url": "https://example.com/phone1.jpg",
        "alt": "Vista frontal del Smartphone X"
      }
    ],
    "specifications": {
      "screen": "6.1 inch OLED",
      "storage": "128GB",
      "ram": "8GB"
    },
    "tags": ["smartphone", "móvil", "electrónicos"]
  }'
```

### Obtener Productos con Filtros

**Petición:**
```bash
curl "http://localhost:3000/api/products?category=electronics&minPrice=100&maxPrice=1000&page=1&limit=10&sort=price"
```

## Estructura del Proyecto

```
koa-rest-api/
├── src/
│   ├── app.js                 # Archivo principal de la aplicación
│   ├── config/
│   │   └── database.js        # Configuración de base de datos
│   ├── middleware/
│   │   ├── auth.js           # Middleware de autenticación JWT
│   │   └── errorHandler.js   # Manejador global de errores
│   ├── models/
│   │   ├── User.js           # Modelo de usuario
│   │   └── Product.js        # Modelo de producto
│   ├── routes/
│   │   ├── auth.js           # Rutas de autenticación
│   │   ├── users.js          # Rutas de usuarios
│   │   └── products.js       # Rutas de productos
│   ├── utils/
│   │   └── helpers.js        # Funciones de utilidad
│   └── validation/
│       └── schemas.js        # Esquemas de validación Joi
├── tests/
│   ├── setup.js              # Configuración de pruebas
│   ├── app.test.js           # Pruebas de aplicación
│   └── auth.test.js          # Pruebas de autenticación
├── .env                      # Variables de entorno
├── .env.example              # Plantilla de entorno
├── package.json              # Dependencias y scripts
├── jest.config.js            # Configuración de Jest
└── README.md                 # Este archivo
```

## Variables de Entorno

| Variable | Descripción | Por Defecto |
|----------|-------------|-------------|
| `NODE_ENV` | Modo de entorno | `development` |
| `PORT` | Puerto del servidor | `3000` |
| `MONGODB_URI` | Cadena de conexión MongoDB | `mongodb://localhost:27017/koa-rest-api` |
| `JWT_SECRET` | Secreto para firmar JWT | Requerido |
| `JWT_EXPIRES_IN` | Tiempo de expiración del token | `24h` |

## Pruebas

Ejecutar pruebas con:

```bash
# Ejecutar todas las pruebas
npm test

# Ejecutar pruebas en modo watch
npm run test:watch

# Ejecutar pruebas con cobertura
npm test -- --coverage
```

## Características de Seguridad

- **Autenticación JWT** - Autenticación segura basada en tokens
- **Hash de Contraseñas** - Hash de contraseñas con Bcrypt
- **Validación de Entrada** - Validación de esquemas con Joi
- **Protección CORS** - Compartición de recursos de origen cruzado
- **Seguridad Helmet** - Headers de seguridad
- **Manejo de Errores** - Respuestas de error seguras
- **Limitación de Velocidad** - Limitación de velocidad de API (configurable)

## Características de la API

### Gestión de Productos
- Operaciones CRUD para productos
- Búsqueda y filtrado avanzado
- Gestión de categorías
- Gestión de stock
- Soporte para imágenes y especificaciones
- Sistema de calificación listo

### Gestión de Usuarios
- Registro y autenticación de usuarios
- Gestión de perfiles
- Control de acceso basado en roles
- Gestión de usuarios admin

### Características de Datos
- Paginación para grandes conjuntos de datos
- Ordenamiento y filtrado
- Capacidades de búsqueda de texto
- Validación de datos
- Manejo de errores

## Desarrollo

### Agregar Nuevas Rutas

1. Crear archivo de ruta en `src/routes/`
2. Agregar esquemas de validación en `src/validation/schemas.js`
3. Registrar rutas en `src/app.js`
4. Agregar pruebas en `tests/`

### Agregar Nuevos Modelos

1. Crear archivo de modelo en `src/models/`
2. Definir esquema con validación
3. Agregar índices para rendimiento
4. Exportar modelo

### Ejecutar en Desarrollo

```bash
# Instalar nodemon globalmente (opcional)
npm install -g nodemon

# Iniciar servidor de desarrollo
npm run dev

# El servidor se reiniciará automáticamente en cambios de archivo
```

## Despliegue

### Configuración de Producción

1. Configurar variables de entorno
2. Instalar dependencias de producción
3. Iniciar con PM2 o gestor de procesos similar

```bash
# Instalación de producción
npm ci --only=production

# Iniciar con PM2
pm2 start src/app.js --name "koa-api"
```

### Docker (Opcional)

Crear `Dockerfile`:

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY src/ ./src/
EXPOSE 3000
CMD ["node", "src/app.js"]
```

## Contribuir

1. Hacer fork del repositorio
2. Crear rama de característica (`git checkout -b feature/caracteristica-increible`)
3. Hacer commit de cambios (`git commit -m 'Agregar característica increíble'`)
4. Push a la rama (`git push origin feature/caracteristica-increible`)
5. Abrir Pull Request

## Licencia

Este proyecto está licenciado bajo la Licencia MIT - ver el archivo LICENSE para detalles.

## Soporte

Para soporte, envía un email a soporte@example.com o crea un issue en el repositorio.

## Guía de Uso Rápida

### 🚀 Comenzar a Usar la API

1. **Instalar MongoDB** (si no está instalado):
   ```bash
   # Ubuntu/Debian
   sudo apt-get install mongodb
   
   # macOS
   brew install mongodb-community
   
   # Iniciar MongoDB
   sudo systemctl start mongodb
   ```

2. **Clonar y configurar el proyecto**:
   ```bash
   git clone <tu-repositorio>
   cd koa-rest-api
   npm install
   cp .env.example .env
   ```

3. **Iniciar en modo desarrollo**:
   ```bash
   npm run dev
   ```

4. **Probar la API**:
   ```bash
   # Verificar que el servidor esté funcionando
   curl http://localhost:3000/health
   
   # Registrar un usuario
   curl -X POST http://localhost:3000/api/auth/register \
     -H "Content-Type: application/json" \
     -d '{"username":"test","email":"test@test.com","password":"Test123!","firstName":"Test","lastName":"User"}'
   ```

### 📱 Ejemplos de Uso Común

#### Flujo completo de autenticación:
```bash
# 1. Registrar usuario
REGISTER_RESPONSE=$(curl -s -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"demo","email":"demo@test.com","password":"Demo123!","firstName":"Demo","lastName":"User"}')

# 2. Extraer token
TOKEN=$(echo $REGISTER_RESPONSE | jq -r '.token')

# 3. Usar token para crear producto
curl -X POST http://localhost:3000/api/products \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "name":"Producto Demo",
    "description":"Un producto de demostración",
    "price":99.99,
    "category":"other",
    "sku":"DEMO-001",
    "stock":10,
    "images":[{"url":"https://via.placeholder.com/300","alt":"Demo"}]
  }'
```

### 🔧 Comandos Útiles

```bash
# Modo desarrollo con logs detallados
npm run dev

# Ejecutar pruebas
npm test

# Ejecutar pruebas con cobertura
npm test -- --coverage

# Verificar estado del servidor
curl http://localhost:3000/health

# Ver logs en tiempo real (si usas PM2)
pm2 logs koa-api

# Reiniciar servidor (PM2)
pm2 restart koa-api
```

¡Tu API REST con Koa.js está lista para usar! 🎉
