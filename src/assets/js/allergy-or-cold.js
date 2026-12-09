/* «¿Alergia o resfriado?» (/alergia-o-resfriado, /en/allergy-or-cold,
   /ja/kafunsho-kaze). The questions and every result are already in the
   page; this adds up the answers, shows one result and lists the answers that
   decided it. No request, no storage, no analytics. Without JavaScript the
   form stays hidden and the comparison table below it does the job. */
(function () {
  var dataEl = document.getElementById("aoc-data");
  var form = document.getElementById("aoc-form");
  if (!dataEl || !form) return;
  var D = JSON.parse(dataEl.textContent);
  var result = document.getElementById("aoc-result");
  var missing = document.getElementById("aoc-missing");
  var whyBox = result.querySelector("[data-why]");
  var whyList = document.getElementById("aoc-why");
  var noJs = document.getElementById("aoc-nojs");
  if (noJs) noJs.hidden = true;
  form.hidden = false;

  function each(list, fn) { Array.prototype.forEach.call(list, fn); }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var allergy = 0, cold = 0, flags = {}, whyA = [], whyC = [], firstEmpty = null;

    D.questions.forEach(function (q) {
      var picked = form.querySelector('input[name="' + q.id + '"]:checked');
      if (!picked) {
        if (!firstEmpty) firstEmpty = form.querySelector('input[name="' + q.id + '"]');
        return;
      }
      q.options.forEach(function (o) {
        if (o.v !== picked.value) return;
        var a = o.a || 0, c = o.c || 0;
        allergy += a;
        cold += c;
        if (o.flag) flags[o.flag] = true;
        if (o.why) (a >= c ? whyA : whyC).push(o.why);
      });
    });

    if (firstEmpty) {
      missing.hidden = false;
      firstEmpty.focus();
      return;
    }
    missing.hidden = true;

    var d = allergy - cold;
    var key = d >= D.allergyAt ? "allergy" : d <= D.coldAt ? "cold" : "mixed";
    each(result.querySelectorAll("[data-result]"), function (el) { el.hidden = el.getAttribute("data-result") !== key; });
    each(result.querySelectorAll("[data-flag]"), function (el) { el.hidden = !flags[el.getAttribute("data-flag")]; });

    var why = key === "allergy" ? whyA : key === "cold" ? whyC : whyA.concat(whyC);
    whyList.textContent = "";
    why.forEach(function (w) {
      var li = document.createElement("li");
      li.textContent = w;
      whyList.appendChild(li);
    });
    whyBox.hidden = why.length === 0;

    result.hidden = false;
    result.focus();
  });

  document.getElementById("aoc-again").addEventListener("click", function () {
    form.reset();
    result.hidden = true;
    missing.hidden = true;
    var first = form.querySelector("input");
    if (first) first.focus();
  });
})();
