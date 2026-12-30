import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { userModel } from "../models/userModel.js";
import { uploadBufferToCloudinary } from "../config/cloudinaryConfig.js";


//para la cookie del token
const cookieOptions = {
    httpOnly: true, // Evita que JavaScript del navegador lea la cookie (seguridad XSS)
    secure: process.env.NODE_ENV === "production", // Solamente HTTPS en producción, funciona en local
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    maxAge: 60 * 60 * 1000 // 1 hora en milesegundos
};

// 1. Obtener todos los usuarios (Admin)
export const getAllUsers = async (req, resp) => {
    try { //llamada a bbdd
        const usuarios = await userModel.findAllUsers();
        resp.status(200).json({
            ok: true,
            msg: "Usuarios recibidos correctamente",
            data: usuarios
        });
        //throw: error
    } catch (error) {
        console.log(error);
        resp.status(500).json({
            ok: false,
            msg: "Error de servidor, póngase en contacto con el administrador"
        });
    }
};

// 2. Registrar nuevo usuario (Público o Músico)
export const createUser = async (req, resp) => {
    try { //llamada a bbdd
        const { name, email, password, role } = req.body;

        // Verificar si el correo ya está registrado
        const existeUsuario = await userModel.findUserByEmail(email);
        if (existeUsuario) {
            return resp.status(400).json({
                ok: false,
                msg: "El correo electrónico ya está registrado"
            });
        }

        // Seguridad: solo permitimos registrarse como 'public' o 'musician', evitando regirstro como 'admin'.
        const safeRole = role === "musician" ? "musician" : "public";

        // Encriptar la contraseña antes de guardarla
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Pasamos password_hash parasaber que este password es encripitado generado por bcrypt
        const creado = await userModel.createNewUser({
            name,
            email,
            password_hash: hashedPassword,
            role: safeRole
        });

        // Generar JWT
        const payload = { uid: creado.id, role: creado.role };
        const token = jwt.sign(payload, process.env.SECRET_KEY, { expiresIn: "1h" });

        // Almacenar token en las cookies
        resp.cookie("token", token, cookieOptions);

        resp.status(201).json({
            ok: true,
            msg: "Usuario registrado correctamente",
            data: creado
        });
    } catch (error) {
        console.log(error);
        resp.status(500).json({
            ok: false,
            msg: "Error de servidor, póngase en contacto con el administrador",
            data: Date.now().toString()
        });
    }
};

/* 3. Iniciar sesión + generar token + guardar en cookie. Login y Logout va a utilizar la referencia del email (model)*/
export const loginUser = async (req, resp) => {
    try {
        const { email, password } = req.body;

         // Verificar si existe el usuario
        const usuario = await userModel.findUserByEmail(email);
        if (!usuario) {
            return resp.status(400).json({
                ok: false,
                msg: "Credenciales incorrectas"
            });
        }

        // Comprobar si la cuenta ha sido suspendida por el administrador
        if (usuario.status === "suspended") {
            return resp.status(403).json({
                ok: false,
                msg: "Esta cuenta se encuentra suspendida. Contacta con el administrador."
            });
        }

        // Comparar contraseña enviada con el con password_hash de PostgreSQL
        const validPassword = await bcrypt.compare(password, usuario.password_hash);
        if (!validPassword) {
            return resp.status(400).json({
                ok: false,
                msg: "Credenciales incorrectas"
            });
        }

        // Generar JWT
        const payload = { uid: usuario.id, role: usuario.role };
        const token = jwt.sign(payload, process.env.SECRET_KEY, { expiresIn: "1h" });

        // Almacenar token en las cookies
        resp.cookie("token", token, cookieOptions);

        // Quitar password_hash antes de devolver los datos
        const { password_hash: _, ...usuarioSinPassword } = usuario;

        resp.status(200).json({
            ok: true,
            msg: "Inicio de sesión exitoso",
            data: usuarioSinPassword
        });
    } catch (error) {
        console.log(error);
        resp.status(500).json({
            ok: false,
            msg: "Error de servidor, póngase en contacto con el administrador"
        });
    }
};

