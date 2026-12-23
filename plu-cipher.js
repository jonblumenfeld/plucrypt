/*!
 * plu-cipher.js
 * A homophonic substitution cipher built on produce PLU codes.
 *
 *   Letters      -> produce whose name starts with that letter (several codes each)
 *   Spaces       -> peppers
 *   Punctuation  -> nuts
 *   Nulls        -> "retailer assigned" codes, which mean nothing and are skipped
 *   Organic      -> any code may carry a leading 9 without changing its meaning
 *
 * Every plain code is four digits starting with 3 or 4, and every organic code
 * is five digits starting with 9, so a digit stream decodes with no separators.
 *
 * This is a puzzle cipher. Do not protect real secrets with it.
 *
 * Works in Node (require / import) and in the browser (window.PLUCipher).
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.PLUCipher = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  // Symbol -> list of PLU codes. Letters come from the PLU cipher codebook.
  var LETTERS = {
    "A": [4131, 4135, 4020, 4017, 3283, 4016, 4080, 4225],
    "B": [4011, 4060],
    "C": [4562, 4070, 4062],
    "D": [4598, 3047, 4862, 4891],
    "E": [3089, 4601, 3090, 4599, 4600, 4081, 4602, 4604, 3395, 3473, 4605, 3324],
    "F": [4265, 4515],
    "G": [4608, 4022],
    "H": [3125, 4928, 4034, 4329, 4625, 4768],
    "I": [4061, 4634, 4142, 4140, 3043, 4436, 4741],
    "J": [4626],
    "K": [4627],
    "L": [3402, 4053, 3097, 4048],
    "M": [4959, 4051, 4085],
    "N": [3276, 3275, 3437, 4378, 4036, 4188, 4035],
    "O": [4655, 4093, 4082, 4663, 4388, 4012, 4013, 4897],
    "P": [4409, 4430],
    "Q": [4447],
    "R": [4738, 4739, 4089, 3041, 4745, 4903],
    "S": [4904, 3139, 4905, 3332, 4090, 4776],
    "T": [4456, 4906, 4907, 4087, 4796, 4064, 4664, 4063, 4811],
    "U": [4459, 4933],
    "V": [4159],
    "W": [4815, 4032],
    "X": [3481],
    "Y": [4727, 4819],
    "Z": [4067]
  };

  // Peppers are spaces.
  var SPACES = [3054, 3055, 3056, 3057, 3058, 3119, 3120, 3121, 3122, 3123, 3124, 3413, 3465, 4065, 4088, 4677, 4678, 4679, 4680, 4681, 4682, 4683, 4684, 4685, 4686, 4687, 4688, 4689, 4690, 4691, 4692, 4693, 4694, 4695, 4696, 4697, 4698, 4699, 4700, 4701, 4702, 4703, 4704, 4705, 4706, 4707, 4708, 4709, 4772];

  // Nuts are punctuation marks.
  var PUNCTUATION = {
    ".": [4936, 4939],
    ",": [3105, 4927],
    "'": [4924],
    "?": [4929],
    "!": [4926],
    "-": [4938],
    ":": [3106],
    ";": [4943],
    "\"": [4930]
  };

  // Retailer assigned codes are nulls: padding that the decoder ignores.
  var NULLS = [3093, 3094, 3126, 3170, 3171, 3172, 3173, 3174, 3175, 3176, 3177, 3178, 3179, 3180, 3181, 3182, 3183, 3184, 3185, 3186, 3187, 3188, 3189, 3190, 3191, 3192, 3193, 3194, 3195, 3196, 3197, 3198, 3199, 3200, 3201, 3202, 3203, 3204, 3205, 3206, 3207, 3208, 3209, 3210, 3211, 3212, 3213, 3214, 3215, 3216, 3217, 3218, 3219, 3220, 3221, 3222, 3223, 3224, 3225, 3226, 3227, 3228, 3229, 3230, 3231, 3232, 3233, 3234, 3235, 3236, 3237, 3238, 3239, 3240, 3241, 3242, 3243, 3244, 3245, 3246, 3247, 3248, 3249, 3250, 3251, 3252, 3253, 3254, 3255, 3256, 3257, 3258, 3259, 3260, 3261, 3262, 3263, 3264, 3265, 3266, 3267, 3268, 3269, 3270, 3288, 3517, 4193, 4194, 4195, 4196, 4197, 4198, 4199, 4200, 4201, 4202, 4203, 4204, 4205, 4206, 4207, 4208, 4209, 4210, 4211, 4212, 4213, 4214, 4215, 4216, 4217, 4219, 4227, 4228, 4237, 4238, 4252, 4253, 4259, 4262, 4264, 4269, 4275, 4276, 4277, 4278, 4296, 4297, 4298, 4301, 4304, 4306, 4313, 4314, 4315, 4316, 4342, 4343, 4344, 4345, 4346, 4347, 4348, 4349, 4350, 4351, 4352, 4353, 4354, 4355, 4356, 4357, 4358, 4359, 4360, 4361, 4362, 4363, 4364, 4365, 4366, 4367, 4368, 4369, 4370, 4371, 4372, 4373, 4374, 4375, 4376, 4379, 4380, 4389, 4390, 4391, 4392, 4393, 4396, 4398, 4404, 4405, 4425, 4426, 4429, 4433, 4443, 4444, 4446, 4457, 4458, 4460, 4461, 4462, 4463, 4464, 4465, 4466, 4467, 4468, 4469, 4471, 4472, 4473, 4474, 4475, 4476, 4477, 4478, 4479, 4480, 4481, 4482, 4483, 4484, 4485, 4486, 4487, 4488, 4489, 4490, 4500, 4501, 4502, 4503, 4504, 4505, 4506, 4507, 4508, 4509, 4510, 4511, 4512, 4513, 4520, 4525, 4526, 4535, 4541, 4549, 4551, 4556, 4557, 4564, 4565, 4569, 4570, 4571, 4577, 4578, 4579, 4580, 4581, 4588, 4591, 4597, 4603, 4610, 4611, 4613, 4620, 4621, 4622, 4623, 4624, 4641, 4642, 4643, 4653, 4654, 4666, 4667, 4668, 4669, 4670, 4676, 4710, 4711, 4712, 4713, 4714, 4715, 4716, 4717, 4718, 4719, 4720, 4721, 4722, 4728, 4729, 4730, 4731, 4732, 4733, 4736, 4737, 4744, 4746, 4748, 4749, 4785, 4786, 4787, 4788, 4789, 4806, 4807, 4808, 4813, 4818, 4820, 4821, 4822, 4823, 4824, 4825, 4826, 4827, 4828, 4829, 4830, 4831, 4832, 4833, 4834, 4835, 4836, 4837, 4838, 4839, 4840, 4841, 4842, 4843, 4844, 4845, 4846, 4847, 4848, 4849, 4850, 4851, 4852, 4853, 4854, 4855, 4856, 4857, 4858, 4859, 4863, 4867, 4870, 4871, 4872, 4873, 4874, 4875, 4876, 4877, 4878, 4879, 4880, 4881, 4882, 4883, 4902, 4909, 4910, 4911, 4912, 4913, 4914, 4915, 4916, 4917, 4918, 4919, 4920, 4921, 4922, 4923, 4925, 4934, 4935, 4937, 4941, 4946, 4947, 4948, 4949, 4950, 4951, 4952, 4953, 4954, 4955, 4956];

  var DEFAULTS = {
    spaces: "peppers",      // "peppers" encodes word breaks, "drop" removes them
    punctuation: "nuts",    // "nuts" encodes marks, "drop" removes them
    organicRate: 0.5,       // chance that a code gets the organic 9 prefix
    nullRate: 0.15,         // chance of a null before each symbol (0 turns nulls off)
    group: 5,               // digits per block in the output, 0 for one code per token
    strict: true,           // throw on characters the cipher cannot encode
    random: null            // optional function returning a float in [0, 1)
  };

  function defaultRandom() {
    var c = typeof globalThis !== "undefined" ? globalThis.crypto : null;
    if (c && c.getRandomValues) {
      var buf = new Uint32Array(1);
      c.getRandomValues(buf);
      return buf[0] / 4294967296;
    }
    return Math.random();
  }

  function buildReverse(tables) {
    var reverse = {};
    Object.keys(tables.symbols).forEach(function (symbol) {
      tables.symbols[symbol].forEach(function (code) {
        if (reverse[code] !== undefined) {
          throw new Error("PLU " + code + " is assigned to more than one symbol");
        }
        reverse[code] = symbol;
      });
    });
    tables.nulls.forEach(function (code) {
      if (reverse[code] !== undefined) {
        throw new Error("PLU " + code + " is both a symbol and a null");
      }
      reverse[code] = null;
    });
    return reverse;
  }

  /**
   * Build a cipher. Pass overrides to swap in your own codebook:
   *   createCipher({ letters: {...}, spaces: [...], punctuation: {...}, nulls: [...] })
   */
  function createCipher(custom) {
    custom = custom || {};
    var letters = custom.letters || LETTERS;
    var spaces = custom.spaces || SPACES;
    var punctuation = custom.punctuation || PUNCTUATION;
    var nulls = custom.nulls || NULLS;

    var symbols = {};
    Object.keys(letters).forEach(function (k) { symbols[k.toUpperCase()] = letters[k].slice(); });
    Object.keys(punctuation).forEach(function (k) { symbols[k] = punctuation[k].slice(); });
    symbols[" "] = spaces.slice();

    var reverse = buildReverse({ symbols: symbols, nulls: nulls });

    function encrypt(text, options) {
      var o = Object.assign({}, DEFAULTS, options || {});
      var rnd = o.random || defaultRandom;
      var queues = {};

      // Each symbol deals its codes like a shuffled deck, so no code repeats
      // until every homophone for that symbol has been used once.
      function draw(key, pool) {
        if (!queues[key] || queues[key].length === 0) {
          var deck = pool.slice();
          for (var i = deck.length - 1; i > 0; i--) {
            var j = Math.floor(rnd() * (i + 1));
            var t = deck[i]; deck[i] = deck[j]; deck[j] = t;
          }
          queues[key] = deck;
        }
        var code = queues[key].pop();
        return rnd() < o.organicRate ? "9" + code : String(code);
      }

      var normalized = String(text)
        .normalize("NFD").replace(/[̀-ͯ]/g, "")
        .replace(/[‘’]/g, "'").replace(/[“”]/g, '"')
        .replace(/[–—]/g, "-")
        .replace(/\s+/g, " ").trim().toUpperCase();

      var out = [];
      for (var n = 0; n < normalized.length; n++) {
        var ch = normalized[n];
        var isLetter = letters[ch] !== undefined;
        var isSpace = ch === " ";
        var isPunct = punctuation[ch] !== undefined;

        if (isSpace && o.spaces === "drop") continue;
        if (isPunct && o.punctuation === "drop") continue;
        if (!isLetter && !isSpace && !isPunct) {
          if (o.strict) {
            throw new Error('Cannot encode "' + ch + '" at position ' + n +
              ". Spell out numbers, or pass { strict: false } to drop it.");
          }
          continue;
        }
        if (nulls.length && rnd() < o.nullRate) out.push(draw("\u0000", nulls));
        out.push(draw(ch, symbols[ch]));
      }
      if (nulls.length && out.length && rnd() < o.nullRate) out.push(draw("\u0000", nulls));

      if (!o.group) return out.join(" ");
      var digits = out.join("");
      var blocks = [];
      for (var k = 0; k < digits.length; k += o.group) blocks.push(digits.slice(k, k + o.group));
      return blocks.join(" ");
    }

    /** Split a cipher string into codes. Whitespace and grouping are ignored. */
    function tokenize(cipher) {
      var digits = String(cipher).replace(/\s+/g, "");
      if (/\D/.test(digits)) throw new Error("Cipher text may contain only digits and whitespace");
      var codes = [];
      var i = 0;
      while (i < digits.length) {
        var organic = digits[i] === "9";
        var len = organic ? 5 : 4;
        var chunk = digits.slice(i, i + len);
        if (chunk.length < len) throw new Error("Cipher text ends mid-code at digit " + i);
        codes.push({ plu: Number(organic ? chunk.slice(1) : chunk), organic: organic });
        i += len;
      }
      return codes;
    }

    function decrypt(cipher) {
      return tokenize(cipher).map(function (c) {
        var symbol = reverse[c.plu];
        if (symbol === undefined) throw new Error("Unknown PLU code " + c.plu);
        return symbol === null ? "" : symbol;
      }).join("");
    }

    return {
      encrypt: encrypt,
      decrypt: decrypt,
      tokenize: tokenize,
      tables: { letters: letters, spaces: spaces, punctuation: punctuation, nulls: nulls }
    };
  }

  var standard = createCipher();
  return {
    encrypt: standard.encrypt,
    decrypt: standard.decrypt,
    tokenize: standard.tokenize,
    tables: standard.tables,
    createCipher: createCipher,
    defaults: DEFAULTS
  };
});
