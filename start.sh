#!/bin/bash

# Configuration
IMAGE_NAME="ias2-reviewer"
CONTAINER_NAME="ias2-reviewer-container"
ENV_FILE=".env"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if .env file exists
if [ ! -f "${ENV_FILE}" ]; then
    echo -e "${RED}❌ Error: ${ENV_FILE} file not found!${NC}"
    echo -e "${YELLOW}Please create a .env file with the following variables:${NC}"
    echo "SUPABASE_URL=your_supabase_url"
    echo "SUPABASE_KEY=your_supabase_anon_key"
    echo "PORT=3000"
    exit 1
fi

# Load environment variables from .env file
echo "📦 Loading environment variables from ${ENV_FILE}..."
export $(grep -v '^#' ${ENV_FILE} | xargs)

# Validate required environment variables
if [ -z "${SUPABASE_URL}" ] || [ -z "${SUPABASE_KEY}" ]; then
    echo -e "${RED}❌ Error: Missing required environment variables!${NC}"
    echo -e "${YELLOW}Please ensure SUPABASE_URL and SUPABASE_KEY are set in ${ENV_FILE}${NC}"
    exit 1
fi

# Set default PORT if not specified
PORT=${PORT:-3000}

echo -e "${GREEN}✓ Environment variables loaded successfully${NC}"

# Stop and remove existing container if it exists
if [ "$(docker ps -a -q -f name=^/${CONTAINER_NAME}$)" ]; then
    echo "🛑 Stopping and removing existing container..."
    docker stop ${CONTAINER_NAME} > /dev/null 2>&1
    docker rm ${CONTAINER_NAME} > /dev/null 2>&1
fi

# Build the Docker image
echo "🔨 Building Docker image: ${IMAGE_NAME}"
if ! docker build -t ${IMAGE_NAME} .; then
    echo -e "${RED}❌ Docker build failed!${NC}"
    exit 1
fi

# Run the Docker container with environment variables
echo "🚀 Running new container: ${CONTAINER_NAME}"
if docker run -d \
    -p ${PORT}:3000 \
    -e SUPABASE_URL="${SUPABASE_URL}" \
    -e SUPABASE_KEY="${SUPABASE_KEY}" \
    -e PORT=3000 \
    --name ${CONTAINER_NAME} \
    ${IMAGE_NAME}; then
    
    echo ""
    echo -e "${GREEN}✅ Application container is running in the background.${NC}"
    echo -e "${GREEN}➡️  Access it at http://localhost:${PORT}${NC}"
    echo ""
    echo "📋 Useful commands:"
    echo "   View logs:  docker logs -f ${CONTAINER_NAME}"
    echo "   Stop:       docker stop ${CONTAINER_NAME}"
    echo "   Restart:    docker restart ${CONTAINER_NAME}"
else
    echo -e "${RED}❌ Failed to start container!${NC}"
    exit 1
fi
