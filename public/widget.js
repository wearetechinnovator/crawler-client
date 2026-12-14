(() => {
    const loader = document.currentScript;
    const key = loader?.getAttribute("data-key");
    if (!key || window.__CHAT_WIDGET_ROOT__) return;

    const host = document.createElement("div");
    const shadow = host.attachShadow({ mode: "closed" });
    const stylesheet = document.createElement("link");
    stylesheet.rel = "stylesheet";
    stylesheet.href = new URL("style.css", loader.src);
    const mount = document.createElement("div");
    shadow.append(stylesheet, mount);
    window.__CHAT_WIDGET_ROOT__ = mount;
    window.__CRAWLBOT_KEY__ = key;

    const script = document.createElement("script");
    script.src = new URL("script.js", loader.src);
    const load = () => {
        document.body.appendChild(host);
        document.head.appendChild(script);
    };
    if (document.body) load();
    else document.addEventListener("DOMContentLoaded", load, { once: true });
})();
