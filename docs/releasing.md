# Releasing SlipOn.css

Pull requests and pushes to `main` run validation. GitHub Pages deploys the documentation from `main`. A version tag creates the downloadable GitHub release. Publishing to npm is a separate maintainer action.

## Prepare the release

1. Choose a new stable version. Update `package.json` and the lockfile with `npm version --no-git-tag-version <version>`. Record changes and migration notes in [the changelog](../CHANGELOG.md). Check pinned installation examples.
2. Run the following from a clean checkout with the Node version used by CI.

   ```sh
   npm ci
   npx playwright install --with-deps chromium firefox webkit
   npm run check
   npm run verify:package
   ```

   The package check packs a real archive, installs it offline in a temporary project, compares the shipped files and minified output, bundles CSS and JavaScript, and imports the JavaScript without a DOM. Review any change to the file list in [the verifier](../scripts/verify-package.js) before expanding it.

3. Commit the version, lockfile, changelog and regenerated `dist/` files together. After validation passes on `main`, tag that exact commit. For version 1.0.0, use `git tag -a v1.0.0 -m "SlipOn.css 1.0.0"` followed by `git push origin v1.0.0`.
4. Inspect [the release](https://github.com/hirusha-adi/slipon.css/releases). Download the tarball, four CSS and JavaScript files and `SHA256SUMS` into an empty folder. Run `sha256sum --check SHA256SUMS` there. On macOS use `shasum -a 256 -c SHA256SUMS`. Resolve any mismatch before publication.

## Publish to npm

**First release.** Confirm the package name is available to the project and sign in with the intended npm account using `npm login`. Check `npm whoami` and `npm config get registry`. From the verified downloads, run `npm publish ./slipon.css-1.0.0.tgz --access public --ignore-scripts` with the actual version. Complete the npm authentication prompt.

**Subsequent releases.** Configure [npm trusted publishing](https://docs.npmjs.com/trusted-publishers/) in the package settings when the next version is ready. Select GitHub Actions, owner `hirusha-adi` and repository `slipon.css`. Enter the release workflow filename including the extension. Match the environment to the publishing job, and enable direct `npm publish`. The first successful OIDC publish must occur within two days of creating this configuration. Use a GitHub-hosted runner with `id-token: write` for the publishing job. No saved npm token is needed.

In [Actions](https://github.com/hirusha-adi/slipon.css/actions), run the release workflow manually from `main`, supplying the existing release tag including its `v` prefix.

## Check the published version

After either publishing path, check the registry and compare the versioned CDN response with the downloaded GitHub asset. Substitute the version just published.

```sh
version=1.0.0
npm view "slipon.css@$version" version dist.integrity
curl -fsSL "https://cdn.jsdelivr.net/npm/slipon.css@$version/dist/slipon.min.css" -o cdn.css
cmp slipon.min.css cdn.css
```

If publication is interrupted, check the registry before retrying. A [published name and version](https://docs.npmjs.com/cli/commands/npm-publish/) cannot be reused. Ship a corrected version if the public package needs a fix.
