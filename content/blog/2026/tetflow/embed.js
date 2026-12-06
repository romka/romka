(() => {
    const player = document.currentScript.parentElement;
    const button = player.querySelector("button");
    if (!document.fullscreenEnabled || !player.requestFullscreen) return;
    const enterLabel = button.title;
    button.hidden = false;
    document.addEventListener("fullscreenchange", () => {
        button.title = document.fullscreenElement === player ? button.dataset.exit : enterLabel;
        button.setAttribute("aria-label", button.title);
    });
    button.addEventListener("click", async () => {
        try {
            if (document.fullscreenElement === player) await document.exitFullscreen();
            else await player.requestFullscreen();
        } catch {
            player.querySelector("a").focus();
        }
    });
})();
