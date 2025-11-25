import ejemplo from "./ejemplo.routers.js";
import actores from "./actores.routers.js";

import { Router } from "express";

const indexRoutes = Router();

indexRoutes.use('/ejemplo', ejemplo);
indexRoutes.use('/actores', actores); 


export default indexRoutes;