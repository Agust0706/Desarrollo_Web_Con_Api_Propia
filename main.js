const DOG_API = 'https://dog.ceo/api';
let todasLasRazas = [];
let razaActual = '';
window.onload = () => {
    cargarTodasLasRazas();
};
function cargarTodasLasRazas() {
    const container = document.getElementById('results');
    container.innerHTML = '<div class="loading"> Cargando listado de razas...</div>';
    fetch(`${DOG_API}/breeds/list/all`)
        .then(res => res.json())
        .then(data => {
            if (data.status === 'success') {
                todasLasRazas = Object.keys(data.message).map(raza => ({
                    raza: raza,
                    subRazas: data.message[raza]
                }));
                ordenarRazas();
            }
        })
        .catch(err => {
            container.innerHTML = `<p class="error"> Error al cargar razas: ${err.message}</p>`;
        });
}
function ordenarRazas() {
    const sortOrder = document.getElementById('sortOrder').value;
    const razasOrdenadas = [...todasLasRazas];
    razasOrdenadas.sort((a, b) => {
        const razaA = a.raza.toLowerCase();
        const razaB = b.raza.toLowerCase();
        return sortOrder === 'az' ? razaA.localeCompare(razaB) : razaB.localeCompare(razaA);
    });
    mostrarListadoRazas(razasOrdenadas);
}
function mostrarListadoRazas(razas) {
    const container = document.getElementById('results');
    container.innerHTML = '<h2 class="titulo-raza">Todas las razas</h2>';
    const gridDiv = document.createElement('div');
    gridDiv.className = 'grid-perros-inner';
    razas.slice(0, 20).forEach(item => {
        const card = document.createElement('div');
        card.className = 'card';
        fetch(`${DOG_API}/breed/${item.raza}/images/random`)
            .then(res => res.json())
            .then(imgData => {
                if (card.querySelector('img')) {
                    card.querySelector('img').src = imgData.message;
                }
            })
            .catch(() => {});
        const subRazaTexto = item.subRazas.length > 0 
            ? `${item.subRazas.length} sub-razas` 
            : 'Sin sub-razas';
        card.innerHTML = `
            <img src="https://images.dog.ceo/breeds/terrier-norwich/n02094258_100.jpg" alt="${item.raza}" loading="lazy">
            <h3>${item.raza}</h3>
            <p class="subraza-info"> ${subRazaTexto}</p>
            <button onclick="verDetalleRaza('${item.raza}')">Ver detalle</button>
        `;
        gridDiv.appendChild(card);
    });
    container.appendChild(gridDiv);
}
function verDetalleRaza(raza) {
    const detailsContainer = document.getElementById('details');
    detailsContainer.style.display = 'block';
    detailsContainer.innerHTML = '<div class="loading">🔍 Cargando información completa...</div>';   
    razaActual = raza;
    Promise.all([
        fetch(`${DOG_API}/breed/${raza}/list`).then(res => res.json()),          
        fetch(`${DOG_API}/breed/${raza}/images/random`).then(res => res.json()), 
        fetch(`${DOG_API}/breed/${raza}/images/random/4`).then(res => res.json()), 
        fetch(`${DOG_API}/breed/${raza}/images`).then(res => res.json())         
    ])
    .then(([subRazasData, fotoPrincipalData, galeriaData, totalImagenesData]) => {
        const subRazas = subRazasData.message || [];
        const fotoPrincipal = fotoPrincipalData.message || '';
        const galeriaImagenes = galeriaData.message || [];
        const totalImagenes = totalImagenesData.message?.length || 0;
        const fotoPrincipalHTML = `
            <div class="foto-principal-container">
                <img src="${fotoPrincipal}" alt="${raza}" class="foto-principal" onclick="window.open(this.src, '_blank')">
            </div>
        `;
        let subRazaTexto = '';
        if (subRazas.length > 0) {
            subRazaTexto = `
                <div class="ficha-item">
                    <span class="ficha-label"> Sub-razas:</span>
                    <span class="ficha-valor">${subRazas.join(', ')}</span>
                    <span class="ficha-detalle">(${subRazas.length} en total)</span>
                </div>
            `;
        } else {
            subRazaTexto = `
                <div class="ficha-item">
                    <span class="ficha-label"> Sub-razas:</span>
                    <span class="ficha-valor no-data">No tiene sub-razas</span>
                </div>
            `;
        }
        const fichaTecnicaHTML = `
            <div class="ficha-tecnica">
                <h3> Ficha técnica de ${raza}</h3>       
                <div class="ficha-grid">
                    <div class="ficha-item">
                        <span class="ficha-label"> Raza:</span>
                        <span class="ficha-valor">${raza}</span>
                    </div>
                    ${subRazaTexto}
                    <div class="ficha-item">
                        <span class="ficha-label">Imágenes disponibles:</span>
                        <span class="ficha-valor">${totalImagenes} fotos</span>
                    </div>
                </div>
            </div>
        `;
        let galeriaHTML = '';
        if (galeriaImagenes.length > 0) {
            galeriaHTML = `
                <div class="galeria-detalle">
                    <h4>Más ejemplares de ${raza}:</h4>
                    <div class="mini-grid">
                        ${galeriaImagenes.map(img => `
                            <img src="${img}" alt="${raza}" class="mini-img" onclick="window.open(this.src, '_blank')">
                        `).join('')}
                    </div>
                </div>
            `;
        }
        const accionesHTML = `
            <div class="acciones-detalle">
                <button onclick="cargarMasImagenes('${raza}')" class="btn-secundario">
                    Más imágenes
                </button>
                <button onclick="cambiarFotoPrincipal('${raza}')" class="btn-secundario">
                    Cambiar foto principal
                </button>
                <button onclick="verTodasLasImagenes('${raza}')" class="btn-secundario">
                    Ver todas
                </button>
            </div>
        `;
        detailsContainer.innerHTML = `
            <button class="btn-cerrar" onclick="cerrarDetalle()">Cerrar</button>  
            ${fotoPrincipalHTML}
            ${fichaTecnicaHTML}
            ${galeriaHTML}
            ${accionesHTML}
            <div id="imagen-aleatoria-container"></div>
        `;
    })
    .catch(err => {
        detailsContainer.innerHTML = `
            <button class="btn-cerrar" onclick="cerrarDetalle()">✖ Cerrar</button>
            <div class="error-container">
                <h2> ${raza}</h2>
                <p class="error"> No se pudo cargar la información</p>
                <p class="error-detalle">Verifica que "${raza}" sea una raza válida</p>
                <button onclick="cargarTodasLasRazas()" class="btn-secundario"> Ver razas</button>
            </div>
        `;
    });
}
function cambiarFotoPrincipal(raza) {
    fetch(`${DOG_API}/breed/${raza}/images/random`)
        .then(res => res.json())
        .then(data => {
            const fotoPrincipal = document.querySelector('.foto-principal');
            if (fotoPrincipal) {
                fotoPrincipal.src = data.message;
            }
        });
}
function cargarMasImagenes(raza) {
    fetch(`${DOG_API}/breed/${raza}/images/random/4`)
        .then(res => res.json())
        .then(data => {
            if (data.status === 'success' && data.message.length > 0) {
                let galeria = document.querySelector('.galeria-detalle');               
                if (!galeria) {
                    galeria = document.createElement('div');
                    galeria.className = 'galeria-detalle';
                    galeria.innerHTML = `
                        <h4> Más ejemplares de ${raza}:</h4>
                        <div class="mini-grid"></div>
                    `;
                    document.querySelector('.acciones-detalle').before(galeria);
                }
                const miniGrid = galeria.querySelector('.mini-grid');
                data.message.forEach(url => {
                    const img = document.createElement('img');
                    img.src = url;
                    img.alt = raza;
                    img.className = 'mini-img';
                    img.onclick = () => window.open(url, '_blank');
                    miniGrid.appendChild(img);
                });
            }
        });
}
function verTodasLasImagenes(raza) {
    const resultsContainer = document.getElementById('results');
    resultsContainer.innerHTML = `<div class="loading"> Cargando todas las imágenes de ${raza}...</div>`;
    fetch(`${DOG_API}/breed/${raza}/images`)
        .then(res => res.json())
        .then(data => {
            if (data.status === 'success' && data.message.length > 0) {
                mostrarImagenesRaza(data.message.slice(0, 24), raza);
            }
        });
}
function mostrarImagenesRaza(imagenes, raza) {
    const container = document.getElementById('results');
    container.innerHTML = `
        <div class="titulo-seccion">
            <h2 class="titulo-raza"> ${raza}</h2>
            <button onclick="verDetalleRaza('${raza}')" class="btn-volver-detalle">
                ← Volver a detalle
            </button>
        </div>
    `;   
    const gridDiv = document.createElement('div');
    gridDiv.className = 'grid-perros-inner';
    imagenes.forEach(url => {
        const card = document.createElement('div');
        card.className = 'card';
        card.innerHTML = `
            <img src="${url}" alt="${raza}" loading="lazy" onclick="window.open('${url}', '_blank')">
            <h3>${raza}</h3>
            <button onclick="verDetalleRaza('${raza}')">Ver detalle</button>
        `;
        gridDiv.appendChild(card);
    });
    container.appendChild(gridDiv);
}
function buscarRaza() {
    const raza = document.getElementById('dogInput').value.trim().toLowerCase();
    if (!raza) return;
    verDetalleRaza(raza);
}
function mostrarImagenAleatoriaGlobal() {
    const container = document.getElementById('results');
    container.innerHTML = '<h2 class="titulo-raza"> Perro aleatorio</h2>';   
    const gridDiv = document.createElement('div');
    gridDiv.className = 'grid-perros-inner';
    fetch(`${DOG_API}/breeds/image/random`)
        .then(res => res.json())
        .then(data => {
            const match = data.message.match(/breeds\/([^\/]+)/);
            const razaUrl = match ? match[1].replace('-', ' ') : 'desconocida';
            const razaPrincipal = razaUrl.split(' ')[0];
            const card = document.createElement('div');
            card.className = 'card card-aleatoria';
            card.innerHTML = `
                <img src="${data.message}" alt="Perro aleatorio">
                <h3>${razaUrl}</h3>
                <p class="subraza-info">Foto aleatoria global</p>
                <button onclick="verDetalleRaza('${razaPrincipal}')">Ver detalle</button>
            `;
            gridDiv.appendChild(card);
            container.appendChild(gridDiv);
        });
}
function cerrarDetalle() {
    document.getElementById('details').style.display = 'none';
}
function filtrarPorRaza(raza) {
    verDetalleRaza(raza);
}