import SwiftUI

/// The strip over a reader-mode document's formula bar: what still works,
/// and the way to edit again.
struct ReaderModeBanner: View {
    @ObservedObject private var license = AppLicense.shared

    var body: some View {
        HStack(spacing: 8) {
            Image(systemName: "book")
                .foregroundStyle(.secondary)
            Text(message)
                .font(.system(size: 12))
                .lineLimit(2)
                .fixedSize(horizontal: false, vertical: true)
            Spacer(minLength: 8)
            if license.isUnlockAvailable {
                Button(license.status == .trialAvailable ? String(localized: "Start Free Trial…", bundle: AppResources.bundle) : String(localized: "Unlock…", bundle: AppResources.bundle)) {
                    license.presentUnlock()
                }
                .controlSize(.small)
                .accessibilityIdentifier("readerModeUnlock")
            }
        }
        .padding(.horizontal, 10)
        .padding(.vertical, 5)
        .background(Color.yellow.opacity(0.16))
        .accessibilityElement(children: .contain)
        .accessibilityIdentifier("readerModeBanner")
    }

    private var message: String {
        let can = String(localized: "You can view, copy, sort and filter, but not edit or save.", bundle: AppResources.bundle)
        switch license.status {
        case .trialAvailable: return String(localized: "Reader mode. \(can) Start your free 14-day trial to edit.", bundle: AppResources.bundle)
        case .expired: return String(localized: "Reader mode: your free trial has ended. \(can)", bundle: AppResources.bundle)
        default: return String(localized: "Reader mode. \(can)", bundle: AppResources.bundle)
        }
    }
}

/// The status bar's reminder of the trial: days left, or the offer of it.
struct TrialBadge: View {
    @ObservedObject private var license = AppLicense.shared

    var body: some View {
        if let title {
            Button(title) { license.presentUnlock() }
                .buttonStyle(.borderless)
                .font(.system(size: 11))
                .foregroundStyle(Color.accentColor)
                .tip(String(localized: "Unlock SimpleSpread to keep editing after the trial", bundle: AppResources.bundle))
                .accessibilityIdentifier("trialBadge")
        }
    }

    private var title: String? {
        switch license.status {
        case .trial:
            let days = license.trialDaysLeft()
            return days == 1 ? String(localized: "Free trial: last day", bundle: AppResources.bundle) : String(localized: "Free trial: \(days) days left", bundle: AppResources.bundle)
        case .trialAvailable: return String(localized: "Start Free Trial", bundle: AppResources.bundle)
        default: return nil
        }
    }
}

#if STORE_LICENSE
/// The unlock window: the trial's terms (as App Review asks, before it
/// starts: how long, what stops working, and what the unlock costs), Start
/// Free Trial, Unlock and Restore Purchases.
struct UnlockView: View {
    @ObservedObject private var license = AppLicense.shared
    let close: () -> Void

    var body: some View {
        VStack(alignment: .leading, spacing: 18) {
            HStack(spacing: 12) {
                Image(systemName: "tablecells")
                    .font(.system(size: 34, weight: .regular))
                    .foregroundStyle(Color.accentColor)
                VStack(alignment: .leading, spacing: 3) {
                    Text(title)
                        .font(.title2.weight(.semibold))
                    if let subtitle {
                        Text(subtitle)
                            .foregroundStyle(.secondary)
                            .fixedSize(horizontal: false, vertical: true)
                    }
                }
            }

            VStack(alignment: .leading, spacing: 12) {
                point("checkmark.circle", String(localized: "Everything works for 14 days", bundle: AppResources.bundle),
                      String(localized: "Formulas, charts, pivot tables, and saving to Excel files. No account needed.", bundle: AppResources.bundle))
                point("book", String(localized: "Then SimpleSpread becomes a reader", bundle: AppResources.bundle),
                      String(localized: "You can still open, view, copy, sort and filter spreadsheets, but not edit or save them.", bundle: AppResources.bundle))
                point("lock.open", String(localized: "Unlock once for \(price)", bundle: AppResources.bundle),
                      String(localized: "Edit and save for good. One purchase covers SimpleSpread on Mac and iPad. No subscription.", bundle: AppResources.bundle))
            }

            if let message = license.message {
                Text(message)
                    .font(.callout)
                    .foregroundStyle(.secondary)
                    .fixedSize(horizontal: false, vertical: true)
            }

            VStack(spacing: 10) {
                if license.status == .trialAvailable {
                    wideButton(String(localized: "Start 14-Day Free Trial", bundle: AppResources.bundle), prominent: true) {
                        Task { await license.startTrial() }
                    }
                    .accessibilityIdentifier("startTrial")
                }
                wideButton(String(localized: "Unlock for \(price)", bundle: AppResources.bundle), prominent: license.status != .trialAvailable) {
                    Task { await license.purchaseUnlock() }
                }
                .accessibilityIdentifier("unlock")
                HStack {
                    Button("Restore Purchases") {
                        Task { await license.restore() }
                    }
                    Spacer()
                    if license.isBusy { ProgressView().controlSize(.small) }
                    Spacer()
                    Button("Not Now", action: close)
                        .keyboardShortcut(.cancelAction)
                }
                .buttonStyle(.borderless)
            }
            .disabled(license.isBusy)
        }
        .padding(24)
        .frame(width: 420)
        .onChange(of: license.allowsEditing) { _, editing in
            if editing, license.status != .checking { close() }
        }
    }

    private var price: String { license.unlockPrice ?? "US$9.99" }

    private var title: String {
        switch license.status {
        case .trialAvailable: String(localized: "Try SimpleSpread free for 14 days", bundle: AppResources.bundle)
        case .expired: String(localized: "Your free trial has ended", bundle: AppResources.bundle)
        default: String(localized: "Unlock SimpleSpread", bundle: AppResources.bundle)
        }
    }

    private var subtitle: String? {
        switch license.status {
        case .trial:
            let days = license.trialDaysLeft()
            return days == 1 ? String(localized: "Your free trial ends today.", bundle: AppResources.bundle) : String(localized: "\(days) days left in your free trial.", bundle: AppResources.bundle)
        case .expired: return String(localized: "Unlock SimpleSpread to edit and save again.", bundle: AppResources.bundle)
        case .checking: return String(localized: "SimpleSpread couldn’t check your purchase with the App Store. Restore Purchases asks again.", bundle: AppResources.bundle)
        default: return nil
        }
    }

    private func point(_ symbol: String, _ heading: String, _ detail: String) -> some View {
        HStack(alignment: .firstTextBaseline, spacing: 10) {
            Image(systemName: symbol)
                .foregroundStyle(Color.accentColor)
                .frame(width: 20)
            VStack(alignment: .leading, spacing: 2) {
                Text(heading).fontWeight(.medium)
                Text(detail)
                    .foregroundStyle(.secondary)
                    .fixedSize(horizontal: false, vertical: true)
            }
        }
    }

    @ViewBuilder
    private func wideButton(_ title: String, prominent: Bool, action: @escaping () -> Void) -> some View {
        let button = Button(action: action) {
            Text(title).frame(maxWidth: .infinity)
        }
        .controlSize(.large)
        if prominent {
            button.buttonStyle(.borderedProminent).keyboardShortcut(.defaultAction)
        } else {
            button.buttonStyle(.bordered)
        }
    }
}
#endif
