// Blood Code for the Mac: one window around the same files T3 Code loads, drawn by the web view macOS already has.
import AppKit
import WebKit

let web = Bundle.main.resourceURL!.appendingPathComponent("web").standardizedFileURL
let types = ["html": "text/html; charset=utf-8", "js": "text/javascript; charset=utf-8", "css": "text/css; charset=utf-8", "wasm": "application/wasm", "svg": "image/svg+xml", "woff2": "font/woff2", "wgsl": "text/plain; charset=utf-8"]
let policy = "default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data: http: https:; media-src 'self' blob: http: https:; font-src 'self' data:; connect-src 'self' blob: http: https: ws: wss:; frame-src 'self' blob: http: https:; object-src 'none'; base-uri 'none'; form-action 'none'"

final class Files: NSObject, WKURLSchemeHandler {
    func webView(_ view: WKWebView, start task: WKURLSchemeTask) {
        let url = task.request.url!, path = url.path == "/" || url.path.isEmpty ? "/index.html" : url.path
        let file = web.appendingPathComponent(path).standardizedFileURL
        guard url.host == "app", file.path.hasPrefix(web.path + "/"), let body = try? Data(contentsOf: file) else {
            task.didReceive(HTTPURLResponse(url: url, statusCode: 404, httpVersion: nil, headerFields: nil)!); task.didFinish(); return
        }
        task.didReceive(HTTPURLResponse(url: url, statusCode: 200, httpVersion: nil, headerFields: ["Content-Type": types[file.pathExtension] ?? "application/octet-stream", "Content-Security-Policy": policy])!)
        task.didReceive(body); task.didFinish()
    }
    func webView(_ view: WKWebView, stop task: WKURLSchemeTask) {}
}

final class App: NSObject, NSApplicationDelegate, WKNavigationDelegate, WKUIDelegate, WKScriptMessageHandler, WKDownloadDelegate {
    var window: NSWindow!, view: WKWebView!, press: NSEvent?
    let files = Files()

    func applicationDidFinishLaunching(_ note: Notification) {
        let config = WKWebViewConfiguration()
        config.setURLSchemeHandler(files, forURLScheme: "bloodcode")
        config.userContentController.add(self, name: "blood")
        config.preferences.isElementFullscreenEnabled = true
        view = WKWebView(frame: .zero, configuration: config)
        view.navigationDelegate = self; view.uiDelegate = self; view.underPageBackgroundColor = NSColor(red: 0.067, green: 0.039, blue: 0.039, alpha: 1)
        view.setValue(false, forKey: "drawsBackground")
        #if DEBUG
        view.isInspectable = true
        #endif
        window = NSWindow(contentRect: NSRect(x: 0, y: 0, width: 1280, height: 820), styleMask: [.titled, .closable, .miniaturizable, .resizable, .fullSizeContentView], backing: .buffered, defer: false)
        window.title = "Blood Code"; window.titleVisibility = .hidden; window.titlebarAppearsTransparent = true; window.isReleasedWhenClosed = false
        // An empty toolbar gives the window buttons the height of the page's own bar.
        let bar = NSToolbar(); window.toolbar = bar; window.toolbarStyle = .unified
        window.minSize = NSSize(width: 720, height: 480); window.backgroundColor = view.underPageBackgroundColor; window.contentView = view
        window.center(); window.setFrameAutosaveName("main")
        NSEvent.addLocalMonitorForEvents(matching: .leftMouseDown) { self.press = $0; return $0 }
        NSApp.mainMenu = menu()
        view.load(URLRequest(url: URL(string: "bloodcode://app/")!))
        window.makeKeyAndOrderFront(nil); NSApp.activate()
    }
    func applicationShouldTerminateAfterLastWindowClosed(_ app: NSApplication) -> Bool { true }

    func userContentController(_ c: WKUserContentController, didReceive m: WKScriptMessage) {
        guard m.frameInfo.isMainFrame else { return }
        switch m.body as? String {
        case "drag": if let press { window.performDrag(with: press) }
        case "zoom": window.performZoom(nil)
        default: break
        }
    }

