#if os(macOS)
import Foundation
import Testing
@testable import SpreadsheetUI

@Suite("Reopen documents at launch")
@MainActor
struct ReopenDocumentsTests {
    private func defaults() -> UserDefaults {
        let name = "ReopenDocumentsTests-\(UUID().uuidString)"
        let defaults = UserDefaults(suiteName: name)!
        defaults.removePersistentDomain(forName: name)
        return defaults
    }

    @Test func preferenceIsOffByDefaultAndPersists() {
        let store = defaults()
        #expect(!ReopenDocuments(defaults: store).reopensAfterQuit)
        ReopenDocuments(defaults: store).reopensAfterQuit = true
        #expect(ReopenDocuments(defaults: store).reopensAfterQuit)
    }

    @Test func normalQuitWithPreferenceOffForgetsEarlierList() throws {
        let store = defaults()
        let stale = try JSONEncoder().encode([RecentEntry(path: "/a.xlsx", bookmark: Data())])
        store.set(stale, forKey: "SSReopenDocuments")
        ReopenDocuments(defaults: store).saveOpenDocuments()
        #expect(store.data(forKey: "SSReopenDocuments") == nil)
    }

    @Test func updateRelaunchIsNotedWithPreferenceOff() {
        let reopen = ReopenDocuments(defaults: defaults())
        #expect(!reopen.isRelaunchingForUpdate)
        reopen.noteUpdateRelaunch()
        #expect(reopen.isRelaunchingForUpdate)
    }

    @Test func listIsUsedOnce() throws {
        let store = defaults()
        // A file that no longer exists: skipped, but the list is still consumed.
        let gone = try JSONEncoder().encode([RecentEntry(path: "/nonexistent/gone.xlsx", bookmark: Data())])
        store.set(gone, forKey: "SSReopenDocuments")
        ReopenDocuments(defaults: store).reopenSavedDocuments()
        #expect(store.data(forKey: "SSReopenDocuments") == nil)
    }

    @Test func duplicatesKeepFrontMostPosition() {
        let entries = ["/a.xlsx", "/b.xlsx", "/a.xlsx", "/c.xlsx"].map { RecentEntry(path: $0, bookmark: Data()) }
        #expect(ReopenDocuments.uniqueEntries(entries).map(\.path) == ["/b.xlsx", "/a.xlsx", "/c.xlsx"])
    }
}
#endif
