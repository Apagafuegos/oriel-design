#!/usr/bin/env bash
# Downloads a release of this repository, checks it against its SHA256SUMS and unpacks it
# into consumers/release/, where the sample consumers look for the packages.
set -euo pipefail

tag=${1:?usage: consumers/fetch.sh <tag>}
version=${tag#v}
cd "$(dirname "$0")"

rm -rf release
mkdir release
gh release download "$tag" --dir release
cd release
shasum -a 256 --check --strict SHA256SUMS

tar xzf "oriel-theme-$version.crate"
tar xzf "oriel-design-android-$version.tar.gz"
tar xzf "OrielDesign-$version.tar.gz"
mv "oriel-theme-$version" oriel-theme
mv "oriel-design-android-$version" oriel-design-android
mv "OrielDesign-$version" OrielDesign
