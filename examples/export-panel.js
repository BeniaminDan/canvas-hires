// A small export panel, to show how your own UI can sit on top of the library.
// Add ?embed to the address to hide it, when a page around the example has its own controls.
export function exportPanel(hires) {
    if (new URLSearchParams(location.search).has("embed")) return;

    const panel = document.createElement("form");
    panel.className = "export";
    panel.innerHTML = `
        <fieldset>
            <legend>Scale</legend>
            ${[2, 4, 8, 16].map((n) => `<label><input type="radio" name="scale" value="${n}" ${n === 4 ? "checked" : ""} /><span>${n}×</span></label>`).join("")}
        </fieldset>
        <button type="submit">Export PNG</button>
        <progress max="1" value="0" hidden></progress>
        <output></output>`;
    document.body.append(panel);

    const button = panel.querySelector("button");
    const progress = panel.querySelector("progress");
    const output = panel.querySelector("output");

    panel.addEventListener("submit", async (event) => {
        event.preventDefault();
        button.disabled = true;
        progress.hidden = false;
        output.textContent = "";
        try {
            const shot = await hires.capture(undefined, {
                scale: Number(new FormData(panel).get("scale")),
                onProgress: (share) => (progress.value = share),
            });
            const link = document.createElement("a");
            link.href = URL.createObjectURL(shot.blob);
            link.download = `${document.title.split(" ·")[0].toLowerCase().replace(/\W+/g, "-")}-${shot.width}x${shot.height}.png`;
            link.click();
            output.textContent = `${shot.width} × ${shot.height}`;
            if (shot.warnings.length) output.title = shot.warnings.join("\n");
        } catch (error) {
            output.textContent = error.message;
        } finally {
            button.disabled = false;
            progress.hidden = true;
        }
    });
}
