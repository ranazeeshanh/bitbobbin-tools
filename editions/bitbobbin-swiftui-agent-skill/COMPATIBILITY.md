# Bitbobbin compatibility notes

The recorded native Mac task passed strict Swift 6 compilation and model tests using the installed macOS 26.5 SDK. The default 27.3 Command Line Tools SDK failed because the required SwiftUIMacros plugin was absent in that toolchain.

Choose a complete, compatible installed SDK and record its version. This observation does not mean the API itself is unavailable on all systems. Native iOS execution and App Store distribution need their own validation. An ad hoc development signature is not Developer ID signing or notarization.
