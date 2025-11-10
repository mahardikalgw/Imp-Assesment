# Blog Application - Docker Setup

Aplikasi blog dengan Laravel backend dan Next.js frontend menggunakan Podman/Docker Compose.

## Prerequisites

Sebelum menjalankan aplikasi, pastikan sudah terinstall salah satu dari:

### Option 1: Podman (Recommended)

1. **Podman**
   ```bash
   podman --version
   ```

2. **Podman Compose**
   ```bash
   podman-compose --version
   # atau
   podman compose version
   ```

### Option 2: Docker

1. **Docker**
   ```bash
   docker --version
   ```

2. **Docker Compose**
   ```bash
   docker-compose --version
   # atau
   docker compose version
   ```

### Required

3. **Git** (untuk clone repository)

## Struktur Project

```
imp-test/
├── backend/          # Laravel API
├── frontend/         # Next.js Application
├── docker-compose.yml
└── README.md
```

## Services

Aplikasi terdiri dari 3 services:

1. **MySQL** - Database server (port 3306)
2. **Backend** - Laravel API (port 8000)
3. **Frontend** - Next.js Application (port 3000)

## Setup dan Running

### 1. Clone Repository

```bash
git clone <repository-url>
cd imp-test
```

### 2. Build dan Start Services

#### Menggunakan Podman

```bash
podman-compose up -d --build
```

Atau jika menggunakan `podman compose`:

```bash
podman compose up -d --build
```

#### Menggunakan Docker

```bash
docker-compose up -d --build
```

Atau jika menggunakan `docker compose`:

```bash
docker compose up -d --build
```

### 3. Setup Backend (Pertama Kali)

Setelah container berjalan, setup backend:

#### Menggunakan Podman

```bash
# Install dependencies
podman exec blog_backend composer install

# Generate application key
podman exec blog_backend php artisan key:generate --force

# Run migrations (otomatis dijalankan saat container start)
podman exec blog_backend php artisan migrate --force
```

#### Menggunakan Docker

```bash
# Install dependencies
docker exec blog_backend composer install

# Generate application key
docker exec blog_backend php artisan key:generate --force

# Run migrations (otomatis dijalankan saat container start)
docker exec blog_backend php artisan migrate --force
```

**Catatan:** Migration sudah otomatis dijalankan saat container start melalui Dockerfile, tapi jika ada masalah bisa jalankan manual.

### 4. Verifikasi Services

#### Menggunakan Podman

```bash
podman ps
```

Atau:

```bash
podman-compose ps
```

#### Menggunakan Docker

```bash
docker ps
```

Atau:

```bash
docker-compose ps
```

### 5. Akses Aplikasi

- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:8000/api
- **MySQL:** localhost:3306

## Environment Variables

### Backend

Environment variables untuk backend sudah dikonfigurasi di `docker-compose.yml`:

- `APP_ENV=local`
- `APP_DEBUG=true`
- `DB_CONNECTION=mysql`
- `DB_HOST=mysql`
- `DB_PORT=3306`
- `DB_DATABASE=blog_db`
- `DB_USERNAME=blog_user`
- `DB_PASSWORD=blog_password`
- `APP_URL=http://localhost:8000`
- `SANCTUM_STATEFUL_DOMAINS=localhost:3000`

### Frontend

- `NODE_ENV=production`
- `NEXT_PUBLIC_API_URL=http://localhost:8000/api`

## Database Credentials

- **Host:** mysql (dari dalam container) atau localhost (dari host)
- **Port:** 3306
- **Database:** blog_db
- **Username:** blog_user
- **Password:** blog_password
- **Root Password:** root_password

## Commands

### Start Services

#### Podman
```bash
podman-compose up -d
# atau
podman compose up -d
```

#### Docker
```bash
docker-compose up -d
# atau
docker compose up -d
```

### Stop Services

#### Podman
```bash
podman-compose down
# atau
podman compose down
```

#### Docker
```bash
docker-compose down
# atau
docker compose down
```

### View Logs

#### Podman
```bash
# Semua services
podman-compose logs -f
# atau
podman compose logs -f

# Specific service
podman-compose logs -f backend
podman-compose logs -f frontend
podman-compose logs -f mysql
```

#### Docker
```bash
# Semua services
docker-compose logs -f
# atau
docker compose logs -f

# Specific service
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f mysql
```

### Rebuild Services

#### Podman
```bash
podman-compose build --no-cache
podman-compose up -d
```

#### Docker
```bash
docker-compose build --no-cache
docker-compose up -d
```

### Execute Commands di Container

