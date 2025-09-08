FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

RUN npm run build && ls -la && ls -la dist/

EXPOSE 3001

CMD ["npm", "start"]