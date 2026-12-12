#if os(macOS)
import SwiftUI
import AppKit
import Combine
import SpreadsheetCore
import UniformTypeIdentifiers

public enum SimpleSpreadApp {
    /// MainActor: App.main() is main-actor-isolated (older compilers don't
    /// infer this call site's isolation; main.swift top-level code is
    /// implicitly MainActor, so callers need no change).
    @MainActor
    public static func run() {
        SimpleSpreadAppMain.main()
    }
}

struct SimpleSpreadAppMain: App {
    @NSApplicationDelegateAdaptor(AppDelegate.self) var appDelegate
    @Environment(\.openWindow) private var openWindow

    var body: some Scene {
        WindowGroup(for: Int.self) { $docID in
            DocumentWindowView(document: DocumentStore.shared.document(for: docID))
                .frame(minWidth: 640, minHeight: 400)
                // Finder double-click / `open <file>` / drag-onto-icon: route
                // each URL through the same open flow the File menu uses.
                .onReceive(OpenRequest.publisher) { requests in
                    // Every open window receives pending requests. Only the first
                    // one to claim the request opens the file; without this, N
                    // windows opened N copies.
                    for request in requests where request.claim() {
                        let url = request.url
                        // Already open: bring its window forward, not a second copy.
                        if let window = DocumentWindowHook.window(showingFileAt: url) {
                            if window.isMiniaturized { window.deminiaturize(nil) }
                            window.makeKeyAndOrderFront(nil)
                            RecentFilesManager.shared.record(url)
                            continue
                        }
                        // Loads in the background, with progress for big files.
                        FileLoader.open(url) { doc in
                            RecentFilesManager.shared.record(url)
                            // Untouched Untitled windows the app opened by
                            // itself give way to the file.
                            let spare = DocumentWindowHook.windowDocuments()
                                .filter(DocumentStore.shared.isUntouchedPlaceholder)
                            openWindow(value: DocumentStore.shared.register(doc))
                            Self.close(spare, onceWindowShows: doc)
                        }
                    }
                }
        } defaultValue: {
            DocumentStore.shared.createPlaceholder()
        }
        .defaultSize(width: 1100, height: 720)
        .commands {
            AppInfoCommands()
            FileCommands()
            EditCommands()
            ViewCommands()
            InsertCommands()
            DataCommands()
            FormatCommands()
        }
        Settings {
            AppSettingsView()
        }
    }

    /// Close the `spare` placeholder windows once `opened` has a window of
    /// its own (closing the last window first would quit the app). Each is
    /// checked again in case the user typed into it meanwhile.
    @MainActor
    private static func close(_ spare: [SpreadsheetDocument], onceWindowShows opened: SpreadsheetDocument,
                              attempts: Int = 40) {
        guard !spare.isEmpty else { return }
        guard DocumentWindowHook.window(showing: opened) != nil else {
            if attempts > 0 {
                DispatchQueue.main.asyncAfter(deadline: .now() + 0.05) {
                    close(spare, onceWindowShows: opened, attempts: attempts - 1)
                }
            }
            return
        }
        for doc in spare where DocumentStore.shared.isUntouchedPlaceholder(doc) {
            DocumentWindowHook.window(showing: doc)?.close()
        }
        // The file's window comes forward.
        DocumentWindowHook.window(showing: opened)?.makeKeyAndOrderFront(nil)
    }
}

/// One request to open a file. Retained until a window claims it, including
/// requests delivered before SwiftUI creates the first window at launch.
@MainActor
final class OpenRequest {
    private static var pending: [OpenRequest] = []
    private static let arrivals = CurrentValueSubject<Void, Never>(())

    /// The initial signal lets a new window consume requests received before
    /// it subscribed. Read the queue afresh so handled requests are not replayed.
    static var publisher: AnyPublisher<[OpenRequest], Never> {
        arrivals.map { pending }.eraseToAnyPublisher()
    }

    let url: URL
    private var claimed = false

    init(url: URL) {
        self.url = url
    }

