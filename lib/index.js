// ==UserScript==
// @name         GitHub Old Header
// @version      1.0.0
// @description  Brings the old header links back.
// @author       Ionică Bizău <bizauionica@gmail.com> (http://ionicabizau.net)
// @match        https://github.com/*
// ==/UserScript==

(function () {

    var MARKER = "github-old-header";

    var LINKS = [
        ["Explore", "/explore"]
      , ["Gist", "https://gist.github.com"]
      , ["Blog", "https://github.blog"]
      , ["Pull Requests", "/pulls"]
      , ["Issues", "/issues"]
    ];

    function $ (sel) {
        return document.querySelector(sel);
    }

    // Get the logged in username
    function getUsername () {
        var meta = $("meta[name='user-login']")
          , legacy = $(".header-nav.user-nav.right .css-truncate-target")
          ;
        return (meta && meta.getAttribute("content")) || (legacy && legacy.textContent.trim()) || "";
    }

    function createLink (text, href, className) {
        var a = document.createElement("a");
        a.href = href;
        a.textContent = text;
        a.className = className || "";
        return a;
    }

    function run () {
        var me = getUsername();
        if (!me || document.querySelector("." + MARKER)) { return; }

        var links = LINKS.concat([[me, "/" + me]])
          , container = null
          , i = 0
          ;

        // Legacy header (<= 2016)
        var legacyNav = $(".header-nav.left");
        if (legacyNav) {
            legacyNav.innerHTML = "";
            legacyNav.classList.add(MARKER);
            for (; i < links.length; ++i) {
                var li = document.createElement("li");
                li.className = "header-nav-item";
                li.appendChild(createLink(links[i][0], links[i][1], "js-selected-navigation-item header-nav-link"));
                legacyNav.appendChild(li);
            }
            return;
        }

        // Global navigation header (2017 - 2023)
        var globalNav = $("header nav[aria-label='Global']");
        if (globalNav) {
            globalNav.innerHTML = "";
            globalNav.classList.add(MARKER);
            for (; i < links.length; ++i) {
                globalNav.appendChild(createLink(links[i][0], links[i][1], "js-selected-navigation-item Header-link mr-0 mr-lg-3 py-2 py-lg-0"));
            }
            return;
        }

        // Current header (AppHeader)
        var appHeaderStart = $(".AppHeader-globalBar-start");
        if (appHeaderStart) {
            container = document.createElement("nav");
            container.className = MARKER + " d-none d-md-flex flex-items-center";
            container.setAttribute("aria-label", "GitHub Old Header");
            container.style.marginLeft = "16px";
            for (; i < links.length; ++i) {
                var a = createLink(links[i][0], links[i][1], "AppHeader-context-item");
                a.style.marginRight = "4px";
                a.style.whiteSpace = "nowrap";
                container.appendChild(a);
            }
            appHeaderStart.appendChild(container);
        }
    }

    run();

    // GitHub navigates between pages without full reloads
    document.addEventListener("turbo:load", run);
    document.addEventListener("pjax:end", run);
})();
