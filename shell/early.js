// Asks for the program before anything else is read. A chat beside another one takes it from the page around it (see main.js), so it does not.
if (parent === window || !/[?&]one=[^&]/.test(location.search)) { const l = document.createElement('link'); l.rel = 'preload'; l.as = 'fetch'; l.crossOrigin = ''; l.href = './blood-code.wasm'; document.head.append(l) }
