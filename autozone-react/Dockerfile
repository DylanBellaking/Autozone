# =====================================================
# Imagen del FRONTEND (React + Vite)
# Etapa 1: compila con Node  ·  Etapa 2: Nginx sirve los archivos estáticos
# Nginx además reenvía /api al contenedor del backend (mismo origen → sin problemas de CORS
# y la cookie HttpOnly del refresh token funciona).
# =====================================================
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
COPY packages/tests/package.json ./packages/tests/package.json
RUN npm ci --no-audit --no-fund
COPY . .
RUN npm run build

FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
