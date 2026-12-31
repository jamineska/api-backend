import 'dotenv/config'
import express from 'express';
import helmet from "helmet";
import cors from 'cors'
import cookieParser from 'cookie-parser';
import swaggerUi from 'swagger-ui-express';
import { corsOptions } from './config/corsConfig.js';
import { swaggerSpec } from './config/swaggerConfig.js';
import userRouter from './router/userRouter.js';
import profileRouter from './router/profileRouter.js';


// Aquí importaré los futuros routers: profilesRouter, messagesRouter, likesRouter

const app = express();
const port = process.env.PORT || 3000;

// MIDDLEWARES GLOBALES (siempre antes de la rutas)
app.use(helmet());
app.use(cors(corsOptions));
app.use(express.json());
app.use(cookieParser());
app.use(express.static('public')); // Sirve para archivos estáticos desde /images/...

// DOCUMENTACIÓN SWAGGER
app.use('/api-docs', (req, res, next) => {
  res.removeHeader('content-Security-Policy');
  next();
},
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec));

//RUTAS DE LA API
app.use('/api/v1/users', userRouter);
app.use('/api/v1/profiles', profileRouter);


//ARRANQUE DEL SERVIDOR
const baseUrl = process.env.API_URL
  ? process.env.API_URL.replace('/api/v1', '')
  : `http://localhost:${port}`;

/*
const getBaseUrl = () => {
  if (process.env.API_URL) {
    return process.env.API_URL.replace('/api/v1', '');
  } else {
    return `http://localhost:${port}`;
  }
};

const baseUrl = getBaseUrl();
*/


// RUTA DE BIENVENIDA (Raíz)
app.get('/', (req, res) => {
  res.json({
    ok: true,
    msg: '🎸 Bienvenido a la API Red de Músicos - Euskadi',
    docs: `${baseUrl}/api-docs`
  });
});


app.listen(port, () => {
  console.log(`servidor a la escucha del puerto ${port}`);
  console.log(`Documentación Swagger en ${baseUrl}/api-docs`);
});