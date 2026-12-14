-- Se ejecuta solo en el primer arranque del contenedor de MySQL.
-- La base "autozone" y el usuario "autozone" los crea la imagen oficial con las variables
-- MYSQL_DATABASE / MYSQL_USER / MYSQL_PASSWORD. Aquí se asegura el juego de caracteres.
ALTER DATABASE autozone CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
