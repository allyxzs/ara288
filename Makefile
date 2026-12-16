.PHONY: build test demo grafico serve assets check clean

build:
	./bin/ara288 --version

test:
	node --test tests/*.test.ts

demo:
	./bin/ara288 demo

grafico:
	./bin/ara288 grafico > assets/grafico.svg

serve:
	./bin/ara288 serve

assets:
	python3 tools/make_assets.py

check: test
	./bin/ara288 grafico > /tmp/ara288-grafico-check.svg
	diff assets/grafico.svg /tmp/ara288-grafico-check.svg
	./bin/ara288 demo > /dev/null
	./bin/ara288 avaliar exemplo/avaliacoes.json > /dev/null

clean:
	rm -rf node_modules dist
