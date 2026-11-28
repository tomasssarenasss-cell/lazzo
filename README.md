# Lazzo · prototipo navegable

Prototipo web de **Lazzo**, red de trueque, regalo y ayuda comunitaria entre vecinos de Valparaíso.
Proyecto de título de Diseño Gráfico · Tomás Arenas Román · AIEP Valparaíso.

Se abre desde el navegador del celular (escaneando un QR) y funciona como una app.

## Qué se puede hacer
- Crear una cuenta (nombre, cerro, correo y contraseña), iniciar sesión, o **explorar sin cuenta** como Carmen Gloria.
- Navegar por categorías, buscar y filtrar entre trueque y regalo.
- Ver el mapa del barrio con los objetos, las ferias y los comedores populares.
- Proponer un trueque y chatear (la otra persona responde sola, es una simulación).
- Cerrar el trato y dejar un comentario.
- Publicar un objeto con fotos tomadas con la cámara del celular.
- Ver comedores populares y avisar con qué se puede aportar.

## Mapa
El mapa usa el fondo gris claro de Esri (calles reales de Valparaíso, datos de OpenStreetMap y otros). No pide API key. **Necesita internet**.
Se puede mover por toda la comuna, acercar y alejar, buscar, filtrar, y usar el botón de ubicación para ver dónde estás (el celular pide permiso).
Las ubicaciones de los objetos, ferias y comedores son aproximadas y se editan en `data.js` (`lat`, `lng` y `CERRO_LL`).

> Es un prototipo sin servidor. La cuenta y lo que publica cada persona se guardan **solo en su propio celular** (localStorage).
> Lo que publica una persona no lo ven las demás.

## Publicar en GitHub Pages
1. Crea un repositorio público en GitHub (por ejemplo `lazzo`).
2. Sube **el contenido** de esta carpeta a la raíz del repositorio: `index.html`, `app.js`, `data.js`, `styles.css`, `manifest.webmanifest` y la carpeta `assets/`.
   Desde la web: *Add file → Upload files* y arrastra todo.
3. En el repositorio entra a **Settings → Pages**. En *Source* elige **Deploy from a branch**, rama `main` y carpeta `/ (root)`. Guarda.
4. Espera 1 o 2 minutos. El link queda así: `https://TU-USUARIO.github.io/lazzo/`
5. Genera el QR con ese link.

## Probar en tu computador
```
python3 -m http.server 8000
```
Después abre http://localhost:8000. En computador se ve dentro de un marco de celular.

## Archivos
- `data.js`: objetos, vecinos, ferias, comedores y mensajes de ejemplo. Edítalo para cambiar textos.
- `app.js`: pantallas y navegación.
- `styles.css`: estilos (colores en `:root`).
- `assets/`: fotos, logo, íconos, la tipografía Elms Sans y Leaflet (librería del mapa).

## Cambiar las imágenes de Libros y Juegos
Las imágenes de los libros y juegos de mesa son ilustraciones (`assets/img/*.svg`). Para usar fotos reales, deja la foto en `assets/img/` y cambia la ruta `img` del objeto en `data.js`.