// 4. Cerrar sesión (elimina la cookie)
export const logoutUser = (req, resp) => {
    resp.clearCookie("token", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: process.env.NODE_ENV === "production" ? "none" : "lax"
    });

    resp.status(200).json({
        ok: true,
        msg: "Sesión cerrada correctamente"
    });
};

// 5. Renovar token y cookie
export const renewToken = (req, resp) => {
    const payload = { uid: req.uid, role: req.role };
    const token = jwt.sign(payload, process.env.SECRET_KEY, { expiresIn: "1h" });

    resp.cookie("token", token, cookieOptions);

    resp.status(200).json({
        ok: true,
        msg: "Nuevo Token generado",
        uid: req.uid,
        role: req.role,
        token
    });
};

// 6. Obtener perfil propio desde el token
export const getUserProfile = async (req, resp) => {
    try { // Usamos req.uid que viene del token validado en validateJWT
        const usuario = await userModel.findUserById(req.uid);
        if (!usuario) {
            return resp.status(404).json({
                ok: false,
                msg: "Usuario no encontrado"
            });
        }

        resp.status(200).json({
            ok: true,
            msg: "Perfil de usuario obtenido",
            data: usuario
        });
    } catch (error) {
        console.log(error);
        resp.status(500).json({
            ok: false,
            msg: "Error de servidor, póngase en contacto con el administrador"
        });
    }
};

// 7. Buscar usuario por email
export const getUserByEmail = async (req, resp) => {
    try {
        const { email } = req.params;
        const usuario = await userModel.findUserByEmail(email);

        if (!usuario) {
            return resp.status(404).json({
                ok: false,
                msg: "Usuario no encontrado con ese email"
            });
        }

        // Eliminamos el password del objeto antes de enviarlo por seguridad
        const { password_hash: _, ...usuarioSinPassword } = usuario; /* Desestructurando objetos con el operador rest. en este caso, el guion bajo, que por convención significa "variable que voy a ignorar".  */

        resp.status(200).json({
            ok: true,
            msg: "Usuario recibido por email",
            data: usuarioSinPassword
        });
    } catch (error) {
        console.log(error);
        resp.status(500).json({
            ok: false,
            msg: "Error de servidor, póngase en contacto con el administrador",
            data: Date.now().toString()
        });
    }
};

// 8. Buscar usuario por ID
export const getUserById = async (req, resp) => {
    try { //llamada a bbdd
        const { id } = req.params;
        const usuario = await userModel.findUserById(id);

        if (!usuario) {
            return resp.status(404).json({
                ok: false,
                msg: "Usuario no encontrado"
            });
        }

        resp.status(200).json({
            ok: true,
            msg: "Usuario recibido",
            data: usuario
        });
    } catch (error) {
        console.log(error);
        resp.status(500).json({
            ok: false,
            msg: "Error de servidor, póngase en contacto con el administrador"
        });
    }
};

// 9. Actualizar datos básicos del usuario (name, email, avatar_url)
export const updateUser = async (req, resp) => {
    try {
        const { id } = req.params;
        const { name, email, avatar_url } = req.body;

        const actualizado = await userModel.changeUser({ id, name, email, avatar_url });

        if (!actualizado) {
            return resp.status(404).json({
                ok: false,
                msg: "Usuario no encontrado para actualizar"
            });
        }

        resp.status(200).json({
            ok: true,
            msg: "Usuario actualizado correctamente",
            data: actualizado
        });
    } catch (error) {
        console.log(error);
        resp.status(500).json({
            ok: false,
            msg: "Error de servidor, póngase en contacto con el administrador",
            data: Date.now().toString()
        });
    }
};

