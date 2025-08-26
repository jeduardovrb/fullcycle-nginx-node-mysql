FROM node:20-alpine


WORKDIR /usr/src/app


# Instala apenas deps primeiro para melhor cache
COPY package.json .
RUN npm install --production=false


# Copia o restante
COPY . .


EXPOSE 3000
CMD ["npm", "start"]