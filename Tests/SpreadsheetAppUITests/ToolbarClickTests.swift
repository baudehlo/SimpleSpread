#if os(macOS)
import AppKit
import Testing
@testable import SpreadsheetCore
@testable import SpreadsheetUI

@MainActor
@Suite(.enabled(if: UITests.enabled), .serialized)
struct ToolbarClickTests {
    @Test func toolbarClickRelayRunsBoldCommand() async throws {
        let document = SpreadsheetDocument()
        let app = await AppWindow(document, name: "toolbar-click-relay", size: CGSize(width: 1100, height: 720))
        defer { app.close() }

        try await app.click("A1")
        func controls(in view: NSView?) -> [NSControl] {
            guard let view else { return [] }
            return (view as? NSControl).map { [$0] } ?? view.subviews.flatMap(controls)
        }

        // History (4), number (4), Automatic, font, font size, then Bold.
        let bold = controls(in: app.window.contentView)[11]
        let frame = bold.convert(bold.bounds, to: nil)
        let point = CGPoint(x: frame.midX, y: frame.midY)
        let down = NSEvent.mouseEvent(with: .leftMouseDown, location: point, modifierFlags: [],
                                      timestamp: ProcessInfo.processInfo.systemUptime,
                                      windowNumber: app.window.windowNumber, context: nil,
                                      eventNumber: 0, clickCount: 1, pressure: 1)!
        let up = NSEvent.mouseEvent(with: .leftMouseUp, location: point, modifierFlags: [],
                                    timestamp: ProcessInfo.processInfo.systemUptime,
                                    windowNumber: app.window.windowNumber, context: nil,
                                    eventNumber: 0, clickCount: 1, pressure: 0)!
        app.window.sendEvent(down)
        app.window.sendEvent(up)
        await app.settle(0.2)

        #expect(document.style(at: CellAddress(a1: "A1")!).bold)
    }

    @Test func toolbarClickRelayOpensTheColorPanel() async throws {
        let document = SpreadsheetDocument()
        let app = await AppWindow(document, name: "toolbar-click-relay-color", size: CGSize(width: 1100, height: 720))
        defer {
            NSColorPanel.shared.orderOut(nil)
            app.close()
        }

        NSColorPanel.shared.orderOut(nil)
        try await app.click("A1")
        func controls(in view: NSView?) -> [NSControl] {
            guard let view else { return [] }
            return (view as? NSControl).map { [$0] } ?? view.subviews.flatMap(controls)
        }
        let colorWell = try #require(controls(in: app.window.contentView).first { $0 is NSColorWell })
        let frame = colorWell.convert(colorWell.bounds, to: nil)
        let point = CGPoint(x: frame.midX, y: frame.midY)
        let down = NSEvent.mouseEvent(with: .leftMouseDown, location: point, modifierFlags: [],
                                      timestamp: ProcessInfo.processInfo.systemUptime,
                                      windowNumber: app.window.windowNumber, context: nil,
                                      eventNumber: 0, clickCount: 1, pressure: 1)!
        let up = NSEvent.mouseEvent(with: .leftMouseUp, location: point, modifierFlags: [],
                                    timestamp: ProcessInfo.processInfo.systemUptime,
                                    windowNumber: app.window.windowNumber, context: nil,
                                    eventNumber: 0, clickCount: 1, pressure: 0)!
        app.window.sendEvent(down)
        app.window.sendEvent(up)
        await app.settle(0.5)

        #expect(NSColorPanel.shared.isVisible)
    }
}
#endif
