# Implementation plan and design decisions

SlipOn starts with what the browser already knows about a document. A date picker is still a date picker. A form still submits. Enhancements must be possible to remove independently of the stylesheet.

## 1. Foundation and distribution

- Assemble plain CSS sources into one named layer. Ship readable and minified files in Git and npm. Keep fonts, icons and the documentation runtime out of the CSS package.
- Put the design decisions in inherited custom properties. Provide Neutral, Cobalt, Grove, Iris, Ember and Sand palettes with system, light and dark modes. Support local previews by changing attributes on a subtree.
- Set rhythm, type scale, inline annotations, landmarks, media, lists, data, controls, validation, disclosure and overlay defaults. Preserve browser handling for metadata, scripting, slots, non-rendering elements and platform widgets.
- Keep tables usable on small screens, avoid global layout primitives on the body, and preserve author styles regardless of stylesheet order. Include print, RTL, contrast, reduced motion and keyboard styles.

## 2. Interaction layer

- Add small optional layout helpers, modifiers and feedback states. Use native details, dialog, popover and input behavior where possible.
- Ship a separate ES module for opt-in interactions. Cover keyboard navigation, sorting, commands, clipboard, notifications and focus restoration. Test both initial and dynamically enhanced markup.

## 3. Documentation and examples

- Build a static, subpath-safe site from shared templates. Use the distributed stylesheet on the site itself. Combine a practical reference, searchable examples, copyable code, install guides and an editable, sandboxed playground.
- Include a before/after comparison that switches the actual stylesheet on the same DOM. Provide a scoped palette editor and inspect interactions in context.
- Demonstrate the defaults with a reading site, a project tracker and a schedule planner. Keep example state local.

## 4. Verification and delivery

- Gate changes with formatting, linting, builds, browser tests and package inspection. Exercise real inputs on narrow and wide viewports in Chromium, Firefox and WebKit. Check keyboard behavior, color pairs, accessibility scans and rendered screenshots.
- Publish the generated documentation from main with GitHub Pages. Keep package publication separate from routine pushes. Verify the public download, CDN path and a clean consumer installation.

See [design research](research.md) for comparisons and review cases.
