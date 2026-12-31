# 🎸 PROYECTO API Red de Músicos - País Vasco (Euskadi)

API RESTful desarrollada con **Node.js**, **Express** y **PostgreSQL** (`pg`) para conectar, dar visibilidad y promover a músicos y bandas del País Vasco (Araba, Bizkaia y Gipuzkoa), estructurada bajo una arquitectura modular (rutas, controladores, modelos, consultas SQL y middlewares).

* **API en Producción (Render):** `https://onrender.com`
* **Documentación Interactiva (Swagger):** `https://api-redmusic.onrender.com/api-docs/`

---

## 🚀 Stack Tecnológico y Despliegue

* **Backend:** Node.js (ES Modules) + Express
* **Base de Datos:** PostgreSQL (tipos `ENUM`, claves `UUID` y consultas parametrizadas)
* **Autenticación y Seguridad:** JSON Web Tokens (`jsonwebtoken` mediante cookies HttpOnly y Bearer), `bcrypt`, `helmet`, `cors`
* **Validación de Datos:** `express-validator`
* **Documentación Interactiva:** Swagger / OpenAPI 3.0 (`swagger-ui-express` + `swagger-jsdoc`)
* **Almacenamiento Multimedia:** Multer (procesamiento en memoria) + Cloudinary
* **Frontend (en desarrollo):** React + Vite
* **Despliegue:** Backend en **Render** | Frontend en **Vercel**

---

## 📋 Funcionalidades y Alcance por Fases

### 1. Zona Pública
* **Perfiles de músicos:** Consulta abierta de perfiles artísticos y portafolios de músicos de Euskadi.
* **Tablón de anuncios *(Fase 2)*:** Espacio comunitario para búsquedas y colaboraciones musicales.
* **Escaparate de productos *(Fase 2)*:** Visualización de *merchandising* (discos, ropa, accesorios) ofrecido por los artistas.

### 2. Zona Exclusiva (Privada por Roles)

* **🎵 Usuario Músico (`musician`):**
  * Creación y gestión de perfil artístico con control total sobre su contenido y aceptación de derechos de autor.
  * Portafolio de presentaciones: subida y gestión de imágenes, pistas de audio y vídeos cortos en Cloudinary.
  * Sistema de *likes* hacia otros perfiles de la red y mensajería interna entre usuarios.
  * Caja de contratación: recepción de solicitudes de citas para actuaciones redirigidas a su correo electrónico.
  * *Fase 2:* Venta de productos (*merchandising*) y canal de noticias para difusión de conciertos.

* **🎧 Usuario Público (`public`):**
  * Registro, inicio de sesión con email/contraseña y subida opcional de imagen de perfil (*avatar*) en Cloudinary.
  * Intercambio de mensajes internos con otros usuarios y acceso al sistema de *likes*.
  * *Fase 2:* Compra de productos ofrecidos por los músicos desde su cuenta.

* **🛡️ Administrador (`admin`):**
  * Panel de gestión diferenciado para el control de roles (`public`, `musician`, `admin`) y estados de cuenta (`pending`, `approved`, `suspended`).
  * *Fase 2:* Moderación de contenido ofensivo o infracciones de derechos de autor, con sistema de advertencias y bloqueo de cuentas.

---

## 📁 Estructura del Proyecto

```text
api-backend/
├── public/
│   └── images/          # Recursos estáticos públicos (avatar por defecto, imágenes base)
├── src/
│   ├── bbdd/            # Consultas SQL parametrizadas (consultaUser.js, consultaProfile.js)
│   ├── config/          # Configuración de PostgreSQL, CORS y Swagger y Cloudinary
│   ├── controllers/     # Lógica de negocio y respuestas HTTP
│   ├── database/        # Scripts SQL de creación de tablas (users, profiles, portfolio_items, profile_likes, messages) y tipos ENUM
│   ├── middlewares/     # Validación de JWT, roles (Admin), entradas y subida multimedia (Multer)
│   ├── models/          # Capa de acceso a datos (userModel.js, profileModel.js)
│   ├── router/          # Definición de rutas y anotaciones @swagger (userRouter.js, profileRouter.js)
│   └── app.js           # Configuración principal de Express
├── .env.template        # Plantilla de variables de entorno
└── package.json
```

---

## ⚙️ Puesta en Marcha

1. **Clona el repositorio:**
   ```bash
   git clone https://github.com/jamineska/api-backend
   cd api-backend
   ```

2. **Instala las dependencias:**
   ```bash
   npm i
   ```

3. **Prepara la base de datos en PostgreSQL:**
   * Crea una base de datos llamada `user_music`(o un proyecto en **Supabase**).
   * Ejecuta el script ubicado en `src/database/schema-users.sql` para crear los tipos `ENUM` (`user_role`, `profile_type`, `account_status`) y las tablas (`users`, `profiles`, `portfolio_items`, `profile_likes`, `messages`).

