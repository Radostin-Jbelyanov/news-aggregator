FROM node:22-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

ARG VITE_GUARDIAN_API_KEY
ARG VITE_NEWS_API_KEY
ARG VITE_NYT_API_KEY
ENV VITE_GUARDIAN_API_KEY=$VITE_GUARDIAN_API_KEY
ENV VITE_NEWS_API_KEY=$VITE_NEWS_API_KEY
ENV VITE_NYT_API_KEY=$VITE_NYT_API_KEY

RUN npm run build

FROM nginx:alpine AS production
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
