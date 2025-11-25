import { Router } from "express";
import { 
    getAllActores, 
    getActorById, 
    getActoresByNacionalidad,
    getActoresConOscar,
    getActoresActivos,
    getActoresByEspecialidad,
    getActoresByGenero,
    getTopActores,
    getActoresByEdad,
    postActor, 
    putActor, 
    deleteActor,
    searchActores
} from "../controllers/actores.controller.js";

const actores = Router();

// Rutas de búsqueda y filtros (deben ir ANTES de las rutas con :id)
actores.get('/search', searchActores);
actores.get('/activos', getActoresActivos);
actores.get('/oscar', getActoresConOscar);
actores.get('/top', getTopActores);
actores.get('/edad', getActoresByEdad);
actores.get('/nacionalidad/:nacionalidad', getActoresByNacionalidad);
actores.get('/especialidad/:especialidad', getActoresByEspecialidad);
actores.get('/genero/:genero', getActoresByGenero);

// Rutas CRUD básicas
actores.get('/', getAllActores);
actores.get('/:id', getActorById);
actores.post('/', postActor);
actores.put('/:id', putActor);
actores.delete('/:id', deleteActor);

export default actores;