import 'dotenv/config'
import express from 'express';
import helmet from "helmet";
import cors from 'cors'
import cookieParser from 'cookie-parser';
import { corsOptions } from './config/corsConfig.js';
import userRouter from './router/userRouter.js';


//aqui importaré mis routers de productos y servicios cuando sean creados

const app = express();
const port = process.env.PORT || 3000;

// MIDDLEWARES GLOBALES (siempre hay que ir antes de la rutas)
app.use(helmet());
app.use(cors(corsOptions));
app.use(express.json());
app.use(cookieParser());

//RUTAS
app.use('/api/v1/users', userRouter);

//GET ALL SERVICES <urlBase>/api/v1/productos


app.listen(port,() => {
    console.log(`servidor a la escucha del puerto ${port}`);
})