#### Podman
```bash
# Backend
podman exec blog_backend php artisan <command>
podman exec blog_backend composer <command>

# Frontend
podman exec blog_frontend <command>

# MySQL
podman exec blog_mysql mysql -u blog_user -pblog_password blog_db
```

#### Docker
```bash
# Backend
docker exec blog_backend php artisan <command>
docker exec blog_backend composer <command>

# Frontend
docker exec blog_frontend <command>

# MySQL
docker exec blog_mysql mysql -u blog_user -pblog_password blog_db
```

## Troubleshooting

### Container Tidak Start

#### Podman
1. Cek logs:
   ```bash
   podman-compose logs
   ```

2. Cek status:
   ```bash
   podman ps -a
   ```

3. Restart services:
   ```bash
   podman-compose restart
   ```

#### Docker
1. Cek logs:
   ```bash
   docker-compose logs
   ```

2. Cek status:
   ```bash
   docker ps -a
   ```

3. Restart services:
   ```bash
   docker-compose restart
   ```

### Database Connection Error

#### Podman
1. Pastikan MySQL container sudah running:
   ```bash
   podman ps | grep blog_mysql
   ```

2. Cek koneksi database:
   ```bash
   podman exec blog_mysql mysql -u blog_user -pblog_password -e "SELECT 1"
   ```

#### Docker
1. Pastikan MySQL container sudah running:
   ```bash
   docker ps | grep blog_mysql
   ```

2. Cek koneksi database:
   ```bash
   docker exec blog_mysql mysql -u blog_user -pblog_password -e "SELECT 1"
   ```

3. Pastikan environment variables di `docker-compose.yml` sudah benar

### Migration Error

#### Podman
1. Cek apakah migration sudah dijalankan:
   ```bash
   podman exec blog_backend php artisan migrate:status
   ```

2. Jalankan migration manual:
   ```bash
   podman exec blog_backend php artisan migrate --force
   ```

3. Reset database (hati-hati, akan menghapus semua data):
   ```bash
   podman exec blog_backend php artisan migrate:fresh --force
   ```

#### Docker
1. Cek apakah migration sudah dijalankan:
   ```bash
   docker exec blog_backend php artisan migrate:status
   ```

2. Jalankan migration manual:
   ```bash
   docker exec blog_backend php artisan migrate --force
   ```

3. Reset database (hati-hati, akan menghapus semua data):
   ```bash
   docker exec blog_backend php artisan migrate:fresh --force
   ```

### Port Already in Use

Jika port sudah digunakan:

1. Cek port yang digunakan:
   ```bash
   netstat -tulpn | grep -E '3000|8000|3306'
   ```

2. Stop service yang menggunakan port tersebut, atau ubah port di `docker-compose.yml`

### Frontend Build Error

#### Podman
1. Rebuild frontend:
   ```bash
   podman-compose build --no-cache frontend
   ```

2. Cek disk space:
   ```bash
   df -h
   ```

3. Clean Podman:
   ```bash
   podman system prune -a
   ```

#### Docker
1. Rebuild frontend:
   ```bash
   docker-compose build --no-cache frontend
   ```

2. Cek disk space:
   ```bash
   df -h
   ```

3. Clean Docker:
   ```bash
   docker system prune -a
   ```

## Development

### Hot Reload

Backend dan frontend menggunakan volume mount untuk hot reload:

- Backend: `./backend:/var/www`
- Frontend: Build di dalam container (production mode)

Untuk development mode, bisa mount frontend juga atau gunakan `yarn dev` di lokal.

### Database Access

Akses MySQL dari host:

```bash
mysql -h localhost -P 3306 -u blog_user -pblog_password blog_db
```

Atau dari container:

#### Podman
```bash
podman exec -it blog_mysql mysql -u blog_user -pblog_password blog_db
```

#### Docker
```bash
docker exec -it blog_mysql mysql -u blog_user -pblog_password blog_db
```

## Cleanup

### Podman

Hapus semua container, volume, dan network:

```bash
podman-compose down -v
# atau
podman compose down -v
```

Hapus semua image:

```bash
podman rmi imp-test_backend imp-test_frontend
```

### Docker

Hapus semua container, volume, dan network:

```bash
docker-compose down -v
# atau
docker compose down -v
```

Hapus semua image:

```bash
docker rmi imp-test_backend imp-test_frontend
```

## Support

Jika ada masalah, cek:

### Podman
- Logs: `podman-compose logs` atau `podman compose logs`
- Container status: `podman ps -a`
- Network: `podman network ls`
- Volumes: `podman volume ls`

### Docker
- Logs: `docker-compose logs` atau `docker compose logs`
- Container status: `docker ps -a`
- Network: `docker network ls`
- Volumes: `docker volume ls`

