# DragonShen: lo que falta para publicar

Versión 2.2.0 (código 42). Paquete: `com.bazi.astro`. Estado al 28 dic 2026.

## Ya hecho

- **Prueba interna activa** con la versión 42 (planes y venta de cartas). Único tester: tú (lista "DragonShen interna").
  Enlace para unirte e instalar (puede tardar hasta 1 hora en aparecer):
  https://play.google.com/apps/internaltest/4701574227885885108
- **Prueba cerrada (Alpha)** enviada a revisión el 28 dic: 178 países y versión 42.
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
- Los 20 cambios (ficha, declaraciones y Alpha con la 42) se enviaron a revisión el 28 dic.
- Planes y cartas programados en la app Android (compilación 42; probados en navegador simulando la app,
  **sin compras reales**). La web sigue cobrando 149 y 10 USD.
- Productos en Play, todos **activos**:
  - `plan_mensual` 6.99 USD al mes (todas las pantallas; PDF aparte).
  - `plan_anual` 49.99 USD al año (todas las pantallas + 1 PDF BaZi y 1 Feng Shui al año).
  - `completo` 99.99 USD una vez (todo, con los PDF de todas las personas).
  - `carta_pdf` 10 USD, `fs_pdf` 10 USD, `paquete_pdf` 17.99 USD, por persona.
- Antes de instalar desde Play en tu teléfono: la app que tienes se instaló por APK con otra firma, así que
  hay que desinstalarla. **Primero exporta "Mis personas"** (Ajustes → Exportar) o se pierden.

## Te toca a ti, en este orden

### 1. Esperar la revisión
Enviada el 28 dic; puede tardar hasta 7 días. Revisa el resultado en Resumen de publicación.
Falta revisar que la ficha y la seguridad de datos mencionen las compras.

### 2. Probar en el teléfono
- [ ] Compartir y Calificar
- [x] Los dos PDF (probado 28 dic con la compilación 39: carta 35 páginas, Feng Shui 86; quedan en Documentos)
- [x] Botón para cambiar de persona: ya muestra el nombre (desde la 41; falta verlo en el teléfono)
- [x] Marca de agua de los PDF: ahora dice "DragonShen" (desde la 41)
- [ ] Aviso diario
- [ ] Exportar e importar (modo manual)
- [ ] Conectar Google Drive
- [ ] Donativos
- [ ] Planes y cartas: comprar, restaurar y volver a descargar. Ya eres tester de licencias (lista
  "DragonShen interna"): antes de confirmar, Google debe decir que es una compra de prueba. Si no lo dice, cancela.
- [ ] Guardar en Google Drive después de comprar una carta (si reinstalas sin respaldo, la carta se pierde)
- [ ] Idiomas y voz del diccionario
- [ ] En Ajustes la tarjeta de planes abre la pantalla de planes; no aparece el respaldo por correo

### 3. Prueba cerrada
Si tu cuenta es personal y posterior a noviembre de 2023: 12 personas durante 14 días antes de producción.

Estado de la compilación (28 dic 2026, noche): el AAB de la versión 43 en
`android/app/build/outputs/bundle/release/app-release.aab` ya incluye la tarjeta de planes nueva y el widget
nuevo. Sin subir a Play y sin commit.

## Cuidar la firma

- Copia `android/app/bazi-release.jks` fuera de esta computadora (memoria USB o gestor de contraseñas).
- La contraseña está en `android/keystore.properties` (no se sube a git). Guárdala junto con la copia.
  Sin las dos no puedes subir actualizaciones sin pedir a Google que restablezca la clave.

## Revisar antes de publicar

- En la ficha, "Declaración de recursos de IA" quedó sin marcar: decídela tú.
- Clasificación en Brasil: 14 años (las demás, para todos o 3+).
- El correo de contacto de la ficha es visible para el público.
- Si vas a registrar la marca "DragonShen", pide una búsqueda formal (fonética y por clases).

## Anuncios (versión gratis) — antes de publicar una versión con anuncios

El código ya está (`www/anuncios.js`) pero usa los códigos de PRUEBA de Google.

1. Crear la cuenta de AdMob y la app Android `com.bazi.astro`; crear un bloque de anuncios tipo banner.
2. Poner el ID de la app en `android/app/src/main/res/values/strings.xml` (`admob_app_id`) y el del bloque en `UNIDAD` de `www/anuncios.js`, con `PRUEBA = false`.
3. En AdMob, crear el mensaje de consentimiento para Europa (Privacidad y mensajes).
4. En Play Console: "Anuncios: sí", actualizar Seguridad de los datos (identificador de publicidad) y la declaración del ID de publicidad.
5. Quitar "sin anuncios" de la ficha en los 6 idiomas.

Estado al 28 dic 2026: pasos 1 y 2 hechos (app "DragonShen" y bloque "Banner principal" en AdMob, códigos reales en la versión 43, compilada y sin subir). Paso 4 hecho y guardado sin enviar a revisión (anuncios, ID de publicidad y seguridad de datos). Paso 3 hecho (mensaje europeo publicado en AdMob para DragonShen, 6 idiomas, con botón de no consentir). Faltan enviar los cambios (junto con la ficha, paso 5, y publicar antes `docs/privacy.html`), y vincular la app de AdMob con su ficha de Play cuando esté publicada.
