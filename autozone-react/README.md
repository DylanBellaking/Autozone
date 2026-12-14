# AUTOZONE – versión React

Proyecto académico de Desarrollo Fullstack II, Duoc UC. [Inicio](../README.md) · [autozone-backend](../autozone-backend/README.md)

**Uso local de demostración.** Los datos y cuentas de ejemplo son de prueba. Sustituye las claves de ejemplo y desactiva los usuarios de demostración antes de usar datos reales.

Migración de la tienda AUTOZONE (HTML, CSS y JavaScript) a **React + Vite**, con **Bootstrap 5**
para el diseño responsivo, **React Router** para la navegación y **pruebas unitarias** con
Vitest + Testing Library (la misma configuración del ejemplo `primer-test` visto en clase).

Cambios solicitados: **se eliminó el carrito de compras y la compra en línea**. El catálogo
muestra **autos nuevos (0 km)** y cada uno tiene dos botones, como en los portales de autos:

- **✉ Contactar vendedor** → ventana *"Contacta al vendedor(a)"*: mensaje ya escrito, nombre, correo,
  teléfono, *Recordar mi información* y *¿Necesitas financiamiento?*. La solicitud queda guardada y
  el administrador la ve en el panel (sección **Solicitudes**), donde la marca como *Atendida*.
- **Ver detalles** → ficha completa del auto, desde donde también se puede contactar al vendedor.
- **Otras formas de contacto:** botón **Chatear por WhatsApp** (abre el chat con un mensaje sobre
  ese auto) y **Llamar**. El número se configura en `src/data/empresa.js`.

## Cómo ejecutarlo

Requisito: Node.js 20 o superior.

```bash
npm install          # instala dependencias (React, Bootstrap, React Router, Vitest...)
npm run dev          # inicia la aplicación en http://localhost:4173
npm test             # ejecuta las pruebas en modo observador
npm run test:run     # ejecuta todas las pruebas una sola vez
npm run coverage     # pruebas + reporte de cobertura (carpeta packages/tests/coverage/index.html)
npm run build        # genera la versión de producción en dist/
```

Usuario administrador por defecto: **admin@duoc.cl / 123456**


## Estructura del proyecto

```
src/
├── main.jsx                 Punto de entrada: BrowserRouter + Bootstrap + estilos
├── App.jsx                  Rutas de la aplicación y estado de la sesión (usuario)
├── components/              Componentes reutilizables
│   ├── Navbar.jsx           Menú responsivo (estado: menuAbierto)
│   ├── Footer.jsx           Pie de página con grilla Bootstrap
│   ├── CampoFormulario.jsx  Label + campo + mensaje de validación (se usa en todos los formularios)
│   ├── TarjetaVehiculo.jsx  Tarjeta de un auto nuevo (props: producto, onVerDetalle, onContactar, esFavorito, onFavorito)
│   ├── DetalleVehiculo.jsx  Ficha del auto (props: producto, onCerrar, onContactar)
│   ├── ContactoVendedor.jsx "Contacta al vendedor(a)" + WhatsApp y llamada
│   ├── RutaProtegida.jsx    Protege /admin: solo entra el rol Admin
│   └── admin/               FormularioProducto, TablaProductos, FormularioUsuario, TablaUsuarios, TablaSolicitudes
├── pages/                   Una página por ruta: Inicio, Vehiculos, Nosotros, Blogs,
│                            Contacto, Login, Registro, Admin, NoEncontrada (404)
├── hooks/useFormulario.js   Hook propio: valores, errores y validación de formularios
├── utils/validaciones.js    Reglas de validación (funciones puras, fáciles de probar)
├── utils/formato.js         Precio en CLP y estado del stock
├── utils/contacto.js        Título del auto, mensaje inicial y enlaces de WhatsApp / llamada
├── services/api.js             Cliente de la API REST (JWT, refresh, errores)
├── services/almacenamiento.js  localStorage solo para favoritos y "Recordar mi información"
├── context/AuthContext.jsx     Sesión global (useAuth) que sobrevive a la recarga de página
├── utils/permisos.js           Permisos por rol
├── data/                    Catálogo inicial (autos nuevos), blog, regiones y datos de la empresa
└── styles/                  CSS original de AUTOZONE + app.css (navbar, footer y ajustes)
```

## Rutas

