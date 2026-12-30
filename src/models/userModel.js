import { pool } from "../config/pgConnect.js";
import { userQueries } from "../bbdd/consultaUser.js";

export const userModel = {
    // 1. Obtener todos los usuarios
    async findAllUsers() {
        try {
            const query = userQueries.getAllUsers;
            const result = await pool.query(query);
            return result.rows;
        } catch (error) {
            console.log(error);
            throw error;
        }
    },

    // 2. Buscar usuario por email
    async findUserByEmail(email) {
        try {
            const query = userQueries.getUserByEmail;
            const result = await pool.query(query, [email]);
            return result.rows[0];
        } catch (error) {
            console.log(error);
            throw error;
        }
    },

    // 3. Buscar usuario por id
    async findUserById(id) {
        try {
            const query = userQueries.getUserById;
            const result = await pool.query(query, [id]);
            return result.rows[0];
        } catch (error) {
            console.log(error);
            throw error;
        }
    },

    // 4. Crear nuevo usuario (por defecto role = 'public')
    async createNewUser({ name, email, password_hash, role = 'public' }) {
        try {
            const query = userQueries.createUser;
            const values = [name, email, password_hash, role];
            const result = await pool.query(query, values);
            return result.rows[0];
        } catch (error) {
            console.log(error);
            throw error;
        }
    },

    // 5. Actualizar datos básicos del usuario (nombre, email y avatar)
    async changeUser({ id, name, email, avatar_url }) {
        try {
            const query = userQueries.updateUser;
            const parametros = [id, name, email, avatar_url];
            const result = await pool.query(query, parametros);
            return result.rows[0];
        } catch (error) {
            console.log(error);
            throw error;
        }
    },

     // 6. Actualizar únicamente el avatar del usuario (Cloudinary)
    async changeUserAvatar({ id, avatar_url }) {
        try {
            const query = userQueries.updateUserAvatar;
            const parametros = [id, avatar_url];
            const result = await pool.query(query, parametros);
            return result.rows[0];
        } catch (error) {
            console.log(error);
            throw error;
        }
    },

    // 7. Actualizar rol o estado (Exclusivo para el Administrador)
    async changeUserRoleAndStatus({ id, role, status }) {
        try {
            const query = userQueries.updateUserRoleAndStatus;
            const parametros = [id, role, status];
            const result = await pool.query(query, parametros);
            return result.rows[0];
        } catch (error) {
            console.log(error);
            throw error;
        }
    },

    // 8. Eliminar usuario por ID
    async deleteUser(id) {
        try {
            const query = userQueries.deleteUserById;
            const result = await pool.query(query, [id]);
            return result.rows[0];
        } catch (error) {
            console.log(error);
            throw error;
        }
    }
};