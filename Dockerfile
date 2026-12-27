# Stage 1: Build frontend assets with Node.js and Vite Plus
FROM node:22-bookworm-slim AS frontend-builder

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY resources ./resources
COPY public ./public
COPY tsconfig.json vite.config.ts ./
RUN rm -f public/hot && npm run build

# Stage 2: Build the Laravel Rust v0.5.0 release binary
FROM rust:bookworm AS rust-builder

RUN apt-get update && apt-get install -y --no-install-recommends \
    cmake \
    g++ \
    pkg-config \
    libssl-dev \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY Cargo.toml Cargo.lock build.rs ./
COPY .cargo ./.cargo
COPY src ./src
COPY database ./database
COPY --from=frontend-builder /app/public/build ./public/build

RUN cargo build --release --locked

# Stage 3: Minimal production runtime image
FROM debian:bookworm-slim AS runtime

RUN apt-get update && apt-get install -y --no-install-recommends \
    ca-certificates \
    libssl3 \
    libgcc-s1 \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY --from=rust-builder /app/target/release/hotel-menu /app/hotel-menu
COPY --from=frontend-builder /app/public /app/public
COPY resources/views /app/resources/views

RUN mkdir -p \
    /app/storage/app/public/menu-items \
    /app/storage/app/public/restaurant \
    /app/storage/logs \
    && rm -f /app/public/hot \
    && chmod +x /app/hotel-menu

ENV APP_ENV=production \
    APP_DEBUG=false \
    APP_BASE_PATH=/app \
    SERVER_HOST=0.0.0.0

EXPOSE 80

CMD ["sh", "-c", "export SERVER_PORT=\"${PORT:-80}\" && exec /app/hotel-menu"]
