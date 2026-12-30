import { v2 as cloudinary } from 'cloudinary';

// 1. Configuración con las credenciales del .env
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

/**
 * Sube un buffer en memoria (Multer memoryStorage) a Cloudinary.
 * @param {Buffer} fileBuffer - Bytes del archivo en req.file.buffer
 * @param {string} folder - Carpeta destino en Cloudinary (ej. 'red-musicos/avatars')
 * @param {string} resourceType - 'image', 'video' (sirve también para audio mp3/wav) o 'auto'
 * @returns {Promise<object>} Resultado con secure_url, public_id, etc.
 */

/** el cloudinary.uploader.upload_stream no devuelve una promesa por sí solo, para esto, necesitaremos función callback.
 Si Cloudinary falla al subir el archivo, "rechaza" la promesa y hace que el controlador salte directamente al bloque catch (error).
 Si la subida termina bien, "resuelve" la promesa y entrega el objeto result (donde viene result.secure_url, el enlace público de la imagen) a la variable de tu controlador.
*/

export const uploadBufferToCloudinary = (fileBuffer, folder = 'red-musicos', resourceType = 'auto') => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: resourceType
      },
      (error, result) => {
        if (error) {
          return reject(error);
        }
        resolve(result);
      }
    );

    // Enviamos el buffer en memoria hacia Cloudinary
    stream.end(fileBuffer);
  });
};

/* Elimina un archivo de Cloudinary usando public_id (útil si el usuario reemplaza su avatar) */
export const deleteFromCloudinary = async (publicId, resourceType = 'image') => {
  if (!publicId) return null;
  return await cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
};

export default cloudinary;