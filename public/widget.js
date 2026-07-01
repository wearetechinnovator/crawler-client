(() => {
    const host = document.createElement("div");
    document.body.appendChild(host);

    const shadow = host.attachShadow({
        mode: "closed"
    });

    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "http://localhost:5173/style.css";

    shadow.appendChild(link);

    const mount = document.createElement("div");
    shadow.appendChild(mount);

    window.__CHAT_WIDGET_ROOT__ = mount;


    const script = document.createElement("script");
    script.src = "http://localhost:5173/script.js";
    const currentScript = document.currentScript;


    window.__CRAWLBOT_KEY__ =  currentScript?.getAttribute("data-key");

    document.head.appendChild(script);

})();