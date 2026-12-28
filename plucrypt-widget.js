/*!
 * plucrypt-widget.js
 * A drop-in encoder and decoder for the PLU cipher.
 *
 * Load plu-cipher.js first, then this file, after an element with the id
 * "plucrypt-tool". The widget fills that element, or wires up the form
 * already inside it. Everything runs in the browser; nothing the visitor
 * types is sent anywhere.
 */
(function () {
  "use strict";

  var CSS =
    "#plucrypt-tool{border:1px solid currentColor;border-radius:10px;padding:20px;margin:1.5em 0}" +
    "#plucrypt-tool label{display:block;font-weight:600;margin:0 0 6px}" +
    "#plucrypt-tool textarea{width:100%;box-sizing:border-box;min-height:96px;padding:10px;" +
    "font:15px/1.5 ui-monospace,Menlo,Consolas,monospace;border:1px solid currentColor;" +
    "border-radius:6px;background:transparent;color:inherit;resize:vertical}" +
    "#plucrypt-tool .plu-row{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin:12px 0}" +
    "#plucrypt-tool button{font:inherit;font-weight:600;padding:9px 18px;border:1px solid currentColor;" +
    "border-radius:6px;background:transparent;color:inherit;cursor:pointer}" +
    "#plucrypt-tool .plu-primary{background:#1f7a3d;border-color:#1f7a3d;color:#fff}" +
    "#plucrypt-tool .plu-check{display:flex;gap:8px;align-items:center;font-weight:400;margin:0}" +
    "#plucrypt-tool .plu-status{min-height:1.5em;margin:4px 0 12px;font-size:15px}" +
    "#plucrypt-tool .plu-error{color:#b3261e;font-weight:600}";

  var HTML =
    '<label for="plu-in">Your message or produce code</label>' +
    '<textarea id="plu-in" maxlength="2000" placeholder="Meet me at noon."></textarea>' +
    '<div class="plu-row">' +
    '<button type="button" class="plu-primary" id="plu-encode">Encode</button>' +
    '<button type="button" id="plu-decode">Decode</button>' +
    '<label class="plu-check" for="plu-hide"><input type="checkbox" id="plu-hide"> Hide word breaks and add decoys</label>' +
    "</div>" +
    '<div class="plu-status" id="plu-status" role="status" aria-live="polite"></div>' +
    '<label for="plu-out">Result</label>' +
    '<textarea id="plu-out" readonly></textarea>' +
    '<div class="plu-row">' +
    '<button type="button" id="plu-copy">Copy result</button>' +
    '<button type="button" id="plu-swap">Use result as input</button>' +
    "</div>";

  function mount() {
    var box = document.getElementById("plucrypt-tool");
    if (!box || box.getAttribute("data-plucrypt") === "ready") return;

    var cipher = window.PLUCipher;
    if (!cipher) {
      box.textContent = "The encoder could not load. Refresh the page to try again.";
      return;
    }

    // A page may ship its own form markup and styling inside the element.
    // When it does, wire that up and leave the page's design alone.
    if (!box.querySelector("#plu-in")) {
      if (!document.getElementById("plucrypt-style")) {
        var style = document.createElement("style");
        style.id = "plucrypt-style";
        style.textContent = CSS;
        document.head.appendChild(style);
      }
      box.innerHTML = HTML;
    }
    box.setAttribute("data-plucrypt", "ready");

    function el(id) { return document.getElementById(id); }
    var input = el("plu-in");
    var output = el("plu-out");
    var status = el("plu-status");

    function say(text, isError) {
      status.textContent = text;
      status.className = "plu-status" + (isError ? " plu-error" : "");
    }

    el("plu-encode").addEventListener("click", function () {
      var text = input.value.trim();
      if (!text) { say("Type a message first.", true); return; }
      try {
        output.value = el("plu-hide").checked
          ? cipher.encrypt(text)
          : cipher.encrypt(text, { group: 0, nullRate: 0 });
        say("Encoded. Every click picks different codes, so the same message never looks the same twice.");
      } catch (err) {
        var found = /Cannot encode "(.)"/.exec(err.message);
        say(found
          ? 'There is no produce code for "' + found[1] + '". Spell out numbers and stick to letters and basic punctuation.'
          : "That message could not be encoded.", true);
      }
    });

    el("plu-decode").addEventListener("click", function () {
      var text = input.value.trim();
      if (!text) { say("Paste a produce code first.", true); return; }
      try {
        var plain = cipher.decrypt(text);
        if (!plain) { say("Those codes are all decoys. There is no message in there.", true); return; }
        output.value = plain;
        say("Decoded. The cipher has no lowercase, so everything comes back in capitals.");
      } catch (err) {
        say("That is not a valid produce code message. Codes are digits only, like 4011 or 94011.", true);
      }
    });

    el("plu-copy").addEventListener("click", function () {
      if (!output.value) { say("Nothing to copy yet.", true); return; }
      function manual() { output.select(); say("Press Ctrl or Cmd + C to copy."); }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(output.value).then(function () { say("Copied."); }, manual);
      } else {
        manual();
      }
    });

    el("plu-swap").addEventListener("click", function () {
      if (!output.value) { say("Nothing to move yet.", true); return; }
      input.value = output.value;
      output.value = "";
      say("Moved. Now try Decode or Encode.");
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount);
  mount();
})();
