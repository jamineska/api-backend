export const profileQueries = {

    // 1. Obtener todos los perfiles públicos 
    getAllProfiles: `
        SELECT 
            profiles.id,
            profiles.user_id,
            profiles.artist_name,
            profiles.type,
            profiles.genre,
            profiles.zone,
            profiles.bio,
            profiles.members_list,
            profiles.youtube_url,
            profiles.spotify_url,
            profiles.instagram_url,
            profiles.contact_info,
            profiles.updated_at,
            users.name AS user_name,
            users.avatar_url,
            COUNT(profile_likes.user_id)::INT AS likes_count
        FROM profiles
        INNER JOIN users ON profiles.user_id = users.id
        LEFT JOIN profile_likes ON profiles.id = profile_likes.profile_id
        WHERE users.status = 'approved'
          AND ($1::VARCHAR IS NULL OR profiles.zone ILIKE $1)
          AND ($2::profile_type IS NULL OR profiles.type = $2)
          AND ($3::VARCHAR IS NULL OR profiles.genre ILIKE '%' || $3 || '%')
        GROUP BY profiles.id, users.name, users.avatar_url
        ORDER BY profiles.updated_at DESC
    `,

    // 2. Obtener detalle completo de un perfil por su ID 
    getProfileById: `
        SELECT 
            profiles.*,
            users.name AS user_name,
            users.avatar_url,
            COUNT(profile_likes.user_id)::INT AS likes_count
        FROM profiles
        INNER JOIN users ON profiles.user_id = users.id
        LEFT JOIN profile_likes ON profiles.id = profile_likes.profile_id
        WHERE profiles.id = $1
        GROUP BY profiles.id, users.name, users.avatar_url
    `,

    // 3. Buscar el perfil artístico propio a partir del user_id del token 
    getProfileByUserId: `
        SELECT 
            profiles.*,
            users.name AS user_name,
            users.avatar_url,
            COUNT(profile_likes.user_id)::INT AS likes_count
        FROM profiles
        INNER JOIN users ON profiles.user_id = users.id
        LEFT JOIN profile_likes ON profiles.id = profile_likes.profile_id
        WHERE profiles.user_id = $1
        GROUP BY profiles.id, users.name, users.avatar_url
    `,

    // 4. Crear perfil artístico 
    createProfile: `
        INSERT INTO profiles (
            user_id, artist_name, type, genre, zone, bio,
            members_list, youtube_url, spotify_url, instagram_url,
            contact_info, copyright_accepted
        )
        VALUES ($1, $2, COALESCE($3::profile_type, 'solo'::profile_type), $4, $5, $6, $7, $8, $9, $10, $11, $12)
        RETURNING *
    `,

    // 5. Actualizar perfil artístico propio 
    updateProfile: `
        UPDATE profiles
        SET artist_name = COALESCE($2, artist_name),
            type = COALESCE($3::profile_type, type),
            genre = COALESCE($4, genre),
            zone = COALESCE($5, zone),
            bio = COALESCE($6, bio),
            members_list = COALESCE($7, members_list),
            youtube_url = COALESCE($8, youtube_url),
            spotify_url = COALESCE($9, spotify_url),
            instagram_url = COALESCE($10, instagram_url),
            contact_info = COALESCE($11, contact_info),
            updated_at = NOW()
        WHERE user_id = $1
        RETURNING *
    `,

    // 6. Portafolio: obtener archivos de un perfil 
    getPortfolioByProfileId: `
        SELECT id, profile_id, media_url, media_type, title, created_at
        FROM portfolio_items
        WHERE profile_id = $1
        ORDER BY created_at DESC
    `,

    // 7. Portafolio: añadir nuevo archivo multimedia 
    addPortfolioItem: `
        INSERT INTO portfolio_items (profile_id, media_url, media_type, title)
        VALUES ($1, $2, $3, $4)
        RETURNING *
    `,

    // 8. Portafolio: eliminar un archivo propio 
    deletePortfolioItem: `
        DELETE FROM portfolio_items
        USING profiles
        WHERE portfolio_items.id = $1
          AND portfolio_items.profile_id = profiles.id
          AND profiles.user_id = $2
        RETURNING portfolio_items.id, portfolio_items.media_url, portfolio_items.media_type
    `,

    // 9. Likes: comprobar si el usuario ya dio like a ese perfil 
    checkLikeExists: `
        SELECT 1 FROM profile_likes
        WHERE user_id = $1 AND profile_id = $2
    `,

    // 10. Likes: añadir like 
    addLike: `
        INSERT INTO profile_likes (user_id, profile_id)
        VALUES ($1, $2)
        RETURNING *
    `,

    // 11. Likes: quitar like 
    removeLike: `
        DELETE FROM profile_likes
        WHERE user_id = $1 AND profile_id = $2
        RETURNING *
    `
}