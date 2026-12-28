// Configuración de Swagger / OpenAPI 3.0.0.
// Se importa en src/app.js y se expone la UI en /api-docs.
import 'dotenv/config';
import swaggerJsdoc from 'swagger-jsdoc';
import path from 'path';
import { fileURLToPath } from 'url';


const __dirname = path.dirname(fileURLToPath(import.meta.url)); /* Al usar ES Modules ("type": "module"), Node.js no incluye "__dirname" por defecto. Esta línea reconstruye la ruta de la carpeta actual para localizar los routers de forma segura. */

const options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'API Red de Músicos - País Vasco',
            version: '1.0.0',
            description: 'API REST con Node.js, Express y PostgreSQL para la comunidad musical de Euskadi (usuarios, perfiles artísticos, eventos y mensajes).',
            license: {
                name: 'ISC'
            }
        },
        servers: [
            {
                url: process.env.API_URL || 'http://localhost:3000/api/v1',
                description: 'Servidor local de la API'
            }
        ],
        tags: [
            { name: 'Autenticación', description: 'Registro, inicio de sesión, cierre de sesión y renovación de token' },
            { name: 'Usuarios', description: 'Gestión del perfil y cuenta propia' },
            { name: 'Administrador', description: 'Moderación de roles, estados y mantenimiento de usuarios' }
        ],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT'
                }
            },
            schemas: {
                User: {
                    type: 'object',
                    properties: {
                        id: { type: 'string', format: 'uuid', example: '550e8400-e29b-41d4-a716-446655440000' },
                        name: { type: 'string', example: 'Ane Etxebarria' },
                        email: { type: 'string', format: 'email', example: 'ane@euskadi.eus' },
                        avatar_url: { type: 'string', nullable: true, example: null },
                        role: { type: 'string', enum: ['public', 'musician', 'admin'], example: 'musician' },
                        status: { type: 'string', enum: ['pending', 'approved', 'suspended'], example: 'approved' },
                        created_at: { type: 'string', format: 'date-time' }
                    }
                },
                UserRegisterInput: {
                    type: 'object',
                    required: ['name', 'email', 'password'],
                    properties: {
                        name: { type: 'string', example: 'Ane Etxebarria' },
                        email: { type: 'string', format: 'email', example: 'ane@euskadi.eus' },
                        password: { type: 'string', minLength: 6, example: '123456' },
                        role: { type: 'string', enum: ['public', 'musician'], default: 'public', example: 'musician' }
                    }
                },
                UserLoginInput: {
                    type: 'object',
                    required: ['email', 'password'],
                    properties: {
                        email: { type: 'string', format: 'email', example: 'ane@euskadi.eus' },
                        password: { type: 'string', example: '123456' }
                    }
                },
                UserUpdateInput: {
                    type: 'object',
                    properties: {
                        name: { type: 'string', example: 'Ane Etxebarria' },
                        email: { type: 'string', format: 'email', example: 'ane.nueva@euskadi.eus' },
                        avatar_url: { type: 'string', format: 'uri', example: 'https://cloudinary.com' }
                    }
                },
                UserAdminUpdateInput: {
                    type: 'object',
                    properties: {
                        role: { type: 'string', enum: ['public', 'musician', 'admin'], example: 'musician' },
                        status: { type: 'string', enum: ['pending', 'approved', 'suspended'], example: 'approved' }
                    }
                },
                DeleteAccountInput: {
                    type: 'object',
                    required: ['email', 'password'],
                    properties: {
                        email: { type: 'string', format: 'email', example: 'ane@euskadi.eus' },
                        password: { type: 'string', example: '123456' }
                    }
                }
            },
            responses: {
                SolicitudInvalida: {
                    description: 'Datos inválidos o faltan campos obligatorios',
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                properties: {
                                    ok: { type: 'boolean', example: false },
                                    msg: { type: 'string', example: 'Credenciales incorrectas o datos no válidos' }
                                }
                            }
                        }
                    }
                },
                NoAutorizado: {
                    description: 'Token no proporcionado, inválido o sin permisos suficientes',
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                properties: {
                                    ok: { type: 'boolean', example: false },
                                    msg: { type: 'string', example: 'No hay token en la petición (Acceso no autorizado)' }
                                }
                            }
                        }
                    }
                },
                NoEncontrado: {
                    description: 'El recurso solicitado no existe',
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                properties: {
                                    ok: { type: 'boolean', example: false },
                                    msg: { type: 'string', example: 'Usuario no encontrado' }
                                }
                            }
                        }
                    }
                },
                ErrorServidor: {
                    description: 'Error interno del servidor',
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                properties: {
                                    ok: { type: 'boolean', example: false },
                                    msg: { type: 'string', example: 'Error de servidor, póngase en contacto con el administrador' }
                                }
                            }
                        }
                    }
                }
            }
        },
        security: [
            {
                bearerAuth: []
            }
        ]
    },
    apis: [path.join(__dirname, '../router/*.js').replace(/\\/g, '/')]
};

export const swaggerSpec = swaggerJsdoc(options);