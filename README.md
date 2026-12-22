# Nacho Resina

[Ver el catálogo](https://andresdemachine.github.io/nachoresina/)

Sitio estático con catálogo, vista previa local, galería y contacto por WhatsApp.

## Desarrollo

Ejecuta `docker compose up -d` y abre [la página local](http://localhost:8097/).
La versión clara está disponible en [la ruta alternativa](http://localhost:8097/?v=1).

## Publicación

Guarda los cambios de `web/` y los recursos públicos de `assets/` en un commit de `main`.
Ejecuta `git push origin main` y después `./publish.ps1` desde PowerShell.
El script publica el último commit en la raíz de la rama `gh-pages`.
Las fotos cargadas por los visitantes permanecen en su navegador.
