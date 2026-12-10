# Deployment

Build and publish the Vite `dist/` directory to a static host.

```sh
npm ci
npm test
npm run validate
```

Configure Node 22.12 or newer, `npm run build` and `dist` as the output directory. Root-relative assets assume the domain root. The canonical URL, sitemap and Open Graph image use `codesbyrohit.dev`. The repository includes Netlify-style redirects and response headers. Configure equivalent headers on another host.

There are no environment variables or backend credentials. The ignored `assets/references` directory is private. Vite blocks it in development and the production build rejects reference material in `public` or JavaScript imports. Check the deployment artifact before publishing. DNS changes, merging and deployment need the owner’s explicit approval.
