# DragonShen: lo que falta para publicar

Archivo a subir: `DragonShen-2.2.0.aab` (versión 2.2.0, código 39). Paquete: `com.bazi.astro`.

## 1. Cuidar la firma (antes que nada)

- Copia `bazi-release.jks` fuera de esta computadora (memoria USB o gestor de contraseñas).
- La contraseña de la firma ya es nueva y está en `android/keystore.properties` (no se sube a git).
  Guárdala en tu gestor de contraseñas junto con la copia del `.jks`: sin las dos no puedes actualizar la app.
  La contraseña anterior sigue visible en el historial de GitHub, pero ya no abre tu archivo.

## 2. Probar en el teléfono

- [ ] Compartir y Calificar
- [ ] Los dos PDF
- [ ] Aviso diario
- [ ] Exportar e importar (modo manual)
- [ ] Idiomas y voz del diccionario
- [ ] En Ajustes ya no aparece Premium ni el respaldo por correo

## 3. Google Cloud (para "Conectar Google Drive")

1. console.cloud.google.com → crear proyecto "DragonShen".
2. APIs y servicios → Biblioteca → activar **Google Drive API**.
3. Pantalla de consentimiento: externa, nombre DragonShen, tu correo, política
   https://universodelaluz-dotcom.github.io/Astrologia/privacy.html, permiso `drive.file`.
4. Credenciales → Crear → ID de cliente de OAuth → **Android**:
   - Paquete: `com.bazi.astro`
   - SHA-1: `AA:B4:09:78:04:81:31:03:89:E6:C4:7D:A2:9A:85:C3:33:37:41:6F`
5. Cuando la app esté en Play, crear **otro** cliente Android con el SHA-1 de
   "Firma de apps de Google Play" (Play Console → Integridad de la app).
6. Publicar la pantalla de consentimiento (pasar de "Prueba" a "Producción").

## 4. Play Console

1. Crear la app (o abrirla si ya existe con `com.bazi.astro`).
2. Subir el `.aab` a **Prueba interna** primero.
3. Productos → Productos de compra única: `donativo_5`, `donativo_10`, `donativo_20`, `donativo_50` (activarlos).
4. Ficha: textos de `store-listing.txt`, imágenes de `play-listing/<idioma>/`, icono `ico 512.png`.
5. Política de privacidad: la dirección de arriba.
6. Seguridad de los datos: respuestas propuestas al final de `store-listing.txt` (revísalas).
7. Contenido: sin anuncios, público 13+, categoría Estilo de vida.
8. Si tu cuenta es personal y posterior a noviembre de 2023: **prueba cerrada con 12 personas durante 14 días**.

## Antes de publicar

Busca "DragonShen" en el registro de marcas del IMPI (o de tu país).
