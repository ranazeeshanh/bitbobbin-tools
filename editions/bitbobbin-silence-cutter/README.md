# Bitbobbin Silence Cutter

Development source prototype. Local engine tests passed, but this is not a ready installable desktop app and is not listed as a downloadable edition. See the repository qa/tools/media-runtime.json for scope.

A Bitbobbin command line application using auto-editor 31.13.0.

## Setup

Use Python 3.12 or newer in a virtual environment, then run `python -m pip install -r requirements.txt`. The engine installs from PyPI; this ZIP does not include its binary dependencies or models.

Run `python app.py --help` for options. Existing output files are refused. Source files are preserved.

## Licence

Bitbobbin additions use MIT. The engine uses Unlicense and remains separately credited. Dependencies and model weights keep their own terms.
