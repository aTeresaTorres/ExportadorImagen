// Elementos del DOM
const imageInput = document.getElementById('imageInput');
const originalCanvas = document.getElementById('originalCanvas');
const resultsDiv = document.getElementById('results');
const info = document.getElementById('info');
const selectAllBtn = document.getElementById('selectAllBtn');
const deselectAllBtn = document.getElementById('deselectAllBtn');
const convertSelectedBtn = document.getElementById('convertSelectedBtn');
const convertAllBtn = document.getElementById('convertAllBtn');

let originalImage = null;
let imageName = '';

// Checkboxes de formatos
const formatCheckboxes = document.querySelectorAll('input[type="checkbox"]');

// Definición de todos los formatos disponibles
const ALL_FORMATS = [
    { mime: 'image/jpeg', extension: 'jpg', name: 'JPEG' },
    { mime: 'image/png', extension: 'png', name: 'PNG' },
    { mime: 'image/gif', extension: 'gif', name: 'GIF' },
    { mime: 'image/bmp', extension: 'bmp', name: 'BMP' },
    { mime: 'image/tiff', extension: 'tiff', name: 'TIFF' },
    { mime: 'image/svg+xml', extension: 'svg', name: 'SVG' }
];

// Seleccionar todos los formatos
selectAllBtn.addEventListener('click', () => {
    formatCheckboxes.forEach(cb => cb.checked = true);
});

// Deseleccionar todos los formatos
deselectAllBtn.addEventListener('click', () => {
    formatCheckboxes.forEach(cb => cb.checked = false);
});

// Cargar imagen seleccionada
imageInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    imageName = file.name.split('.')[0]; // Nombre sin extensión
    
    const reader = new FileReader();
    reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
            originalImage = img;
            drawOriginalImage();
            info.textContent = `Imagen cargada: ${file.name} (${img.width}x${img.height})`;
        };
        img.src = event.target.result;
    };
    reader.readAsDataURL(file);
});

// Dibujar imagen original en canvas
function drawOriginalImage() {
    if (!originalImage) return;
    
    const ctx = originalCanvas.getContext('2d');
    originalCanvas.width = originalImage.width;
    originalCanvas.height = originalImage.height;
    ctx.drawImage(originalImage, 0, 0);
}

// Convertir a formatos seleccionados
convertSelectedBtn.addEventListener('click', () => {
    if (!originalImage) {
        alert('Primero selecciona una imagen');
        return;
    }
    
    // Obtener formatos seleccionados
    const selectedFormats = [];
    formatCheckboxes.forEach(cb => {
        if (cb.checked) {
            const formatInfo = ALL_FORMATS.find(f => f.mime === cb.value);
            if (formatInfo) selectedFormats.push(formatInfo);
        }
    });
    
    if (selectedFormats.length === 0) {
        alert('Selecciona al menos un formato');
        return;
    }
    
    convertToFormats(selectedFormats);
});

// Exportar a TODOS los formatos
convertAllBtn.addEventListener('click', () => {
    if (!originalImage) {
        alert('Primero selecciona una imagen');
        return;
    }
    
    convertToFormats(ALL_FORMATS);
});

// Función principal de conversión
async function convertToFormats(formats) {
    resultsDiv.innerHTML = '<p>Convirtiendo imágenes...</p>';
    
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = originalImage.width;
    tempCanvas.height = originalImage.height;
    const tempCtx = tempCanvas.getContext('2d');
    tempCtx.drawImage(originalImage, 0, 0);
    
    let results = '<h4>Resultados de conversión:</h4>';
    let successCount = 0;
    let failCount = 0;
    
    for (const format of formats) {
        try {
            let imageData;
            
            if (format.mime === 'image/svg+xml') {
                // Conversión especial para SVG
                imageData = convertToSVG(tempCanvas);
            } else {
                // Conversión para formatos de imagen estándar
                imageData = tempCanvas.toDataURL(format.mime);
            }
            
            // Crear elemento de resultado
            const resultItem = document.createElement('div');
            resultItem.style.marginBottom = '15px';
            resultItem.style.padding = '10px';
            resultItem.style.border = '1px solid #ddd';
            resultItem.style.borderRadius = '4px';
            
            // Mini vista previa
            const previewImg = document.createElement('img');
            previewImg.src = imageData;
            previewImg.style.maxWidth = '100px';
            previewImg.style.maxHeight = '100px';
            previewImg.style.display = 'block';
            previewImg.style.marginBottom = '5px';
            
            // Información del formato
            const formatInfo = document.createElement('div');
            formatInfo.innerHTML = `<strong>${format.name}:</strong> Listo (${originalImage.width}x${originalImage.height})`;
            
            // Botón de descarga
            const downloadBtn = document.createElement('button');
            downloadBtn.textContent = `Descargar ${format.name}`;
            downloadBtn.onclick = () => downloadImage(imageData, `${imageName}_convertido.${format.extension}`);
            
            resultItem.appendChild(previewImg);
            resultItem.appendChild(formatInfo);
            resultItem.appendChild(downloadBtn);
            
            resultsDiv.appendChild(resultItem);
            
            successCount++;
            
        } catch (error) {
            console.error(`Error convirtiendo a ${format.name}:`, error);
            failCount++;
            
            const errorItem = document.createElement('div');
            errorItem.style.marginBottom = '10px';
            errorItem.style.padding = '10px';
            errorItem.style.border = '1px solid red';
            errorItem.style.borderRadius = '4px';
            errorItem.style.color = 'red';
            errorItem.innerHTML = `<strong>${format.name}:</strong> Error en conversión`;
            
            resultsDiv.appendChild(errorItem);
        }
    }
    
    // Botón para descargar todos (como ZIP no es posible en cliente puro, ofrecemos descargas individuales)
    if (successCount > 1) {
        const batchNote = document.createElement('p');
        batchNote.style.marginTop = '15px';
        batchNote.style.fontWeight = 'bold';
        batchNote.innerHTML = `✅ ${successCount} formatos convertidos correctamente. ${failCount > 0 ? `❌ ${failCount} fallaron.` : ''}<br>
        <small>Para descargar todos, haz clic en cada botón individualmente.</small>`;
        resultsDiv.appendChild(batchNote);
    }
    
    info.textContent = `Conversión completada: ${successCount} exitosos, ${failCount} fallidos`;
}

// Función especial para SVG
function convertToSVG(canvas) {
    const pngData = canvas.toDataURL('image/png');
    
    const svgString = `<?xml version="1.0" encoding="UTF-8"?>
<svg width="${canvas.width}" height="${canvas.height}" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">
    <image href="${pngData}" width="${canvas.width}" height="${canvas.height}"/>
</svg>`;
    
    return 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgString)));
}

// Función para descargar imagen
function downloadImage(dataUrl, filename) {
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// Inicializar
info.textContent = 'Selecciona una imagen para comenzar';