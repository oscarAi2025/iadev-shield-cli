<p align="center">
  <a href="https://shield.iadevinvestiments.com/#results"><img src="./assets/shield.svg" width="100%" alt="IA DEV Shield · Ciberseguridad gratis para apps creadas con IA. Revisión de entregas Node.js antes de publicar."></a>
</p>

<p align="center">
  <a href="https://shield.iadevinvestiments.com/#results"><img alt="Probar la demo gratis" src="https://img.shields.io/badge/PROBAR_LA_DEMO-Gratis-1362ED?style=for-the-badge"></a>
  <a href="https://github.com/oscarAi2025/iadev-shield-cli/archive/refs/heads/main.zip"><img alt="Descargar el CLI gratis" src="https://img.shields.io/badge/DESCARGAR_CLI-ZIP-087660?style=for-the-badge"></a>
  <a href="#2--github-action"><img alt="Activar GitHub Action" src="https://img.shields.io/badge/ACTIVAR-GitHub_Action-10294D?style=for-the-badge&logo=github"></a>
</p>

# IA DEV Shield · Ciberseguridad para apps creadas con IA y APIs Node.js

**¿Le entregarías a tu cliente el archivo `.env` con tus claves?** Antes de enviar el ZIP, comprueba qué va dentro. Shield señala el problema y te dice qué corregir.

**Free Node.js security checklist for AI-built apps and APIs.** Catch accidental `.env` files, embedded npm credentials and risky dependency sources before a release. Run 12 checks locally or in GitHub Actions. No sign-up, telemetry or external dependencies.

