import yaml

files = [
    "E:/Tempo/.github/workflows/backend-ci.yml",
    "E:/Tempo/.github/dependabot.yml",
]

for f in files:
    try:
        with open(f, encoding="utf-8") as fh:
            data = yaml.safe_load(fh)
        print(f"{f}: yaml ok")
    except Exception as e:
        print(f"{f}: ERROR - {e}")

print("Done verifying")