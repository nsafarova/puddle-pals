(function () {
  "use strict";

  // Placeholder price inside the $10 to $20 range being tested. Change it here.
  var PRICE = 16;
  // Placeholder set prices (trio of any 3, and all 5). Change them here.
  var TRIO_PRICE = 42;
  var FULL_PRICE = 64;
  // Placeholder gift packaging fee, charged once per order. Change it here.
  var GIFT_FEE = 3;
  // Flat shipping fee per order and sales tax rate (Houston, TX: 6.25% state plus 2% local). Change them here.
  var SHIP_FEE = 4.99;
  // Orders at or above this merchandise amount (after any discount code, before tax) ship free.
  var FREE_SHIP = 50;
  var TAX_RATE = 0.0825;

  var PALS = [
    { id: "longhorn", name: "longhorn", color: "c-cobalt", story: "Stands tall in any storm and never loses its cool. Rides along from the garage to class." },
    { id: "armadillo", name: "armadillo", color: "c-orange", story: "Always rolled up and ready. Tucks into the smallest pocket or the busiest bag." },
    { id: "bluebonnet", name: "bluebonnet", color: "c-sky", story: "Blooms the minute the clouds clear. The softest pal of the bunch." },
    { id: "mockingbird", name: "mockingbird", color: "c-navy", story: "Sings through the drizzle and keeps a gray day lively." },
    { id: "crawfish", name: "crawfish", color: "c-cream", story: "Loves a puddle more than anyone. A Gulf Coast regular on every rainy day." }
  ];

  function $(id) { return document.getElementById(id); }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function money(n) { return "$" + n.toFixed(2).replace(/\.00$/, ""); }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  // Show a photo when the file exists, otherwise keep the branded placeholder.
  function resolve(src) { return (window.PHOTOS && window.PHOTOS[src]) || src; }
  function loadPhoto(box, src, alt, cb) {
    var real = resolve(src);
    var probe = new Image();
    probe.onload = function () {
      var img = el("img"); img.src = real; img.alt = alt; img.loading = "lazy";
      box.insertBefore(img, box.firstChild);
      box.classList.remove("missing");
      if (cb) cb(true);
    };
    probe.onerror = function () { if (cb) cb(false); };
    probe.src = real;
  }

  // Swipeable media: slides are added only when their image exists. Dots and arrows show with 2 or more slides.
  function mediaSlider(items) {
    var wrap = el("div", "media");
    var track = el("div", "track"); track.setAttribute("tabindex", "0"); track.setAttribute("aria-label", "Swipe for more photos");
    var dots = el("div", "dots");
    var prev = el("button", "nav-a prev", "&lsaquo;"); prev.type = "button"; prev.setAttribute("aria-label", "Previous photo");
    var next = el("button", "nav-a next", "&rsaquo;"); next.type = "button"; next.setAttribute("aria-label", "Next photo");
    wrap.appendChild(track); wrap.appendChild(prev); wrap.appendChild(next); wrap.appendChild(dots);
    var slides = [];
    function refresh() {
      var vis = slides.filter(function (s) { return !s.hidden; });
      dots.innerHTML = "";
      vis.forEach(function (s, i) {
        var d = el("button", "dot"); d.type = "button"; d.setAttribute("aria-label", "Photo " + (i + 1));
        d.addEventListener("click", function () { track.scrollTo({ left: i * track.clientWidth, behavior: "smooth" }); });
        dots.appendChild(d);
      });
      var many = vis.length > 1;
      dots.hidden = !many; prev.hidden = !many; next.hidden = !many;
      mark();
    }
    function mark() {
      var i = Math.round(track.scrollLeft / Math.max(1, track.clientWidth));
      Array.prototype.forEach.call(dots.children, function (d, k) { d.classList.toggle("on", k === i); });
      prev.disabled = i <= 0; next.disabled = i >= dots.children.length - 1;
    }
    track.addEventListener("scroll", function () { window.requestAnimationFrame(mark); });
    prev.addEventListener("click", function () { track.scrollBy({ left: -track.clientWidth, behavior: "smooth" }); });
    next.addEventListener("click", function () { track.scrollBy({ left: track.clientWidth, behavior: "smooth" }); });
    items.forEach(function (it, idx) {
      var slide = el("div", "shot missing slide" + (/packaging/.test(it.src) ? " contain" : ""));
      if (it.fallback) slide.innerHTML = it.fallback; else { slide.hidden = true; }
      track.appendChild(slide); slides.push(slide);
      loadPhoto(slide, it.src, it.alt, function (ok) { if (ok) { slide.hidden = false; } refresh(); });
    });
    refresh();
    return wrap;
  }

  function drop(p) {
    return '<div class="d ' + p.color + '"><div class="shape"></div><div class="nm">' + p.name + "</div></div>";
  }

  // hero rain: the five pals fall as raindrop shaped photos
  (function () {
    var host = $("rain");
    if (!host) return;
    var spots = [[4, 9, -2], [24, 11, -7], [48, 8, -4], [68, 10, -9], [86, 9.5, -5]];
    PALS.forEach(function (p, i) {
      var d = el("div", "rd c-" + p.id);
      d.style.left = spots[i][0] + "%"; d.style.animationDuration = spots[i][1] + "s"; d.style.animationDelay = spots[i][2] + "s";
      var inner = el("div", "rd-in missing");
      d.appendChild(inner); host.appendChild(d);
      loadPhoto(inner, "assets/products/" + p.id + ".jpg", "");
    });
  })();

  // products
  var grid = $("products");
  if (grid) PALS.forEach(function (p) {
    var card = el("article", "card");
    var shot = mediaSlider([
      { src: "assets/products/" + p.id + ".jpg", alt: "The " + p.name + " puddle pal plush charm", fallback: drop(p) },
      { src: "assets/packaging/single-" + p.id + ".jpg", alt: "The " + p.name + " puddle pal in its individual packaging" }
    ]);
    var body = el("div", "body");
    body.innerHTML =
      '<span class="label tag">Texas pal</span><h3>' + p.name + "</h3><p>" + p.story + "</p>" +
      '<button class="more" type="button">View details</button>' +
      '<div class="row"><span class="price">' + money(PRICE) + '</span></div>';
    body.querySelector(".more").addEventListener("click", function () { openPal(p); });
    shot.style.cursor = "pointer";
    shot.addEventListener("click", function (e) { if (e.target.closest("button")) return; openPal(p); });
    var btn = el("button", "btn sm", "Add to cart");
    btn.type = "button";
    btn.addEventListener("click", function () { add(p.id); clipped(btn); });
    body.querySelector(".row").appendChild(btn);
    card.appendChild(shot); card.appendChild(body);
    grid.appendChild(card);
  });

  // Product detail pop up
  var palDlg = el("dialog", "paldlg"); palDlg.setAttribute("aria-label", "Product details");
  document.body.appendChild(palDlg);
  palDlg.addEventListener("click", function (e) { if (e.target === palDlg) palDlg.close(); });
  function openPal(p) {
    var photos = [
      { src: "assets/products/" + p.id + ".jpg", alt: "The " + p.name + " puddle pal plush charm" },
      { src: "assets/packaging/single-" + p.id + ".jpg", alt: "The " + p.name + " in its individual package" },
      { src: "assets/mocks/poncho-pouch.jpg", alt: "A pal unzipped to show the folded poncho inside" },
      { src: "assets/mocks/campus-library.jpg", alt: "A student in the bluebonnet print poncho on rainy library steps" }
    ];
    palDlg.innerHTML =
      '<button class="x" type="button" aria-label="Close">&times;</button>' +
      '<div class="pd"><div class="pd-media"><div class="pd-main"><img alt=""></div><div class="pd-thumbs"></div></div>' +
      '<div class="pd-info"><span class="label tag">Texas pal</span><h2>' + p.name + '</h2><p class="pd-story">' + p.story + '</p>' +
      '<div class="pd-price">' + money(PRICE) + '<span class="small"> packaged individually</span></div>' +
      '<h3>what is inside</h3><ul class="pd-list">' +
      '<li>A soft collectible plush charm with an embroidered face</li>' +
      '<li>A zip pouch with a metal clip for your bag, tote or keys</li>' +
      '<li>A clear, lightweight waterproof poncho with a hood and a bluebonnet print, folded inside</li></ul>' +
      '<h3>how it works</h3><ol class="pd-steps"><li><b>Clip it</b> on your bag.</li><li><b>Unzip it</b> when the rain starts.</li><li><b>Unfold it</b> and stay dry, then fold it back in.</li></ol>' +
      '<div class="pd-cta"></div></div></div>';
    var main = palDlg.querySelector(".pd-main img"), th = palDlg.querySelector(".pd-thumbs");
    function show(i) {
      main.src = photos[i].src; main.alt = photos[i].alt;
      Array.prototype.forEach.call(th.children, function (b, k) { b.classList.toggle("on", k === i); });
    }
    photos.forEach(function (ph, i) {
      var b = el("button", null, '<img src="' + ph.src + '" alt="">'); b.type = "button"; b.setAttribute("aria-label", "Photo " + (i + 1));
      b.addEventListener("click", function () { show(i); }); th.appendChild(b);
    });
    show(0);
    var add2 = el("button", "btn orange", "Add to cart"); add2.type = "button";
    add2.addEventListener("click", function () { add(p.id); palDlg.close(); clipped($("openCart")); });
    palDlg.querySelector(".pd-cta").appendChild(add2);
    palDlg.querySelector(".x").addEventListener("click", function () { palDlg.close(); });
    if (palDlg.showModal) palDlg.showModal(); else palDlg.setAttribute("open", "");
  }

  // gallery
  Array.prototype.forEach.call(document.querySelectorAll("[data-photo]"), function (box) {
    loadPhoto(box, box.getAttribute("data-photo"), box.getAttribute("data-alt") || "");
  });

  // sets
  var picked = [];
  var setsHost = $("sets");
  if (setsHost) (function () {
    var trio = el("article", "card setcard");
    trio.innerHTML =
      '<div class="body"><span class="label tag">Mix and match</span><h3>the trio</h3>' +
      "<p>Choose any three pals. They arrive together in one box, each packaged individually.</p>" +
      '<div class="dpicks" id="picks" role="group" aria-label="Choose three pals"></div>' +
      '<p class="small" id="pickMsg"></p>' +
      '<div class="row"><span class="price">' + money(TRIO_PRICE) + ' <span class="small">save ' + money(3 * PRICE - TRIO_PRICE) + "</span></span></div></div>";
    var addTrio = el("button", "btn sm", "Add trio to cart"); addTrio.type = "button"; addTrio.disabled = true;
    trio.querySelector(".row").appendChild(addTrio);
    var tShot = mediaSlider([{ src: "assets/packaging/trio.jpg", alt: "The Texas Trio gift box", fallback: '<span class="ph" style="display:block">Add assets/packaging/trio.jpg</span>' }]);
    trio.insertBefore(tShot, trio.firstChild);
    setsHost.appendChild(trio);
    var picks = trio.querySelector("#picks"), msg = trio.querySelector("#pickMsg");
    function refresh() {
      msg.textContent = picked.length === 3 ? "Your trio is ready." : "Pick " + (3 - picked.length) + " more pal" + (3 - picked.length === 1 ? "" : "s") + ".";
      addTrio.disabled = picked.length !== 3;
      Array.prototype.forEach.call(picks.children, function (b) {
        var i = picked.indexOf(b.getAttribute("data-id"));
        b.setAttribute("aria-pressed", i > -1 ? "true" : "false");
        b.querySelector(".ord").textContent = i > -1 ? String(i + 1) : "";
        b.disabled = i < 0 && picked.length >= 3;
      });
    }
    PALS.forEach(function (p) {
      var b = el("button", "pk", drop(p) + '<span class="ord"></span>'); b.type = "button"; b.setAttribute("data-id", p.id); b.setAttribute("aria-pressed", "false"); b.setAttribute("aria-label", "Choose " + p.name);
      b.addEventListener("click", function () {
        var i = picked.indexOf(p.id);
        if (i > -1) picked.splice(i, 1); else if (picked.length < 3) picked.push(p.id);
        refresh();
      });
      picks.appendChild(b);
    });
    addTrio.addEventListener("click", function () {
      var order = PALS.map(function (p) { return p.id; }).filter(function (id) { return picked.indexOf(id) > -1; });
      add("trio:" + order.join("+")); picked = []; refresh(); clipped(addTrio);
    });
    refresh();

    var full = el("article", "card setcard");
    full.innerHTML =
      '<div class="body"><span class="label tag">Best value</span><h3>the full set</h3>' +
      "<p>All five Texas pals in one box, each packaged individually, for less than buying them one by one.</p>" +
      '<div class="fiveDrops">' + PALS.map(drop).join("") + "</div>" +
      '<div class="row"><span class="price">' + money(FULL_PRICE) + ' <span class="small">save ' + money(5 * PRICE - FULL_PRICE) + "</span></span></div></div>";
    var addFull = el("button", "btn sm", "Add full set to cart"); addFull.type = "button";
    addFull.addEventListener("click", function () { add("full"); clipped(addFull); });
    full.querySelector(".row").appendChild(addFull);
    var fShot = mediaSlider([{ src: "assets/packaging/full.jpg", alt: "The Full Texas Set gift box", fallback: '<span class="ph" style="display:block">Add assets/packaging/full.jpg</span>' }]);
    full.insertBefore(fShot, full.firstChild);
    setsHost.appendChild(full);
  })();

  // cart
  var cart = {};
  try { var raw = localStorage.getItem("pp-cart"); if (raw) cart = JSON.parse(raw) || {}; } catch (e) {}
  function save() { try { localStorage.setItem("pp-cart", JSON.stringify(cart)); } catch (e) {} }
  function priceOf(key) { return key === "full" ? FULL_PRICE : key.indexOf("trio:") === 0 ? TRIO_PRICE : PRICE; }
  function count() { return Object.keys(cart).reduce(function (n, k) { return n + cart[k]; }, 0); }
  function cartTotal() { return Object.keys(cart).reduce(function (n, k) { return n + cart[k] * priceOf(k); }, 0); }
  function palById(id) { return PALS.filter(function (p) { return p.id === id; })[0]; }
  function add(id) { cart[id] = (cart[id] || 0) + 1; save(); renderCart(); }
  function change(id, d) { cart[id] = (cart[id] || 0) + d; if (cart[id] <= 0) delete cart[id]; save(); renderCart(); }

  // Discount code: CAMPUS20 gives 20% off trio sets. The campus QR code opens the site with ?code=CAMPUS20.
  var PROMO = { code: "CAMPUS20", pct: 0.2 };
  var promo = "";
  try { var qp = new URLSearchParams(location.search).get("code"); if (qp) localStorage.setItem("pp-code", qp.toUpperCase()); promo = localStorage.getItem("pp-code") || ""; } catch (e) {}
  function trioTotal() { return Object.keys(cart).reduce(function (n, k) { return n + (k.indexOf("trio:") === 0 ? cart[k] * TRIO_PRICE : 0); }, 0); }
  function promoDisc() { return promo === PROMO.code ? Math.round(trioTotal() * PROMO.pct * 100) / 100 : 0; }
  function shipFor(merch) { return merch >= FREE_SHIP ? 0 : SHIP_FEE; }
  var step = "cart"; // cart | checkout | done
  var lastFocus = null;

  function renderCart() {
    $("cartCount").textContent = count();
    var lines = $("lines"), foot = $("cartFoot");
    lines.innerHTML = ""; foot.innerHTML = "";
    var total = cartTotal();

    if (step === "done") {
      lines.appendChild(el("div", "empty", "<h3>preorder saved</h3><p style='margin-top:12px'>Thank you. This is a class project preview, so nothing was charged and no order was placed.</p>"));
      var back = el("button", "btn", "Keep browsing"); back.type = "button";
      back.addEventListener("click", function () { cart = {}; save(); step = "cart"; closeCart(); renderCart(); });
      foot.appendChild(back);
      return;
    }

    if (!count()) {
      lines.appendChild(el("div", "empty", "Your cart is empty. Pick a pal to get started."));
      step = "cart";
      return;
    }

    if (step === "checkout") {
      var f = el("form", "co");
      f.innerHTML =
        '<label for="coName">Name</label><input id="coName" required autocomplete="name">' +
        '<label for="coEmail">Email</label><input id="coEmail" type="email" required autocomplete="email">' +
        '<label for="coCode">Discount code</label><div class="codeRow"><input id="coCode" autocomplete="off" placeholder="Enter code"><button type="button" class="btn ghost sm" id="coApply">Apply</button></div><p class="small" id="codeMsg"></p>' +
        '<label class="chk" for="coGift"><input id="coGift" type="checkbox"> This is a gift</label>' +
        '<div id="giftBox" hidden><label class="chk" for="coPack"><input id="coPack" type="checkbox"> Add gift packaging (+' + money(GIFT_FEE) + ')</label><label for="coNote">Gift note (optional)</label><textarea id="coNote" maxlength="200"></textarea></div>' +
        '<p class="small">Preview checkout for a class project. We do not ask for card details and nothing is charged.</p>';
      var go = el("button", "btn orange", "Place preorder"); go.type = "submit";
      var tot = el("div", "brk");
      function recalc() {
        var gift = f.querySelector("#coGift").checked, pack = gift && f.querySelector("#coPack").checked;
        var fee = pack ? GIFT_FEE : 0;
        var ok = promo === PROMO.code, tt = trioTotal();
        var disc = ok ? Math.round(tt * PROMO.pct * 100) / 100 : 0;
        var msg = f.querySelector("#codeMsg");
        msg.textContent = !promo ? "" : ok ? (tt ? PROMO.code + " applied: 20% off your trio." : PROMO.code + " is saved. It takes 20% off a trio set.") : "That code is not valid.";
        var ship = shipFor(total - disc);
        var tax = Math.round((total - disc + fee + ship) * TAX_RATE * 100) / 100;
        var t = total - disc + fee + ship + tax;
        tot.innerHTML =
          '<div class="r"><span>Subtotal</span><span>' + money(total) + '</span></div>' +
          (disc ? '<div class="r"><span>Discount ' + PROMO.code + '</span><span>&minus;' + money(disc) + '</span></div>' : '') +
          (pack ? '<div class="r"><span>Gift packaging</span><span>' + money(fee) + '</span></div>' : '') +
          '<div class="r"><span>Shipping' + (ship ? ' (flat rate)' : '') + '</span><span>' + (ship ? money(ship) : 'Free') + '</span></div>' +
          '<div class="r"><span>Sales tax (' + (TAX_RATE * 100).toFixed(2).replace(/0+$/, "") + '%)</span><span>' + money(tax) + '</span></div>' +
          '<div class="r tt"><span>Total</span><span>' + money(t) + '</span></div>';
        go.textContent = "Place preorder for " + money(t);
      }
      f.appendChild(go);
      f.querySelector("#coCode").value = promo;
      f.querySelector("#coApply").addEventListener("click", function () {
        promo = f.querySelector("#coCode").value.trim().toUpperCase();
        try { if (promo) localStorage.setItem("pp-code", promo); else localStorage.removeItem("pp-code"); } catch (e) {}
        recalc();
      });
      recalc();
      f.querySelector("#coGift").addEventListener("change", function (e) { f.querySelector("#giftBox").hidden = !e.target.checked; recalc(); });
      f.querySelector("#coPack").addEventListener("change", recalc);
      f.addEventListener("submit", function (e) { e.preventDefault(); step = "done"; renderCart(); });
      lines.appendChild(f);
      var back2 = el("button", "btn ghost sm", "Back to cart"); back2.type = "button";
      back2.addEventListener("click", function () { step = "cart"; renderCart(); });
      foot.appendChild(tot);
      foot.appendChild(back2);
      return;
    }

    function thumb(src, alt) { return '<img src="' + src + '" alt="' + alt + '" loading="lazy">'; }
    Object.keys(cart).forEach(function (key) {
      var title, sub, thHtml;
      if (key === "full") {
        title = "The full set"; sub = "All five pals in one box, " + money(FULL_PRICE);
        thHtml = thumb("assets/packaging/full.jpg", "The full set");
      } else if (key.indexOf("trio:") === 0) {
        var ids = key.slice(5).split("+");
        title = "Trio set"; sub = ids.map(function (i) { return cap(palById(i).name); }).join(", ") + " in one box, " + money(TRIO_PRICE);
        thHtml = thumb("assets/packaging/trio.jpg", "Trio set");
      } else {
        var p = palById(key);
        title = cap(p.name); sub = money(PRICE) + " each, packaged individually";
        thHtml = thumb("assets/products/" + p.id + ".jpg", p.name);
      }
      var li = el("div", "line");
      var th = el("div", "th", thHtml);
      var mid = el("div", null, '<div class="nm2">' + title + "</div><div class='small'>" + sub + "</div>");
      var q = el("div", "qty");
      var minus = el("button", null, "&minus;"); minus.type = "button"; minus.setAttribute("aria-label", "Remove one " + title);
      var plus = el("button", null, "+"); plus.type = "button"; plus.setAttribute("aria-label", "Add one " + title);
      minus.addEventListener("click", function () { change(key, -1); });
      plus.addEventListener("click", function () { change(key, 1); });
      q.appendChild(minus); q.appendChild(el("span", null, String(cart[key]))); q.appendChild(plus);
      mid.appendChild(q);
      li.appendChild(th); li.appendChild(mid); li.appendChild(el("div", "price", money(cart[key] * priceOf(key))));
      lines.appendChild(li);
    });
    foot.appendChild(el("div", "sub", "<span>Subtotal</span><span>" + money(total) + "</span>"));
    var merch = total - promoDisc(), need = Math.round((FREE_SHIP - merch) * 100) / 100;
    var bar = el("div", "shipbar" + (need <= 0 ? " ok" : ""),
      '<div class="sbt">' + (need <= 0 ? "You unlocked free shipping" : "Add " + money(need) + " for free shipping") + '</div>' +
      '<div class="sbk"><i style="width:' + Math.min(100, Math.max(0, merch / FREE_SHIP * 100)) + '%"></i></div>');
    foot.appendChild(bar);
    foot.appendChild(el("p", "small", "Free shipping on orders of " + money(FREE_SHIP) + " or more. Otherwise a flat " + money(SHIP_FEE) + ". Sales tax is added at checkout."));
    var co = el("button", "btn orange", "Checkout"); co.type = "button";
    co.addEventListener("click", function () { step = "checkout"; renderCart(); });
    foot.appendChild(co);
  }

  // Add to cart delight: a drop flies to the cart, the button says Clipped, then the cart opens.
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function clipped(btn) {
    var target = $("openCart"), cnt = $("cartCount");
    cnt.classList.remove("bump"); void cnt.offsetWidth; cnt.classList.add("bump");
    if (btn !== target) {
      var old = btn.textContent;
      btn.textContent = "Clipped!"; btn.classList.add("ok");
      setTimeout(function () { btn.textContent = old; btn.classList.remove("ok"); }, 1300);
    }
    if (reduce || !btn.animate) { openCart(); return; }
    var a = btn.getBoundingClientRect(), b = target.getBoundingClientRect();
    var d = el("div", "flydrop"); document.body.appendChild(d);
    var dx = (b.left + b.width / 2) - (a.left + a.width / 2), dy = (b.top + b.height / 2) - (a.top + a.height / 2);
    d.style.left = (a.left + a.width / 2 - 11) + "px"; d.style.top = (a.top + a.height / 2 - 14) + "px";
    var an = d.animate([
      { transform: "translate(0,0) scale(1)", opacity: 1 },
      { transform: "translate(" + dx * 0.5 + "px," + (dy * 0.5 - 60) + "px) scale(1.15)", opacity: 1, offset: 0.5 },
      { transform: "translate(" + dx + "px," + dy + "px) scale(.4)", opacity: 0.2 }
    ], { duration: 650, easing: "cubic-bezier(.3,.7,.4,1)" });
    an.onfinish = function () { d.remove(); openCart(); };
  }

  // Scroll reveal: elements fade and pop in one after another. Content stays visible if JS or motion is off.
  (function () {
    if (reduce || !("IntersectionObserver" in window)) return;
    document.documentElement.classList.add("js");
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { var t = e.target; t.classList.add("in"); io.unobserve(t); setTimeout(function () { t.classList.remove("rv", "in"); t.style.removeProperty("--d"); }, 1300); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    function watch() {
      var sel = ".sec-head, .card, .gift, .gal2 .shot, .how, .step, .cmp .box, .mission, .faq details, .closer, .mini, .offer, .tile, .phead";
      Array.prototype.forEach.call(document.querySelectorAll(sel), function (n, i) {
        if (n.getAttribute("data-rv")) return;
        n.setAttribute("data-rv", "1"); n.classList.add("rv");
        var sib = Array.prototype.indexOf.call(n.parentNode.children, n);
        n.style.setProperty("--d", Math.min(sib, 5) * 70 + "ms");
        io.observe(n);
      });
    }
    watch(); setTimeout(watch, 600); setTimeout(watch, 1800);
  })();

  // Nav: shrink and blur once you scroll, and a menu button on phones.
  (function () {
    var nav = document.querySelector(".nav"), btn = $("menuBtn");
    function onScroll() { nav.classList.toggle("sm", window.scrollY > 40); }
    window.addEventListener("scroll", onScroll, { passive: true }); onScroll();
    btn.addEventListener("click", function () {
      var open = nav.classList.toggle("open"); btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    Array.prototype.forEach.call(nav.querySelectorAll("ul a"), function (a) {
      a.addEventListener("click", function () { nav.classList.remove("open"); btn.setAttribute("aria-expanded", "false"); });
    });
  })();

  // CTAs: discount code buttons, copy code, share, and the dismissible announcement bar.
  var toastT = null;
  function toast(msg) {
    var t = $("toast"); if (!t) return;
    t.textContent = msg; t.hidden = false;
    clearTimeout(toastT); toastT = setTimeout(function () { t.hidden = true; }, 2800);
  }
  Array.prototype.forEach.call(document.querySelectorAll("[data-code]"), function (a) {
    a.addEventListener("click", function () {
      promo = a.getAttribute("data-code");
      try { localStorage.setItem("pp-code", promo); } catch (e) {}
      toast(promo + " saved. It takes 20% off a trio at checkout.");
    });
  });
  Array.prototype.forEach.call(document.querySelectorAll("[data-copy]"), function (b) {
    b.addEventListener("click", function () {
      var code = b.getAttribute("data-copy");
      promo = code; try { localStorage.setItem("pp-code", code); } catch (e) {}
      var done = function () { toast(code + " copied and saved for checkout."); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(code).then(done, done); else done();
    });
  });
  (function () {
    var bar = $("announce"), x = $("announceX");
    try { if (sessionStorage.getItem("pp-announce") === "x") bar.hidden = true; } catch (e) {}
    if (x) x.addEventListener("click", function () { bar.hidden = true; try { sessionStorage.setItem("pp-announce", "x"); } catch (e) {} });
    var sh = $("shareBtn");
    if (sh) sh.addEventListener("click", function () {
      var data = { title: "puddle pals", text: "Collectible Texas bag charms that unfold into a rain poncho.", url: location.origin + "/" };
      if (navigator.share) { navigator.share(data).catch(function () {}); return; }
      var msg = $("shareMsg"), ok = function () { if (msg) msg.textContent = "Link copied. Send it to a friend."; };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(data.url).then(ok, ok); else ok();
    });
  })();

  function openCart() {
    lastFocus = document.activeElement;
    $("scrim").hidden = false; $("drawer").hidden = false;
    $("closeCart").focus();
    renderCart();
  }
  function closeCart() {
    $("scrim").hidden = true; $("drawer").hidden = true;
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  $("openCart").addEventListener("click", openCart);
  $("closeCart").addEventListener("click", closeCart);
  $("scrim").addEventListener("click", closeCart);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !$("drawer").hidden) closeCart(); });
  // ---------- Live Houston rain bar (Open-Meteo, no key). Falls back to a friendly line if the feed is unavailable.
  (function () {
    var bar = el("div", "rainbar"); bar.id = "rainbar"; bar.setAttribute("role", "status");
    bar.innerHTML = '<span class="rb-dot" aria-hidden="true"></span><span class="rb-t">Checking the Houston sky...</span><a class="btn sm" href="shop.html">Shop the pals</a>';
    var ann = $("announce");
    if (ann && ann.parentNode) ann.parentNode.insertBefore(bar, ann.nextSibling); else document.body.insertBefore(bar, document.body.firstChild);
    var t = bar.querySelector(".rb-t");
    function say(pct) {
      if (pct == null) { t.innerHTML = "<b>Houston rain check.</b> Sudden showers are never far. Your pal is ready."; return; }
      bar.classList.add(pct >= 40 ? "wet" : "dry");
      t.innerHTML = pct >= 40
        ? "<b>Houston rain chance " + pct + "%.</b> Your pal is ready."
        : "<b>Houston rain chance " + pct + "% today.</b> Clip a pal on anyway, the sky changes fast.";
    }
    try {
      var ctl = window.AbortController ? new AbortController() : null;
      var timer = setTimeout(function () { if (ctl) ctl.abort(); }, 5000);
      fetch("https://api.open-meteo.com/v1/forecast?latitude=29.76&longitude=-95.37&daily=precipitation_probability_max&forecast_days=1&timezone=America%2FChicago", ctl ? { signal: ctl.signal } : {})
        .then(function (r) { return r.json(); })
        .then(function (j) { clearTimeout(timer); var v = j && j.daily && j.daily.precipitation_probability_max && j.daily.precipitation_probability_max[0]; say(typeof v === "number" ? Math.round(v) : null); })
        .catch(function () { say(null); });
    } catch (e) { say(null); }
  })();

  // ---------- Which Texas pal are you? quiz
  (function () {
    var host = $("quiz");
    if (!host) return;
    var Q = [
      { q: "Pick a rainy day plan.", a: [["Walk it off like nothing happened", "longhorn"], ["Roll up somewhere cozy", "armadillo"], ["Wait for the sun to come back out", "bluebonnet"], ["Put on a playlist and sing", "mockingbird"], ["Find the biggest puddle", "crawfish"]] },
      { q: "Your bag says you are...", a: [["Bold and a little dramatic", "longhorn"], ["Packed for everything", "armadillo"], ["Soft, sweet and organized", "bluebonnet"], ["Loud in a good way", "mockingbird"], ["Ready for a road trip", "crawfish"]] },
      { q: "Best weekend?", a: [["Rodeo or tailgate", "longhorn"], ["Nap, then a movie", "armadillo"], ["Photos in a flower field", "bluebonnet"], ["Live music", "mockingbird"], ["A crawfish boil with friends", "crawfish"]] },
      { q: "Friends say you are...", a: [["The leader", "longhorn"], ["The calm one", "armadillo"], ["The kind one", "bluebonnet"], ["The funny one", "mockingbird"], ["The fun one", "crawfish"]] },
      { q: "Your rain mood?", a: [["Bring it on", "longhorn"], ["Hide until it passes", "armadillo"], ["It makes things bloom", "bluebonnet"], ["Good background music", "mockingbird"], ["Time to splash", "crawfish"]] }
    ];
    var NOTE = {
      longhorn: "Bold, steady and impossible to miss. You lead the group and you stay cool when the weather turns.",
      armadillo: "Prepared and calm. You are the friend with the thing everyone needs, right when they need it.",
      bluebonnet: "Warm, kind and a little dreamy. You make gray days look better.",
      mockingbird: "Lively and quick. You keep every plan fun, rain or shine.",
      crawfish: "Playful and up for anything. You see a puddle and you see a plan."
    };
    var i = 0, score = {};
    function start() { i = 0; score = {}; PALS.forEach(function (p) { score[p.id] = 0; }); ask(); }
    function ask() {
      var q = Q[i];
      host.innerHTML = '<div class="qz"><span class="label">Question ' + (i + 1) + ' of ' + Q.length + '</span><div class="qbar"><i style="width:' + (i / Q.length * 100) + '%"></i></div><h3>' + q.q + '</h3><div class="qa"></div></div>';
      var box = host.querySelector(".qa");
      q.a.forEach(function (a) {
        var b = el("button", "qopt", a[0]); b.type = "button";
        b.addEventListener("click", function () { score[a[1]]++; i++; if (i < Q.length) ask(); else done(); });
        box.appendChild(b);
      });
    }
    function done() {
      var best = PALS[0];
      PALS.forEach(function (p) { if (score[p.id] > score[best.id]) best = p; });
      host.innerHTML = '<div class="qz res"><div class="qimg missing"></div><div class="qtxt"><span class="label">Your result</span><h3>You are the ' + best.name + '</h3><p>' + NOTE[best.id] + '</p><div class="qcta"></div></div></div>';
      loadPhoto(host.querySelector(".qimg"), "assets/products/" + best.id + ".jpg", "The " + best.name + " puddle pal");
      var cta = host.querySelector(".qcta");
      var b = el("button", "btn orange", "Add to cart " + money(PRICE)); b.type = "button";
      b.addEventListener("click", function () { add(best.id); clipped(b); });
      var again = el("button", "btn ghost", "Take it again"); again.type = "button"; again.addEventListener("click", start);
      cta.appendChild(b); cta.appendChild(again);
    }
    var intro = el("div", "qz intro", '<span class="label">Quick quiz</span><h3>which Texas pal are you?</h3><p>Five questions. One pal for your bag.</p>');
    var go = el("button", "btn", "Start the quiz"); go.type = "button"; go.addEventListener("click", start);
    intro.appendChild(go); host.appendChild(intro);
  })();

  // ---------- Unzip animation: tap the pouch and it unfolds into the poncho
  (function () {
    var host = $("unzip");
    if (!host) return;
    host.innerHTML =
      '<div class="uz" id="uzBox"><div class="uz-stage">' +
        '<div class="uz-poncho" aria-hidden="true"><svg viewBox="0 0 240 220" width="100%" height="100%"><path d="M120 14C90 14 74 36 74 60C50 74 28 140 20 200Q120 218 220 200C212 140 190 74 166 60C166 36 150 14 120 14Z" fill="#2B3FCF"/><path d="M120 14C90 14 74 36 74 60C80 84 100 92 120 92C140 92 160 84 166 60C166 36 150 14 120 14Z" fill="#1A1F4D" opacity=".3"/><ellipse cx="120" cy="58" rx="24" ry="28" fill="#F4EEE3"/><g fill="#CFE0F7"><circle cx="60" cy="150" r="5"/><circle cx="90" cy="176" r="5"/><circle cx="150" cy="176" r="5"/><circle cx="180" cy="150" r="5"/><circle cx="120" cy="190" r="5"/><circle cx="48" cy="184" r="4"/><circle cx="192" cy="184" r="4"/></g><g fill="#E0652B"><circle cx="76" cy="126" r="4"/><circle cx="164" cy="126" r="4"/></g></svg></div>' +
        '<button class="uz-pouch" id="uzPouch" type="button" aria-label="Tap to unzip the pal into a poncho"><span class="uz-photo missing"></span><i class="uz-zip" aria-hidden="true"></i></button>' +
      '</div><p class="uz-cap" id="uzCap">Tap the pal to unzip it</p></div>';
    var box = $("uzBox"), pouch = $("uzPouch"), cap2 = $("uzCap");
    loadPhoto(pouch.querySelector(".uz-photo"), "assets/products/bluebonnet.jpg", "");
    function flip() {
      var open = box.classList.toggle("open");
      pouch.setAttribute("aria-pressed", open ? "true" : "false");
      cap2.textContent = open ? "Unzipped. A hooded poncho in one second. Tap to fold it back." : "Tap the pal to unzip it";
    }
    pouch.addEventListener("click", flip);
  })();

  // ---------- Pal story cards: tap to flip for a story and a Texas fact
  (function () {
    var host = $("palcards");
    if (!host) return;
    var FACT = {
      longhorn: "Texas Longhorn cattle are known for horns that can stretch several feet from tip to tip.",
      armadillo: "The nine banded armadillo is a Texas state symbol, and it is known for rolling into a ball when startled.",
      bluebonnet: "The bluebonnet became the official Texas state flower in 1901.",
      mockingbird: "The mockingbird has been the Texas state bird since 1927 and can copy many different sounds.",
      crawfish: "Crawfish dig burrows topped with little mud chimneys, and Gulf Coast rain gets them out exploring."
    };
    PALS.forEach(function (p) {
      var c = el("button", "fc"); c.type = "button"; c.setAttribute("aria-pressed", "false"); c.setAttribute("aria-label", "Flip the " + p.name + " card");
      c.innerHTML = '<span class="fc-in"><span class="fc-f"><span class="fc-img missing"></span><b>' + p.name + '</b><em>Tap to flip</em></span>' +
        '<span class="fc-b ' + p.color + '"><span class="label">The story</span><span class="fs">' + p.story + '</span><span class="label">Texas fact</span><span class="fs">' + FACT[p.id] + '</span></span></span>';
      loadPhoto(c.querySelector(".fc-img"), "assets/products/" + p.id + ".jpg", "The " + p.name + " puddle pal");
      c.addEventListener("click", function () { var f = c.classList.toggle("flipped"); c.setAttribute("aria-pressed", f ? "true" : "false"); });
      host.appendChild(c);
    });
  })();

  renderCart();

})();