    /// True for the first caller only.
    func claim() -> Bool {
        if claimed { return false }
        claimed = true
        Self.pending.removeAll { $0 === self }
        return true
    }

    /// Ask the open windows to open `url` (exactly once).
    static func post(_ url: URL) {
        pending.append(OpenRequest(url: url))
        arrivals.send(())
    }
}

final class AppDelegate: NSObject, NSApplicationDelegate {
    /// Finder double-click, `open <file>`, drag-onto-Dock-icon.
    func application(_ application: NSApplication, open urls: [URL]) {
        for url in urls {
            OpenRequest.post(url)
        }
    }

    func applicationWillFinishLaunching(_ notification: Notification) {
        // Restoration runs before didFinishLaunching, so opt out here.
        UserDefaults.standard.register(defaults: ["NSQuitAlwaysKeepsWindows": false])
    }

    func applicationDidFinishLaunching(_ notification: Notification) {
        FontChoices.prepare()
        MainActor.assumeIsolated {
            AppearanceSetting.shared.apply()
            AppLicense.shared.start()
        }
        // The MCP server for AI agents, if the user turned it on (never for
        // the headless hooks, which may run beside the real app).
        let env = ProcessInfo.processInfo.environment
        if env["SIMPLESPREAD_SCREENSHOT"] == nil, env["SIMPLESPREAD_OPEN"] == nil {
            MainActor.assumeIsolated {
                AgentAccess.shared.startIfEnabled()
                // The files open at the last quit (after an update, or with
                // the Settings ▸ General preference on).
                ReopenDocuments.shared.reopenSavedDocuments()
            }
        }
        // Running as a bare SwiftPM binary (no bundle): become a regular app.
        NSApp.setActivationPolicy(.regular)
        NSApp.activate(ignoringOtherApps: true)

        // Sparkle schedules its own automatic checks (per the Info.plist
        // SUEnableAutomaticChecks / SUScheduledCheckInterval settings); no
        // manual launch check is needed. Touching SparkleUpdater.shared here
        // would start it before a scene exists, so leave it to first menu use.

        // Headless open hook: drive the real open→window flow. With a
        // screenshot request the capture hook terminates; otherwise quit after
        // a moment so the hook never leaves an app running.
        if let openPath = ProcessInfo.processInfo.environment["SIMPLESPREAD_OPEN"] {
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.6) {
                OpenRequest.post(URL(fileURLWithPath: openPath))
                if ProcessInfo.processInfo.environment["SIMPLESPREAD_SCREENSHOT"] == nil {
                    // Files load in the background: quit once it has opened.
                    Self.whenLoaderIdle {
                        DispatchQueue.main.asyncAfter(deadline: .now() + 0.5) {
                            NSApp.terminate(nil)
                        }
                    }
                }
            }
        }

