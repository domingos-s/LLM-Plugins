# PropTaxAI
LLM Plugins for Property Tax Professionals

A static, searchable, green-on-black plugin catalog backed by this public GitHub repository.

## Publish the library
In GitHub, go to **Settings → Pages → Build and deployment**, select **Deploy from a branch**, choose **main / (root)**, then Save.

Site URL after deployment: https://domingos-s.github.io/LLM-Plugins/

## Add a plugin
1. Open [plugins/](plugins/).
2. Choose Add file → Upload files. Upload a ZIP package and commit to main.
3. Open or refresh the library. It discovers ZIP files recursively under plugins/ using the public GitHub API; there is no manually maintained index.

Optionally upload a same-named JSON sidecar (e.g. example.zip and example.json) to add name, description, category, version and tags. See [template](templates/metadata-example.json).

## Implementation
- index.html: landing page
- assets/style.css: terminal theme
- assets/catalog.js: live catalog discovery, search, category filtering, package links, cached fallback
- plugins/: downloadable ZIP packages
- templates/: optional metadata template

The public GitHub API is rate-limited; if it is unavailable, the site uses the last successful local catalog when available, or links to the repository. The catalog lists packages but does not install, execute, or validate them. Do not publish client data, secrets, or restricted material.