// 10. Actualizar foto de perfil / Avatar (Subida en memoria a Cloudinary)
export const updateAvatar = async (req, resp) => {
    try {
        // 1. Comprobar que viene una imagen en la petición (procesada por Multer)
        if (!req.file) {
            return resp.status(400).json({
                ok: false,
                msg: "No se ha subido ninguna imagen"
            });
        }

        // 2. Subir el buffer en memoria a Cloudinary dentro de la carpeta 'red-musicos/avatars'
        const result = await uploadBufferToCloudinary(req.file.buffer, 'red-musicos/avatars', 'image');
        const avatarUrl = result.secure_url;

        // 3. Guardar la URL segura en PostgreSQL usando el req.uid del token
        const actualizado = await userModel.changeUserAvatar({
            id: req.uid,
            avatar_url: avatarUrl
        });

        if (!actualizado) {
            return resp.status(404).json({
                ok: false,
                msg: "Usuario no encontrado"
            });
        }

        resp.status(200).json({
            ok: true,
            msg: "Avatar actualizado correctamente",
            data: actualizado
        });
    } catch (error) {
        console.log(error);
        resp.status(500).json({
            ok: false,
            msg: "Error de servidor al subir el avatar"
        });
    }
};

// 11. Actualizar rol o estado de cuenta (Función exclusiva para el Administrador)
export const updateUserRoleAndStatus = async (req, resp) => {
    try {
        const { id } = req.params;
        const { role, status } = req.body;

        // PostgresSQL devolverá automáticamente el nombre y el email en la respuesta
        const actualizado = await userModel.changeUserRoleAndStatus({ id, role, status });

        if (!actualizado) {
            return resp.status(404).json({
                ok: false,
                msg: "Usuario no encontrado"
            });
        }

        resp.status(200).json({
            ok: true,
            msg: "Rol/estado de usuario actualizado",
            data: actualizado
        });
    } catch (error) {
        console.log(error);
        resp.status(500).json({
            ok: false,
            msg: "Error de servidor, póngase en contacto con el administrador",
            data: Date.now().toString()
        });
    }
};

// 12. Eliminar usuario por ID (Función exclusiva para el Administrador)
export const deleteUserById = async (req, resp) => {
    try {
        const { id } = req.params;
        const eliminado = await userModel.deleteUser(id);

        if (!eliminado) {
            return resp.status(404).json({
                ok: false,
                msg: "Usuario no encontrado para eliminar"
            });
        }

        resp.status(200).json({
            ok: true,
            msg: "Usuario eliminado correctamente",
            data: eliminado
        });
    } catch (error) {
        console.log(error);
        resp.status(500).json({
            ok: false,
            msg: "Error de servidor, póngase en contacto con el administrador",
            date: Date.now().toString()
        });
    }
};

/* 13. Eliminar cuenta propia confirmando email y contraseña (cualquier usuario puede borrar su cuenta, público o músico), permitiendo que el propio usuario elimine su cuenta verificando sus credenciales. */

export const deleteMyAccount = async (req, resp) => {
    try {
        const { email, password } = req.body;

        // 1. Buscar al usuario que está logueado usando el ID de su token (req.uid)
        const usuario = await userModel.findUserById(req.uid);
        if (!usuario) {
            return resp.status(404).json({
                ok: false,
                msg: "Usuario no encontrado"
            });
        }

        // 2. Verificar que el email enviado coincide con el de su cuenta
        if (usuario.email !== email) {
            return resp.status(400).json({
                ok: false,
                msg: "El correo electrónico no coincide con tu cuenta"
            });
        }

        // 3. Traer el password_hash desde la base de datos y comparar la contraseña
        const usuarioConPassword = await userModel.findUserByEmail(email);
        const validPassword = await bcrypt.compare(password, usuarioConPassword.password_hash);

        if (!validPassword) {
            return resp.status(400).json({
                ok: false,
                msg: "Contraseña incorrecta"
            });
        }

        // 4. Eliminar el usuario (ON DELETE CASCADE borrará su perfil y datos asociados)
        const eliminado = await userModel.deleteUser(req.uid);

        // 5. Limpiar la cookie de sesión
        resp.clearCookie("token", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: process.env.NODE_ENV === "production" ? "none" : "lax"
        });

        resp.status(200).json({
            ok: true,
            msg: "Tu cuenta y todos tus datos han sido eliminados permanentemente",
            data: eliminado
        });
    } catch (error) {
        console.log(error);
        resp.status(500).json({
            ok: false,
            msg: "Error de servidor, póngase en contacto con el administrador",
            data: Date.now().toString()
        });
    }
};