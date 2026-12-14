# =====================================================
# Imagen del BACKEND (Spring Boot)
# Etapa 1: compila con Maven  ·  Etapa 2: solo el JRE + el .jar (imagen liviana)
# =====================================================
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /app
# Primero solo el pom.xml: Docker reutiliza la capa de dependencias si el código cambia
COPY pom.xml .
RUN mvn -q -B dependency:go-offline
COPY src ./src
RUN mvn -q -B package -DskipTests

FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
# Usuario sin privilegios (buena práctica de seguridad)
RUN addgroup -S autozone && adduser -S autozone -G autozone
COPY --from=build /app/target/autozone-backend-1.0.0.jar app.jar
USER autozone
EXPOSE 8080
HEALTHCHECK --interval=15s --timeout=5s --start-period=60s --retries=5 \
  CMD wget -qO- http://localhost:8080/actuator/health | grep -q UP || exit 1
ENTRYPOINT ["java", "-jar", "/app/app.jar"]
