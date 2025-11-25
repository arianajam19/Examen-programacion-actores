import mongoose from "mongoose";

const actorSchema = new mongoose.Schema({
    nombre: {
        type: String,
        required: [true, 'El nombre es obligatorio'],
        trim: true
    },
    nombreCompleto: {
        type: String,
        required: false,
        trim: true
    },
    fechaNacimiento: {
        type: Date,
        required: [true, 'La fecha de nacimiento es obligatoria']
    },
    lugarNacimiento: {
        type: String,
        required: [true, 'El lugar de nacimiento es obligatorio']
    },
    nacionalidad: {
        type: String,
        required: [true, 'La nacionalidad es obligatoria']
    },
    biografia: {
        type: String,
        required: false,
        maxlength: [2000, 'La biografía no puede exceder 2000 caracteres']
    },
    foto: {
        type: String,
        required: false
    },
    genero: {
        type: String,
        required: [true, 'El género es obligatorio'],
        enum: {
            values: ['Masculino', 'Femenino', 'No binario', 'Otro'],
            message: 'Género no válido'
        }
    },
    altura: {
        type: Number,
        required: false,
        min: [100, 'La altura debe ser mayor a 100 cm'],
        max: [250, 'La altura debe ser menor a 250 cm']
    },
    peliculasDestacadas: {
        type: [String],
        required: false
    },
    premios: {
        type: [String],
        required: false
    },
    oscar: {
        type: Boolean,
        default: false
    },
    numeroOscars: {
        type: Number,
        default: 0,
        min: [0, 'El número de Oscars no puede ser negativo']
    },
    activo: {
        type: Boolean,
        default: true
    },
    añoDebut: {
        type: Number,
        required: [true, 'El año de debut es obligatorio'],
        min: [1900, 'El año debe ser mayor a 1900'],
        max: [new Date().getFullYear(), 'El año no puede ser futuro']
    },
    especialidad: {
        type: [String],
        required: false,
        enum: {
            values: ['Acción', 'Drama', 'Comedia', 'Terror', 'Ciencia Ficción', 'Romance', 'Thriller', 'Animación', 'Musical', 'Western'],
            message: 'Especialidad no válida'
        }
    },
    redesSociales: {
        instagram: { type: String, required: false },
        twitter: { type: String, required: false },
        facebook: { type: String, required: false }
    },
    valoracionPublico: {
        type: Number,
        required: false,
        min: [0, 'La valoración mínima es 0'],
        max: [10, 'La valoración máxima es 10'],
        default: 0
    },
    agente: {
        type: String,
        required: false
    },
    estadoCivil: {
        type: String,
        required: false,
        enum: {
            values: ['Soltero/a', 'Casado/a', 'Divorciado/a', 'Viudo/a', 'En relación'],
            message: 'Estado civil no válido'
        }
    }
}, {
    timestamps: true
});

// Método virtual para calcular la edad
actorSchema.virtual('edad').get(function() {
    const hoy = new Date();
    const nacimiento = new Date(this.fechaNacimiento);
    let edad = hoy.getFullYear() - nacimiento.getFullYear();
    const mes = hoy.getMonth() - nacimiento.getMonth();
    if (mes < 0 || (mes === 0 && hoy.getDate() < nacimiento.getDate())) {
        edad--;
    }
    return edad;
});

// Asegurarse de que los virtuals se incluyan al convertir a JSON
actorSchema.set('toJSON', { virtuals: true });
actorSchema.set('toObject', { virtuals: true });

const Actor = mongoose.model('Actor', actorSchema);

export default Actor;