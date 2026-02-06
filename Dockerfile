FROM node:18

WORKDIR /usr/src/app

COPY package*.json ./

RUN apt-get update && apt-get install -y ghostscript

RUN yarn install

COPY . .

EXPOSE 8081

CMD [ "yarn", "start" ]