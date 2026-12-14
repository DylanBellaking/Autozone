# AUTOZONE · Backend (Spring Boot + JWT + MySQL)

Proyecto académico de Desarrollo Fullstack II, Duoc UC. [Inicio](../README.md) · [autozone-react](../autozone-react/README.md)

**Uso local de demostración.** Los datos y cuentas de ejemplo son de prueba. Sustituye las claves de ejemplo y desactiva los usuarios de demostración antes de usar datos reales.

API REST de la automotora **AUTOZONE**. Gestiona el catálogo de vehículos, los usuarios con roles
(**Admin**, **Vendedor**, **Cliente**), las solicitudes de contacto de los clientes y la autenticación
con **JWT** (token de acceso + refresh token con rotación). Documentada con **Swagger / OpenAPI**.

Frontend (React): directorio `autozone-react`.

## Tecnologías

| Capa | Tecnología |
|---|---|
| Lenguaje | Java 21 |
| Framework | Spring Boot 3.5 (Web, Data JPA, Validation, Security, Actuator) |
| Base de datos | MySQL 8.4 (H2 en memoria solo para las pruebas) |
| Seguridad | Spring Security + JJWT 0.12 (HS256) + BCrypt |
| Documentación | springdoc-openapi 2.8 (Swagger UI) |
| Contenedores | Docker + Docker Compose |

## Docker: 3 contenedores independientes

Cada servicio es un **proyecto Docker separado** (su propio `docker-compose.yml`), así si uno se cae los otros siguen funcionando.
Se comunican por una red Docker compartida llamada `autozone-red`.

| Contenedor | Proyecto Docker | Archivo | Puerto en el PC |
|---|---|---|---|
| `autozone-db` (MySQL 8.4) | `autozone-db` | `autozone-backend/db/docker-compose.yml` | `3307` |
| `autozone-backend` (Spring Boot) | `autozone-api` | `autozone-backend/docker-compose.yml` | `18473` → http://localhost:18473/swagger-ui.html |
| `autozone-frontend` (Nginx + React) | `autozone-web` | `autozone-react/docker-compose.yml` | `23619` → http://localhost:23619 |

Desde la raíz de Autozone, ejecuta los siguientes comandos.

```bash
docker network create autozone-red          # solo la primera vez

cd autozone-backend/db
docker compose up -d --build                # 1) base de datos

cd ..
docker compose up -d --build                # 2) backend

cd ../autozone-react
docker compose up -d --build                # 3) frontend
```

Para detener uno solo: `docker compose down` dentro de su carpeta (en `db/`, `down -v` además borra los datos).

**Tolerancia a fallos**

- No hay `depends_on` entre servicios y todos tienen `restart: unless-stopped`.
- Si se cae **MySQL**: el backend sigue arriba y responde `503 "La base de datos no está disponible"`; el frontend sigue
  mostrando el sitio con ese aviso. Cuando MySQL vuelve, el pool de conexiones (HikariCP) se reconecta solo.
- Si se cae el **backend**: Nginx sigue sirviendo el sitio y responde `503` en `/api`; cuando el backend vuelve, Nginx lo
  encuentra solo (resuelve el nombre en cada petición).
- Si el backend arranca antes que MySQL, Docker lo reinicia hasta que la base esté lista.

## Ejecutar sin Docker (desarrollo)

Requiere Java 21, Maven y un MySQL local con la base `autozone` (o solo el contenedor de la base: ver arriba).

```bash
# con solo la base en Docker (docker compose up -d dentro de db/), en el puerto 3307:
DB_URL="jdbc:mysql://localhost:3307/autozone?useSSL=false&allowPublicKeyRetrieval=true" mvn spring-boot:run
mvn test   # 18 pruebas (unitarias + integración con H2)
```

## Usuarios de prueba (se crean en el primer arranque)

| Rol | Correo | Contraseña |
|---|---|---|
| Admin | admin@duoc.cl | 123456 |
| Vendedor | vendedor@duoc.cl | 123456 |
| Cliente | cliente@gmail.com | 123456 |

## Modelo de datos

