<p align="center">
  <a href="https://iadev-shield.netlify.app/#results"><img src="./assets/shield.svg" width="100%" alt="IA DEV Shield · Ciberseguridad gratis para apps creadas con IA. Nueve controles para Node.js antes de publicar."></a>
</p>

<p align="center">
  <a href="https://iadev-shield.netlify.app/#results"><img alt="Probar la demo gratis" src="https://img.shields.io/badge/PROBAR_LA_DEMO-Gratis-1362ED?style=for-the-badge"></a>
  <a href="https://github.com/oscarAi2025/iadev-shield-cli/archive/refs/heads/main.zip"><img alt="Descargar el CLI gratis" src="https://img.shields.io/badge/DESCARGAR_CLI-ZIP-087660?style=for-the-badge"></a>
  <a href="#2--github-action"><img alt="Activar GitHub Action" src="https://img.shields.io/badge/ACTIVAR-GitHub_Action-10294D?style=for-the-badge&logo=github"></a>
</p>

# Ciberseguridad para apps creadas con IA y APIs Node.js

Tu app ya funciona. Vas a enviar el ZIP al cliente. **¿Has comprobado si también le estás enviando tu archivo `.env`?**

IA DEV Shield revisa la entrega y te indica qué corregir. Úsalo con proyectos creados con Cursor, Copilot, Claude Code o cualquier otra herramienta que genere un proyecto Node.js. **Gratis para uso personal y comercial.** El CLI funciona sin cuenta, claves de API ni dependencias externas.