        // Headless smoke-test hook: render the main window to a PNG and quit.
        if let path = ProcessInfo.processInfo.environment["SIMPLESPREAD_SCREENSHOT"] {
            DispatchQueue.main.asyncAfter(deadline: .now() + 2.0) {
                // A file opened by SIMPLESPREAD_OPEN may still be loading.
                Self.whenLoaderIdle {
                    DispatchQueue.main.asyncAfter(deadline: .now() + 0.3) {
                        Self.captureMainWindow(to: path)
                        NSApp.terminate(nil)
                    }
                }
            }
        }

    }

    /// Run `body` once no file is loading (polled; for the headless hooks).
    @MainActor
    static func whenLoaderIdle(_ body: @escaping @MainActor () -> Void) {
        if FileLoader.isIdle {
            body()
        } else {
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.1) { whenLoaderIdle(body) }
        }
    }

    @MainActor
    static func captureMainWindow(to path: String) {
        // Prefer the key/main window (the most recently opened one) so open
        // hooks screenshot the document they just loaded, not the launch window.
        let window = NSApp.keyWindow ?? NSApp.mainWindow
            ?? NSApp.windows.first(where: { $0.isVisible })
        guard let window,
              let contentView = window.contentView,
              let root = contentView.superview ?? window.contentView else { return }
        guard let rep = root.bitmapImageRepForCachingDisplay(in: root.bounds) else { return }
        root.cacheDisplay(in: root.bounds, to: rep)
        if let data = rep.representation(using: .png, properties: [:]) {
            try? data.write(to: URL(fileURLWithPath: path))
        }
    }

    func applicationWillTerminate(_ notification: Notification) {
        let env = ProcessInfo.processInfo.environment
        if env["SIMPLESPREAD_SCREENSHOT"] == nil, env["SIMPLESPREAD_OPEN"] == nil {
            // Before the scopes go: bookmarks need access to their files.
            MainActor.assumeIsolated { ReopenDocuments.shared.saveOpenDocuments() }
        }
        // Relinquish security-scoped resources opened via Open Recent.
        MainActor.assumeIsolated { RecentFilesManager.shared.releaseAllScopes() }
    }

    /// Quit with unsaved documents: ask before throwing edits away. The
    /// headless screenshot/open hooks quit on their own and must never block.
    func applicationShouldTerminate(_ sender: NSApplication) -> NSApplication.TerminateReply {
        let env = ProcessInfo.processInfo.environment
        if env["SIMPLESPREAD_SCREENSHOT"] != nil || env["SIMPLESPREAD_OPEN"] != nil {
            return .terminateNow
        }
        return MainActor.assumeIsolated {
            // A save still being written counts as unsaved work.
            if DocumentSaving.modifiedDocumentWindows().isEmpty, BackgroundFileTask.isIdle { return .terminateNow }
            DocumentSaving.reviewBeforeQuit { ok in
                sender.reply(toApplicationShouldTerminate: ok)
            }
            return .terminateLater
        }
    }

    func applicationShouldTerminateAfterLastWindowClosed(_ sender: NSApplication) -> Bool {
        true
    }

    /// No window restoration: files are not reopened at launch, so restored
    /// windows were empty sheets (and piled up after crashes or forced quits).
    func application(_ app: NSApplication, shouldSaveSecureApplicationState coder: NSCoder) -> Bool {
        false
    }

    func application(_ app: NSApplication, shouldRestoreSecureApplicationState coder: NSCoder) -> Bool {
        false
    }

    func applicationSupportsSecureRestorableState(_ app: NSApplication) -> Bool {
        true
    }
}

/// App-menu items: "Check for Updates…" plus the automatic-check toggle,
/// placed just under "About SimpleSpread". Backed by Sparkle.
#if APP_STORE
/// The App Store build has no updater of its own; it has the trial's
/// unlock instead.
struct AppInfoCommands: Commands {
    @ObservedObject private var license = AppLicense.shared

    var body: some Commands {
        CommandGroup(after: .appInfo) {
            Button("Unlock SimpleSpread…") { license.presentUnlock() }
                .disabled(!license.isUnlockAvailable)
        }
    }
}
#else
struct AppInfoCommands: Commands {
    @ObservedObject private var updater = SparkleUpdater.shared

    var body: some Commands {
        CommandGroup(after: .appInfo) {
            Button("Check for Updates…") {
                updater.checkForUpdates()
            }
            .disabled(!updater.canCheckForUpdates)

            Toggle("Automatically Check for Updates",
                   isOn: Binding(
                    get: { updater.automaticallyChecksForUpdates },
                    set: { updater.automaticallyChecksForUpdates = $0 }))
        }
    }
}

#endif

struct FileCommands: Commands {
    @FocusedValue(\.spreadsheetDocument) var document
    @Environment(\.openWindow) private var openWindow
    @ObservedObject private var recent = RecentFilesManager.shared

