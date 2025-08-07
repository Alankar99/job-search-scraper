# Use Debian-based Node image for better Puppeteer/Chromium support
FROM node:18-bullseye-slim

# Set working directory
WORKDIR /app

# Install OS dependencies required by Chromium (Puppeteer)
RUN apt-get update && apt-get install -y \
    ca-certificates \
    fonts-liberation \
    fonts-noto-color-emoji \
    libasound2 \
    libatk-bridge2.0-0 \
    libatk1.0-0 \
    libc6 \
    libcairo2 \
    libcups2 \
    libdbus-1-3 \
    libexpat1 \
    libgbm1 \
    libglib2.0-0 \
    libgtk-3-0 \
    libnss3 \
    libnspr4 \
    libpango-1.0-0 \
    libx11-6 \
    libx11-xcb1 \
    libxcb1 \
    libxcomposite1 \
    libxcursor1 \
    libxdamage1 \
    libxext6 \
    libxfixes3 \
    libxi6 \
    libxrandr2 \
    libxrender1 \
    libxshmfence1 \
    libxss1 \
    libxtst6 \
    wget \
    xdg-utils \
  && rm -rf /var/lib/apt/lists/*

# Copy package files and install server dependencies (production)
COPY package*.json ./
RUN npm ci --only=production

# Copy source code
COPY . .

# Create exports directory
RUN mkdir -p exports

# Build React app
WORKDIR /app/client
COPY client/package*.json ./
RUN npm ci
COPY client/ ./
RUN npm run build

# Set working directory back to app root
WORKDIR /app

# Expose port
EXPOSE 5000

# Start the application
CMD ["npm", "start"]
