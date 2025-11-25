
        // URL Base de tu API, que apunta a tu servidor Express
        const API_URL = 'http://localhost:3000/api/actores';
        
        // --- UTILITIES Y MANEJO DE MENSAJES ---
        
        /**
         * Muestra un mensaje temporal de éxito o error.
         */
        const mostrarMensaje = (message, isError = false) => {
            const alertsContainer = document.getElementById('alertsContainer');
            if (!alertsContainer) return;

            const alertType = isError ? 'alert-danger' : 'alert-success';
            const alertHTML = `
                <div class="alert ${alertType} alert-dismissible fade show" role="alert">
                    ${message}
                    <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
                </div>
            `;

            alertsContainer.innerHTML = alertHTML;
            // Ocultar automáticamente después de 5 segundos
            setTimeout(() => {
                const alert = alertsContainer.querySelector('.alert');
                if (alert) bootstrap.Alert.getInstance(alert)?.close();
            }, 5000);
        };

        // Intenta cerrar un modal de Bootstrap por su ID
        const cerrarModal = (modalId) => {
            const modalElement = document.getElementById(modalId);
            if (modalElement) {
                const modalInstance = bootstrap.Modal.getInstance(modalElement);
                if (modalInstance) {
                    modalInstance.hide();
                } else {
                    // Si no hay instancia, a veces necesitamos inicializarla primero
                    const modal = new bootstrap.Modal(modalElement);
                    modal.hide();
                }
            }
        };

        // --- FUNCIONES DE RENDERING (SOLUCIÓN AL PROBLEMA DE "NO MUESTRA") ---

        /**
         * Toma el array de actores y los dibuja en la tabla.
         * ESTA ES LA FUNCIÓN CLAVE QUE ESTABA FALTANDO O FALLANDO.
         * @param {Array} actores Array de objetos Actor.
         */
        window.mostrarActores = (actores) => {
            const tbody = document.getElementById('actoresTableBody');
            const noActoresMsg = document.getElementById('noActoresMessage');
            
            tbody.innerHTML = ''; // Limpiar contenido anterior

            if (!actores || actores.length === 0) {
                noActoresMsg.classList.remove('hidden');
                return;
            }

            noActoresMsg.classList.add('hidden');

            actores.forEach(actor => {
                const row = tbody.insertRow();
                row.classList.add('actor-card', 'hover:bg-gray-100');
                
                // Columna Nombre
                const nombreCell = row.insertCell();
                nombreCell.classList.add('px-6', 'py-4', 'whitespace-nowrap', 'text-sm', 'font-medium', 'text-gray-900');
                nombreCell.textContent = actor.nombre || 'N/A';

                // Columna Nacionalidad
                const nacionalidadCell = row.insertCell();
                nacionalidadCell.classList.add('px-6', 'py-4', 'whitespace-nowrap', 'text-sm', 'text-gray-500');
                nacionalidadCell.textContent = actor.nacionalidad || 'N/A';
                
                // Columna Debut
                const debutCell = row.insertCell();
                debutCell.classList.add('px-6', 'py-4', 'whitespace-nowrap', 'text-sm', 'text-gray-500');
                debutCell.textContent = actor.añoDebut || 'N/A';

                // Columna Género
                const generoCell = row.insertCell();
                generoCell.classList.add('px-6', 'py-4', 'whitespace-nowrap', 'text-sm', 'text-gray-500');
                generoCell.textContent = actor.genero || 'N/A';

                // Columna Valoración
                const valoracionCell = row.insertCell();
                valoracionCell.classList.add('px-6', 'py-4', 'whitespace-nowrap', 'text-sm', 'font-semibold');
                const rating = parseFloat(actor.valoracionPublico).toFixed(1);
                valoracionCell.textContent = isNaN(rating) ? '0.0' : rating;
                
                // Columna Acciones (Botones)
                const actionsCell = row.insertCell();
                actionsCell.classList.add('px-6', 'py-4', 'whitespace-nowrap', 'text-sm', 'font-medium', 'text-center');
                actionsCell.innerHTML = `
                    <button onclick="abrirEditar('${actor._id}')" class="text-yellow-600 hover:text-yellow-900 mr-3 p-2 rounded-full hover:bg-yellow-100 transition">
                        <svg class="w-5 h-5 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-9-4l9 9m-7 2l2-2m-4-2l9-9"></path></svg>
                    </button>
                    <button onclick="confirmarEliminar('${actor._id}')" class="text-red-600 hover:text-red-900 p-2 rounded-full hover:bg-red-100 transition">
                        <svg class="w-5 h-5 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                    </button>
                `;
            });
        };
        
        // --- CRUD: READ ---

        window.cargarActores = async () => {
            try {
                const res = await fetch(API_URL);
                if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);

                const data = await res.json();
                
                // Tu API devuelve { total: N, actores: [...] }
                if (data.actores && Array.isArray(data.actores)) {
                    mostrarActores(data.actores);
                } else {
                    mostrarMensaje('La API no devolvió el formato esperado de actores.', true);
                    mostrarActores([]); // Asegurar que la tabla se vacíe
                }
            } catch (error) {
                console.error('Error al cargar los actores:', error);
                mostrarMensaje(`Error de conexión o datos: ${error.message}. Asegúrate que el servidor esté en http://localhost:3000.`, true);
                mostrarActores([]); // Asegurar que la tabla se vacíe
            }
        };
        
        // --- LÓGICA DE PROCESAMIENTO DE FORMULARIO (Común a Agregar y Editar) ---

        const procesarFormulario = (formData, form) => {
            const actor = Object.fromEntries(formData.entries());
            
            // 1. Manejar Arrays (split por coma y trim)
            actor.peliculasDestacadas = actor.peliculasDestacadas ? actor.peliculasDestacadas.split(',').map(s => s.trim()) : [];
            actor.premios = actor.premios ? actor.premios.split(',').map(s => s.trim()) : [];
            actor.especialidad = actor.especialidad ? actor.especialidad.split(',').map(s => s.trim()) : [];
            
            // 2. Manejar Booleanos (checkboxes)
            actor.oscar = form.elements['oscar'].checked;
            actor.activo = form.elements['activo'].checked;
            
            // 3. Manejar Números
            actor.altura = actor.altura ? parseFloat(actor.altura) : undefined;
            actor.numeroOscars = actor.numeroOscars ? parseInt(actor.numeroOscars) : undefined;
            actor.añoDebut = actor.añoDebut ? parseInt(actor.añoDebut) : undefined;
            actor.valoracionPublico = actor.valoracionPublico ? parseFloat(actor.valoracionPublico) : undefined;
            
            // 4. Manejar Subdocumento (Redes Sociales)
            actor.redesSociales = {
                instagram: actor.instagram || '',
                twitter: actor.twitter || '',
                facebook: actor.facebook || '',
            };
            // Eliminar las propiedades planas que ya están en el subdocumento
            delete actor.instagram;
            delete actor.twitter;
            delete actor.facebook;
            
            return actor;
        };

        // --- CRUD: CREATE (Agregar Actor) ---

        window.handleAgregar = async (e) => {
            e.preventDefault();
            const form = e.target;
            const formData = new FormData(form);
            const nuevoActor = procesarFormulario(formData, form);
            
            try {
                const res = await fetch(API_URL, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(nuevoActor)
                });

                const data = await res.json();

                if (res.ok) {
                    mostrarMensaje('Actor agregado exitosamente!');
                    form.reset();
                    cerrarModal('modalAgregar');
                    cargarActores();
                } else {
                    const errorMsg = Array.isArray(data.error) ? data.error.join(', ') : data.msg || 'Error desconocido al crear el actor.';
                    mostrarMensaje(`Fallo al agregar: ${errorMsg}`, true);
                }

            } catch (error) {
                console.error('Error al agregar el actor:', error);
                mostrarMensaje('Error de red o CORS al intentar agregar el actor.', true);
            }
        };
        
        // --- CRUD: UPDATE (Editar Actor - Parte 1: Cargar Datos) ---

        window.abrirEditar = async (id) => {
            try {
                // 1. Obtener los datos del actor por ID (GET /api/actores/:id)
                const res = await fetch(`${API_URL}/${id}`);
                if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);

                const data = await res.json();
                const actor = data.actor; // Tu controller devuelve { actor: {...} }

                if (!actor) {
                    mostrarMensaje('No se encontró el actor para editar.', true);
                    return;
                }

                // 2. Rellenar el formulario del modal de edición
                const form = document.getElementById('formEditar');
                if (form) {
                    // **CRÍTICO:** Guardar el ID para usarlo en el handleEditar
                    form.setAttribute('data-actor-id', actor._id);
                    
                    // Función auxiliar para rellenar campos
                    const setValue = (name, value) => {
                        const element = form.querySelector(`[name="${name}"]`);
                        if (element) {
                            if (element.type === 'checkbox') {
                                element.checked = value === true;
                            } else if (element.type === 'number') {
                                element.value = value !== undefined && value !== null ? value : '';
                            } else if (element.tagName === 'SELECT') {
                                // Asegurar que el select establezca el valor, si existe
                                element.value = value || '';
                            } else {
                                element.value = value || '';
                            }
                        }
                    };

                    setValue('nombre', actor.nombre);
                    setValue('nombreCompleto', actor.nombreCompleto);
                    setValue('lugarNacimiento', actor.lugarNacimiento);
                    setValue('nacionalidad', actor.nacionalidad);
                    setValue('biografia', actor.biografia);
                    setValue('genero', actor.genero);
                    setValue('altura', actor.altura);
                    setValue('añoDebut', actor.añoDebut);
                    setValue('valoracionPublico', actor.valoracionPublico);
                    setValue('agente', actor.agente);
                    setValue('estadoCivil', actor.estadoCivil);
                    
                    // Fecha (Requiere YYYY-MM-DD)
                    if (actor.fechaNacimiento) {
                        const date = new Date(actor.fechaNacimiento);
                        const formattedDate = date.toISOString().split('T')[0];
                        setValue('fechaNacimiento', formattedDate);
                    } else {
                        setValue('fechaNacimiento', '');
                    }

                    // Checkboxes y Números
                    setValue('oscar', actor.oscar);
                    setValue('numeroOscars', actor.numeroOscars);
                    setValue('activo', actor.activo);
                    
                    // Arrays (Convirtiendo a string separado por comas)
                    setValue('peliculasDestacadas', Array.isArray(actor.peliculasDestacadas) ? actor.peliculasDestacadas.join(', ') : '');
                    setValue('premios', Array.isArray(actor.premios) ? actor.premios.join(', ') : '');
                    setValue('especialidad', Array.isArray(actor.especialidad) ? actor.especialidad.join(', ') : '');
                    
                    // Redes Sociales (subdocumento)
                    setValue('instagram', actor.redesSociales?.instagram);
                    setValue('twitter', actor.redesSociales?.twitter);
                    setValue('facebook', actor.redesSociales?.facebook);
                    
                    // 3. Abrir el modal
                    const modalElement = document.getElementById('modalEditar');
                    const modal = new bootstrap.Modal(modalElement);
                    modal.show();
                }

            } catch (error) {
                console.error('Error al cargar datos para editar:', error);
                mostrarMensaje(`Error al obtener datos del actor: ${error.message}`, true);
            }
        };

        // --- CRUD: UPDATE (Editar Actor - Parte 2: Guardar Cambios) ---

        window.handleEditar = async (e) => {
            e.preventDefault();
            const form = e.target;
            const actorId = form.getAttribute('data-actor-id');

            if (!actorId) {
                mostrarMensaje('Error: No se encontró el ID del actor para actualizar.', true);
                return;
            }

            const formData = new FormData(form);
            const actorActualizado = procesarFormulario(formData, form);

            try {
                const res = await fetch(`${API_URL}/${actorId}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(actorActualizado)
                });

                const data = await res.json();

                if (res.ok) {
                    mostrarMensaje('Actor actualizado exitosamente!');
                    cerrarModal('modalEditar');
                    cargarActores();
                } else {
                    const errorMsg = Array.isArray(data.error) ? data.error.join(', ') : data.msg || 'Error desconocido al actualizar el actor.';
                    mostrarMensaje(`Fallo al actualizar: ${errorMsg}`, true);
                }

            } catch (error) {
                console.error('Error al actualizar el actor:', error);
                mostrarMensaje('Error de red al intentar actualizar el actor.', true);
            }
        };

        // --- CRUD: DELETE (Eliminar Actor) ---

        window.confirmarEliminar = (id) => {
            const confirmButton = document.getElementById('confirmDeleteButton');
            
            if (confirmButton) {
                confirmButton.setAttribute('data-actor-id', id);
                const modalElement = document.getElementById('modalEliminar');
                const modal = new bootstrap.Modal(modalElement);
                modal.show();
            }
        };

        window.handleConfirmDelete = async () => {
            const confirmButton = document.getElementById('confirmDeleteButton');
            const actorId = confirmButton.getAttribute('data-actor-id');

            if (!actorId) {
                mostrarMensaje('Error: ID del actor a eliminar no encontrado.', true);
                cerrarModal('modalEliminar');
                return;
            }

            try {
                const res = await fetch(`${API_URL}/${actorId}`, {
                    method: 'DELETE',
                });

                const data = await res.json();
                
                if (res.ok) {
                    mostrarMensaje('Actor eliminado exitosamente!');
                    cargarActores();
                } else {
                    mostrarMensaje(`Fallo al eliminar: ${data.msg || 'Error desconocido'}`, true);
                }

            } catch (error) {
                console.error('Error al eliminar el actor:', error);
                mostrarMensaje('Error de red al intentar eliminar el actor.', true);
            } finally {
                cerrarModal('modalEliminar');
            }
        };
        
        // --- BÚSQUEDA ---
        
        window.searchActores = async () => {
            const searchInput = document.getElementById('searchInput');
            const query = searchInput.value.trim();

            if (!query) {
                cargarActores(); // Si está vacío, cargar todo
                return;
            }

            try {
                const res = await fetch(`${API_URL}/search?q=${encodeURIComponent(query)}`);
                if (res.status === 404) {
                     mostrarMensaje(`No se encontraron resultados para "${query}".`, true);
                     mostrarActores([]);
                     return;
                }
                if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
                
                const data = await res.json();
                
                if (data.actores && Array.isArray(data.actores)) {
                    mostrarActores(data.actores);
                    mostrarMensaje(`Se encontraron ${data.total} actores para "${query}".`);
                } else {
                    mostrarActores([]);
                    mostrarMensaje(`No se encontraron resultados para "${query}".`, true);
                }
            } catch (error) {
                console.error('Error al buscar actores:', error);
                mostrarMensaje(`Error al buscar: ${error.message}`, true);
            }
        };


        // Cargar actores al iniciar la página
        document.addEventListener('DOMContentLoaded', cargarActores);


