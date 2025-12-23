FROM node:18-alpine
WORKDIR /app
COPY src/javascript/package*.json ./
RUN npm install
COPY src/javascript/ .
EXPOSE 3000
# Order of arguments according to the code: <Web Port> <File Server Port> <File Server Host>
# The values ​​can be changed here or overridden while the container is running
CMD ["node", "server.js", "3000", "8080", "server"]
