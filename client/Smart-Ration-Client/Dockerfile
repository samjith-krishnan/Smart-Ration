# Use an official Node.js runtime as the base image
FROM node:18-slim

# Set the working directory
WORKDIR /app

# Copy the dist files
COPY dist /app

# Install a lightweight HTTP server for serving static files
RUN npm install -g serve

# Expose the port that the server will listen on
EXPOSE 8080

# Start the server
CMD ["serve", "-s", ".", "-l", "8080"]