# Design notes for SlipOn.css

The hardest part of styling an unknown page is deciding how much to assume. A narrow column makes an essay easy to read. The same constraint can make an invoice hard to scan. These notes record the trade-offs behind SlipOn’s defaults and give contributors concrete cases to check when changing them.

## Where classless styles meet existing sites

The observations below refer to the linked builds. Each choice serves a particular kind of page.

| Framework                                                                       | Default and trade-off                                                                                                                       | Guidance for SlipOn                                                                                             |
| ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| [Water.css 2.1.1](https://cdn.jsdelivr.net/npm/water.css@2.1.1/out/water.css)   | An 800px body cap keeps prose readable but limits room for columns on larger displays.                                                      | Make the reading width easy to change in CSS. Check a long article and a wide report.                           |
| [Simple.css 2.3.0](https://cdn.jsdelivr.net/npm/simpledotcss@2.3.0/simple.css)  | A three-column body grid centers direct children and lets the header span the page. New siblings inherit placement rules.                   | Leave the body’s layout mode alone. A site should be able to add a sidebar without undoing grid placement.      |
| [Pico 2.1.1 classless](https://picocss.com/docs/classless)                      | Direct children of the body become semantic containers. The documented way to change the root for an app wrapper involves recompiling Sass. | Test both a bare document and the same content inside an app root. Keep customization available in the browser. |
| [new.css 1.1.3](https://cdn.jsdelivr.net/npm/@exampledev/new.css@1.1.3/new.css) | Hiding horizontal overflow on the body keeps the viewport tidy but can clip wide descendants.                                               | Contain scrolling at the code sample or data table. Check that the last column remains reachable.               |
| [Classless.css 1.1](https://classless.de/classless.css)                         | Below 70rem, the stylesheet hides every aside inside main. That works for optional margin notes but can remove a whole filter panel.        | Keep semantic content reachable at every width. Let the site decide what can collapse.                          |

## Lessons from component libraries

- **Color and depth.** [shadcn/ui](https://ui.shadcn.com/docs/theming) names colors by purpose. [Geist](https://vercel.com/geist/colors) separates interactive surfaces, borders and text. Pair each action fill with its foreground and check the pair again on hover. Give adjacent rows a single shared divider to avoid dark seams.
- **Theme previews.** [Radix Themes](https://www.radix-ui.com/themes/docs/theme/overview) shows how a small set of controls affects an entire interface. Switch palettes on a populated form so the effect on field edges, labels and active controls is immediately visible.
- **Motion.** [Kobra](https://kobra.systems/) demonstrates commands and notifications in context. [Magic UI](https://magicui.design/docs/components/animated-list) uses timing to draw attention to new items. Follow [Carbon’s guidance](https://www.carbondesignsystem.com/building-blocks/foundations/motion/overview) on frequent interactions. Keep feedback brief and make the final state legible with motion disabled.
- **Comparison.** [Aceternity’s Compare](https://ui.aceternity.com/components/compare) makes a visual change easy to inspect. For a stylesheet, use the same live HTML in both states. A visitor should be able to verify that only styling changed.
- **Behavior.** [Base UI](https://base-ui.com/react/handbook/styling) exposes states to CSS. [React Aria](https://react-aria.adobe.com/Tabs) lets readers try tab orientation and keyboard activation. Style native states first. For enhanced widgets, keep the visible selection synchronized with the accessible state.

## Review checks

1. Load a site’s own unlayered button rule before SlipOn. It should still win against normal framework declarations through the [cascade layer order](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@layer).
2. Try keyboard navigation with [forced colors](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/forced-colors). Focus needs an outline or another indicator that survives the removal of box shadows.
3. Check [tab navigation](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/) with arrow keys. Open a [modal dialog](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/), cycle through its controls, press Escape and confirm where focus returns.
4. Disable JavaScript and reload a semantic page. Submit a form, open a disclosure and read the final line of a long code block on a phone-sized viewport.
