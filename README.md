# Hossein Eyvazi — Personal Resume & Research Portfolio

Bilingual (English / Persian) personal portfolio and academic CV site built with React, TypeScript, Tailwind CSS, and a lightweight, mobile-friendly Three.js spatial clustering centerpiece.

## Deploy to `HosseinEyvazi.github.io`

1. Create a public GitHub repository named **`HosseinEyvazi.github.io`**.
2. Push this project to the `main` branch:
   ```bash
   git init
   git add .
   git commit -m "Initial portfolio release"
   git branch -M main
   git remote add origin https://github.com/HosseinEyvazi/HosseinEyvazi.github.io.git
   git push -u origin main
   ```
3. In GitHub, open **Settings → Pages → Build and deployment → Source** and select **GitHub Actions**.
4. The workflow in `.github/workflows/deploy.yml` builds and publishes the site automatically to `https://HosseinEyvazi.github.io`.

## Local Development

```bash
npm install
npm run dev
npm run build
```
