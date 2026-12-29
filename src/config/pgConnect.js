import 'dotenv/config';
import { Pool } from 'pg';//importamos pg desestructurando pool

//vamos a instanciar
const isProduction = process.env.NODE_ENV === 'production' || process.env.DB_SSL === 'true';

/* Si existe DATABASE_URL (Render/Supabase), usa esa cadena; si no, usa las variables locales*/
const connectionConfig = () => {

  /*1. Si es verdadero: Usa la URL de Render / producción. Con el operador ternario ? ... : ... (if/else) el código detecta automáticamente esa URL y activa ssl: { rejectUnauthorized: false } sin tener que borrar la configuración local. */
  if (process.env.DATABASE_URL) {
    return {
      connectionString: process.env.DATABASE_URL,
      ssl: isProduction ? { rejectUnauthorized: false } : false
    };
  } else { /* 2. Si es falso: configuración local. Obs: en producción, estos datos deben guardarse en un archivo .env*/
    return {
      user: process.env.USER,
      host: process.env.HOST,
      database: process.env.DATABASE,
      password: process.env.PASSWORD,
      port: process.env.DB_PORT // Puerto por defecto de PostgreSQL(docker)
    };
  };
};

export const pool = new Pool(connectionConfig());

/*
async function probarConexion() {
  try {
    const resp = await pool.query("SELECT NOW()");
    console.log("Base de datos PostgreSQL local conectada:", resp.rows[0].now);
  } catch (error) {
   console.log(error)
    console.error("Error al conectar a PostgreSQL:", error);
  }
}

probarConexion();
*/