```
usuarios (id, run, nombre, apellidos, correo UNIQUE, contrasena[BCrypt], telefono, fecha_nacimiento,
          rol[ADMIN|VENDEDOR|CLIENTE], region, comuna, direccion, creado_en)
productos (id, codigo UNIQUE, nombre, marca, modelo, version, condicion, anio, transmision, combustible,
           kilometraje, descripcion, precio, stock, stock_critico, categoria, imagen, nota_galeria)
producto_imagenes_interior (producto_id FK, orden, src, alt, etiqueta)
solicitudes (id, tipo[SOLICITUD|CONTACTO], nombre, correo, telefono, asunto, mensaje, financiamiento,
             producto_id FK NULL, vehiculo, usuario_id FK NULL, estado[PENDIENTE|ATENDIDA], atendida_por, fecha)
refresh_tokens (id, token_hash[SHA-256] UNIQUE, usuario_id FK, expira_en, revocado, creado_en)
```

## Endpoints

| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| POST | `/api/v1/auth/registro` | Público | Registra un Cliente |
| POST | `/api/v1/auth/login` | Público | Devuelve JWT + cookie HttpOnly con el refresh token |
| POST | `/api/v1/auth/refresh` | Cookie | Rota el refresh token y entrega un JWT nuevo |
| POST | `/api/v1/auth/logout` | Cookie | Revoca el refresh token |
| GET | `/api/v1/auth/me` | Con sesión | Perfil del usuario |
| GET | `/api/v1/productos` `?categoria=` | Público | Lista vehículos |
| GET | `/api/v1/productos/{id}` | Público | Detalle |
| GET | `/api/v1/productos/categorias` | Público | Categorías |
| GET | `/api/v1/productos/stock-critico` | Admin, Vendedor | Stock ≤ stock crítico |
| POST / PUT / DELETE | `/api/v1/productos[/{id}]` | Admin | CRUD de vehículos |
| GET / POST / PUT / DELETE | `/api/v1/usuarios[/{id}]` | Admin | CRUD de usuarios |
| POST | `/api/v1/solicitudes` | Público | "Contacta al vendedor" / mensaje de contacto |
| GET | `/api/v1/solicitudes/mias` | Con sesión | Solicitudes del usuario |
| GET | `/api/v1/solicitudes[/{id}]` `?estado=` | Admin, Vendedor | Lista / detalle |
| PATCH | `/api/v1/solicitudes/{id}/estado` | Admin, Vendedor | Pendiente ↔ Atendida |
| DELETE | `/api/v1/solicitudes/{id}` | Admin | Elimina |
| GET | `/api/v1/admin/resumen` | Admin, Vendedor | Contadores del panel |

Errores con formato único: `{ "estado": 409, "mensaje": "Ya existe un producto con ese código.", "errores": { "codigo": "..." } }`.

## Reglas de negocio implementadas

- Correo de usuario y código de producto únicos (409).
- RUN chileno validado con módulo 11.
- Precio y stock no negativos; stock crítico no mayor al stock al crear.
- Marca/modelo se deducen del nombre si no vienen; todo vehículo es "Nuevo" y "0 km".
- Una solicitud debe apuntar a un vehículo existente y con stock; un mensaje de contacto exige asunto.
- Al eliminar un vehículo o usuario, sus solicitudes se conservan (quedan desvinculadas).
- Un Admin no puede eliminarse ni quitarse el rol, y siempre debe quedar al menos un Admin.
- Al cambiar el rol o la contraseña de un usuario, se cierran sus sesiones (refresh tokens revocados).

## Seguridad (JWT)

- **Access token** JWT firmado HS256, vida de 15 min, con `sub` (correo), `uid`, `nombre`, `rol`, `iss`, `jti`.
- **Refresh token** aleatorio de 64 bytes, vida de 7 días, en cookie `HttpOnly; SameSite=Strict; Path=/api/v1/auth`.
  En la base solo se guarda su hash SHA-256.
- **Rotación**: cada `/refresh` revoca el token usado y entrega uno nuevo. Si se reutiliza un token revocado
  (posible robo), se revocan todas las sesiones del usuario.
- Contraseñas con **BCrypt**. API sin estado (`STATELESS`). CORS limitado a los orígenes configurados.
- Autorización en dos capas: reglas por ruta en `SecurityConfig` y `@PreAuthorize` en los controladores.

## Estructura

```
src/main/java/cl/duoc/autozone
├── config/        OpenApiConfig (Swagger), CargaInicial (datos de prueba)
├── controller/    Auth, Producto, Usuario, Solicitud, Admin (endpoints REST)
├── dto/           Objetos de entrada/salida con validaciones (@NotBlank, @Email...)
├── exception/     Manejador global de errores
├── model/         Entidades JPA (Usuario, Producto, Solicitud, RefreshToken...)
├── repository/    Repositorios Spring Data JPA
├── security/      JwtService, FiltroJwt, SecurityConfig
└── service/       Lógica de negocio
```
