# Plucrypt

A homophonic substitution cipher built on produce PLU codes, the four-digit numbers on fruit and vegetable stickers.

This is a puzzle cipher. Do not protect real secrets with it.

## How It Works

| Plain text | Encoded as | Example |
| --- | --- | --- |
| Letters | Produce whose name starts with that letter | G is 4022, green seedless grapes |
| Spaces | Peppers | 4088, red bell pepper |
| Punctuation | Nuts | 4936, pecans, is a period |
| Nothing | Retailer assigned codes | Padding the decoder skips |

Three ideas do the work:

- **Homophones.** Common letters get many codes. E has 12, Z has 1. The spread tracks English letter frequency, which blunts frequency analysis.
- **Organic twins.** A leading 9 marks organic produce and does not change the meaning. 4011 and 94011 are both B.
- **Nulls.** Retailer assigned codes mean nothing and are scattered at random to hide message length.

Plain codes are four digits starting with 3 or 4. Organic codes are five digits starting with 9. That makes the digit stream self-delimiting, so the output can drop every separator and regroup into blocks of five.

## Usage

One file, no dependencies. Works in Node and the browser.

```js
const PLU = require("./plu-cipher.js");

const secret = PLU.encrypt("Meet me at noon.");
PLU.decrypt(secret); // "MEET ME AT NOON."
```

In a browser, load the file with a script tag and use `window.PLUCipher`.

## Browser Widget

`plucrypt-widget.js` is a drop-in encoder and decoder. It fills any element with the id `plucrypt-tool`, and everything runs in the visitor's browser.

```html
<div id="plucrypt-tool"></div>
<script src="https://cdn.jsdelivr.net/gh/jonblumenfeld/plucrypt@main/plu-cipher.js"></script>
<script src="https://cdn.jsdelivr.net/gh/jonblumenfeld/plucrypt@main/plucrypt-widget.js"></script>
```

To style it yourself, put your own form markup and CSS inside the element, using the same ids the widget creates (`plu-in`, `plu-out`, `plu-encode`, `plu-decode`, `plu-hide`, `plu-status`, `plu-copy`, `plu-swap`). The widget then wires up your markup and leaves your design alone.

For a live site, replace `@main` with a commit hash or tag so a later change to this repo cannot alter your page.

## Options

```js
PLU.encrypt(text, {
  spaces: "peppers",    // or "drop"
  punctuation: "nuts",  // or "drop"
  organicRate: 0.5,     // chance a code gets the 9 prefix
  nullRate: 0.15,       // chance of a null before each symbol
  group: 5,             // digits per block, 0 for one code per token
  strict: true,         // throw on characters the cipher cannot encode
  random: null          // optional function returning a float in [0, 1)
});
```

## Punctuation

| Mark | Nut | Code |
| --- | --- | --- |
| `.` | Pecans, pistachios | 4936, 4939 |
| `,` | Cashews, chestnuts | 3105, 4927 |
| `'` | Almonds | 4924 |
| `?` | Mixed nuts | 4929 |
| `!` | Brazil nuts | 4926 |
| `-` | Pine nuts | 4938 |
| `:` | Macadamia | 3106 |
| `;` | Walnuts | 4943 |
| `"` | Peanuts | 4930 |

## Custom Codebooks

```js
const mine = PLU.createCipher({ letters, spaces, punctuation, nulls });
```

Any table you leave out falls back to the default. A code assigned to two symbols throws on creation.

## Limits

- **Uppercase only.** The cipher has no case, so decrypted text comes back in capitals.
- **No digits.** Spell numbers out. Strict mode throws rather than dropping them silently.
- **No key.** The codebook is the only secret, and this repo is public. Anyone can decode. Build your own tables with `createCipher` if you want a private variant.
- **U is thin.** Only two produce codes start with U, so it repeats more than it should.

## Tests

```
npm test
```

Round trips every option combination across several sample messages.

## Data

Codes were checked against the open [ankane/plu](https://github.com/ankane/plu) dataset. It may lag the live [IFPS database](https://www.ifpsglobal.com/plu-codes-search), so verify before relying on any single code.

## License

[MIT](LICENSE)
