# App Maranto

Aplicación web progresiva y responsive para consultar la agenda de un
campamento scout. Presenta las actividades por día, bloque horario y unidad:
Manada, Sección Scout, Escultas y Rovers.

La agenda se obtiene de una hoja de Google Sheets mediante una aplicación web
de Google Apps Script. El acceso requiere una cuenta de Google autorizada en la
hoja de cálculo.

## Desarrollo local

```bash
pnpm install
pnpm start
```

La aplicación estará disponible en `http://localhost:4200/`.

## Compilación

```bash
pnpm build
```

## Publicación

Cada cambio enviado a la rama `main` activa el flujo de GitHub Actions y
publica la aplicación en GitHub Pages.
