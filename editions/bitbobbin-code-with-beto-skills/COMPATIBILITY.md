# Bitbobbin compatibility notes

The recorded Expo onboarding sample passed web export, state tests and Chrome checks. Native iOS and Android builds were not executed.

With React Native Web 0.21.4, the theme radio accessibilityState.checked property did not appear as a checked web radio. Keeping the native state and adding explicit aria-checked fixed the browser accessibility tree. Check semantic state in the actual target platform; visible Selected text alone is insufficient.

Use SDK matched dependencies and review current advisories. Local web storage checks do not verify native storage adapters. See VERIFICATION.md for the exact sample scope.
