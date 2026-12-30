export const userQueries = {

    // 1. Obtener todos los usuarios (para el panel de administración, sin password_hash)
    getAllUsers: `
        SELECT id, name, email, avatar_url, role, status, created_at 
        FROM users 
        ORDER BY created_at DESC
    `,

    // 2. Buscar usuario por email (para login y comprobar si ya existe al registrarse)
    getUserByEmail: `
        SELECT id, name, email, password_hash, avatar_url, role, status 
        FROM users 
        WHERE email = $1
    `,

    // 3. Obtener datos básicos del usuario por ID (sin devolver la contraseña)
    getUserById: `
        SELECT id, name, email, avatar_url, role, status, created_at 
        FROM users 
        WHERE id = $1
    `,

    // 4. Crear un nuevo usuario (role por defecto es 'public' si no se envía 'musician')
    createUser: `
        INSERT INTO users (name, email, password_hash, role) 
        VALUES ($1, $2, $3, COALESCE($4::user_role, 'public'::user_role)) 
        RETURNING id, name, email, avatar_url, role, status, created_at
    `,

    // 5. Actualizar datos básicos del usuario (nombre, email y foto de perfil)
    updateUser: `
        UPDATE users 
        SET name = COALESCE($2, name), 
            email = COALESCE($3, email), 
            avatar_url = COALESCE($4, avatar_url)
        WHERE id = $1 
        RETURNING id, name, email, avatar_url, role, status
    `,

    // 6. Actualizar únicamente el avatar del usuario (Cloudinary)
    updateUserAvatar: `
        UPDATE users 
        SET avatar_url = $2
        WHERE id = $1 
        RETURNING id, name, email, avatar_url, role, status, created_at
    `,

    // 7. Cambiar rol o estado de cuenta (Exclusivo para el Administrador)
    updateUserRoleAndStatus: `
        UPDATE users 
        SET role = COALESCE($2::user_role, role), 
            status = COALESCE($3::account_status, status)
        WHERE id = $1 
        RETURNING id, name, email, role, status
    `,

    // 8. Eliminar usuario por ID
    deleteUserById: `
        DELETE FROM users 
        WHERE id = $1 
        RETURNING id, name, email, role
    `
};