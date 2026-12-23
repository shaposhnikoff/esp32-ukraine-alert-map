IDF_IMAGE ?= espressif/idf:v5.5.2

.PHONY: web web-firmware web-site web-serve test-web

web: web-firmware web-site

# Build the public firmware (example config, no credentials) into build-web/.
# Settings come from the "config" partition written by the web page.
web-firmware:
	docker run --rm -v "$$(pwd):/project" -w /project -e HOME=/tmp $(IDF_IMAGE) \
	  bash -c '. "$$IDF_PATH/export.sh" && \
	  python -m pip install --disable-pip-version-check "idf-component-manager==2.5.2" && \
	  idf.py -B build-web -DALERTS_CONFIG_FILE=/project/config/alerts.example.json build'

web/node_modules: web/package-lock.json
	cd web && npm ci --no-audit --no-fund
	touch web/node_modules
web-site: web/node_modules
	cd web && node build.mjs ../build-web
test-web: web/node_modules
	cd web && npm test
web-serve:
	python3 -m http.server 8000 --bind 127.0.0.1 --directory dist/web
