declare global {
  interface Window {
    _debug: boolean;
    // toggle debug
    toggleDebug(): boolean;
    // to on debug
    debug(): void;
    // register to debug to the list
    registerDebuggable(d: Debuggable): void;
    // list
    debuggables: Debuggable[];
  }
}

interface Debuggable {
  debug(d: boolean): void;
}

// emplementation
window._debug = false;
window.debuggables = [];

window.toggleDebug = function () {
  window.debuggables.forEach((d) => d.debug(!window._debug));
  window._debug = !window._debug;
  return window._debug;
};

// debug
window.debug = function () {
  window.debuggables.forEach((d) => d.debug(true));
  window._debug = true;
};

window.registerDebuggable = function (d: Debuggable) {
  window.debuggables.push(d);
};

window.document.addEventListener("keyup", (e: KeyboardEvent) => {
  if (e.key === "F1") {
    window.toggleDebug();
  }
});
