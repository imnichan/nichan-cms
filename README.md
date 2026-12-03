# NichanCMS API

API REST para la gestión de las entradas del blog y las secciones de una
landing page profesional.

## Inicio rápido

1. Crea y activa un entorno virtual.
2. Instala las dependencias con `pip install -r requirements.txt`.
3. Copia `.env.example` a `.env` y ajusta la configuración si es necesario.
4. Inicia el servidor con `uvicorn app.main:app --reload`.

Al iniciar la aplicación se crean automáticamente las tablas ORM `posts` y
`sections`. Por defecto, SQLite usa `./nichan_cms.db`; puedes cambiar la URL
con la variable `DATABASE_URL`.

La comprobación de estado está disponible en `GET /health`. Las rutas de la
API v1 se encuentran bajo `/api/v1`.
