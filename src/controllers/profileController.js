import { profileModel } from "../models/profileModel.js";
import { uploadBufferToCloudinary } from "../config/cloudinaryConfig.js";

// 1. Obtener todos los perfiles artísticos públicos (con filtros opcionales por zone, type y genre)
export const getAllProfiles = async (req, resp) => {
    try {
        const { zone = null, type = null, genre = null } = req.query;
        const perfiles = await profileModel.findAllProfiles({ zone, type, genre });

        resp.status(200).json({
            ok: true,
            msg: "Perfiles artísticos recibidos correctamente",
            data: perfiles
        });
    } catch (error) {
        console.log(error);
        resp.status(500).json({
            ok: false,
            msg: "Error de servidor, póngase en contacto con el administrador"
        });
    }
};

// 2. Obtener detalle completo de un perfil por ID (incluye su portafolio multimedia)
export const getProfileById = async (req, resp) => {
    try {
        const { id } = req.params;
        const perfil = await profileModel.findProfileById(id);

        if (!perfil) {
            return resp.status(404).json({
                ok: false,
                msg: "Perfil artístico no encontrado"
            });
        }

        resp.status(200).json({
            ok: true,
            msg: "Perfil artístico recibido",
            data: perfil
        });
    } catch (error) {
        console.log(error);
        resp.status(500).json({
            ok: false,
            msg: "Error de servidor, póngase en contacto con el administrador"
        });
    }
};

// 3. Obtener perfil artístico propio desde el token (req.uid)
export const getMyProfile = async (req, resp) => {
    try {
        const perfil = await profileModel.findProfileByUserId(req.uid);

        if (!perfil) {
            return resp.status(404).json({
                ok: false,
                msg: "Aún no has creado tu perfil artístico"
            });
        }

        resp.status(200).json({
            ok: true,
            msg: "Perfil artístico propio obtenido",
            data: perfil
        });
    } catch (error) {
        console.log(error);
        resp.status(500).json({
            ok: false,
            msg: "Error de servidor, póngase en contacto con el administrador"
        });
    }
};

// 4. Crear nuevo perfil artístico (Solo usuarios con rol 'musician' o 'admin')
export const createProfile = async (req, resp) => {
    try {
        // Verificar que el usuario tiene rol de músico
        if (req.role !== "musician" && req.role !== "admin") {
            return resp.status(403).json({
                ok: false,
                msg: "Solo los usuarios con rol de músico pueden crear un perfil artístico"
            });
        }

        // Verificar que no tenga ya un perfil creado (relación 1 a 1 con users)
        const existePerfil = await profileModel.findProfileByUserId(req.uid);
        if (existePerfil) {
            return resp.status(400).json({
                ok: false,
                msg: "Ya tienes un perfil artístico creado"
            });
        }

        const {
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
        } = req.body;

        // Comprobar aceptación de derechos de autor
        if (!copyright_accepted) {
            return resp.status(400).json({
                ok: false,
                msg: "Debes aceptar la declaración de derechos de autor para crear el perfil"
            });
        }

        const creado = await profileModel.createNewProfile({
            user_id: req.uid,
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
        });

        resp.status(201).json({
            ok: true,
            msg: "Perfil artístico creado correctamente",
            data: creado
        });
    } catch (error) {
        console.log(error);
        resp.status(500).json({
            ok: false,
            msg: "Error de servidor, póngase en contacto con el administrador"
        });
    }
};

// 5. Actualizar perfil artístico propio
export const updateMyProfile = async (req, resp) => {
    try {
        const {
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
        } = req.body;

        const actualizado = await profileModel.changeProfile({
            user_id: req.uid,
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
        });

        if (!actualizado) {
            return resp.status(404).json({
                ok: false,
                msg: "Perfil artístico no encontrado para actualizar"
            });
        }

        resp.status(200).json({
            ok: true,
            msg: "Perfil artístico actualizado correctamente",
            data: actualizado
        });
    } catch (error) {
        console.log(error);
        resp.status(500).json({
            ok: false,
            msg: "Error de servidor, póngase en contacto con el administrador"
        });
    }
};

// 6. Subir archivo multimedia al portafolio del músico (Imagen, Audio o Vídeo en Cloudinary)
export const uploadPortfolioItem = async (req, resp) => {
    try {
        if (!req.file) {
            return resp.status(400).json({
                ok: false,
                msg: "No se ha subido ningún archivo multimedia"
            });
        }

        // Comprobar que el músico ya tiene un perfil creado
        const perfil = await profileModel.findProfileByUserId(req.uid);
        if (!perfil) {
            return resp.status(404).json({
                ok: false,
                msg: "Debes crear tu perfil artístico antes de subir archivos al portafolio"
            });
        }

        // Identificar si el archivo es imagen, audio o vídeo
        let mediaType = "image";
        if (req.file.mimetype.startsWith("audio/")) {
            mediaType = "audio";
        } else if (req.file.mimetype.startsWith("video/")) {
            mediaType = "video";
        }

        // Subir buffer en memoria a Cloudinary
        const result = await uploadBufferToCloudinary(
            req.file.buffer,
            "red-musicos/portfolio",
            "auto"
        );

        const { title = null } = req.body;
        const creado = await profileModel.createPortfolioItem({
            profile_id: perfil.id,
            media_url: result.secure_url,
            media_type: mediaType,
            title
        });

        resp.status(201).json({
            ok: true,
            msg: "Archivo subido al portafolio correctamente",
            data: creado
        });
    } catch (error) {
        console.log(error);
        resp.status(500).json({
            ok: false,
            msg: "Error de servidor, póngase en contacto con el administrador"
        });
    }
};

// 7. Eliminar un archivo propio del portafolio
export const deletePortfolioItem = async (req, resp) => {
    try {
        const { itemId } = req.params;
        const eliminado = await profileModel.deletePortfolioItem(itemId, req.uid);

        if (!eliminado) {
            return resp.status(404).json({
                ok: false,
                msg: "Archivo no encontrado o no tienes permiso para eliminarlo"
            });
        }

        resp.status(200).json({
            ok: true,
            msg: "Archivo eliminado del portafolio correctamente",
            data: eliminado
        });
    } catch (error) {
        console.log(error);
        resp.status(500).json({
            ok: false,
            msg: "Error de servidor, póngase en contacto con el administrador"
        });
    }
};

// 8. Dar o quitar Like a un perfil artístico (Toggle)
export const toggleLike = async (req, resp) => {
    try {
        const { id } = req.params;

        const perfil = await profileModel.findProfileById(id);
        if (!perfil) {
            return resp.status(404).json({
                ok: false,
                msg: "Perfil artístico no encontrado"
            });
        }

        const resultado = await profileModel.toggleProfileLike(req.uid, id);

        resp.status(200).json({
            ok: true,
            msg: resultado.liked ? "Like añadido correctamente" : "Like eliminado correctamente",
            data: resultado
        });
    } catch (error) {
        console.log(error);
        resp.status(500).json({
            ok: false,
            msg: "Error de servidor, póngase en contacto con el administrador"
        });
    }
};