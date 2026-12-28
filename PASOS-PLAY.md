# DragonShen: lo que falta para publicar

Versión 2.2.0 (código 41). Paquete: `com.bazi.astro`. Estado al 28 dic 2026.

## Ya hecho

- **Prueba interna activa** con la versión 41. Único tester: tú (lista "DragonShen interna").
  Enlace para unirte e instalar (puede tardar hasta 1 hora en aparecer):
  https://play.google.com/apps/internaltest/4701574227885885108
- **Prueba cerrada (Alpha)** armada y sin enviar: 178 países, lista "DragonShen interna" y versión 41.
- Ficha en 6 idiomas con textos e imágenes, categoría Estilo de vida y correo de contacto.
- Capturas de teléfono ordenadas del 1 al 6 en los seis idiomas (guardado, sin enviar a revisión).
- Declaraciones de contenido y clasificación por edad.
- Donativos `donativo_5`, `_10`, `_20`, `_50` a 5, 10, 20 y 50 USD, **activos**.
- Marca: búsqueda rápida en MARCia (IMPI) sin coincidencia exacta de "DragonShen" en la primera página. No sustituye una búsqueda formal.
- Google Drive: proyecto `dragonshen`, API activada, permiso `drive.file` y dos credenciales Android
  (Play y APK). Permiso **publicado (En producción)**: sirve para cualquier cuenta de Google. Puede tardar
  unas horas en aplicarse.

- Revisión en navegador (28 dic): 40 pantallas en los seis idiomas abren sin errores. Se corrigió un
  desborde del Panorama anual en alemán: va en la versión 40 y posteriores, y en la web.
- La Prueba cerrada (Alpha) ya tiene la versión 41, guardada y sin enviar a revisión.
- Antes de instalar desde Play en tu teléfono: la app que tienes se instaló por APK con otra firma, así que
  hay que desinstalarla. **Primero exporta "Mis personas"** (Ajustes → Exportar) o se pierden.

## Te toca a ti, en este orden

### 1. Enviar a revisión (ya sin bloqueos)
Declaración de comerciante guardada el 28 dic (aplica a esta app).
Play Console → Resumen de publicación → "Enviar 20 cambios a revisión".

### 2. Probar en el teléfono
- [ ] Compartir y Calificar
- [x] Los dos PDF (probado 28 dic con la compilación 39: carta 35 páginas, Feng Shui 86; quedan en Documentos)
- [x] Botón para cambiar de persona: ya muestra el nombre (desde la 41; falta verlo en el teléfono)
- [x] Marca de agua de los PDF: ahora dice "DragonShen" (desde la 41)
- [ ] Aviso diario
- [ ] Exportar e importar (modo manual)
- [ ] Conectar Google Drive
- [ ] Donativos
- [ ] Idiomas y voz del diccionario
- [ ] En Ajustes ya no aparece Premium ni el respaldo por correo

### 3. Prueba cerrada con tu lista de testers
Agrega la lista en Prueba cerrada → Alpha → Testers y envía los cambios desde Resumen de publicación.
Si tu cuenta es personal y posterior a noviembre de 2023: 12 personas durante 14 días antes de producción.

## Cuidar la firma

- Copia `android/app/bazi-release.jks` fuera de esta computadora (memoria USB o gestor de contraseñas).
- La contraseña está en `android/keystore.properties` (no se sube a git). Guárdala junto con la copia.
  Sin las dos no puedes subir actualizaciones sin pedir a Google que restablezca la clave.

## Revisar antes de publicar

- En la ficha, "Declaración de recursos de IA" quedó sin marcar: decídela tú.
- Clasificación en Brasil: 14 años (las demás, para todos o 3+).
- El correo de contacto de la ficha es visible para el público.
- Si vas a registrar la marca "DragonShen", pide una búsqueda formal (fonética y por clases).
