import Actor from '../models/actores.model.js';
import mongoose from 'mongoose';

// Obtener todos los actores
export const getAllActores = async (req, res) => {
    console.log('Obtiene todos los actores');
    try {
        const actores = await Actor.find({}, { __v: 0 }).sort({ valoracionPublico: -1 });
        if (actores.length === 0) {
            return res.status(404).json({
                msg: 'No se encontraron actores'
            });
        }
        return res.status(200).json({
            total: actores.length,
            actores
        });
    } catch (error) {
        return res.status(500).json({
            msg: 'Error al encontrar los actores',
            error: error.message
        });
    }
};

// Obtener actor por ID
export const getActorById = async (req, res) => {
    console.log('ACTOR POR ID');
    const id = req.params.id;
    try {
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                msg: 'ID no válido'
            });
        }
        const actor = await Actor.findById(id);
        if (!actor) {
            return res.status(404).json({
                msg: 'Actor no encontrado'
            });
        }
        return res.status(200).json({
            actor
        });
    } catch (error) {
        return res.status(500).json({
            msg: 'Error al obtener el actor',
            error: error.message
        });
    }
};

// Obtener actores por nacionalidad
export const getActoresByNacionalidad = async (req, res) => {
    console.log('ACTORES POR NACIONALIDAD');
    const { nacionalidad } = req.params;
    try {
        const actores = await Actor.find({ 
            nacionalidad: { $regex: nacionalidad, $options: 'i' } 
        }).sort({ valoracionPublico: -1 });
        
        if (actores.length === 0) {
            return res.status(404).json({
                msg: `No se encontraron actores de nacionalidad: ${nacionalidad}`
            });
        }
        return res.status(200).json({
            nacionalidad,
            total: actores.length,
            actores
        });
    } catch (error) {
        return res.status(500).json({
            msg: 'Error al obtener actores por nacionalidad',
            error: error.message
        });
    }
};

// Obtener actores ganadores de Oscar
export const getActoresConOscar = async (req, res) => {
    console.log('ACTORES CON OSCAR');
    try {
        const actores = await Actor.find({ oscar: true }).sort({ numeroOscars: -1 });
        if (actores.length === 0) {
            return res.status(404).json({
                msg: 'No se encontraron actores ganadores del Oscar'
            });
        }
        return res.status(200).json({
            total: actores.length,
            actores
        });
    } catch (error) {
        return res.status(500).json({
            msg: 'Error al obtener actores con Oscar',
            error: error.message
        });
    }
};

// Obtener actores activos
export const getActoresActivos = async (req, res) => {
    console.log('ACTORES ACTIVOS');
    try {
        const actores = await Actor.find({ activo: true }).sort({ valoracionPublico: -1 });
        if (actores.length === 0) {
            return res.status(404).json({
                msg: 'No hay actores activos'
            });
        }
        return res.status(200).json({
            total: actores.length,
            actores
        });
    } catch (error) {
        return res.status(500).json({
            msg: 'Error al obtener actores activos',
            error: error.message
        });
    }
};

// Obtener actores por especialidad
export const getActoresByEspecialidad = async (req, res) => {
    console.log('ACTORES POR ESPECIALIDAD');
    const { especialidad } = req.params;
    try {
        const actores = await Actor.find({ 
            especialidad: especialidad 
        }).sort({ valoracionPublico: -1 });
        
        if (actores.length === 0) {
            return res.status(404).json({
                msg: `No se encontraron actores con especialidad: ${especialidad}`
            });
        }
        return res.status(200).json({
            especialidad,
            total: actores.length,
            actores
        });
    } catch (error) {
        return res.status(500).json({
            msg: 'Error al obtener actores por especialidad',
            error: error.message
        });
    }
};

// Obtener actores por género
export const getActoresByGenero = async (req, res) => {
    console.log('ACTORES POR GÉNERO');
    const { genero } = req.params;
    try {
        const actores = await Actor.find({ genero: genero }).sort({ valoracionPublico: -1 });
        if (actores.length === 0) {
            return res.status(404).json({
                msg: `No se encontraron actores del género: ${genero}`
            });
        }
        return res.status(200).json({
            genero,
            total: actores.length,
            actores
        });
    } catch (error) {
        return res.status(500).json({
            msg: 'Error al obtener actores por género',
            error: error.message
        });
    }
};

