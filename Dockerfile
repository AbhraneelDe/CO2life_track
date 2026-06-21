FROM node:20-slim

WORKDIR /app

# Copy the entire workspace code
COPY . .

# Install and build client dependencies
RUN npm --prefix client install
RUN npm --prefix client run build

# Install and build server dependencies
RUN npm --prefix server install
RUN npm --prefix server run build

# Expose Express server port
EXPOSE 3001

# Run the compiled backend Express index
CMD ["node", "server/dist/index.js"]
