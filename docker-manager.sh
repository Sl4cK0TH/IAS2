#!/bin/bash

# --- Configuration ---
IMAGE_NAME="ias2-reviewer"
CONTAINER_NAME="ias2-reviewer-container"
ENV_FILE=".env"
DEFAULT_PORT="3000"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# --- Helper Functions ---

# Function to load environment variables
load_env_vars() {
    if [ ! -f "${ENV_FILE}" ]; then
        echo -e "${RED}❌ Error: ${ENV_FILE} file not found!${NC}"
        echo -e "${YELLOW}Please create a .env file with:${NC}"
        echo "  SUPABASE_URL=your_supabase_url"
        echo "  SUPABASE_KEY=your_supabase_anon_key"
        echo "  PORT=3000"
        return 1
    fi
    
    # Load variables
    export $(grep -v '^#' ${ENV_FILE} | xargs 2>/dev/null)
    
    # Validate required variables
    if [ -z "${SUPABASE_URL}" ] || [ -z "${SUPABASE_KEY}" ]; then
        echo -e "${RED}❌ Error: Missing required environment variables!${NC}"
        echo -e "${YELLOW}Ensure SUPABASE_URL and SUPABASE_KEY are set in ${ENV_FILE}${NC}"
        return 1
    fi
    
    # Set defaults
    export PORT=${PORT:-${DEFAULT_PORT}}
    
    echo -e "${GREEN}✓ Environment variables loaded${NC}"
    return 0
}

# Function to check if container exists
container_exists() {
    [ "$(docker ps -a -q -f name=^/${CONTAINER_NAME}$)" ]
}

# Function to check if container is running
container_is_running() {
    [ "$(docker ps -q -f name=^/${CONTAINER_NAME}$)" ]
}

# --- Core Functions ---

build_image() {
    echo "--- Building Docker Image ---"
    docker build -t ${IMAGE_NAME} .
    echo "--- Build Complete ---"
}

run_container() {
    # Check if the IMAGE exists first.
    if ! [ "$(docker images -q ${IMAGE_NAME})" ]; then
        echo "Image '${IMAGE_NAME}' not found. Please use 'Build Image Only' (2) or 'Build & Run' (1) first."
        return
    fi

    # If container exists, just start it. If not, run it.
    if container_exists; then
        if ! container_is_running; then
            echo "--- Starting Existing Container ---"
            docker start ${CONTAINER_NAME}
            echo "Container started."
            echo -e "${GREEN}Access at: http://localhost:${PORT}${NC}"
        else
            echo "Container is already running."
            echo -e "${GREEN}Access at: http://localhost:${PORT}${NC}"
        fi
    else
        # Load environment variables before creating new container
        if ! load_env_vars; then
            return
        fi
        
        echo "--- Creating and Starting New Container ---"
        if docker run -d \
            -p ${PORT}:3000 \
            -e SUPABASE_URL="${SUPABASE_URL}" \
            -e SUPABASE_KEY="${SUPABASE_KEY}" \
            -e PORT=3000 \
            --name ${CONTAINER_NAME} \
            ${IMAGE_NAME}; then
            echo "Container created and started."
            echo -e "${GREEN}Access at: http://localhost:${PORT}${NC}"
        else
            echo -e "${RED}Failed to create container!${NC}"
        fi
    fi
}

build_and_run() {
    # Load environment variables first
    if ! load_env_vars; then
        echo -e "${RED}Cannot proceed without environment variables${NC}"
        return
    fi
    
    if container_exists; then
        echo "Stopping and removing existing container..."
        stop_container
        clean_container
    fi
    build_image
    # The run_container function will handle the creation now
    run_container
}

stop_container() {
    if container_is_running; then
        echo "--- Stopping Container ---"
        docker stop ${CONTAINER_NAME}
        echo "Container stopped."
    else
        echo "Container is not running."
    fi
}

restart_container() {
    if container_exists; then
        echo "--- Restarting Container ---"
        docker restart ${CONTAINER_NAME}
        echo -e "${GREEN}Container restarted successfully${NC}"
        echo -e "${GREEN}Access at: http://localhost:${PORT:-${DEFAULT_PORT}}${NC}"
    else
        echo -e "${YELLOW}Container does not exist. Use 'Build & Run' or 'Run Container Only' first.${NC}"
    fi
}

clean_container() {
    if container_exists; then
        echo "--- Removing Container ---"
        if container_is_running; then
            docker stop ${CONTAINER_NAME} > /dev/null
        fi
        docker rm ${CONTAINER_NAME}
        echo "Container removed."
    else
        echo "No container to clean."
    fi
}

clean_all() {
    clean_container
    if [ "$(docker images -q ${IMAGE_NAME})" ]; then
        read -p "Do you also want to remove the Docker image '${IMAGE_NAME}'? [y/N] " -n 1 -r
        echo
        if [[ $REPLY =~ ^[Yy]$ ]]; then
            echo "--- Removing Image ---"
            docker rmi ${IMAGE_NAME}
            echo "Image removed."
        fi
    else
        echo "No image to clean."
    fi
}

show_logs() {
    if container_is_running; then
        echo "--- Attaching to Logs (Ctrl+C to exit) ---"
        docker logs -f ${CONTAINER_NAME}
    else
        echo "Container is not running. No logs to show."
    fi
}

show_status() {
    echo "--- Container Status ---"
    if container_exists; then
        docker ps -a --filter "name=^/${CONTAINER_NAME}$"
    else
        echo "Container has not been created yet."
    fi
    echo
    echo "--- Image Status ---"
    if [ "$(docker images -q ${IMAGE_NAME})" ]; then
        docker images ${IMAGE_NAME}
    else
        echo "Image has not been built yet."
    fi
}


# --- Main Menu ---

main_menu() {
    # Check environment file on startup
    local env_status="${RED}✗ Not found${NC}"
    if [ -f "${ENV_FILE}" ]; then
        env_status="${GREEN}✓ Found${NC}"
    fi
    
    while true; do
        echo ""
        echo "============================="
        echo "  Docker Management Script   "
        echo "============================="
        echo -e "  Environment: ${env_status}"
        echo "============================="
        echo "1. Build & Run"
        echo "2. Build Image Only"
        echo "3. Run Container Only"
        echo "4. Stop Container"
        echo "5. Restart Container"
        echo "6. Clean Container (Removes container)"
        echo "7. Clean All (Removes container and prompts for image)"
        echo "8. View Logs"
        echo "9. Show Status"
        echo "0. Exit"
        echo "-----------------------------"
        read -p "Enter your choice [0-9]: " choice

        case $choice in
            1) build_and_run ;;
            2) build_image ;;
            3) run_container ;;
            4) stop_container ;;
            5) restart_container ;;
            6) clean_container ;;
            7) clean_all ;;
            8) show_logs ;;
            9) show_status ;;
            0) exit 0 ;;
            *) echo "Invalid option. Please try again." ;;
        esac
    done
}

# --- Script Start ---
main_menu
