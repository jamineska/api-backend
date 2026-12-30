import 'dotenv/config'
import express from 'express';
import helmet from "helmet";
import cors from 'cors'
import cookieParser from 'cookie-parser';
import swaggerUi from 'swagger-ui-express';
import { corsOptions } from './config/corsConfig.js';
import { swaggerSpec } from './config/swaggerConfig.js';
import userRouter from './router/userRouter.js';


// Aquí importaré los futuros routers: profilesRouter, messagesRouter, likesRouter

const app = express();
const port = process.env.PORT || 3000;

// MIDDLEWARES GLOBALES (siempre antes de la rutas)
app.use(helmet());
app.use(cors(corsOptions));
app.use(express.json());
app.use(cookieParser());

// DOCUMENTACIÓN SWAGGER
app.use('/api-docs' , (req, res, next) => {
    res.removeHeader('content-Security-Policy');
    next();
},
    swaggerUi.serve,
    swaggerUi.setup(swaggerSpec));

// RUTA DE BIENVENIDA (Raíz)
app.get('/', (req, res) => {
  res.json({
    ok: true,
    msg: '🎸 Bienvenido a la API Red de Músicos - Euskadi',
    docs: `${baseUrl}/api-docs`
  });
});

//RUTAS DE LA API
app.use('/api/v1/users', userRouter);

//ARRANQUE DEL SERVIDOR
const baseUrl = process.env.API_URL
  ? process.env.API_URL.replace('/api/v1', '')
  : `http://localhost:${port}`;


app.listen(port,() => {
    console.log(`servidor a la escucha del puerto ${port}`);
    console.log(`Documentación Swagger en ${baseUrl}/api-docs`);;
});