[![Verify Shield](https://github.com/oscarAi2025/iadev-shield-cli/actions/workflows/verify.yml/badge.svg)](https://github.com/oscarAi2025/iadev-shield-cli/actions/workflows/verify.yml) · [English quick start](#1--quick-start--empieza-en-un-minuto) · [Los 9 controles](#3--nine-checks--nueve-controles)

**Free application security checklist for AI-built Node.js apps and APIs.** Check your release folder locally or run the GitHub Action on pull requests. Get nine results with next steps. [Download the CLI](https://github.com/oscarAi2025/iadev-shield-cli/archive/refs/heads/main.zip) · [See a real workflow run](https://github.com/oscarAi2025/iadev-shield-cli/actions/runs/52568179078)

## ¿Qué quieres revisar hoy?

| Tengo… | Qué obtengo | Empieza gratis |
| --- | --- | --- |
| Un **ZIP** para entregar | Informe en el navegador, exportable a PDF y JSON | [**Revisar mi ZIP →**](https://iadev-shield.netlify.app/) |
| Una **app en mi equipo** | Nueve controles en la terminal, sin subir el proyecto | [**Descargar el CLI →**](https://github.com/oscarAi2025/iadev-shield-cli/archive/refs/heads/main.zip) |
| Un **repositorio en GitHub** | Resumen en cada push y pull request | [**Copiar el workflow →**](#2--github-action) |
| Varios **proyectos públicos** | Historial de resúmenes de GitHub Actions con cuenta gratuita | [**Abrir mi panel →**](https://iadev-shield.netlify.app/dashboard) |

## Prueba la diferencia antes de instalar nada

En la [**demo de la app de reservas**](https://iadev-shield.netlify.app/#results), pulsa **ZIP inicial** y después **ZIP corregido**. Los dos archivos pasan por los mismos controles del navegador.

| Entrega de ejemplo | Fallidos | Pendientes | Superados |
| --- | ---: | ---: | ---: |
| ZIP inicial | 2 | 4 | 3 |
| ZIP corregido | 0 | 0 | **9** |

Si aparece `.env`, retíralo del paquete y revisa en privado si compartiste alguna clave. Si falta el comando de pruebas, configúralo y ejecuta las pruebas reales antes de entregar.

> [!IMPORTANT]
> Shield comprueba el empaquetado. El CLI analiza el manifiesto y los nombres en la raíz del proyecto. No inspecciona el contenido de las claves, prueba endpoints ni evalúa el modelo de IA. Nueve resultados favorables no certifican la seguridad de la aplicación.

## 1 · Quick start / Empieza en un minuto

Use Node.js 22+ on Windows, macOS or Linux. Download the ZIP, extract it, open a terminal in the extracted folder and run the self-test. Replace the sample path with a folder that contains your own `package.json`.

Descarga y descomprime el ZIP. Abre una terminal en la carpeta extraída. Ejecuta la autoprueba y sustituye la ruta de ejemplo por la carpeta de tu proyecto. No necesitas instalar dependencias.

```sh
node shield.mjs --self-test
node shield.mjs "../mi-proyecto" --es
```

Windows PowerShell

```powershell
node .\shield.mjs "C:\Proyectos\MiApp" --es
```

English output and a machine-readable report

```sh
node shield.mjs ../my-app
node shield.mjs ../my-app --json > report.json
```

The CLI report is a standalone checklist. For the [web dashboard](https://iadev-shield.netlify.app/dashboard), import a GitHub Actions run list or connect a public repository. For a printable review, [open your original ZIP in Shield](https://iadev-shield.netlify.app/).

El JSON del CLI es un informe independiente. Para generar un PDF abre el ZIP original en Shield. El panel también permite consultar ejecuciones de GitHub Actions.

## 2 · GitHub Action

Save as `.github/workflows/shield.yml` in your Node.js repository. The default mode reports results without blocking delivery for findings. The workflow below reads your repository and adds results to the job summary. Review any GitHub Actions usage costs for your account.

Guarda este archivo en tu repositorio de Node.js. Después de cada cambio, abre **Actions → Shield → Summary**. La herramienta es gratuita. El consumo de minutos depende de tu plan de GitHub.

```yaml
name: Shield
on: [push, pull_request]
permissions:
  contents: read
jobs:
  release-check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
        with:
          persist-credentials: false
      - uses: oscarAi2025/iadev-shield-cli@7931a094040774617faa7d9234a7f66a0478a4a7
        id: shield
        with:
          language: es
          mode: report
```

For English set `language: en`. Outputs are `passed`, `review` and `failed`. Pin an audited commit when embedding the action. The checks run against checked-out files in the workspace root. Results can differ from your local folder or exported ZIP.

| Action mode | CLI | Effect / Efecto |
| --- | --- | --- |
| report | --report-only | Findings shown, no gate / Solo informa |
| fail | default | Block FAIL / Bloquea fallos |
| strict | --strict | Block FAIL and REVIEW / También bloquea pendientes |

Exit codes / Códigos de salida — 0 accepted · 1 blocked by selected policy · 2 invalid input, unreadable file or invalid manifest. A valid root `package.json` of up to 1 MiB is required. Input errors stop the job even in report mode.

## 3 · Nine checks / Nueve controles

| Check | Qué se comprueba |
| --- | --- |
| Environment | Nombres .env y variantes en la raíz, salvo .example, .sample y .template |
| Dependencies | Presencia de node_modules en la raíz |
| Lockfile | Existencia de un único archivo de bloqueo reconocido |
| Tests | Declaración de un comando de pruebas |
| CI | Archivos YAML en .github/workflows |
| Documentation | Presencia de README |
| Package manager | Nombre y versión concreta de npm, pnpm, Yarn o Bun |
| Consistency | Correspondencia entre gestor y bloqueo |
| Runtime | Declaración de versión de Node.js |

**Scope.** The CLI reads the root manifest and checks file names. It does not execute the project, inspect secret values, scan nested packages, run tests or certify an application. A pass only confirms the listed checks. GitHub hosts the CI job and stores its logs according to the repository settings.

**Alcance.** Un resultado favorable solo cubre la lista anterior. No se ejecutan scripts ni se leen valores de archivos .env. Comprueba los resultados, las pruebas reales y la configuración antes de entregar.

## 4 · From checklist to handoff / De la revisión a la entrega

- [Free web review · Revisión gratuita](https://iadev-shield.netlify.app/) — analiza el ZIP en tu navegador y prepara el informe.
- [Client dashboard · Panel gratuito](https://iadev-shield.netlify.app/dashboard) — guarda resúmenes de GitHub Actions.
- [Private consulting · Consultoría con presupuesto previo](https://iadev-shield.netlify.app/#oscar) — revisa con Óscar los hallazgos de una entrega y acuerda cómo validarlos.

**Usage / Uso.** You may download, run and use this version of the CLI and Action free of charge in personal and commercial projects. Puedes descargar y utilizar gratuitamente esta versión del CLI y la Action en proyectos personales y comerciales. IA DEV Investments · Óscar Domínguez.
