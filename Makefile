VERSION=0.0.1

.PHONY: default
default: build/chrome.zip build/firefox.zip

node_modules: package.json
	npm i

build/base: $(wildcard src/*.ts) $(wildcard src/**/*.ts) $(wildcard src/**/*.tsx) node_modules
	rm -rf build/base
	node esbuild.js

build/chrome.zip: build/base manifest-chrome.json
	rm -rf build/chrome
	rm -f  build/chrome.zip
	cp -r  build/base build/chrome
	cp -r  assets build/chrome/
	VERSION=$(VERSION) envsubst '$$VERSION' < manifest-chrome.json > build/chrome/manifest.json
	(cd build/chrome && zip -r ../chrome.zip .)

build/firefox.zip: build/base manifest-firefox.json
	rm -rf build/firefox
	rm -f  build/firefox.zip
	cp -r  build/base build/firefox
	cp -r  assets build/firefox/
	VERSION=$(VERSION) envsubst '$$VERSION' < manifest-firefox.json > build/firefox/manifest.json
	(cd build/firefox && zip -r ../firefox.zip .)

.PHONY: clean
clean:
	rm -rf build