    // Only the app's own page loads in the window. Everything else opens in the browser.
    func webView(_ v: WKWebView, decidePolicyFor a: WKNavigationAction, decisionHandler done: @escaping @MainActor (WKNavigationActionPolicy) -> Void) {
        guard let url = a.request.url else { return done(.cancel) }
        if a.shouldPerformDownload { return done(["bloodcode", "http", "https", "blob", "data"].contains(url.scheme) ? .download : .cancel) }
        if url.scheme == "bloodcode" { return done(url.host == "app" ? .allow : .cancel) }
        if a.targetFrame?.isMainFrame == false { return done(["http", "https", "blob", "about"].contains(url.scheme) ? .allow : .cancel) }
        outside(url); done(.cancel)
    }
    func webView(_ v: WKWebView, createWebViewWith c: WKWebViewConfiguration, for a: WKNavigationAction, windowFeatures f: WKWindowFeatures) -> WKWebView? { if let url = a.request.url { outside(url) }; return nil }
    // Files the page saves, and files it asks for.
    func webView(_ v: WKWebView, navigationAction a: WKNavigationAction, didBecome d: WKDownload) { d.delegate = self }
    func download(_ d: WKDownload, decideDestinationUsing r: URLResponse, suggestedFilename name: String, completionHandler done: @escaping @MainActor (URL?) -> Void) {
        let panel = NSSavePanel(); panel.nameFieldStringValue = name; panel.canCreateDirectories = true
        panel.beginSheetModal(for: window) { answer in
            guard answer == .OK, let url = panel.url else { return done(nil) }
            // The panel asked before about a file that is there, and a download does not write over one.
            try? FileManager.default.removeItem(at: url); done(url)
        }
    }
    func download(_ d: WKDownload, didFailWithError error: Error, resumeData: Data?) {
        if (error as? URLError)?.code == .cancelled { return }
        NSAlert(error: error).beginSheetModal(for: window)
    }
    func webView(_ v: WKWebView, runOpenPanelWith p: WKOpenPanelParameters, initiatedByFrame f: WKFrameInfo, completionHandler done: @escaping @MainActor ([URL]?) -> Void) {
        let panel = NSOpenPanel(); panel.allowsMultipleSelection = p.allowsMultipleSelection; panel.canChooseDirectories = p.allowsDirectories; panel.canChooseFiles = true
        panel.beginSheetModal(for: window) { done($0 == .OK ? panel.urls : nil) }
    }
    func outside(_ url: URL) { if ["http", "https", "mailto"].contains(url.scheme) { NSWorkspace.shared.open(url) } }
    func webViewWebContentProcessDidTerminate(_ v: WKWebView) { v.reload() }
    #if DEBUG
    // BLOOD_TEST names a script to run in the page once it has loaded; what it returns is printed. "shot:<path>" lines are saved as pictures.
    func webView(_ v: WKWebView, didFinish n: WKNavigation!) {
        guard let path = ProcessInfo.processInfo.environment["BLOOD_TEST"], let all = try? String(contentsOfFile: path, encoding: .utf8) else { return }
        unsetenv("BLOOD_TEST")
        let began = ProcessInfo.processInfo.systemUptime
        Task { @MainActor in
            for step in all.components(separatedBy: "\n---\n") {
                if step.hasPrefix("wait:") { try? await Task.sleep(for: .seconds(Double(step.dropFirst(5)) ?? 1)); continue }
                if step.hasPrefix("shot:") { if let i = try? await v.takeSnapshot(configuration: nil), let t = i.tiffRepresentation, let b = NSBitmapImageRep(data: t)?.representation(using: .png, properties: [:]) { try? b.write(to: URL(fileURLWithPath: String(step.dropFirst(5)).trimmingCharacters(in: .whitespacesAndNewlines))) }; continue }
                do { print(String(format: "%.2fs", ProcessInfo.processInfo.systemUptime - began), try await v.callAsyncJavaScript(step, arguments: [:], in: nil, contentWorld: .page) ?? "nil") } catch { print("FAIL", (error as NSError).userInfo["WKJavaScriptExceptionMessage"] ?? error) }
                fflush(stdout)
            }
            if ProcessInfo.processInfo.environment["BLOOD_STAY"] == nil { NSApp.terminate(nil) }
        }
    }
    #endif
    @objc func reload() { view.reload() }

    func menu() -> NSMenu {
        let bar = NSMenu()
        func add(_ title: String, _ items: [(String, Selector?, String, NSEvent.ModifierFlags)]) {
            let m = NSMenu(title: title), i = NSMenuItem(); i.submenu = m; bar.addItem(i)
            for (t, s, k, f) in items { if t == "-" { m.addItem(.separator()) } else { let n = NSMenuItem(title: t, action: s, keyEquivalent: k); n.keyEquivalentModifierMask = f; m.addItem(n) } }
        }
        let c = NSEvent.ModifierFlags.command
        add("Blood Code", [("About Blood Code", #selector(NSApplication.orderFrontStandardAboutPanel(_:)), "", c), ("-", nil, "", c), ("Hide Blood Code", #selector(NSApplication.hide(_:)), "h", c), ("Hide Others", #selector(NSApplication.hideOtherApplications(_:)), "h", [.command, .option]), ("-", nil, "", c), ("Quit Blood Code", #selector(NSApplication.terminate(_:)), "q", c)])
        add("Edit", [("Undo", Selector(("undo:")), "z", c), ("Redo", Selector(("redo:")), "z", [.command, .shift]), ("-", nil, "", c), ("Cut", #selector(NSText.cut(_:)), "x", c), ("Copy", #selector(NSText.copy(_:)), "c", c), ("Paste", #selector(NSText.paste(_:)), "v", c), ("Paste and Match Style", #selector(NSTextView.pasteAsPlainText(_:)), "v", [.command, .shift, .option]), ("Select All", #selector(NSText.selectAll(_:)), "a", c)])
        add("View", [("Reload", #selector(reload), "r", c), ("Enter Full Screen", #selector(NSWindow.toggleFullScreen(_:)), "f", [.command, .control])])
        add("Window", [("Minimize", #selector(NSWindow.performMiniaturize(_:)), "m", c), ("Zoom", #selector(NSWindow.performZoom(_:)), "", c), ("Close", #selector(NSWindow.performClose(_:)), "w", c)])
        return bar
    }
}

let app = NSApplication.shared, delegate = App()
app.delegate = delegate
app.setActivationPolicy(.regular)
app.run()
