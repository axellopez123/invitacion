# Etapa 1: Construcción de Astro
FROM node:22-alpine AS builder

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

# Dejar vacío usa el mismo dominio (/api/v1) a través del proxy interno de Nginx
ARG PUBLIC_API_URL=""
ENV PUBLIC_API_URL=${PUBLIC_API_URL}

RUN npm run build

# Etapa 2: Servidor Nginx ligero + reverse proxy interno hacia invitacion-back:8004
FROM nginx:1.27-alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
