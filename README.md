# 🔐 Keycloak OAuth2 Test App

Aplicación de prueba para integración con Keycloak usando OAuth2/OpenID Connect.

## 🚀 Inicio Rápido

### 1. Levantar Keycloak
```bash
# En la carpeta del proyecto
cd keycloak-lab

# Iniciar Keycloak con Docker (si no está corriendo)
docker compose up -d

# Verificar que esté corriendo
docker compose ps
```
**✅ Keycloak ya está corriendo en tu sistema**

### 2. Configurar Keycloak (Primera vez)
1. **Abrir Admin Console**: http://localhost:8080
2. **Login**: admin / admin
3. **Crear Realm**: 
   - Clic en "Create Realm"
   - Name: `demo`
   - Enabled: ON
4. **Crear Cliente**:
   - Clients → Create client
   - Client ID: `test-app`
   - Client authentication: `OFF`
   - Standard flow: `ON`
5. **Configurar URLs**:
   - Valid redirect URIs: `http://localhost:3002/callback`
   - Valid post logout redirect URIs: `http://localhost:3002/*`
   - Web origins: `http://localhost:3002`
6. **Crear Usuario**:
   - Users → Add user
   - Username: `testuser`
   - Email: `test@example.com`
   - Credentials → Set password

### 3. Ejecutar la App
```bash
# Instalar dependencias (solo primera vez)
npm install

# Ejecutar aplicación
node new-test.js
```
**✅ La aplicación debería mostrar**: `🚀 Keycloak Test App: http://localhost:3002`

### 4. Probar
1. **Abrir**: http://localhost:3002
2. **Login**: Clic en "Iniciar Sesión"
3. **Autenticarse**: Usar las credenciales creadas
4. **¡Listo!**: Ver dashboard con información del usuario
5. **Logout**: Clic en "Cerrar Sesión" para probar logout completo

## 🎯 URLs Importantes

- **Aplicación**: http://localhost:3002
- **Keycloak Admin**: http://localhost:8080 (admin/admin)
- **Realm Demo**: http://localhost:8080/realms/demo

## ✅ Checklist de Configuración

- [ ] Keycloak corriendo en puerto 8080
- [ ] Realm "demo" creado
- [ ] Cliente "test-app" configurado
- [ ] Usuario de prueba creado
- [ ] App corriendo en puerto 3002
- [ ] Login funcional
- [ ] Logout funcional

## 🚀 Características

- **Login OAuth2** con Keycloak
- **Frontend moderno** con diseño responsive
- **Logout completo** que cierra sesión en Keycloak
- **Prompt de login forzado** para siempre pedir credenciales
- **Manejo de errores** robusto

## 📋 Requisitos

- Node.js 18+
- Keycloak 22+ corriendo en `http://localhost:8080`
- Cliente configurado en Keycloak

## ⚙️ Configuración de Keycloak

### 1. Crear Cliente

1. **Admin Console** → **Clients** → **Create client**
2. **Client ID**: `test-app`
3. **Client authentication**: `OFF` (cliente público)
4. **Standard flow**: `ON`

### 2. Configurar URLs

```
Valid redirect URIs: http://localhost:3002/callback
Valid post logout redirect URIs: http://localhost:3002/*
Web origins: http://localhost:3002
```

### 3. Configuración de Logout

- **Front channel logout**: `OFF`
- **Logout confirmation**: `OFF`

## 🛠️ Comandos Útiles

```bash
# Ver logs de Keycloak
docker compose logs -f

# Parar Keycloak
docker compose down

# Reiniciar Keycloak (mantiene datos)
docker compose restart

# Limpiar todo (borra datos)
docker compose down -v
```

## 🌐 Uso

1. **Abrir**: http://localhost:3002
2. **Login**: Clic en "Iniciar Sesión"
3. **Autenticación**: Ingresar credenciales en Keycloak
4. **Dashboard**: Ver información del usuario
5. **Logout**: Clic en "Cerrar Sesión"

## 🔧 Configuración

```javascript
const CLIENT_ID = "test-app";
const REDIRECT_URI = "http://localhost:3002/callback";
const KEYCLOAK_URL = "http://localhost:8080";
const REALM = "demo";
const PORT = 3002;
```

## 📁 Estructura

```
keycloak-lab/
├── new-test.js     # Aplicación principal
├── README.md       # Documentación
└── package.json    # Dependencias
```

## 🔄 Flujo OAuth2

1. **Autorización**: Redirige a Keycloak con `prompt=login`
2. **Callback**: Recibe código de autorización
3. **Token Exchange**: Intercambia código por tokens
4. **Sesión**: Guarda usuario e ID token
5. **Logout**: Destruye sesión local y abre logout de Keycloak

## 🎨 Frontend

- **Diseño moderno** con gradientes y sombras
- **Responsive design** para móviles
- **Efectos hover** en botones
- **Información del usuario** bien estructurada

## 🔒 Seguridad

- **State parameter** para prevenir CSRF
- **ID token validation** básica
- **Session management** seguro
- **Prompt login** para forzar autenticación

## 🐛 Troubleshooting

### Error "unauthorized_client"
- Verificar que el cliente esté configurado como público
- Revisar las URLs de redirección

### Logout no funciona
- Verificar que Front channel logout esté OFF
- Comprobar que se abra la ventana de logout de Keycloak

### Token error
- Verificar configuración del cliente en Keycloak
- Revisar logs de la aplicación

## 📝 Notas

- El `client_secret` está comentado porque el cliente es público
- El `prompt=login` fuerza nueva autenticación en cada login
- El logout abre una ventana emergente para cerrar sesión en Keycloak# keycloak
