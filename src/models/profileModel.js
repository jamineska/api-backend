import { pool } from "../config/pgConnect.js";
import { profileQueries } from "../bbdd/consultaProfile.js";

export const profileModel = {
    // 1. Obtener todos los perfiles públicos (con filtros opcionales)
    async findAllProfiles({ zone = null, type = null, genre = null }) {
        try {
            const query = profileQueries.getAllProfiles;
            const parametros = [zone, type, genre];
            const result = await pool.query(query, parametros);
            return result.rows;
        } catch (error) {
            console.log(error);
            throw error;
        }
    },

    // 2. Buscar perfil por ID (incluye su portafolio multimedia)
    async findProfileById(id) {
        try {
            const query = profileQueries.getProfileById;
            const result = await pool.query(query, [id]);
            const profile = result.rows[0];

            if (!profile) return null;

            const portfolioQuery = profileQueries.getPortfolioByProfileId;
            const portfolioResult = await pool.query(portfolioQuery, [id]);

            return {
                ...profile,
                portfolio: portfolioResult.rows
            };
        } catch (error) {
            console.log(error);
            throw error;
        }
    },

    // 3. Buscar perfil propio por user_id (incluye su portafolio multimedia)
    async findProfileByUserId(userId) {
        try {
            const query = profileQueries.getProfileByUserId;
            const result = await pool.query(query, [userId]);
            const profile = result.rows[0];

            if (!profile) return null;

            const portfolioQuery = profileQueries.getPortfolioByProfileId;
            const portfolioResult = await pool.query(portfolioQuery, [profile.id]);

            return {
                ...profile,
                portfolio: portfolioResult.rows
            };
        } catch (error) {
            console.log(error);
            throw error;
        }
    },

    // 4. Crear nuevo perfil artístico (por defecto type = 'solo')
    async createNewProfile({
        user_id,
        artist_name,
        type = 'solo',
        genre,
        zone,
        bio = null,
        members_list = null,
        youtube_url = null,
        spotify_url = null,
        instagram_url = null,
        contact_info = null,
        copyright_accepted
    }) {
        try {
            const query = profileQueries.createProfile;
            const parametros = [
                user_id,
                artist_name,
                type,
                genre,
                zone,
                bio,
                members_list,
                youtube_url,
                spotify_url,
                instagram_url,
                contact_info,
                copyright_accepted
            ];
            const result = await pool.query(query, parametros);
            return result.rows[0];
        } catch (error) {
            console.log(error);
            throw error;
        }
    },

    // 5. Actualizar perfil artístico propio
    async changeProfile({
        user_id,
        artist_name,
        type,
        genre,
        zone,
        bio,
        members_list,
        youtube_url,
        spotify_url,
        instagram_url,
        contact_info
    }) {
        try {
            const query = profileQueries.updateProfile;
            const parametros = [
                user_id,
                artist_name,
                type,
                genre,
                zone,
                bio,
                members_list,
                youtube_url,
                spotify_url,
                instagram_url,
                contact_info
            ];
            const result = await pool.query(query, parametros);
            return result.rows[0];
        } catch (error) {
            console.log(error);
            throw error;
        }
    },

    // 6. Añadir archivo multimedia al portafolio
    async createPortfolioItem({ profile_id, media_url, media_type, title = null }) {
        try {
            const query = profileQueries.addPortfolioItem;
            const parametros = [profile_id, media_url, media_type, title];
            const result = await pool.query(query, parametros);
            return result.rows[0];
        } catch (error) {
            console.log(error);
            throw error;
        }
    },

    // 7. Eliminar archivo propio del portafolio
    async deletePortfolioItem(itemId, userId) {
        try {
            const query = profileQueries.deletePortfolioItem;
            const parametros = [itemId, userId];
            const result = await pool.query(query, parametros);
            return result.rows[0];
        } catch (error) {
            console.log(error);
            throw error;
        }
    },

    // 8. Dar o quitar Like a un perfil (Toggle)
    async toggleProfileLike(userId, profileId) {
        try {
            const checkQuery = profileQueries.checkLikeExists;
            const exists = await pool.query(checkQuery, [userId, profileId]);

            if (exists.rowCount > 0) {
                await pool.query(profileQueries.removeLike, [userId, profileId]);
                return { liked: false };
            } else {
                await pool.query(profileQueries.addLike, [userId, profileId]);
                return { liked: true };
            }
        } catch (error) {
            console.log(error);
            throw error;
        }
    }
};