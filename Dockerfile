FROM node:20.19-alpine AS builder
WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN node data-fetching/generate-data.js \
  && mkdir -p public/data \
  && cp data-fetching/tasks.json data-fetching/statistics.json public/data/ \
  && npm run build

FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist/task-manager-dashboard/browser /usr/share/nginx/html

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
