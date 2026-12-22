# Bitbobbin Shorts Skills

A downloadable Bitbobbin project skill bundle based on `AgriciDaniel/claude-shorts` at `a369fad9d84287edbb8fa3ab515f268e770f683b`.

## Use

Unzip the archive. Place this entire `bitbobbin-claude-shorts` folder inside your coding agent's project skill directory, or ask your agent to read its `SKILL.md`. The Bitbobbin entry skill routes to the original guides and keeps their relative resources intact. Check your agent's installation instructions; downloading this ZIP does not install a personal skill.

## Included

1 original skill guides, their selected resources, a Bitbobbin router and workflow, pinned source information, and original licence files. The upstream files are unchanged.

## Verification

Source revision, archive structure, entry points and licence inclusion are checked. The upstream scripts and every external runtime have not been executed. Review a guide's requirements before using it.

MIT skill source uses external FFmpeg, faster-whisper and Remotion dependencies. Their runtime terms are separate; no dependency binaries were downloaded.

## Licence

Bitbobbin additions: MIT. Upstream: MIT, with nested licences preserved. Keep `NOTICE`, `UPSTREAM-LICENSE.txt` and all scoped notices in redistributed copies. Third party dependencies and paid services have separate terms.

## Bitbobbin path adapter

Apply these installation adaptations before following the original guide. They override its installation discovery examples without changing the preserved upstream files.

Set SHORTS_ROOT to the absolute upstream/ directory inside this Bitbobbin bundle. Skip the upstream Pre-Flight discovery loop, because it would overwrite this path with an old installation or an unrelated working directory. Keep SHORTS_TMP separate from the bundle. Check and select an existing compatible Python environment; the legacy home-directory virtual environments are optional examples, not installed dependencies.

The bundle includes `paths.py`. Run it with Python 3 or read it to locate the correct base directory after moving or unzipping the bundle. It only prints paths; it does not install dependencies or run upstream code.

## Bitbobbin verification

Read [VERIFICATION.md](VERIFICATION.md) before choosing a workflow. It records tested tasks and known limits. Apply [COMPATIBILITY.md](COMPATIBILITY.md) before the original guide when relevant. Do not treat a static validation or an alternative render as proof that the original runtime passed.
