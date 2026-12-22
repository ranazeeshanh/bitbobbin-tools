import AppKit
import WebKit
import UniformTypeIdentifiers

// A local desktop shell. No remote scripts, analytics, account or server is used.
final class Studio: NSObject, NSApplicationDelegate, WKNavigationDelegate, WKUIDelegate, WKDownloadDelegate {
    var window: NSWindow!
    var web: WKWebView!
    var picker: NSPopUpButton!
    var views: [Int: WKWebView] = [:]
    var toolbar: NSStackView!
    let tools = [("Vector Studio", "bitbobbin-vector-studio"), ("Motion Studio", "bitbobbin-motion-studio"), ("Lottie Player", "bitbobbin-lottie-player"), ("3D Studio", "bitbobbin-3d-studio"), ("Board", "bitbobbin-board")]
    var root: URL { Bundle.main.resourceURL!.appendingPathComponent("tools", isDirectory: true) }
    func applicationDidFinishLaunching(_ notification: Notification) {
        let menu = NSMenu()
        let appItem = NSMenuItem(); menu.addItem(appItem)
        let appMenu = NSMenu(); appItem.submenu = appMenu
        appMenu.addItem(withTitle: "About Bitbobbin Studio", action: #selector(about), keyEquivalent: "")
        appMenu.addItem(NSMenuItem.separator())
        appMenu.addItem(withTitle: "Quit Bitbobbin Studio", action: #selector(NSApplication.terminate(_:)), keyEquivalent: "q")
        let editItem = NSMenuItem(title: "Edit", action: nil, keyEquivalent: ""); menu.addItem(editItem)
        let edit = NSMenu(title: "Edit"); editItem.submenu = edit
        for (name, selector, key) in [("Undo", "undo:", "z"), ("Cut", "cut:", "x"), ("Copy", "copy:", "c"), ("Paste", "paste:", "v"), ("Select All", "selectAll:", "a")] {
            edit.addItem(withTitle: name, action: Selector(selector), keyEquivalent: key)
        }
        NSApp.mainMenu = menu
        window = NSWindow(contentRect: NSRect(x: 0, y: 0, width: 1280, height: 850), styleMask: [.titled, .closable, .miniaturizable, .resizable], backing: .buffered, defer: false)
        window.title = "Bitbobbin Studio"
        window.minSize = NSSize(width: 760, height: 600)
        let container = NSView(); window.contentView = container
        picker = NSPopUpButton(frame: .zero); picker.addItems(withTitles: tools.map { $0.0 }); picker.target = self; picker.action = #selector(changeTool)
        picker.toolTip = "Choose a Bitbobbin tool"
        let home = NSButton(title: "Reload tool", target: self, action: #selector(reloadTool))
        home.toolTip = "Reload the selected tool. Save your current work first."
        let bar = NSStackView(views: [NSTextField(labelWithString: "Bitbobbin Studio"), picker, home]); bar.orientation = .horizontal; bar.spacing = 18
        toolbar = bar
        let config = WKWebViewConfiguration(); config.preferences.javaScriptCanOpenWindowsAutomatically = false
        web = WKWebView(frame: .zero, configuration: config); web.navigationDelegate = self; web.uiDelegate = self
        views[0] = web
        NSApp.applicationIconImage = NSImage(contentsOf: root.appendingPathComponent("bitbobbin-vector-studio/brand/favicon.svg"))
        for view in [bar, web!] { view.translatesAutoresizingMaskIntoConstraints = false; container.addSubview(view) }
        NSLayoutConstraint.activate([bar.leadingAnchor.constraint(equalTo: container.leadingAnchor, constant: 16), bar.topAnchor.constraint(equalTo: container.topAnchor, constant: 8), bar.heightAnchor.constraint(equalToConstant: 36), web.leadingAnchor.constraint(equalTo: container.leadingAnchor), web.trailingAnchor.constraint(equalTo: container.trailingAnchor), web.topAnchor.constraint(equalTo: bar.bottomAnchor, constant: 8), web.bottomAnchor.constraint(equalTo: container.bottomAnchor)])
        changeTool(); window.center(); window.makeKeyAndOrderFront(nil); NSApp.activate(ignoringOtherApps: true)
    }
    @objc func changeTool() {
        let index = max(0, picker.indexOfSelectedItem)
        if let previous = views[index] {
            if previous !== web { web.removeFromSuperview(); web = previous; attachView() }
        } else {
            web.removeFromSuperview()
            let config = WKWebViewConfiguration(); config.preferences.javaScriptCanOpenWindowsAutomatically = false
            web = WKWebView(frame: .zero, configuration: config); web.navigationDelegate = self; web.uiDelegate = self
            views[index] = web; attachView()
        }
        let url = root.appendingPathComponent(tools[index].1).appendingPathComponent("index.html")
        if web.url == nil { web.loadFileURL(url, allowingReadAccessTo: root) }
        window.title = "Bitbobbin " + tools[index].0
    }
    func attachView() {
        let container = window.contentView!
        web.translatesAutoresizingMaskIntoConstraints = false; container.addSubview(web)
        NSLayoutConstraint.activate([web.leadingAnchor.constraint(equalTo: container.leadingAnchor), web.trailingAnchor.constraint(equalTo: container.trailingAnchor), web.topAnchor.constraint(equalTo: toolbar.bottomAnchor, constant: 8), web.bottomAnchor.constraint(equalTo: container.bottomAnchor)])
    }
    @objc func reloadTool() {
        let alert = NSAlert(); alert.messageText = "Reload this tool?"; alert.informativeText = "Save your work first. Unsaved changes in this tool will be lost."; alert.addButton(withTitle: "Cancel"); alert.addButton(withTitle: "Reload")
        if alert.runModal() == .alertSecondButtonReturn { web.reload() }
    }
    @objc func about() {
        let alert = NSAlert(); alert.messageText = "Bitbobbin Studio 0.1.0"; alert.informativeText = "Five local creative tools. Bitbobbin provides the interface and desktop integration. Original engine credits and licences remain available inside each tool. This development build is not notarized."; alert.runModal()
    }
    func applicationShouldTerminateAfterLastWindowClosed(_ sender: NSApplication) -> Bool { true }
    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        guard let url = action.request.url else { decisionHandler(.cancel); return }
        if action.shouldPerformDownload { decisionHandler(.download); return }
        if url.isFileURL {
            let allowed = url.resolvingSymlinksInPath().path.hasPrefix(root.resolvingSymlinksInPath().path + "/")
            decisionHandler(allowed ? .allow : .cancel); return
        }
        if url.scheme == "blob" || url.scheme == "about" { decisionHandler(.allow); return }
        if action.navigationType == .linkActivated && ["https", "http"].contains(url.scheme ?? "") { NSWorkspace.shared.open(url) }
        decisionHandler(.cancel)
    }
    func webView(_ webView: WKWebView, navigationAction: WKNavigationAction, didBecome download: WKDownload) { download.delegate = self }
    func webView(_ webView: WKWebView, navigationResponse: WKNavigationResponse, didBecome download: WKDownload) { download.delegate = self }
    func download(_ download: WKDownload, decideDestinationUsing response: URLResponse, suggestedFilename: String, completionHandler: @escaping (URL?) -> Void) {
        let panel = NSSavePanel(); panel.nameFieldStringValue = URL(fileURLWithPath: suggestedFilename).lastPathComponent
        panel.beginSheetModal(for: window) { result in completionHandler(result == .OK ? panel.url : nil) }
    }
    func download(_ download: WKDownload, didFailWithError error: Error, resumeData: Data?) { showError(error.localizedDescription) }
    func webView(_ webView: WKWebView, runOpenPanelWith parameters: WKOpenPanelParameters, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping ([URL]?) -> Void) {
        let panel = NSOpenPanel(); panel.canChooseDirectories = false; panel.allowsMultipleSelection = parameters.allowsMultipleSelection
        panel.beginSheetModal(for: window) { result in completionHandler(result == .OK ? panel.urls : nil) }
    }
    func webView(_ webView: WKWebView, runJavaScriptAlertPanelWithMessage message: String, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping () -> Void) { showError(message); completionHandler() }
    func webView(_ webView: WKWebView, runJavaScriptConfirmPanelWithMessage message: String, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping (Bool) -> Void) {
        let alert = NSAlert(); alert.messageText = message; alert.addButton(withTitle: "Continue"); alert.addButton(withTitle: "Cancel"); completionHandler(alert.runModal() == .alertFirstButtonReturn)
    }
    func showError(_ message: String) { let alert = NSAlert(); alert.messageText = "Bitbobbin Studio"; alert.informativeText = message; alert.runModal() }
}
let application = NSApplication.shared
let delegate = Studio()
application.delegate = delegate
application.setActivationPolicy(.regular)
application.run()
