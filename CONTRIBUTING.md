# Contributing

Use a current Node.js 24 LTS installation and npm. There are no runtime dependencies.

```sh
npm ci
npx playwright install --with-deps chromium firefox webkit
npm run dev
```

The development server listens on [localhost](http://127.0.0.1:4173/) and rebuilds when inputs change. Refresh to pick up edits. Set `PORT` to choose a different local port. The complete build in `_build/` can be served from a subdirectory.

## Make a change

- Start with a small HTML reproduction. Include the browser, viewport, writing direction, theme and expected interaction in [issue reports](https://github.com/hirusha-adi/slipon.css/issues). Redact private content.
- Change library files in `src/`. The order in [scripts/build.js](scripts/build.js) is part of the cascade. Keep selectors low-specificity, preserve native semantics and avoid global layout assumptions. Use `--so-*` tokens, `.so-*` helpers and `data-so-*` behaviors.
- Add regression cases to [the tests](tests). Fixtures at `/tests/fixtures/` are available on the development server. Check narrow layouts, long content, focus, forced colors, reduced motion, dark and light appearance, native controls and the JavaScript-disabled path.
- For components, edit [the catalog](scripts/catalog.js). The same markup powers previews, snippets and search. Keep optional JavaScript documented in [the API guide](docs/enhancements.md).
- Static pages are assembled in `scripts/site.js`. Browser assets and the three examples are in `site/`. Keep links relative. Add attribution for any new third-party assets to [the credits](docs/credits.md).
- Edit [the shared element catalogue](scripts/example-elements.html) once for all three examples. The build inserts it into each page at the include comment. Keep gallery styles and behavior in `site/examples/elements.css` and `site/examples/elements.js`. The list should remain readable with JavaScript off.

## Before opening a pull request

```sh
npm run format
npm run check
npm run verify:package
git diff --check
```

`npm run check` runs ESLint, Stylelint, formatting checks, the production build and Playwright. For focused work run `npm run build` and then `npx playwright test tests/native.spec.js --project=chromium`. The minified libraries have gzip budgets of 12 KiB for CSS and 6 KiB for JavaScript. Keep both files well below these ceilings.

Commit regenerated `dist/` files with library changes. Leave build output, local configuration, credentials and test traces out of Git. Describe the user-visible behavior and include screenshots for visual changes. Maintainers can follow [the release guide](docs/releasing.md).