| Ruta | Página |
|---|---|
| `/` | Inicio (portada + vehículos destacados) |
| `/vehiculos` | Catálogo con filtro por categoría. `?auto=bmw` abre la ficha y `?auto=bmw&contacto=1` el contacto |
| `/nosotros`, `/blogs`, `/contacto` | Páginas informativas y formulario de contacto |
| `/login`, `/registro` | Inicio de sesión (y recuperar contraseña) y creación de cuenta |
| `/admin` | Panel de administración (protegido: solo Admin) |
| cualquier otra | Página 404 |

## Props y estado (ejemplos para explicar)

| Componente | Props que recibe | Estado propio (useState) |
|---|---|---|
| App | — | `usuario` (sesión iniciada) |
| Navbar | `usuario`, `onCerrarSesion` | `menuAbierto` |
| Vehiculos | — | `productos`, `categoria`, `favoritos`, `seleccionadoId`, `ventana` |
| TarjetaVehiculo | `producto`, `onVerDetalle`, `onContactar`, `esFavorito`, `onFavorito` | — (solo muestra) |
| ContactoVendedor | `producto`, `onCerrar` | `enviada` + `useFormulario` (valores, errores) |
| Admin | `usuario`, `onCerrarSesion` | `vista`, `productos`, `usuarios`, `mensajes`, `productoEditando`, `usuarioEditando`, `aviso` |
| CampoFormulario | `etiqueta`, `valor`, `onChange`, `error`, `validado`, `tipo`… | — (componente controlado) |

## Diseño responsivo con Bootstrap

- `navbar navbar-expand-lg`: en pantallas chicas los enlaces se esconden y aparece el botón ☰.
- Grilla `row` / `col-12 col-sm-6 col-lg-4 col-xl-3`: el catálogo pasa de 1 a 4 columnas según el ancho.
- `table-responsive` en las tablas del panel, `d-flex flex-column flex-lg-row` en la zona de sesión.
- Se mantienen además las media queries propias de AUTOZONE (`styles/responsive.css`).

## Pruebas unitarias

Los 27 archivos de pruebas (`*.test.js` / `*.test.jsx`) están separados del código de la aplicación en el workspace npm `@autozone/tests`:

```text
packages/tests/
├── package.json             Dependencias y comandos de pruebas
├── vitest.config.js         Configuración de Vitest y cobertura
├── support/                 setup.js y datosPrueba.js
├── App.test.jsx
├── components/              Incluye pruebas de administración
├── pages/
├── hooks/
├── services/
└── utils/
```

Ejecuta `npm install` desde la raíz para instalar ambos packages. Los comandos de pruebas de la raíz delegan en este workspace. También puedes ejecutar `npm run test:run` desde `packages/tests`, o `npm run test:run --workspace=@autozone/tests` desde la raíz. La cobertura sigue midiendo el código de `src/`.

Los siguientes archivos se encuentran dentro de `packages/tests`:

La evaluación del 14 de diciembre de 2026 registró 146 pruebas aprobadas y un 93,63 % de cobertura de líneas. Para repetir la medición usa npm run coverage.

## Integración con el backend (Spring Boot)

Desde la versión con backend, los datos ya no se guardan en `localStorage`: se consumen desde la API REST
(directorio `autozone-backend`).

| Archivo | Rol |
|---|---|
| `src/services/api.js` | Cliente HTTP: agrega el JWT, envía la cookie, renueva el token ante un 401 y unifica los errores |
| `src/context/AuthContext.jsx` | Sesión global (`useAuth`): login, logout, recuperación de la sesión al recargar y renovación automática |
| `src/utils/permisos.js` | Permisos por rol (Admin, Vendedor, Cliente) |
| `src/components/RutaProtegida.jsx` | Protege rutas por permiso (`/admin`, `/mi-cuenta`) |
| `src/components/Permiso.jsx` | Muestra u oculta partes de la interfaz según el permiso |

**Desarrollo:** con el backend en `localhost:8080` (`mvn spring-boot:run`), `npm run dev` abre http://localhost:4173 y Vite redirige `/api` al backend. Si el backend está en Docker, usa `VITE_BACKEND_URL=http://localhost:18473 npm run dev`.

**Docker:** el `Dockerfile` compila la app y la sirve con Nginx; `nginx.conf` reenvía `/api` al contenedor `autozone-backend`
por la red compartida `autozone-red`. El frontend es un proyecto Docker independiente (`docker-compose.yml`, puerto **23619**):

```bash
docker network create autozone-red   # solo la primera vez (si no existe)
docker compose up -d --build         # http://localhost:23619
```

La base de datos y el backend se levantan aparte desde el directorio `autozone-backend` (ver su README).
Si el backend no está disponible, el sitio sigue cargando y muestra un aviso donde se necesitan datos.
