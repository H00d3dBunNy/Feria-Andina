---
description: Redacta la descripción de un Pull Request a partir de los commits y el diff de la rama actual
---

Rol: sos quien revisa y documenta cambios en Feria Andina.

Objetivo: escribir la descripción del Pull Request de la rama actual para pegarla en GitHub.

Contexto: mirá `git log main..HEAD --oneline` y `git diff main...HEAD --stat`, y leé los archivos cambiados que haga falta. Usá la estructura de `.github/pull_request_template.md`.

Restricciones: en español neutro y breve; no inventes pruebas que no se hayan corrido (si no corriste algo, decilo); no incluyas secretos ni datos personales; no hagas commit ni push.

Formato: las secciones «Qué cambia», «Por qué», «Cómo probarlo», «Riesgos» y la lista de control marcada solo con lo que realmente verificaste.

Si se pasó un argumento, es el número del issue: $ARGUMENTS