[**Probar la demo / Try the demo**](https://shield.iadevinvestiments.com/?utm_source=github&utm_medium=readme&utm_campaign=shield#results) · [**Descargar ZIP / Download CLI**](https://github.com/oscarAi2025/iadev-shield-cli/archive/refs/heads/main.zip) · [**GitHub Marketplace**](https://github.com/marketplace/actions/ia-dev-shield)

**La prueba de los dos ZIP.** Abre la demo y pulsa **ZIP inicial**. Verás dos fallos, cuatro puntos pendientes y tres superados. Pulsa **ZIP corregido** para ver los nueve controles web superados. Prueba después tu propio proyecto en local, sin enviarnos el código.

¿Te ha servido? [**Deja una ⭐ en GitHub**](https://github.com/oscarAi2025/iadev-shield-cli) con el botón **Star**. La descarga es gratuita para uso personal y comercial, también sin estrella.

[![Verify Shield](https://github.com/oscarAi2025/iadev-shield-cli/actions/workflows/verify.yml/badge.svg)](https://github.com/oscarAi2025/iadev-shield-cli/actions/workflows/verify.yml) · [English quick start](#1--quick-start--empieza-en-un-minuto) · [Los 12 controles del CLI](#3--twelve-checks--doce-controles) · [Ver ejecuciones reales](https://github.com/oscarAi2025/iadev-shield-cli/actions/workflows/verify.yml)

[**Ver cursos de ciberseguridad en IA desde 29 USD ↗**](https://www.iadevinvestiments.com/master-ciberseguridad-inteligencia-artificial/?utm_source=github&utm_medium=readme&utm_campaign=shield_academy&utm_content=cli_top#rutas) · [**Pedir presupuesto a Óscar para mi app ↗**](https://shield.iadevinvestiments.com/?utm_source=github&utm_medium=readme&utm_campaign=shield_consultoria&utm_content=cli_top#oscar)

## ¿Qué quieres revisar hoy?

| Tengo… | Qué obtengo | Empieza gratis |
| --- | --- | --- |
| Un **ZIP** para entregar | Informe en el navegador, exportable a PDF y JSON | [**Revisar mi ZIP →**](https://shield.iadevinvestiments.com/) |
| Una **app en mi equipo** | Doce controles en la terminal, sin subir el proyecto | [**Descargar el CLI →**](https://github.com/oscarAi2025/iadev-shield-cli/archive/refs/heads/main.zip) |
| Un **repositorio en GitHub** | Resumen en cada push y pull request | [**Copiar el workflow →**](#2--github-action) |
| Varios **proyectos públicos** | Historial de resúmenes de GitHub Actions con cuenta gratuita | [**Abrir mi panel →**](https://shield.iadevinvestiments.com/dashboard) |

## Así se lee un resultado del CLI

Ejemplo de un proyecto de Node.js con un archivo de entorno en la raíz, creado con Cursor, Claude Code, Copilot o cualquier otro editor.

```text
- FAIL | Archivos de entorno — Excluye los archivos .env locales de la entrega.
```

Retira el archivo del paquete y vuelve a comprobarlo. Si compartiste una clave, revócala y sustitúyela. No pegues credenciales ni código privado en las incidencias de GitHub.

> [!IMPORTANT]
> El navegador aplica 9 controles al ZIP. El CLI y la Action añaden 3 comprobaciones locales sobre dependencias, credenciales del registro y exclusiones de Git. No hacen peticiones a tu API ni buscan CVE. Un informe favorable no certifica la seguridad de la aplicación.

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

The CLI report is a standalone checklist. For the [web dashboard](https://shield.iadevinvestiments.com/dashboard), import a GitHub Actions run list or connect a public repository. For a printable review, [open your original ZIP in Shield](https://shield.iadevinvestiments.com/).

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
      - uses: oscarAi2025/iadev-shield-cli@e8fe6467a046b8c0713b87470cb8f72f8f266bb1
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

## 3 · Twelve checks / Doce controles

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
| Dependency sources | Referencias de dependencias que requieren revisión manual |
| Registry credentials | Indicios de credenciales incrustadas en la configuración del registro |
| Secret hygiene | Exclusiones de archivos de entorno y nombres de claves privadas en la raíz |

**Scope.** The CLI reads the root manifest, file names and local .npmrc and .gitignore settings. It does not execute the project, print credentials, scan nested packages, run tests or certify an application. A pass only confirms the listed checks. GitHub hosts the CI job and stores its logs according to the repository settings.

**Alcance.** Un resultado favorable solo cubre la lista anterior. El CLI revisa también .npmrc y .gitignore en la raíz. No se ejecutan scripts ni se leen valores de archivos .env. Comprueba los resultados, las pruebas reales y la configuración antes de entregar.

## 4 · ¿Qué haces después del informe?

**Shield sigue siendo gratis.** Si quieres aprender con casos prácticos o revisar una entrega con ayuda, elige la opción que encaje contigo.

| Objetivo | Qué vas a trabajar | Siguiente paso |
| --- | --- | --- |
| Aprender a protegerte | Reconoce suplantaciones y prepara un protocolo familiar. | [Curso Personal · 29 USD](https://www.iadevinvestiments.com/master-ciberseguridad-inteligencia-artificial/?utm_source=github&utm_medium=readme&utm_campaign=shield_academy&utm_content=cli_personal#rutas) |
| Formar a tu equipo | Decide qué datos compartir con la IA y quién autoriza cada operación. | [Curso Empresa · 99 USD por persona](https://www.iadevinvestiments.com/master-ciberseguridad-inteligencia-artificial/?utm_source=github&utm_medium=readme&utm_campaign=shield_academy&utm_content=cli_empresa#rutas) |
| Aprender a auditar sistemas de IA | Completa 21 prácticas y documenta un proyecto de auditoría. | [Ver el máster · 150 USD](https://www.iadevinvestiments.com/master-ciberseguridad-inteligencia-artificial/?utm_source=github&utm_medium=readme&utm_campaign=shield_academy&utm_content=cli_master#rutas) |

Formación online en español · Pago único · IA DEV Academy

**¿Vas a entregar una app a un cliente?** En una sesión privada con Óscar Domínguez, revisa qué corregir primero y cómo validar cada cambio. Indica el tipo de proyecto y tu fecha de entrega. Evita compartir código privado o credenciales.

[**Pedir presupuesto por WhatsApp o correo →**](https://shield.iadevinvestiments.com/?utm_source=github&utm_medium=readme&utm_campaign=shield_consultoria&utm_content=cli_review#oscar) · [Seguir con Shield gratis](https://shield.iadevinvestiments.com/#descargas)

- [Free web review · Revisión gratuita](https://shield.iadevinvestiments.com/) — analiza el ZIP en tu navegador y prepara el informe.
- [Client dashboard · Panel gratuito](https://shield.iadevinvestiments.com/dashboard) — guarda resúmenes de GitHub Actions.

**Usage / Uso.** You may download, run and use this version of the CLI and Action free of charge in personal and commercial projects. Puedes descargar y utilizar gratuitamente esta versión del CLI y la Action en proyectos personales y comerciales. IA DEV Investments · Óscar Domínguez.
