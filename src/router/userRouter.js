import express from 'express';
import { check, param } from 'express-validator';
import { validateInputs } from '../middlewares/validateInputs.js';
import { validateJWT } from '../middlewares/validateJwt.js';
import { isAdminRole } from '../middlewares/isAdminRole.js';
import { uploadAvatarImg } from '../middlewares/uploadImg.js';
import {
    createUser,
    deleteMyAccount,
    deleteUserById,
    getAllUsers,
    getUserByEmail,
    getUserById,
    getUserProfile,
    loginUser,
    logoutUser,
    renewToken,
    updateAvatar,
    updateUser,
    updateUserRoleAndStatus
} from '../controllers/userController.js';

const routerUser = express.Router();

// ==========================================
// 1. RUTAS ESTÁTICAS
// ==========================================

/**
 * @swagger
 * /users:
 *   get:
 *     summary: Obtener todos los usuarios (Solo Admin)
 *     tags: [Administrador]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de usuarios obtenida correctamente
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/User'
 *       401:
 *         $ref: '#/components/responses/NoAutorizado'
 *       500:
 *         $ref: '#/components/responses/ErrorServidor'
 */
routerUser.get('/', [validateJWT, isAdminRole], getAllUsers); // Obtener todos los usuarios (Solo Admin)


/**
 * @swagger
 * /users:
 *   post:
 *     summary: Registrar un nuevo usuario (Público o Músico)
 *     tags: [Autenticación]
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UserInput'
 *     responses:
 *       201:
 *         description: Usuario registrado correctamente
 *       400:
 *         $ref: '#/components/responses/SolicitudInvalida'
 *       500:
 *         $ref: '#/components/responses/ErrorServidor'
 */
routerUser.post('/', [ // Crear un nuevo usuario / Registro (Público o Músico)
    check('name', 'El nombre es obligatorio').trim().notEmpty(),
    check('email', 'Debe ser un correo electrónico válido').isEmail().normalizeEmail(),
    check('password', 'La contraseña debe tener al menos 6 caracteres').isLength({ min: 6 }),
    check('role', 'El rol debe ser public o musician').optional().isIn(['public', 'musician']),
    validateInputs
], createUser);


/**
 * @swagger
 * /users/login:
 *   post:
 *     summary: Iniciar sesión y obtener token JWT
 *     tags: [Autenticación]
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UserLoginInput'
 *     responses:
 *       200:
 *         description: Inicio de sesión exitoso
 *       400:
 *         $ref: '#/components/responses/SolicitudInvalida'
 *       500:
 *         $ref: '#/components/responses/ErrorServidor'
 */
routerUser.post('/login', [ // Iniciar sesión
    check('email', 'Debe ser un correo electrónico válido').isEmail().normalizeEmail(),
    check('password', 'La contraseña es obligatoria').notEmpty(),
    validateInputs
], loginUser);


/**
 * @swagger
 * /users/logout:
 *   post:
 *     summary: Cerrar sesión del usuario
 *     tags: [Autenticación]
 *     responses:
 *       200:
 *         description: Sesión cerrada correctamente
 */
routerUser.post('/logout', logoutUser); // Cerrar sesión


/**
 * @swagger
 * /users/renew:
 *   get:
 *     summary: Renovar token JWT actual
 *     tags: [Autenticación]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Token renovado correctamente
 *       401:
 *         $ref: '#/components/responses/NoAutorizado'
 */
routerUser.get('/renew', validateJWT, renewToken); // Renovar token (ruta protegida)


/**
 * @swagger
 * /users/profile:
 *   get:
 *     summary: Obtener los datos de la cuenta del usuario autenticado
 *     tags: [Usuarios]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Perfil del usuario logueado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/User'
 *       401:
 *         $ref: '#/components/responses/NoAutorizado'
 */
routerUser.get('/profile', validateJWT, getUserProfile); // Perfil propio (ruta protegida para cualquier usuario logueado)


/**
 * @swagger
 * /users/avatar:
 *   patch:
 *     summary: Subir o actualizar la foto de perfil (Avatar) en Cloudinary
 *     tags: [Usuarios]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - avatar
 *             properties:
 *               avatar:
 *                 type: string
 *                 format: binary
 *                 description: Imagen de perfil (JPG, PNG o WEBP, máximo 5MB)
 *     responses:
 *       200:
 *         description: Avatar actualizado correctamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/User'
 *       400:
 *         $ref: '#/components/responses/SolicitudInvalida'
 *       401:
 *         $ref: '#/components/responses/NoAutorizado'
 *       500:
 *         $ref: '#/components/responses/ErrorServidor'
 */
routerUser.patch('/avatar', [validateJWT, uploadAvatarImg], updateAvatar); // Subir o actualizar foto de perfil


