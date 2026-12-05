(function () {
  var visuals = {
    "nyaya-setu": { background: "#1b1915", className: "pma-nyaya", width: 996, height: 952, ratio: 996 / 952 },
    "costpilot": { background: "#171515", className: "pma-cost", width: 1004, height: 918, ratio: 1004 / 918 },
    "clean-route": { background: "#111815", className: "pma-route", width: 796, height: 520, ratio: 796 / 520 }
  };
  var templates = {
    "clean-route": '<span class="pma-label">01 / CURRENT BUILD</span><svg viewBox="0 0 796 520" preserveAspectRatio="none" aria-hidden="true"><path class="pma-street" d="M0 138 C130 178 150 316 285 292 S520 90 796 180"/><path class="pma-route-line" d="M14 430 C94 396 140 340 190 292 C245 225 292 193 360 218 S456 338 511 350 S609 264 648 210 S713 146 782 108"/></svg><span class="pma-pin"></span><span class="pma-caption">ROUTE / EXPOSURE / CHOICE</span>',
    "costpilot": '<span class="pma-label">02 / FINOPS DASHBOARD</span><div class="pma-dashboard"><small>COSTPILOT / OVERVIEW</small><b>Cloud costs,<br>in context.</b><span>SPEND · FORECAST · RESOURCES</span><svg class="pma-chart" viewBox="0 0 500 160" preserveAspectRatio="none" aria-hidden="true"><path class="pma-chart-line" pathLength="1" d="M0 135 C60 125 70 65 130 82 S220 148 280 90 S360 45 405 62 S455 90 500 22"/><circle class="pma-chart-point" cx="405" cy="62" r="3.5"/></svg></div><span class="pma-caption">SIGNALS INTO ACTION</span>',
    "nyaya-setu": '<span class="pma-label">03 / DOCUMENT SYSTEMS</span><div class="pma-doc-stack"><div class="pma-doc-back"></div><div class="pma-doc-front"><span class="pma-doc-mark">N</span><b>Nyaya Setu</b><small>VERIFY · ORGANIZE · RETRIEVE</small><i>SHA-256 <em>VERIFIED</em></i></div><span class="pma-doc-seal">NS</span></div><span class="pma-caption">TRUST, BUILT INTO THE FLOW</span>'
  };
  var revealObserver = "IntersectionObserver" in window ? new IntersectionObserver(function (entries, observer) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12 }) : null;
  var sizeObserver = "ResizeObserver" in window ? new ResizeObserver(function (entries) {
    entries.forEach(function (entry) {
      var art = entry.target.querySelector(".pma-art");
      var stage = art && art.querySelector(".pma-stage");
      var spec = art && visuals[art.getAttribute("data-project")];
      if (stage && spec) fitStage(entry.target, stage, spec.ratio);
    });
  }) : null;

  function fitStage(frame, stage, ratio) {
    var rect = frame.getBoundingClientRect();
    if (!rect.width || !rect.height || !ratio) return;
    var width = rect.width;
    var height = width / ratio;
    if (height > rect.height) {
      height = rect.height;
      width = height * ratio;
    }
    stage.style.width = width + "px";
    stage.style.height = height + "px";
  }

  function linksWithin(root) {
    var links = [];
    if (root && root.closest) {
      var enclosingLink = root.closest("a[href]");
      if (enclosingLink) links.push(enclosingLink);
    }
    if (root && root.querySelectorAll) links = links.concat(Array.prototype.slice.call(root.querySelectorAll("a[href]")));
    return Array.from(new Set(links));
  }

  function applyVisuals(root) {
    linksWithin(root).forEach(function (link) {
      var path;
      try { path = new URL(link.href, window.location.href).pathname.toLowerCase(); } catch (error) { return; }
      var slug = Object.keys(visuals).find(function (key) { return path.indexOf("/projects/" + key) !== -1; });
      if (!slug) return;
      var image = link.querySelector("img");
      if (!image) return;
      var frame = image.closest("figure") || image.parentElement;
      if (!frame) return;
      var spec = visuals[slug];
      image.style.opacity = "0";
      image.style.pointerEvents = "none";
      image.setAttribute("width", String(spec.width));
      image.setAttribute("height", String(spec.height));
      frame.style.position = "relative";
      frame.style.overflow = "hidden";
      frame.style.isolation = "isolate";
      frame.style.backgroundColor = spec.background;
      var art = frame.querySelector(":scope > .pma-art");
      var shouldObserve = false;
      if (!art) {
        art = document.createElement("div");
        art.className = "pma-art";
        art.setAttribute("aria-hidden", "true");
        frame.appendChild(art);
        shouldObserve = true;
      }
      if (art.getAttribute("data-project") !== slug) {
        art.className = "pma-art " + spec.className;
        art.setAttribute("data-project", slug);
        art.innerHTML = '<div class="pma-stage">' + templates[slug] + '</div>';
        shouldObserve = true;
      }
      var stage = art.querySelector(".pma-stage");
      if (stage) fitStage(frame, stage, spec.ratio);
      if (shouldObserve) {
        if (revealObserver) revealObserver.observe(art);
        else art.classList.add("is-visible");
        if (sizeObserver && frame.getAttribute("data-pma-sized") !== "true") {
          sizeObserver.observe(frame);
          frame.setAttribute("data-pma-sized", "true");
        }
      }
    });
  }

  var detailCopy = {
    "nyaya-setu": "A secure document workflow for legal records, verification, and traceable case files.",
    "costpilot": "Turn AWS cost signals into clear, practical actions for cloud teams.",
    "clean-route": "Compare faster routes with cleaner air, then choose what matters for the journey."
  };

  function applyDetailVisual() {
    var path = window.location.pathname.toLowerCase();
    var slug = Object.keys(visuals).find(function (key) { return path.replace(/\/$/, "").endsWith("/projects/" + key); });
    var root = document.documentElement;
    var activeSlug = slug || "";
    if (root.getAttribute("data-pma-detail-slug") !== activeSlug) {
      Object.keys(visuals).forEach(function (key) { root.classList.remove("pma-detail-" + key); });
      root.classList.toggle("pma-project-detail", !!slug);
      if (slug) root.classList.add("pma-detail-" + slug);
      root.setAttribute("data-pma-detail-slug", activeSlug);
    }
    if (!slug) return;

    var metadata = document.querySelector("main [data-framer-name=\"Text Content\"]");
    if (metadata) {
      var overview = metadata.querySelector(":scope > .pma-detail-overview");
      if (!overview) {
        overview = document.createElement("div");
        overview.className = "pma-detail-overview";
        metadata.appendChild(overview);
      }
      if (overview.getAttribute("data-project") !== slug) {
        overview.setAttribute("data-project", slug);
        overview.innerHTML = '<span>PROJECT OVERVIEW</span><p>' + detailCopy[slug] + '</p>';
      }
    }

    var frame = document.querySelector("main [data-framer-name=\"Image\"]");
    var image = frame && frame.querySelector("img");
    if (!frame || !image) return;
    var spec = visuals[slug];
    image.style.opacity = "0";
    image.style.pointerEvents = "none";
    frame.classList.add("pma-detail-hero");
    frame.style.position = "relative";
    frame.style.overflow = "hidden";
    frame.style.isolation = "isolate";
    frame.style.backgroundColor = spec.background;
    Array.prototype.forEach.call(frame.children, function (child) {
      if (/Frame$/.test(child.getAttribute("data-framer-name") || "")) child.style.display = "none";
    });

    var art = frame.querySelector(":scope > .pma-art");
    var shouldObserve = false;
    if (!art) {
      art = document.createElement("div");
      art.className = "pma-art";
      art.setAttribute("aria-hidden", "true");
      frame.appendChild(art);
      shouldObserve = true;
    }
    if (art.getAttribute("data-project") !== slug) {
      art.className = "pma-art " + spec.className;
      art.setAttribute("data-project", slug);
      art.innerHTML = '<div class="pma-stage">' + templates[slug] + '</div>';
      shouldObserve = true;
    }
    var stage = art.querySelector(".pma-stage");
    if (stage) fitStage(frame, stage, spec.ratio);
    if (shouldObserve) {
      if (revealObserver) revealObserver.observe(art);
      else art.classList.add("is-visible");
      if (sizeObserver && frame.getAttribute("data-pma-sized") !== "true") {
        sizeObserver.observe(frame);
        frame.setAttribute("data-pma-sized", "true");
      }
    }
  }

  function start() {
    applyVisuals(document);
    applyDetailVisual();
    var observer = new MutationObserver(function (records) {
      records.forEach(function (record) {
        if (record.type === "attributes") applyVisuals(record.target);
        else {
          applyVisuals(record.target);
          Array.prototype.forEach.call(record.addedNodes || [], applyVisuals);
        }
      });
      applyDetailVisual();
    });
    observer.observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ["src", "srcset", "href"] });
    if (!sizeObserver) window.addEventListener("resize", function () { applyVisuals(document); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true });
  else start();
})();
