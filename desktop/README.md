# Bitbobbin Studio for Mac

Local desktop integration for Vector Studio, Motion Studio, Lottie Player, 3D Studio and Board. Includes the original engine notices and Bitbobbin interface.

Build with `python3 desktop/build.py` on an Apple silicon Mac with the Xcode command line tools. The generated app stays under a new temporary `bitbobbin-studio-build-*` directory printed by the builder for local verification. It does not install into Applications or alter system security settings.

This is a development build. No Developer ID certificate is available in the current environment, so it is not notarized and is not advertised as a ready public installer. Native launch, all five tool views, tool switching, SVG export and PNG export have passed representative checks. Native Board file import also passed; a complete platform test remains pending. The desktop shell is MIT licensed under the repository licence. Each bundled engine and font retains its own licence.
