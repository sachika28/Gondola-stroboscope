/**
 * Bootstrap entry point for Cable-Sheave Stroboscope: Gravity Shift Adventure.
 */
(function (global) {
  window.addEventListener("DOMContentLoaded", () => {
    const canvas = document.getElementById("gameCanvas");
    const renderer = new global.CSSG.GameRenderer(canvas);
    const ui = new global.CSSG.UIController(canvas);
    const engine = new global.CSSG.GameEngine(canvas, renderer, ui);
    ui.attachEngine(engine);

    global.CSSG.instance = { engine, ui, renderer };
  });
})(window);
