#if os(macOS) && !APP_STORE // the App Store updates the App Store build
import Foundation
import Combine
import Sparkle

/// Thin wrapper around Sparkle's standard updater controller.
///
/// Sparkle performs the full in-place update: it downloads the signed DMG from
/// the appcast, verifies the EdDSA signature (and, on notarized builds, the
/// Apple code signature), replaces the running `.app` after it quits, and
/// relaunches it. Configuration (SUFeedURL, SUPublicEDKey, automatic-check
/// settings) lives in the bundle Info.plist, injected by the build scripts.
@MainActor
public final class SparkleUpdater: ObservableObject {
    public static let shared = SparkleUpdater()

    private let controller: SPUStandardUpdaterController
    /// Held strongly: the controller keeps only a weak reference.
    private let delegate = UpdaterDelegate()
    /// False in unbundled/dev/CI runs where Sparkle has no feed configured;
    /// the updater is never started there, so it can't block on a modal error.
    private let isConfigured: Bool

    /// True once Sparkle is configured and idle enough to start a check
    /// (drives the menu item's enabled state).
    @Published public private(set) var canCheckForUpdates = false

    private init() {
        // Only start the updater when the bundle actually carries a Sparkle
        // feed URL. A bare `swift run` / CI binary has no Info.plist feed, and
        // starting Sparkle there can surface a modal "not configured" error
        // that blocks a headless process forever.
        isConfigured = (Bundle.main.object(forInfoDictionaryKey: "SUFeedURL") as? String)?
            .isEmpty == false
        controller = SPUStandardUpdaterController(
            startingUpdater: isConfigured,
            updaterDelegate: delegate,
            userDriverDelegate: nil)
        if isConfigured {
            controller.updater.publisher(for: \.canCheckForUpdates)
                .receive(on: RunLoop.main)
                .assign(to: &$canCheckForUpdates)
        }
    }

    /// Manual "Check for Updates…" — shows Sparkle's standard UI (progress,
    /// release notes, install & relaunch, or an up-to-date/error alert).
    public func checkForUpdates() {
        guard isConfigured else { return }
        controller.updater.checkForUpdates()
    }

    /// The "Automatically Check for Updates" preference (persisted by Sparkle).
    public var automaticallyChecksForUpdates: Bool {
        get { controller.updater.automaticallyChecksForUpdates }
        set { controller.updater.automaticallyChecksForUpdates = newValue }
    }
}

/// Install and Relaunch: the files open now open again after the relaunch,
/// whatever the Settings ▸ General preference says.
private final class UpdaterDelegate: NSObject, SPUUpdaterDelegate {
    func updaterWillRelaunchApplication(_ updater: SPUUpdater) {
        MainActor.assumeIsolated { ReopenDocuments.shared.noteUpdateRelaunch() }
    }
}
#endif
