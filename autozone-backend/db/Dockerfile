# =====================================================
# Imagen de la BASE DE DATOS (MySQL 8.4)
# - conf/autozone.cnf: UTF-8 (tildes y ñ) y zona horaria de Chile
# - init/*.sql: se ejecutan solo la PRIMERA vez (cuando el volumen está vacío)
# Las tablas las crea el backend (Hibernate) a partir de las entidades JPA.
# =====================================================
FROM mysql:8.4
COPY conf/autozone.cnf /etc/mysql/conf.d/autozone.cnf
COPY init/ /docker-entrypoint-initdb.d/
EXPOSE 3306
