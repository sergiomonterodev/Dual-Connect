# Dual-Connect.
Tu app y cada día la de más gente.

## Puesta en marcha (desarrollo local)

### Backend (Laravel)

```bash
cd Laravel
composer install
cp .env.example .env
php artisan key:generate
php artisan jwt:secret
php artisan migrate        # Crea todas las tablas, incluida vacantes_guardadas
php artisan storage:link
php artisan serve
```

### Frontend (React + Vite)

```bash
cd react
npm install
npm run dev
```

> **Nota**: Cada vez que se añada una nueva migración hay que ejecutar `php artisan migrate` para que los cambios se apliquen a la base de datos local SQLite.
