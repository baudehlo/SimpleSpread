import Foundation

/// The SwiftPM resource bundle in a standard macOS app layout, with the
/// package build directory as the fallback used by tests and debug runs.
enum AppResources {
    static let bundle: Bundle = {
        let name = "SimpleSpread_SpreadsheetUI.bundle"
        let candidates = [
            Bundle.main.resourceURL?.appendingPathComponent(name),
            Bundle.main.bundleURL.appendingPathComponent(name),
        ].compactMap { $0 }

        for url in candidates {
            if let bundle = Bundle(url: url) {
                return bundle
            }
        }
        return .module
    }()
}
