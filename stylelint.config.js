export default {
  extends: ['stylelint-config-standard'],
  rules: {
    'number-max-precision': 6,
    'property-no-vendor-prefix': [true, { ignoreProperties: ['text-size-adjust'] }],
    'value-keyword-case': ['lower', { ignoreProperties: ['--so-font', '--so-mono'] }],
    'no-descending-specificity': null,
    'selector-class-pattern': '^[a-z][a-z0-9-]*$',
    'declaration-block-no-redundant-longhand-properties': null,
    'selector-pseudo-element-no-unknown': [
      true,
      { ignorePseudoElements: ['-webkit-details-marker'] },
    ],
    'color-function-notation': null,
    'alpha-value-notation': 'number',
    'media-feature-range-notation': 'prefix',
  },
};