    var body: some Commands {
        CommandGroup(replacing: .newItem) {
            Button("New") {
                // Reader mode (the trial is over): nothing to type into.
                guard AppLicense.shared.allowsEditing else { return AppLicense.shared.presentUnlock() }
                openWindow(value: DocumentStore.shared.create())
            }
            .keyboardShortcut("n", modifiers: .command)

            Button("Open…") {
                openDocument()
            }
            .keyboardShortcut("o", modifiers: .command)

            Menu("Open Recent") {
                ForEach(recent.entries, id: \.path) { entry in
                    Button(entry.displayName) {
                        openRecent(entry)
                    }
                    .disabled(!entry.exists)
                }
                if !recent.entries.isEmpty {
                    Divider()
                    Button("Clear Menu") { recent.clear() }
                }
            }
            .disabled(recent.entries.isEmpty)

            Divider()

            // SwiftUI doesn't always supply a working Close item for a
            // WindowGroup with custom commands (⌘W was beeping); provide it.
            Button("Close") {
                NSApp.keyWindow?.performClose(nil)
            }
            .keyboardShortcut("w", modifiers: .command)
        }
        CommandGroup(replacing: .saveItem) {
            Button("Save") {
                save(as: false)
            }
            .keyboardShortcut("s", modifiers: .command)
            .disabled(document == nil)

            Button("Save As…") {
                save(as: true)
            }
            .keyboardShortcut("s", modifiers: [.command, .shift])
            .disabled(document == nil)

            Divider()

            Button("Import CSV as Sheet…") {
                importCSV()
            }
            .disabled(document == nil)

            Button("Export Sheet as CSV…") {
                exportCSV()
            }
            .disabled(document == nil)
        }
    }

    @MainActor private func openDocument() {
        let panel = NSOpenPanel()
        // Some CSV/TSV files are identified as public.plain-text on disk, so allow plain text too.
        panel.allowedContentTypes = [xlsxType, xlsType, .commaSeparatedText, .tabSeparatedText,
                                     .plainText, .text]
        panel.allowsOtherFileTypes = true
        panel.allowsMultipleSelection = false
        guard panel.runModal() == .OK, let url = panel.url else { return }
        // Route through the same notification the Finder-open path uses; its
        // handler lives in the scene's view hierarchy where openWindow is
        // reliably wired (openWindow from a Commands struct can no-op).
        OpenRequest.post(url)
    }

    @MainActor private func openRecent(_ entry: RecentEntry) {
        guard let url = RecentFilesManager.shared.urlForOpening(entry) else {
            let alert = NSAlert()
            alert.messageText = String(localized: "Can’t open “\(entry.displayName)”", bundle: AppResources.bundle)
            alert.informativeText = String(localized: "The file may have been moved, renamed, or deleted.", bundle: AppResources.bundle)
            alert.runModal()
            return
        }
        OpenRequest.post(url)
    }

    @MainActor private func save(as forceAs: Bool) {
        guard let document else { return }
        document.commitPendingEdit()
        DocumentSaving.save(document, as: forceAs, in: NSApp.keyWindow)
    }

    @MainActor private func importCSV() {
        guard let document else { return }
        document.commitPendingEdit()
        guard !document.refuseIfReadOnly() else { return }
        let panel = NSOpenPanel()
        panel.allowedContentTypes = [.commaSeparatedText, .tabSeparatedText, .plainText]
        guard panel.runModal() == .OK, let url = panel.url else { return }
        BackgroundCSV.importSheet(into: document, from: url, in: NSApp.keyWindow) { error in
            presentError(error, message: String(localized: "Could not import CSV", bundle: AppResources.bundle))
        }
    }

    @MainActor private func exportCSV() {
        guard let document else { return }
        document.commitPendingEdit()
        guard !document.refuseIfReadOnly() else { return }
        let panel = NSSavePanel()
        panel.allowedContentTypes = [.commaSeparatedText]
        panel.nameFieldStringValue = document.activeSheet.name + ".csv"
        guard panel.runModal() == .OK, let url = panel.url else { return }
        BackgroundCSV.exportActiveSheet(of: document, to: url, in: NSApp.keyWindow) { error in
            presentError(error, message: String(localized: "Could not export CSV", bundle: AppResources.bundle))
        }
    }

    @MainActor private func presentError(_ error: Error, message: String) {
        let alert = NSAlert()
        alert.messageText = message
        alert.informativeText = error.localizedDescription
        alert.runModal()
    }
}
#endif
