# AUTOZONE

Proyecto de Desarrollo Fullstack II de Duoc UC. El catálogo permite comparar vehículos, contactar al vendedor y seguir las consultas desde una cuenta. El panel separa las funciones de administración y ventas.

La API usa el prefijo `/api/v1`. Con Docker activo, consulta el [catálogo en JSON](http://localhost:18473/api/v1/productos).

## Código del proyecto

| Componente | Carpeta | Tecnologías |
| --- | --- | --- |
| Frontend | [autozone-react](autozone-react/) | React, Vite, Bootstrap y Vitest |
| Backend | [autozone-backend](autozone-backend/) | Java 21, Spring Boot, Spring Security y JPA |
| Base de datos | [db](autozone-backend/db/) | MySQL 8.4 |
| Contrato REST | [openapi.json](openapi.json) | OpenAPI 3.1 |

La [entrega anterior](historico/) conserva los archivos originales del equipo. Para ejecutar la versión integrada usa las carpetas de la tabla.

## Ejecución local

Con Docker y Docker Compose disponibles, clona el proyecto una sola vez.

```bash
git clone https://github.com/DylanBellaking/Autozone.git
cd Autozone
docker network create autozone-red
```

Si la red ya existe, omite el último comando. Copia cada archivo .env.example como .env en su misma carpeta, tanto en autozone-backend como en autozone-backend/db. Define el mismo DB_PASSWORD en ambos y usa valores propios para MYSQL_ROOT_PASSWORD y JWT_SECRET. Los usuarios iniciales son de demostración.

Desde la raíz, inicia MySQL y espera a que el contenedor esté saludable antes de iniciar la API y la tienda.

```bash
docker compose -f autozone-backend/db/docker-compose.yml up -d --build
docker compose -f autozone-backend/db/docker-compose.yml ps
docker compose -f autozone-backend/docker-compose.yml up -d --build
docker compose -f autozone-react/docker-compose.yml up -d --build
```

Abre la [tienda](http://localhost:23619) o [Swagger UI](http://localhost:18473/swagger-ui.html). MySQL escucha en el puerto local 3307.

## Pruebas

En autozone-react, con Node.js 24 y npm, ejecuta `npm ci` y luego `npm run coverage`. En autozone-backend, con Java 21 y Maven, ejecuta `mvn test`. Las pruebas de integración usan H2 en memoria.
