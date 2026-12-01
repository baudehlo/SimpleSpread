#if os(macOS)
import AppKit
import SwiftUI

/// Reopens the files that were open when SimpleSpread last quit.
///
/// macOS window restoration stays off (restored windows were empty sheets,
/// see DocumentWindowHook), so this keeps its own list instead: at quit the
/// open documents' files are saved as security-scoped bookmarks, and at the
/// next launch they go through the normal open flow (OpenRequest).
///
/// After a normal Quit this happens only with the Settings ▸ General
/// preference on. After an update relaunch (Sparkle's Install and Relaunch)
/// it always happens: the user didn't choose to quit.
@MainActor
final class ReopenDocuments: ObservableObject {
    static let shared = ReopenDocuments()

    private static let preferenceKey = "ReopenDocumentsAtLaunch"
    private static let listKey = "SSReopenDocuments"

    /// Settings ▸ General: "Reopen documents from the last session".
    @Published var reopensAfterQuit: Bool {
        didSet { defaults.set(reopensAfterQuit, forKey: Self.preferenceKey) }
    }

    /// Set when Sparkle is about to quit and relaunch into an update.
    private(set) var isRelaunchingForUpdate = false

    private let defaults: UserDefaults

    init(defaults: UserDefaults = .standard) {
        self.defaults = defaults
        reopensAfterQuit = defaults.bool(forKey: Self.preferenceKey)
    }

    func noteUpdateRelaunch() {
        isRelaunchingForUpdate = true
    }

    /// At quit (applicationWillTerminate, after any unsaved-changes review):
    /// remember the open files, or forget any earlier list.
    func saveOpenDocuments() {
        guard reopensAfterQuit || isRelaunchingForUpdate else {
            defaults.removeObject(forKey: Self.listKey)
            return
        }
        // Back-most first, so the front-most window is opened last and ends
        // up in front. Untitled documents have no file to reopen.
        let urls = DocumentWindowHook.windowDocuments().reversed().compactMap(\.fileURL)
        let entries = Self.uniqueEntries(urls.map { url in
            RecentEntry(path: url.standardizedFileURL.path,
                        bookmark: (try? url.bookmarkData(options: .withSecurityScope,
                                                         includingResourceValuesForKeys: nil,
                                                         relativeTo: nil)) ?? Data())
        })
        if entries.isEmpty {
            defaults.removeObject(forKey: Self.listKey)
        } else if let data = try? JSONEncoder().encode(entries) {
            defaults.set(data, forKey: Self.listKey)
        }
    }

    /// At launch: open the files saved by the last quit (once; the list is
    /// cleared so a crash before the next quit doesn't reopen them again).
    func reopenSavedDocuments() {
        guard let data = defaults.data(forKey: Self.listKey) else { return }
        defaults.removeObject(forKey: Self.listKey)
        guard let entries = try? JSONDecoder().decode([RecentEntry].self, from: data) else { return }
        var front: URL?
        for entry in entries {
            // Resolves the bookmark and holds its security scope for the
            // session; a file since moved or deleted is skipped quietly.
            guard let url = RecentFilesManager.shared.urlForOpening(entry) else { continue }
            OpenRequest.post(url)
            front = url
        }
        // Files load in the background and finish in any order: bring the
        // one that was in front at quit forward once they're all in.
        if let front {
            AppDelegate.whenLoaderIdle { Self.bringForward(front) }
        }
    }

    private static func bringForward(_ url: URL, attempts: Int = 40) {
        // The first file in also closes the launch's Untitled window and
        // brings itself forward (SimpleSpreadAppMain.close); wait that out.
        let placeholderOpen = DocumentWindowHook.windowDocuments()
            .contains(where: DocumentStore.shared.isUntouchedPlaceholder)
        guard !placeholderOpen, let window = DocumentWindowHook.window(showingFileAt: url) else {
            if attempts > 0 {
                DispatchQueue.main.asyncAfter(deadline: .now() + 0.05) {
                    bringForward(url, attempts: attempts - 1)
                }
            }
            return
        }
        window.makeKeyAndOrderFront(nil)
    }

    /// One entry per file, keeping the last (front-most) position.
    nonisolated static func uniqueEntries(_ entries: [RecentEntry]) -> [RecentEntry] {
        var seen = Set<String>()
        return entries.reversed().filter {
            seen.insert(($0.path as NSString).standardizingPath).inserted
        }.reversed()
    }
}

/// Settings ▸ General.
struct GeneralSettingsView: View {
    @ObservedObject private var reopen = ReopenDocuments.shared

    var body: some View {
        Form {
            Toggle(isOn: $reopen.reopensAfterQuit) {
                Text("Reopen documents when SimpleSpread starts")
                #if APP_STORE
                Text("Files open at quit open again at the next launch.")
                #else
                Text("Files open at quit open again at the next launch. After an update they always reopen.")
                #endif
            }
        }
        .formStyle(.grouped)
        .frame(width: 560)
    }
}
#endif
