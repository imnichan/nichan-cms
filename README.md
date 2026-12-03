# NichanCMS API

API REST modular construida con FastAPI, SQLAlchemy y SQLite para administrar
publicaciones de Blog y secciones de una Landing Page Profesional.

## Requisitos previos

- Python 3.10 o superior
- `pip`
- `venv` (incluido en la mayoría de las instalaciones de Python)

## Instalación y ejecución

1. Crea e inicializa el entorno virtual:

   ```bash
   python -m venv venv
   ```

   Actívalo según tu sistema operativo:

   ```bash
   # Linux/macOS
   source venv/bin/activate

   # Windows PowerShell
   .\venv\Scripts\Activate.ps1
   ```

2. Instala las dependencias:

   ```bash
   pip install -r requirements.txt
   ```

3. Configura las variables de entorno copiando `.env.example` a `.env` y
   ajustando los valores si es necesario:

   ```bash
   cp .env.example .env
   ```

   En Windows puedes copiar el archivo con:

   ```powershell
   Copy-Item .env.example .env
   ```

   `DATABASE_URL` usa por defecto `sqlite:///./nichan_cms.db`. Las tablas ORM
   se crean automáticamente al iniciar la aplicación.

4. Inicia el servidor de desarrollo:

   ```bash
   uvicorn app.main:app --reload
   ```

## Catálogo de endpoints

| Recurso | Método | Ruta | Descripción |
|---|---|---|---|
| Blog | GET | `/api/v1/posts/` | Lista publicaciones; admite `skip`, `limit` y `only_published`. |
| Blog | POST | `/api/v1/posts/` | Crea una publicación. |
| Blog | GET | `/api/v1/posts/{id}` | Obtiene una publicación por ID. |
| Blog | PUT | `/api/v1/posts/{id}` | Actualiza una publicación. |
| Blog | DELETE | `/api/v1/posts/{id}` | Elimina una publicación. |
| Landing | GET | `/api/v1/sections/` | Lista secciones; admite `only_active` y ordena por `order`. |
| Landing | POST | `/api/v1/sections/` | Crea una sección. |
| Landing | GET | `/api/v1/sections/{id}` | Obtiene una sección por ID. |
| Landing | GET | `/api/v1/sections/by-key/{key_name}` | Obtiene una sección por su clave. |
| Landing | PUT | `/api/v1/sections/{id}` | Actualiza una sección. |
| Landing | DELETE | `/api/v1/sections/{id}` | Elimina una sección. |
| Estado | GET | `/health` | Comprueba el estado de la API. |

## Documentación interactiva

Con el servidor en ejecución:

- Swagger UI / OpenAPI: <http://127.0.0.1:8000/docs>
- ReDoc: <http://127.0.0.1:8000/redoc>

## Dashboard frontend

El panel React se encuentra en `frontend/`. Requiere Node.js y npm:

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

El frontend usa `http://127.0.0.1:8000` por defecto. Puedes cambiar el backend
con `VITE_API_URL` en `frontend/.env`. Vite sirve el dashboard en
`http://localhost:5173`.
