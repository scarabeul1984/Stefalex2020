(function () {
  "use strict";
  var config = window.siteConfig || {};
  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function esc(v) {
    return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function setText(id, value) { var el = document.getElementById(id); if (el && value) el.textContent = value; }

  /* ---------- Conținut din config.js (datele firmei rămân editabile) ---------- */
  function populate() {
    if (config.brand && config.brand.pageTitle) document.title = config.brand.pageTitle;
    if (config.services) {
      setText("servicesIntro", config.services.intro);
      setText("servicesNote", config.services.note);
      var list = $("#servicesList");
      if (list && config.services.items) {
        list.innerHTML = config.services.items.map(function (item, i) {
          var details = (item.details || []).map(function (d) { return "<li>" + esc(d) + "</li>"; }).join("");
          return '<article class="service-card reveal" data-no="' + String(i + 1).padStart(2, "0") + '">' +
            "<h3>" + esc(item.title) + "</h3><p>" + esc(item.description) + "</p>" +
            (details ? "<details><summary>Ce include lucrarea</summary><ul>" + details + "</ul></details>" : "") +
            '<p class="service-price">' + esc(item.price) + "</p></article>";
        }).join("");
      }
    }
    if (config.benefits) {
      setText("benefitsIntro", config.benefits.intro);
      var benefits = $("#benefitsList");
      if (benefits && config.benefits.items) {
        benefits.innerHTML = config.benefits.items.map(function (item) {
          return '<article class="benefit-card reveal"><span class="benefit-icon" aria-hidden="true">' + esc(item.icon || "◆") +
            "</span><h3>" + esc(item.title) + "</h3><p>" + esc(item.description) + "</p></article>";
        }).join("");
      }
    }
    if (config.testimonials) {
      setText("testimonialsIntro", config.testimonials.intro);
      var testimonials = $("#testimonialsList");
      if (testimonials && config.testimonials.items) {
        testimonials.innerHTML = config.testimonials.items.map(function (item) {
          return '<article class="testimonial"><p>' + esc(item.text) + "</p><footer><strong>" +
            esc(item.name) + "</strong><span>" + esc(item.location) + "</span></footer></article>";
        }).join("");
      }
    }
    if (config.faq) {
      setText("faqIntro", config.faq.intro);
      var faq = $("#faqList");
      if (faq && config.faq.items) {
        faq.innerHTML = config.faq.items.map(function (item) {
          return '<details class="faq-item"><summary>' + esc(item.question) + "</summary><p>" + esc(item.answer) + "</p></details>";
        }).join("");
      }
    }
    if (config.pricing) {
      setText("pricingNote", config.pricing.note);
      var pricing = $("#pricingList");
      if (pricing && config.pricing.items) {
        pricing.innerHTML = config.pricing.items.map(function (item) {
          return "<li><span>" + esc(item.label) + "</span><strong>" + esc(item.value) + "</strong></li>";
        }).join("");
      }
    }
    if (config.contact) {
      setText("contactIntro", config.contact.intro);
      setText("contactPhone", config.contact.phoneLabel);
      setText("contactEmail", config.contact.email);
      setText("contactArea", config.contact.area);
      var map = $("#contactMap");
      if (map && config.contact.googleMapsEmbedUrl) map.src = config.contact.googleMapsEmbedUrl;
    }
    var form = $("#contactForm");
    if (form && config.formspree && config.formspree.endpoint) form.action = config.formspree.endpoint;
    setText("footerYear", String(new Date().getFullYear()));
  }

  /* ---------- Navigare ca o plimbare ---------- */
  function goTo(selector) {
    var target = $(selector);
    if (!target) return;
    var dialog = $("#mapDialog");
    if (dialog && dialog.open) dialog.close();
    var menu = $("#mobileMenu");
    if (menu) { menu.hidden = true; $("#menuButton").setAttribute("aria-expanded", "false"); }
    if (reducedMotion) { target.scrollIntoView(); history.replaceState(null, "", selector); return; }
    var overlay = $("#doorTransition");
    var label = target.getAttribute("data-room") || "Camera următoare";
    $("#transitionText").textContent = label;
    overlay.classList.add("active");
    requestAnimationFrame(function () { overlay.classList.add("closed"); });
    setTimeout(function () {
      target.scrollIntoView({ behavior: "auto", block: "start" });
      history.replaceState(null, "", selector);
      setTimeout(function () {
        overlay.classList.remove("closed");
        setTimeout(function () { overlay.classList.remove("active"); }, 460);
      }, 180);
    }, 460);
  }
  function bindNavigation() {
    $$("[data-go]").forEach(function (el) {
      el.addEventListener("click", function () { goTo(el.getAttribute("data-go")); });
    });
    var dialog = $("#mapDialog");
    $$("[data-open-map]").forEach(function (el) {
      el.addEventListener("click", function () {
        var menu = $("#mobileMenu"); if (menu) menu.hidden = true;
        if (dialog && typeof dialog.showModal === "function") dialog.showModal();
      });
    });
    $$("[data-close-map]").forEach(function (el) {
      el.addEventListener("click", function () { if (dialog) dialog.close(); });
    });
    if (dialog) dialog.addEventListener("click", function (e) { if (e.target === dialog) dialog.close(); });
    var menuButton = $("#menuButton"), menu = $("#mobileMenu");
    if (menuButton && menu) {
      menuButton.addEventListener("click", function () {
        var open = menu.hidden;
        menu.hidden = !open;
        menuButton.setAttribute("aria-expanded", String(open));
      });
      $$("a", menu).forEach(function (a) {
        a.addEventListener("click", function () { menu.hidden = true; menuButton.setAttribute("aria-expanded", "false"); });
      });
    }
  }

  function bindMotion() {
    var progress = $("#scrollProgress");
    function onScroll() {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      if (progress) progress.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + "%";
    }
    window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

    if ("IntersectionObserver" in window && !reducedMotion) {
      var revealObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) { entry.target.classList.add("visible"); revealObserver.unobserve(entry.target); }
        });
      }, { threshold: 0.12 });
      $$(".reveal").forEach(function (el) { revealObserver.observe(el); });
    } else {
      $$(".reveal").forEach(function (el) { el.classList.add("visible"); });
    }

    var indicator = $("#roomIndicator");
    if ("IntersectionObserver" in window && indicator) {
      var roomObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) indicator.textContent = entry.target.getAttribute("data-room") || "";
        });
      }, { rootMargin: "-42% 0px -48% 0px" });
      $$("[data-room]").forEach(function (el) { roomObserver.observe(el); });
    }

    var hall = $("#hallScene");
    if (hall && !reducedMotion && window.matchMedia("(pointer:fine)").matches) {
      hall.addEventListener("mousemove", function (e) {
        var r = hall.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        var copy = $(".hall-copy", hall), floor = $(".hall-floor", hall);
        if (copy) copy.style.transform = "translate(" + x * -12 + "px," + y * -7 + "px)";
        if (floor) floor.style.backgroundPosition = (x * 26) + "px 0";
      });
      hall.addEventListener("mouseleave", function () {
        var copy = $(".hall-copy", hall); if (copy) copy.style.transform = "";
      });
    }
  }

  /* ---------- Galeria Modelelor ---------- */
  var WOODS = [
    { id: "stejar", name: "Stejar natural", base: "#b98a58", light: "#e2c08d", dark: "#7c4f2a", note: "cald, luminos și ușor de asortat cu aproape orice mobilier" },
    { id: "fumuriu", name: "Stejar fumuriu", base: "#77563c", light: "#a37c55", dark: "#46301f", note: "profund și elegant, ascunde mai bine praful dintre curățenii" },
    { id: "nuc", name: "Nuc american", base: "#68452f", light: "#96684a", dark: "#3c2719", note: "contrast bogat, ideal pentru spații cu lumină naturală bună" },
    { id: "nordic", name: "Alb nordic", base: "#d9c7a9", light: "#f0e3cb", dark: "#a98f6d", note: "mărește vizual camera și dă senzația de aer și curățenie" },
    { id: "cires", name: "Cireș cald", base: "#9a5a3c", light: "#c07f57", dark: "#5f3420", note: "ton roșiatic, primitor, frumos în lumina de seară" }
  ];
  var PATTERNS = [
    { id: "drept", name: "Montaj drept", advice: "Clasic și liniștit. Direcția plăcilor poate lungi vizual camera dacă le orientăm spre fereastră sau spre lungimea spațiului." },
    { id: "herringbone", name: "Herringbone", advice: "Modelul-vedetă. Cere trasarea axelor, simetrie perfectă și lipire integrală pentru stabilitate și confort acustic." },
    { id: "chevron", name: "Chevron", advice: "Vârfurile în V dau ritm și direcție. Arată spectaculos în holuri și livinguri lungi, dar cere tăieturi foarte precise." },
    { id: "mozaic", name: "Mozaic", advice: "Textură bogată, cu aer de casă veche restaurată. Excelent pentru a reda farmecul parchetului original." },
    { id: "versailles", name: "Versailles", advice: "Panouri geometrice cu aer de palat. Potrivit pentru spații generoase, unde podeaua trebuie să fie o piesă de artă." }
  ];
  var labState = { wood: WOODS[0], pattern: PATTERNS[1] };

  function shade(hex, amt) {
    var n = parseInt(hex.slice(1), 16);
    var r = Math.max(0, Math.min(255, (n >> 16) + amt));
    var g = Math.max(0, Math.min(255, ((n >> 8) & 255) + amt));
    var b = Math.max(0, Math.min(255, (n & 255) + amt));
    return "#" + ((r << 16) | (g << 8) | b).toString(16).padStart(6, "0");
  }
  function plank(x, y, w, h, fill, rotate) {
    var grain = "";
    for (var i = 1; i <= 3; i++) {
      var gy = y + (h / 4) * i;
      grain += '<path d="M' + (x + 4) + " " + gy + " q " + (w / 3) + " " + (i % 2 ? 3 : -3) + " " + (w - 8) + ' 0" stroke="rgba(43,26,14,.18)" fill="none" stroke-width="1.4"/>';
    }
    var inner = '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + fill + '" stroke="rgba(35,20,10,.65)" stroke-width="2.4"/>' + grain;
    return rotate ? '<g transform="rotate(' + rotate + " " + (x + w / 2) + " " + (y + h / 2) + ')">' + inner + "</g>" : inner;
  }
  function patternSvg(wood, patternId) {
    var W = patternId === "herringbone" ? 764 : patternId === "drept" ? 900 : 720, H = patternId === "herringbone" ? 679 : 720, s = '<rect width="' + W + '" height="' + H + '" fill="' + wood.dark + '"/>';
    var tones = [wood.base, shade(wood.base, 14), shade(wood.base, -13), wood.light, shade(wood.base, 7)];
    var k = 0;
    function tone() { return tones[(k++) % tones.length]; }
    var x, y;
    if (patternId === "drept") {
      for (y = 0; y < H; y += 72) {
        var offset = ((y / 72) % 2) * -150;
        for (x = offset; x < W; x += 300) s += plank(x, y, 300, 72, tone());
      }
    } else if (patternId === "herringbone") {
      var dx = 180 / Math.SQRT2, dy = 120 / Math.SQRT2, off = 60 / Math.SQRT2;
      for (var i = -2; i < 10; i++) {
        for (var j = -2; j < 12; j++) {
          var cx = i * dx, cy = j * dy + (Math.abs(i) % 2 ? off : 0);
          s += plank(cx - 90, cy - 30, 180, 60, tone(), i % 2 === 0 ? 45 : -45);
        }
      }
    } else if (patternId === "chevron") {
      for (y = 0; y < H; y += 72) {
        for (x = -90; x < W + 90; x += 180) {
          s += '<polygon points="' + x + "," + (y + 72) + " " + (x + 90) + "," + y + " " + (x + 180) + "," + (y + 72) + " " + (x + 180) + "," + (y + 108) + " " + (x + 90) + "," + (y + 36) + " " + x + "," + (y + 108) + '" fill="' + tone() + '" stroke="rgba(35,20,10,.65)" stroke-width="2.4"/>';
        }
      }
    } else if (patternId === "mozaic") {
      for (y = 0; y < H; y += 90) {
        for (x = 0; x < W; x += 90) {
          s += '<rect x="' + x + '" y="' + y + '" width="90" height="90" fill="' + wood.dark + '"/>';
          for (var j = 0; j < 5; j++) s += plank(x + 5, y + 5 + j * 16, 80, 15, tone());
        }
      }
    } else {
      for (y = 0; y < H; y += 240) {
        for (x = 0; x < W; x += 240) {
          s += '<rect x="' + x + '" y="' + y + '" width="240" height="240" fill="' + tone() + '" stroke="rgba(35,20,10,.75)" stroke-width="5"/>';
          s += '<rect x="' + (x + 28) + '" y="' + (y + 28) + '" width="184" height="184" fill="none" stroke="' + wood.dark + '" stroke-width="12"/>';
          s += '<polygon points="' + (x + 120) + "," + (y + 42) + " " + (x + 198) + "," + (y + 120) + " " + (x + 120) + "," + (y + 198) + " " + (x + 42) + "," + (y + 120) + '" fill="' + tone() + '" stroke="rgba(35,20,10,.65)" stroke-width="3"/>';
          s += '<polygon points="' + (x + 120) + "," + (y + 78) + " " + (x + 162) + "," + (y + 120) + " " + (x + 120) + "," + (y + 162) + " " + (x + 78) + "," + (y + 120) + '" fill="' + wood.light + '" stroke="rgba(35,20,10,.55)" stroke-width="3"/>';
        }
      }
    }
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + " " + H + '">' + s + "</svg>";
    return "url(\"data:image/svg+xml," + encodeURIComponent(svg) + "\")";
  }
  function renderLab() {
    var floor = $("#labFloor");
    if (!floor) return;
    floor.style.backgroundImage = patternSvg(labState.wood, labState.pattern.id);
    floor.style.backgroundSize = labState.pattern.id === "herringbone" ? "382px 340px" : labState.pattern.id === "drept" ? "338px 270px" : "270px 270px";
    var sheen = Number($("#sheenRange").value), light = Number($("#lightRange").value);
    var brightness = 0.72 + light / 100 * 0.55;
    var contrast = 0.94 + sheen / 100 * 0.22;
    var saturate = 0.9 + sheen / 100 * 0.35;
    floor.style.filter = "brightness(" + brightness.toFixed(2) + ") contrast(" + contrast.toFixed(2) + ") saturate(" + saturate.toFixed(2) + ")";
    $("#sheenOut").textContent = sheen < 30 ? "mat" : sheen < 68 ? "mat-satinat" : "lucios";
    $("#lightOut").textContent = light < 30 ? "seară" : light < 72 ? "după-amiază" : "soare puternic";
    setText("labFrameTitle", labState.wood.name);
    setText("labFrameSub", labState.pattern.name);
    setText("labCaption", labState.wood.name + " · " + labState.pattern.name + " — " + labState.wood.note + ".");
    $("#labAdvice").innerHTML = "<strong>Sfatul meșterului:</strong> " + esc(labState.pattern.advice);
    $$("#woodChips .chip").forEach(function (chip) {
      chip.setAttribute("aria-pressed", String(chip.getAttribute("data-id") === labState.wood.id));
    });
    $$("#patternChips .chip").forEach(function (chip) {
      chip.setAttribute("aria-pressed", String(chip.getAttribute("data-id") === labState.pattern.id));
    });
  }
  function bindLab() {
    var woodChips = $("#woodChips"), patternChips = $("#patternChips");
    if (!woodChips || !patternChips) return;
    woodChips.innerHTML = WOODS.map(function (wood) {
      return '<button type="button" class="chip" data-id="' + wood.id + '" aria-pressed="false"><i class="dot-' + wood.id + '"></i>' + esc(wood.name) + "</button>";
    }).join("");
    patternChips.innerHTML = PATTERNS.map(function (pattern) {
      return '<button type="button" class="chip" data-id="' + pattern.id + '" aria-pressed="false">' + esc(pattern.name) + "</button>";
    }).join("");
    $$(".chip", woodChips).forEach(function (chip) {
      chip.addEventListener("click", function () {
        labState.wood = WOODS.filter(function (w) { return w.id === chip.getAttribute("data-id"); })[0];
        renderLab();
      });
    });
    $$(".chip", patternChips).forEach(function (chip) {
      chip.addEventListener("click", function () {
        labState.pattern = PATTERNS.filter(function (p) { return p.id === chip.getAttribute("data-id"); })[0];
        renderLab();
      });
    });
    $("#sheenRange").addEventListener("input", renderLab);
    $("#lightRange").addEventListener("input", renderLab);
    var cta = $("#labCta");
    if (cta) cta.addEventListener("click", function () {
      var message = $("#message");
      if (message && !message.value.trim()) {
        message.value = "Bună ziua! Am văzut în Galeria Modelelor varianta " + labState.wood.name + " cu " +
          labState.pattern.name.toLowerCase() + " și aș dori un deviz. Suprafața aproximativă este de ... m², în ...";
      }
      if (labState.pattern.id === "herringbone") selectCalcService("Montaj parchet stratificat Herringbone");
    });
    renderLab();
    var exhibit = $(".floor-herringbone");
    if (exhibit) { exhibit.style.backgroundImage = patternSvg(WOODS[0], "herringbone"); exhibit.style.backgroundSize = "300px 267px"; }
  }

  /* ---------- Înainte / după ---------- */
  function bindBeforeAfter() {
    var range = $("#baRange"), after = $("#baAfter"), handle = $("#baHandle");
    if (!range || !after || !handle) return;
    function update() {
      var v = Number(range.value);
      after.style.clipPath = "inset(0 0 0 " + v + "%)";
      handle.style.left = v + "%";
    }
    range.addEventListener("input", update); update();
  }

  /* ---------- Calculator deviz ---------- */
  var calcItems = [];
  function parsePrice(item) {
    var nums = String(item.value).match(/\d+(?:[.,]\d+)?/g) || [];
    var unit = /\/ml/.test(item.value) ? "ml" : "m²";
    return {
      label: item.label,
      min: nums.length ? Number(nums[0].replace(",", ".")) : 0,
      max: nums.length > 1 ? Number(nums[1].replace(",", ".")) : (nums.length ? Number(nums[0].replace(",", ".")) : 0),
      unit: unit,
      raw: item.value
    };
  }
  function money(v) {
    return new Intl.NumberFormat("ro-RO", { maximumFractionDigits: 0 }).format(Math.round(v)) + " lei";
  }
  function selectCalcService(label) {
    var select = $("#calcService");
    if (!select) return;
    for (var i = 0; i < select.options.length; i++) {
      if (select.options[i].value === label) { select.selectedIndex = i; break; }
    }
    updateCalculator();
  }
  function updateCalculator() {
    var select = $("#calcService"), area = $("#calcArea");
    if (!select || !area || !calcItems.length) return;
    var item = calcItems[select.selectedIndex] || calcItems[0];
    var qty = Number(area.value);
    $("#calcAreaOut").textContent = qty + " " + item.unit;
    $("#calcResult").textContent = money(item.min * qty) + " – " + money(item.max * qty);
    $("#calcNote").textContent = item.label + " · " + item.raw + " Estimare orientativă, fără materiale, pentru " + qty + " " + item.unit + ".";
  }
  function bindCalculator() {
    var select = $("#calcService"), area = $("#calcArea");
    if (!select || !area || !config.pricing || !config.pricing.items) return;
    calcItems = config.pricing.items.map(parsePrice);
    select.innerHTML = calcItems.map(function (item) {
      return '<option value="' + esc(item.label) + '">' + esc(item.label) + "</option>";
    }).join("");
    select.addEventListener("change", updateCalculator);
    area.addEventListener("input", updateCalculator);
    $$("[data-service]").forEach(function (link) {
      link.addEventListener("click", function () { selectCalcService(link.getAttribute("data-service")); });
    });
    updateCalculator();
  }

  /* ---------- Formular ---------- */
  function bindForm() {
    var form = $("#contactForm");
    if (!form) return;
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var errors = [];
      var name = $("#name").value.trim();
      var phone = $("#phone").value.trim();
      var email = $("#email").value.trim();
      var message = $("#message").value.trim();
      if (name.length < 2) errors.push("Te rugăm să completezi numele.");
      if (!/^[+0-9][0-9\s().-]{7,}$/.test(phone)) errors.push("Te rugăm să completezi un număr de telefon valid.");
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push("Adresa de email nu pare validă.");
      if (message.length < 10) errors.push("Spune-ne pe scurt despre lucrare (suprafață, tip de parchet, zonă).");
      if (!$("#gdpr").checked) errors.push("Este necesar acordul pentru a te putea contacta.");
      var errorBox = $("#formErrors"), success = $("#formSuccess");
      success.hidden = true;
      if (errors.length) {
        errorBox.innerHTML = errors.map(esc).join("<br>");
        errorBox.hidden = false;
        errorBox.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "center" });
        return;
      }
      errorBox.hidden = true;
      var button = form.querySelector('button[type="submit"]');
      var original = button.textContent;
      button.disabled = true; button.textContent = "Se trimite…";
      var data = new FormData(form);
      var calcSelect = $("#calcService"), calcArea = $("#calcArea");
      if (calcSelect && calcArea && calcItems.length) {
        var item = calcItems[calcSelect.selectedIndex];
        data.append("estimare_calculator", item.label + ", " + calcArea.value + " " + item.unit + ", interval orientativ " + $("#calcResult").textContent);
      }
      fetch(form.action, { method: "POST", body: data, headers: { Accept: "application/json" } })
        .then(function (response) {
          if (!response.ok) throw new Error("send failed");
          form.reset(); updateCalculator();
          success.hidden = false;
          success.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "center" });
        })
        .catch(function () {
          errorBox.innerHTML = 'Mesajul nu a putut fi trimis online. Te rugăm să ne suni direct la <a href="tel:+40742702929">0742 702 929</a>.';
          errorBox.hidden = false;
        })
        .finally(function () { button.disabled = false; button.textContent = original; });
    });
  }

  populate();
  bindNavigation();
  bindMotion();
  bindCalculator();
  bindLab();
  bindBeforeAfter();
  bindForm();
})();
