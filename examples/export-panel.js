// A small export panel, to show how your own UI can drive the library.
export function exportPanel(hires) {
    const panel = document.createElement("div");
    panel.className = "export";
    panel.innerHTML = `
        <label>Scale <select name="scale"><option>2</option><option selected>4</option><option>8</option><option>16</option></select></label>
        <button type="button">Export PNG</button>
        <output></output>`;
    document.body.append(panel);

    const button = panel.querySelector("button");
    const output = panel.querySelector("output");
    button.addEventListener("click", async () => {
        button.disabled = true;
        try {
            const scale = Number(panel.querySelector("select").value);
            const shot = await hires.capture(undefined, {
                scale,
                onProgress: (progress) => (output.textContent = `${Math.round(progress * 100)}%`),
            });
            const link = document.createElement("a");
            link.href = URL.createObjectURL(shot.blob);
            link.download = `export-${shot.width}x${shot.height}.png`;
            link.click();
            output.textContent = `${shot.width} × ${shot.height}`;
        } catch (error) {
            output.textContent = error.message;
        } finally {
            button.disabled = false;
        }
    });
}