/**
 * @swagger
 * /users/me:
 *   delete:
 *     summary: Eliminar mi propia cuenta confirmando credenciales
 *     tags: [Usuarios]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/DeleteAccountInput'
 *     responses:
 *       200:
 *         description: Cuenta eliminada correctamente
 *       400:
 *         $ref: '#/components/responses/SolicitudInvalida'
 *       401:
 *         $ref: '#/components/responses/NoAutorizado'
 */
routerUser.delete('/me', [ // Eliminar mi propia cuenta confirmando email y contraseña (Público o Músico)
    validateJWT,
    check('email', 'El correo electrónico es obligatorio').isEmail().normalizeEmail(),
    check('password', 'La contraseña es obligatoria').notEmpty(),
    validateInputs
], deleteMyAccount);

// ==========================================
// 2. RUTAS DINÁMICAS (Siempre debajo de las estáticas)
// ==========================================

/**
 * @swagger
 * /users/email/{email}:
 *   get:
 *     summary: Buscar un usuario por correo electrónico
 *     tags: [Usuarios]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: email
 *         required: true
 *         schema:
 *           type: string
 *           format: email
 *         description: Correo electrónico del usuario
 *     responses:
 *       200:
 *         description: Usuario encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/User'
 *       404:
 *         $ref: '#/components/responses/NoEncontrado'
 *       401:
 *         $ref: '#/components/responses/NoAutorizado'
 */
routerUser.get('/email/:email', [ // Buscar usuario por email
    validateJWT,
    param('email', 'El email debe ser válido').isEmail(),
    validateInputs
], getUserByEmail);


/**
 * @swagger
 * /users/{id}:
 *   get:
 *     summary: Obtener usuario por su ID (UUID)
 *     tags: [Usuarios]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: UUID del usuario
 *     responses:
 *       200:
 *         description: Usuario encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/User'
 *       404:
 *         $ref: '#/components/responses/NoEncontrado'
 *       401:
 *         $ref: '#/components/responses/NoAutorizado'
 */
routerUser.get('/:id', [ // Obtener usuario por ID (UUID)
    validateJWT,
    param('id', 'El ID debe ser un UUID válido').isUUID(),
    validateInputs
], getUserById);


/**
 * @swagger
 * /users/{id}:
 *   put:
 *     summary: Actualizar datos básicos de un usuario (nombre, email, avatar)
 *     tags: [Usuarios]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: UUID del usuario
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UserUpdateInput'
 *     responses:
 *       200:
 *         description: Usuario actualizado correctamente
 *       400:
 *         $ref: '#/components/responses/SolicitudInvalida'
 *       404:
 *         $ref: '#/components/responses/NoEncontrado'
 *       401:
 *         $ref: '#/components/responses/NoAutorizado'
 */
routerUser.put('/:id', [ // Actualizar datos básicos de un usuario (nombre, email, avatar)
    validateJWT,
    param('id', 'El ID debe ser un UUID válido').isUUID(),
    check('name', 'El nombre no puede estar vacío').optional().trim().notEmpty(),
    check('email', 'Debe ser un correo electrónico válido').optional().isEmail().normalizeEmail(),
    check('avatar_url', 'Debe ser una URL válida').optional().isURL(),
    validateInputs
], updateUser);


/**
 * @swagger
 * /users/{id}/admin:
 *   patch:
 *     summary: Cambiar rol o suspender cuenta de usuario (Exclusivo Admin)
 *     tags: [Administrador]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: UUID del usuario a modificar
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UserAdminUpdateInput'
 *     responses:
 *       200:
 *         description: Rol o estado actualizado correctamente
 *       400:
 *         $ref: '#/components/responses/SolicitudInvalida'
 *       404:
 *         $ref: '#/components/responses/NoEncontrado'
 *       401:
 *         $ref: '#/components/responses/NoAutorizado'
 */
routerUser.patch('/:id/admin', [ // Cambiar rol o suspender cuenta (Exclusivo Admin)
    validateJWT,
    isAdminRole,
    param('id', 'El ID debe ser un UUID válido').isUUID(),
    check('role', 'El rol no es válido').optional().isIn(['public', 'musician', 'admin']),
    check('status', 'El estado no es válido').optional().isIn(['pending', 'approved', 'suspended']),
    validateInputs
], updateUserRoleAndStatus);


/**
 * @swagger
 * /users/{id}:
 *   delete:
 *     summary: Eliminar un usuario por ID (Exclusivo Admin)
 *     tags: [Administrador]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: UUID del usuario a eliminar
 *     responses:
 *       200:
 *         description: Usuario eliminado correctamente
 *       404:
 *         $ref: '#/components/responses/NoEncontrado'
 *       401:
 *         $ref: '#/components/responses/NoAutorizado'
 *       500:
 *         $ref: '#/components/responses/ErrorServidor'
 */
routerUser.delete('/:id', [ // Eliminar un usuario (Exclusivo Admin)
    validateJWT,
    isAdminRole,
    param('id', 'El ID debe ser un UUID válido').isUUID(),
    validateInputs
], deleteUserById);

export default routerUser;