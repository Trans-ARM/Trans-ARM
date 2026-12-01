// Video slots. Each <div class="slot" data-video="..."> becomes a player when its file exists.
// When the file is missing, the slot shows its fallback image, or a short note with the expected file name.
(function () {
  "use strict";

  function pending(slot) {
    var img = slot.getAttribute("data-fallback-img");
    slot.textContent = "";
    if (img) {
      var el = document.createElement("img");
      el.src = img;
      el.alt = slot.getAttribute("data-fallback-alt") || "";
      slot.appendChild(el);
      return;
    }
    var box = document.createElement("div");
    box.className = "pending";
    var inner = document.createElement("div");
    var title = document.createElement("b");
    title.textContent = slot.getAttribute("data-label") || "Video";
    var note = document.createElement("span");
    note.textContent = "Video to be added";
    inner.appendChild(title);
    inner.appendChild(note);
    box.appendChild(inner);
    slot.appendChild(box);
  }

  function mount(slot) {
    var src = slot.getAttribute("data-video");
    if (!src) { pending(slot); return; }
    var v = document.createElement("video");
    v.controls = true;
    v.muted = true;
    v.loop = true;
    v.playsInline = true;
    v.preload = "metadata";
    var poster = slot.getAttribute("data-poster");
    if (poster) { v.poster = poster; }
    v.setAttribute("aria-label", slot.getAttribute("data-label") || "Video");
    var s = document.createElement("source");
    s.src = src;
    s.type = "video/mp4";
    s.addEventListener("error", function () { pending(slot); });
    v.appendChild(s);
    slot.appendChild(v);
  }

  var slots = document.querySelectorAll(".slot[data-video]");
  for (var i = 0; i < slots.length; i++) { mount(slots[i]); }
})();

// Click-through players. <div class="player" data-clips="group"> shows the clips of window.CLIPS[group] one at a time.
// One explanation covers the group; the arrows, the layout chips and the left and right keys change the clip.
(function () {
  "use strict";
  var all = window.CLIPS || {};

  function build(box) {
    var items = all[box.getAttribute("data-clips")] || [];
    if (!items.length) {
      var p = document.createElement("div");
      p.className = "pending";
      p.textContent = "Videos to be added";
      box.appendChild(p);
      return;
    }
    var index = 0;
    var stage = document.createElement("div");
    stage.className = "stage";
    var video = document.createElement("video");
    video.controls = true; video.muted = true; video.loop = true; video.playsInline = true; video.preload = "metadata";
    stage.appendChild(video);

    function arrow(cls, text, label, step) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "nav " + cls; b.textContent = text; b.setAttribute("aria-label", label);
      b.addEventListener("click", function () { show(index + step, true); });
      stage.appendChild(b);
    }
    var chips = document.createElement("div");
    chips.className = "chips";
    var caption = document.createElement("p");
    caption.className = "caption";
    var buttons = items.map(function (it, i) {
      var c = document.createElement("button");
      c.type = "button"; c.className = "chip"; c.textContent = it.tab;
      c.addEventListener("click", function () { show(i, true); });
      chips.appendChild(c);
      return c;
    });
    // group buttons (Dense, Nested): shown when the clips carry a group, each lists only its own layouts
    var names = [];
    items.forEach(function (it) { if (it.group && names.indexOf(it.group) < 0) { names.push(it.group); } });
    var groups = document.createElement("div");
    groups.className = "groups";
    var gbuttons = names.map(function (n) {
      var g = document.createElement("button");
      g.type = "button"; g.className = "gbtn"; g.textContent = n;
      g.addEventListener("click", function () {
        for (var k = 0; k < items.length; k++) { if (items[k].group === n) { show(k, true); break; } }
      });
      groups.appendChild(g);
      return g;
    });

    function show(i, play) {
      index = (i + items.length) % items.length;
      video.src = items[index].src + "#t=0.1";
      video.setAttribute("aria-label", items[index].label);
      caption.textContent = (index + 1) + " / " + items.length + "   " + items[index].label;
      buttons.forEach(function (b, k) { b.classList.toggle("on", k === index); });
      if (names.length) {
        var cur = items[index].group;
        buttons.forEach(function (b, k) { b.style.display = items[k].group === cur ? "" : "none"; });
        gbuttons.forEach(function (g, k) { g.classList.toggle("on", names[k] === cur); });
      }
      if (play) { var pr = video.play(); if (pr && pr.catch) { pr.catch(function () {}); } }
    }
    if (items.length > 1) {
      arrow("prev", "‹", "Previous video", -1);
      arrow("next", "›", "Next video", 1);
    }
    box.tabIndex = 0;
    box.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") { show(index - 1, true); e.preventDefault(); }
      if (e.key === "ArrowRight") { show(index + 1, true); e.preventDefault(); }
    });
    box.appendChild(stage);
    if (names.length > 1) { box.appendChild(groups); }
    if (items.length > 1) { box.appendChild(chips); }
    box.appendChild(caption);
    show(0, false);
  }

  var boxes = document.querySelectorAll(".player[data-clips]");
  for (var i = 0; i < boxes.length; i++) { build(boxes[i]); }
})();
