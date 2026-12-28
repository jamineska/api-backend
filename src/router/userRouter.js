import express from 'express';
import { check, param } from 'express-validator';
import { validateInputs } from '../middlewares/validateInputs.js';
import { validateJWT } from '../middlewares/validateJwt.js';
import { isAdminRole } from '../middlewares/isAdminRole.js';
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
    updateUser,
    updateUserRoleAndStatus
} from '../controllers/userController.js';

const router = express.Router();

// ==========================================
// 1. RUTAS ESTÁTICAS
// ==========================================

// Obtener todos los usuarios (Solo Admin)
router.get('/', [validateJWT, isAdminRole], getAllUsers);

// Crear un nuevo usuario / Registro (Público o Músico)
router.post('/', [
    check('name', 'El nombre es obligatorio').trim().notEmpty(),
    check('email', 'Debe ser un correo electrónico válido').isEmail().normalizeEmail(),
    check('password', 'La contraseña debe tener al menos 6 caracteres').isLength({ min: 6 }),
    check('role', 'El rol debe ser public o musician').optional().isIn(['public', 'musician']),
    validateInputs
], createUser);

// Iniciar sesión
router.post('/login', [
    check('email', 'Debe ser un correo electrónico válido').isEmail().normalizeEmail(),
    check('password', 'La contraseña es obligatoria').notEmpty(),
    validateInputs
], loginUser);

// Cerrar sesión
router.post('/logout', logoutUser);

// Renovar token (ruta protegida)
router.get('/renew', validateJWT, renewToken);

// Perfil propio (ruta protegida para cualquier usuario logueado)
router.get('/profile', validateJWT, getUserProfile);

// Eliminar mi propia cuenta confirmando email y contraseña (Público o Músico)
router.delete('/me', [
    validateJWT,
    check('email', 'El correo electrónico es obligatorio').isEmail().normalizeEmail(),
    check('password', 'La contraseña es obligatoria').notEmpty(),
    validateInputs
], deleteMyAccount);

// ==========================================
// 2. RUTAS DINÁMICAS (Siempre debajo de las estáticas)
// ==========================================

// Buscar usuario por email
router.get('/email/:email', [
    validateJWT,
    param('email', 'El email debe ser válido').isEmail(),
    validateInputs
], getUserByEmail);

// Obtener usuario por ID (UUID)
router.get('/:id', [
    validateJWT,
    param('id', 'El ID debe ser un UUID válido').isUUID(),
    validateInputs
], getUserById);

// Actualizar datos básicos de un usuario (nombre, email, avatar)
router.put('/:id', [
    validateJWT,
    param('id', 'El ID debe ser un UUID válido').isUUID(),
    check('name', 'El nombre no puede estar vacío').optional().trim().notEmpty(),
    check('email', 'Debe ser un correo electrónico válido').optional().isEmail().normalizeEmail(),
    check('avatar_url', 'Debe ser una URL válida').optional().isURL(),
    validateInputs
], updateUser);

// Cambiar rol o suspender cuenta (Exclusivo Admin)
router.patch('/:id/admin', [
    validateJWT,
    isAdminRole,
    param('id', 'El ID debe ser un UUID válido').isUUID(),
    check('role', 'El rol no es válido').optional().isIn(['public', 'musician', 'admin']),
    check('status', 'El estado no es válido').optional().isIn(['pending', 'approved', 'suspended']),
    validateInputs
], updateUserRoleAndStatus);


// Eliminar un usuario (Exclusivo Admin)
router.delete('/:id', [
    validateJWT,
    isAdminRole,
    param('id', 'El ID debe ser un UUID válido').isUUID(),
    validateInputs
], deleteUserById);

export default router;