// Obtener top actores mejor valorados
export const getTopActores = async (req, res) => {
    console.log('TOP ACTORES');
    try {
        const limit = parseInt(req.query.limit) || 10;
        const actores = await Actor.find({})
            .sort({ valoracionPublico: -1 })
            .limit(limit);
        
        if (actores.length === 0) {
            return res.status(404).json({
                msg: 'No se encontraron actores'
            });
        }
        return res.status(200).json({
            total: actores.length,
            actores
        });
    } catch (error) {
        return res.status(500).json({
            msg: 'Error al obtener top actores',
            error: error.message
        });
    }
};

// Obtener actores por rango de edad
export const getActoresByEdad = async (req, res) => {
    console.log('ACTORES POR EDAD');
    const { min, max } = req.query;
    
    try {
        const minEdad = parseInt(min) || 0;
        const maxEdad = parseInt(max) || 150;
        
        const actores = await Actor.find({});
        
        // Filtrar por edad calculada
        const actoresFiltrados = actores.filter(actor => {
            const edad = actor.edad;
            return edad >= minEdad && edad <= maxEdad;
        });
        
        if (actoresFiltrados.length === 0) {
            return res.status(404).json({
                msg: `No se encontraron actores entre ${minEdad} y ${maxEdad} años`
            });
        }
        
        return res.status(200).json({
            rangoEdad: { min: minEdad, max: maxEdad },
            total: actoresFiltrados.length,
            actores: actoresFiltrados
        });
    } catch (error) {
        return res.status(500).json({
            msg: 'Error al obtener actores por edad',
            error: error.message
        });
    }
};

// Crear actor
export const postActor = async (req, res) => {
    console.log('POST ACTOR');
    const body = req.body;
    const actor = new Actor(body);
    try {
        const validationError = actor.validateSync();
        if (validationError) {
            const errorMessages = Object.values(validationError.errors).map(error => error.message);
            return res.status(400).json({
                error: errorMessages
            });
        }
        
        await actor.save();
        return res.status(201).json({
            msg: 'Actor creado exitosamente',
            actor
        });
    } catch (error) {
        return res.status(500).json({
            msg: 'Error al guardar el actor',
            error: error.message
        });
    }
};

// Actualizar actor
export const putActor = async (req, res) => {
    console.log('PUT ACTOR');
    const id = req.params.id;
    const body = req.body;
    try {
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                msg: 'ID no válido'
            });
        }
        const actor = await Actor.findByIdAndUpdate(id, body, { 
            new: true, 
            runValidators: true 
        });
        if (!actor) {
            return res.status(404).json({
                msg: 'Actor no encontrado'
            });
        }
        return res.status(200).json({
            msg: 'Actor actualizado exitosamente',
            actor
        });
    } catch (error) {
        return res.status(500).json({
            msg: 'Error al actualizar el actor',
            error: error.message
        });
    }
};

// Eliminar actor
export const deleteActor = async (req, res) => {
    console.log('DELETE ACTOR');
    const id = req.params.id;
    try {
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                msg: 'ID no válido'
            });
        }
        const actor = await Actor.findByIdAndDelete(id);
        if (!actor) {
            return res.status(404).json({
                msg: 'Actor no encontrado'
            });
        }
        return res.status(200).json({
            msg: 'Actor eliminado exitosamente',
            actor
        });
    } catch (error) {
        return res.status(500).json({
            msg: 'Error al eliminar el actor',
            error: error.message
        });
    }
};

// Buscar actores (por nombre, película, premio)
export const searchActores = async (req, res) => {
    console.log('BUSCAR ACTORES');
    const { q } = req.query;
    
    if (!q || q.trim() === '') {
        return res.status(400).json({
            msg: 'Debes proporcionar un término de búsqueda'
        });
    }
    
    try {
        const actores = await Actor.find({
            $or: [
                { nombre: { $regex: q, $options: 'i' } },
                { nombreCompleto: { $regex: q, $options: 'i' } },
                { peliculasDestacadas: { $regex: q, $options: 'i' } },
                { premios: { $regex: q, $options: 'i' } }
            ]
        }).sort({ valoracionPublico: -1 });
        
        if (actores.length === 0) {
            return res.status(404).json({
                msg: `No se encontraron actores con: "${q}"`
            });
        }
        
        return res.status(200).json({
            termino: q,
            total: actores.length,
            actores
        });
    } catch (error) {
        return res.status(500).json({
            msg: 'Error al buscar actores',
            error: error.message
        });
    }
};