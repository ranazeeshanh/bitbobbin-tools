# Bitbobbin compatibility notes

The native pipeline did not complete in the recorded Mac environment. Read VERIFICATION.md before using it.

Resolve paths from this bundle using the path adapter. The original preflight assumes a legacy virtual environment and node_modules layout. Use an isolated task environment and inspect its paths before invoking the scripts.

Some scripts expect MediaPipe's older solutions API, which is absent from the latest package tested. A compatible package alone was insufficient here because the OpenGL context could not start. Remotion's browser launch also failed under this execution environment. Do not bypass system protections or label a separate FFmpeg output as a successful native run.

The validation helper uses paste options that differ between GNU paste and macOS BSD paste. Review or adapt that command in a task local copy. Preserve upstream files and document any adaptation.