4. **Renombra el archivo `.env.template` por `.env` y sustituye los datos:**
   ```env
   PORT='el número del puerto'
   USER='tu_usuario_postgres'
   HOST='http://localhost...'
   DATABASE='nombre_de_bbdd'
   PASSWORD='tu_contraseña'
   DB_PORT='el número del puerto'
   DB_SSL=''

   # Opcional: descomentar solo en producción (Render/Supabase) en lugar de las variables locales anteriores
   # DATABASE_URL='postgresql://usuario:password@host:6543/postgres'


   API_URL='http://localhost:<PORT>/api/v1'
   CORS_ORIGIN='http://localhost:<PORT>,http://localhost:xxxx'
   SECRET_KEY='tu_clave_secreta_para_tokens_jwt'
   NODE_ENV='desarrollo'

  # Credenciales de Cloudinary para subida de avatares y portafolio multimedia
   CLOUDINARY_CLOUD_NAME='tu_cloud_name'
   CLOUDINARY_API_KEY='tu_api_key'
   CLOUDINARY_API_SECRET='tu_api_secret'
   ```

   > ⚠️ Los valores mostrados son marcadores de posición. Las credenciales reales (`USER`, `PASSWORD`, `SECRET_KEY`, `CLOUDINARY_*`) se definen únicamente en `.env`, que está excluido de git; la plantilla de variables está en `.env.template`.

5. **Arranca el servidor en modo desarrollo:**
   ```bash
   npm run dev
   ```

---

## 🛡️ Validaciones

Los endpoints validan los parámetros de ruta (`:id`, `:email`, `:itemId`) parámetros de consulta (`query`) y el cuerpo de la petición (`body`) mediante `express-validator` antes de pasar al controlador. La comprobación centralizada se encuentra ubicada en `src/middlewares/validateInputs.js`.

Si alguna regla de validación falla, la API detiene la petición y responde con un estado **`400 Bad Request`** y el detalle de los campos afectados:

```json
{
  "ok": false,
  "error": {
    "email": {
      "type": "field",
      "msg": "Debe ser un correo electrónico válido",
      "path": "email",
      "location": "body"
    }
  }
}
```

---

## 🌐 CORS

La configuración vive en `src/config/corsConfig.js` y se monta en `src/app.js` antes de los routers. Los orígenes permitidos se definen en `CORS_ORIGIN` dentro de `.env`, separados por comas (lista blanca, sin `*`). Las peticiones sin cabecera `Origin` (Postman, curl, servidor a servidor) se permiten; las de navegador solo si su origen está en la lista. Si `CORS_ORIGIN` está vacío, no se permite ningún origen cruzado.

---

## 📖 Documentación Interactiva (Swagger)

Con el servidor encendido, puedes explorar y probar todos los endpoints directamente desde el navegador en:

👉 **`http://localhost:<PORT>/api-docs`**
👉 **Producción:** `https://onrender.com` *(en desarrollo continuo: el módulo de perfiles está pendiente de despliegue)*

### Ejemplo de petición (`POST /api/v1/users`)

En el registro, `role` es opcional (`public` por defecto o `musician`). Por seguridad, el rol `admin` solo puede ser asignado por un administrador.

```json
{
  "name": "Ane Alberdi",
  "email": "ane@euskadi.eus",
  "password": "Password123!",
  "role": "musician"
}
```

### Endpoints disponibles (`http://localhost:<PORT>/api/v1`)

| Módulo | Método | Ruta | Descripción | Acceso |
| :--- | :--- | :--- | :--- | :--- |
| **Autenticación** | `POST` | `/users` | Registro de nuevo usuario (`public` o `musician`) | Público |
| **Autenticación** | `POST` | `/users/login` | Inicio de sesión y generación de JWT | Público |
| **Autenticación** | `POST` | `/users/logout` | Cierre de sesión (limpieza de cookie) | Público |
| **Autenticación** | `GET` | `/users/renew` | Renovación del token JWT | Autenticado |
| **Usuarios** | `GET` | `/users/profile` | Obtener datos de la cuenta propia | Autenticado |
| **Usuarios** | `PATCH` | `/users/avatar` | Subir o actualizar foto de perfil (*Cloudinary*) | Autenticado |
| **Usuarios** | `GET` | `/users/email/:email` | Buscar usuario por correo electrónico | Autenticado |
| **Usuarios** | `GET` | `/users/:id` | Obtener usuario por UUID | Autenticado |
| **Usuarios** | `PUT` | `/users/:id` | Actualizar datos básicos del usuario | Autenticado |
| **Usuarios** | `DELETE` | `/users/me` | Eliminar cuenta propia | Autenticado |
| **Administrador** | `GET` | `/users` | Listar todos los usuarios registrados | Admin |
| **Administrador** | `PATCH` | `/users/:id/admin` | Modificar rol o estado de cuenta | Admin |
| **Administrador** | `DELETE` | `/users/:id` | Eliminar usuario por UUID | Admin |
| **Perfiles** | `GET` | `/profiles` | Listar perfiles artísticos (filtros `zone`, `type`, `genre`) | Público |
| **Perfiles** | `GET` | `/profiles/:id` | Obtener detalle de un perfil y su portafolio por UUID | Público |
| **Perfiles** | `GET` | `/profiles/me` | Obtener el perfil artístico propio | Músico |
| **Perfiles** | `POST` | `/profiles` | Crear perfil artístico | Músico |
| **Perfiles** | `PUT` | `/profiles/me` | Actualizar perfil artístico propio | Músico |
| **Portafolio** | `POST` | `/profiles/portfolio` | Subir foto, audio o vídeo al portafolio (*Cloudinary*) | Músico |
| **Portafolio** | `DELETE` | `/profiles/portfolio/:itemId` | Eliminar archivo propio del portafolio | Músico |
| **Interacción** | `POST` | `/profiles/:id/like` | Dar o quitar *like* a un perfil artístico (*toggle*) | Autenticado |