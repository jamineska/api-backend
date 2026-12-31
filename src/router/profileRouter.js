import express from 'express';
import { check, param, query } from 'express-validator';
import { validateInputs } from '../middlewares/validateInputs.js';
import { validateJWT } from '../middlewares/validateJwt.js';
import { uploadPortfolioMedia } from '../middlewares/uploadImg.js';
import {
    createProfile,
    deletePortfolioItem,
    getAllProfiles,
    getMyProfile,
    getProfileById,
    toggleLike,
    updateMyProfile,
    uploadPortfolioItem
} from '../controllers/profileController.js';

const routerProfile = express.Router();

// ==========================================
// 1. RUTAS ESTÁTICAS
// ==========================================

/**
 * @swagger
 * /profiles:
 *   get:
 *     summary: Listar perfiles artísticos públicos (filtros opcionales por provincia, tipo y género)
 *     tags: [Perfiles]
 *     security: []
 *     parameters:
 *       - in: query
 *         name: zone
 *         schema:
 *           type: string
 *           enum: [Bizkaia, Gipuzkoa, Araba]
 *         description: Filtrar por provincia de Euskadi
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *           enum: [solo, band]
 *         description: Filtrar por solista (solo) o grupo (band)
 *       - in: query
 *         name: genre
 *         schema:
 *           type: string
 *         description: Filtrar por género musical (búsqueda parcial)
 *     responses:
 *       200:
 *         description: Lista de perfiles artísticos obtenida correctamente
 *       500:
 *         $ref: '#/components/responses/ErrorServidor'
 */
routerProfile.get('/', [
    query('zone', 'La zona debe ser Bizkaia, Gipuzkoa o Araba').optional().isIn(['Bizkaia', 'Gipuzkoa', 'Araba']),
    query('type', 'El tipo debe ser solo o band').optional().isIn(['solo', 'band']),
    validateInputs
], getAllProfiles);

/**
 * @swagger
 * /profiles/me:
 *   get:
 *     summary: Obtener el perfil artístico del músico autenticado
 *     tags: [Perfiles]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Perfil artístico propio obtenido
 *       404:
 *         $ref: '#/components/responses/NoEncontrado'
 *       401:
 *         $ref: '#/components/responses/NoAutorizado'
 */
routerProfile.get('/me', validateJWT, getMyProfile);

/**
 * @swagger
 * /profiles:
 *   post:
 *     summary: Crear perfil artístico (Exclusivo rol musician)
 *     tags: [Perfiles]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - artist_name
 *               - genre
 *               - zone
 *               - copyright_accepted
 *             properties:
 *               artist_name:
 *                 type: string
 *                 example: "Euskadi Rockers"
 *               type:
 *                 type: string
 *                 enum: [solo, band]
 *                 example: "band"
 *               genre:
 *                 type: string
 *                 example: "Rock / Indie"
 *               zone:
 *                 type: string
 *                 enum: [Bizkaia, Gipuzkoa, Araba]
 *                 example: "Bizkaia"
 *               bio:
 *                 type: string
 *                 example: "Banda de Bilbao formada en 2023 con temas propios en euskera y castellano."
 *               members_list:
 *                 type: string
 *                 example: "Ane (voz y guitarra), Mikel (bajo), Jon (batería)"
 *               youtube_url:
 *                 type: string
 *                 example: "https://youtube.com"
 *               spotify_url:
 *                 type: string
 *                 example: "https://spotify.com"
 *               instagram_url:
 *                 type: string
 *                 example: "https://instagram.com"
 *               contact_info:
 *                 type: string
 *                 example: "contratacion@euskadirockers.eus"
 *               copyright_accepted:
 *                 type: boolean
 *                 example: true
 *     responses:
 *       201:
 *         description: Perfil artístico creado correctamente
 *       400:
 *         $ref: '#/components/responses/SolicitudInvalida'
 *       403:
 *         $ref: '#/components/responses/NoAutorizado'
 */
routerProfile.post('/', [
    validateJWT,
    check('artist_name', 'El nombre artístico es obligatorio').trim().notEmpty(),
    check('type', 'El tipo debe ser solo o band').optional().isIn(['solo', 'band']),
    check('genre', 'El género musical es obligatorio').trim().notEmpty(),
    check('zone', 'La provincia debe ser Bizkaia, Gipuzkoa o Araba').isIn(['Bizkaia', 'Gipuzkoa', 'Araba']),
    check('youtube_url', 'Debe ser una URL válida de YouTube').optional({ checkFalsy: true }).isURL(),
    check('spotify_url', 'Debe ser una URL válida de Spotify').optional({ checkFalsy: true }).isURL(),
    check('instagram_url', 'Debe ser una URL válida de Instagram').optional({ checkFalsy: true }).isURL(),
    check('copyright_accepted', 'Debes aceptar los derechos de autor').isBoolean(),
    validateInputs
], createProfile);

