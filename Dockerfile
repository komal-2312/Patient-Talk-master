
FROM node:22-bookworm-slim

RUN apt-get update && apt-get install -y --no-install-recommends python3 python3-venv && rm -rf /var/lib/apt/lists/*

RUN python3 -m venv /opt/venv
ENV PATH="/opt/venv/bin:${PATH}"

WORKDIR /app

COPY backend/package*.json ./backend/
RUN cd backend && npm ci --omit=dev

COPY backend/ml/requirements.txt ./backend/ml/requirements.txt
RUN python -m pip install --no-cache-dir -r backend/ml/requirements.txt

COPY backend ./backend

WORKDIR /app/backend
CMD ["node", "server.js"]
