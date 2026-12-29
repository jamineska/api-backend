import multer from 'multer';

const storage = multer.memoryStorage();


// 1. Filtro para fotos de perfil (Avatar)
const avatarFileFilter = (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Formato no válido. Solo se permiten imágenes JPG, PNG o WEBP'), false);
    }
};

const uploadAvatar = multer({
    storage, 
    fileFilter: avatarFileFilter,
    limits: { fileSize: 5 * 1024 * 1024 } // Máximo 5MB
});

export const uploadAvatarImg = (req, res, next) => {
    uploadAvatar.single('avatar')(req, res, (err) => {
        if (err) {
            return res.status(400).json({
                ok: false,
                msg: err.message
            });
        }
        next();
    });
};

// 2. Filtro preparado para el portafolio de músicos (Imágenes, Audios y Vídeos cortos)
const portfolioFileFilter = (req, file, cb)=>{
    const allowedTypes = [
        'image/jpeg', 'image/png', 'image/webp',
        'audio/mpeg', 'audio/mp3', 'audio/wav',
        'video/mp4', 'video/webm'
    ];
    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Formato no válido. Solo se permiten JPG, PNG, WEBP, MP3, WAV, MP4 o WEBM'), false);
    }
};

const uploadPortfolio = multer({
    storage,
    fileFilter: portfolioFileFilter,
    limits: { fileSize: 15 * 1024 * 1024 } // Máximo 15MB
});

export const uploadPortfolioMedia = (req, res, next) => {
    uploadPortfolio.single('media')(req, res, (err) => {
        if (err) {
            return res.status(400).json({
                ok: false,
                msg: err.message
            });
        }
        next();
    });
};