/**
 * @swagger
 * /profiles/me:
 *   put:
 *     summary: Actualizar el perfil artístico propio
 *     tags: [Perfiles]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               artist_name:
 *                 type: string
 *               type:
 *                 type: string
 *                 enum: [solo, band]
 *               genre:
 *                 type: string
 *               zone:
 *                 type: string
 *                 enum: [Bizkaia, Gipuzkoa, Araba]
 *               bio:
 *                 type: string
 *               members_list:
 *                 type: string
 *               youtube_url:
 *                 type: string
 *               spotify_url:
 *                 type: string
 *               instagram_url:
 *                 type: string
 *               contact_info:
 *                 type: string
 *     responses:
 *       200:
 *         description: Perfil artístico actualizado correctamente
 *       400:
 *         $ref: '#/components/responses/SolicitudInvalida'
 *       404:
 *         $ref: '#/components/responses/NoEncontrado'
 */
routerProfile.put('/me', [
    validateJWT,
    check('artist_name', 'El nombre artístico no puede estar vacío').optional().trim().notEmpty(),
    check('type', 'El tipo debe ser solo o band').optional().isIn(['solo', 'band']),
    check('zone', 'La provincia debe ser Bizkaia, Gipuzkoa o Araba').optional().isIn(['Bizkaia', 'Gipuzkoa', 'Araba']),
    check('youtube_url', 'Debe ser una URL válida de YouTube').optional({ checkFalsy: true }).isURL(),
    check('spotify_url', 'Debe ser una URL válida de Spotify').optional({ checkFalsy: true }).isURL(),
    check('instagram_url', 'Debe ser una URL válida de Instagram').optional({ checkFalsy: true }).isURL(),
    validateInputs
], updateMyProfile);

/**
 * @swagger
 * /profiles/portfolio:
 *   post:
 *     summary: Subir foto, audio o vídeo al portafolio del músico (Cloudinary)
 *     tags: [Perfiles]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - media
 *             properties:
 *               media:
 *                 type: string
 *                 format: binary
 *                 description: Imagen (JPG, PNG, WEBP), Audio (MP3, WAV) o Vídeo (MP4, WEBM) máx. 15MB
 *               title:
 *                 type: string
 *                 description: Título opcional de la foto, canción o vídeo
 *     responses:
 *       201:
 *         description: Archivo subido al portafolio correctamente
 *       400:
 *         $ref: '#/components/responses/SolicitudInvalida'
 *       404:
 *         $ref: '#/components/responses/NoEncontrado'
 */
routerProfile.post('/portfolio', [validateJWT, uploadPortfolioMedia], uploadPortfolioItem);

// ==========================================
// 2. RUTAS DINÁMICAS (Siempre debajo de las estáticas)
// ==========================================

/**
 * @swagger
 * /profiles/portfolio/{itemId}:
 *   delete:
 *     summary: Eliminar un archivo propio del portafolio
 *     tags: [Perfiles]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: itemId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: UUID del archivo del portafolio
 *     responses:
 *       200:
 *         description: Archivo eliminado correctamente
 *       404:
 *         $ref: '#/components/responses/NoEncontrado'
 */
routerProfile.delete('/portfolio/:itemId', [
    validateJWT,
    param('itemId', 'El ID del archivo debe ser un UUID válido').isUUID(),
    validateInputs
], deletePortfolioItem);

/**
 * @swagger
 * /profiles/{id}/like:
 *   post:
 *     summary: Dar o quitar Like a un perfil artístico (Toggle)
 *     tags: [Perfiles]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: UUID del perfil artístico
 *     responses:
 *       200:
 *         description: Like actualizado correctamente
 *       404:
 *         $ref: '#/components/responses/NoEncontrado'
 */
routerProfile.post('/:id/like', [
    validateJWT,
    param('id', 'El ID del perfil debe ser un UUID válido').isUUID(),
    validateInputs
], toggleLike);

/**
 * @swagger
 * /profiles/{id}:
 *   get:
 *     summary: Obtener detalle completo de un perfil artístico por ID (UUID)
 *     tags: [Perfiles]
 *     security: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: UUID del perfil artístico
 *     responses:
 *       200:
 *         description: Detalle del perfil obtenido
 *       404:
 *         $ref: '#/components/responses/NoEncontrado'
 */
routerProfile.get('/:id', [
    param('id', 'El ID debe ser un UUID válido').isUUID(),
    validateInputs
], getProfileById);

export default routerProfile;