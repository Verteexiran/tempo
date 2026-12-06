# Pull Request Template

## Description

Please describe the changes made in this PR.

## Checklist

- [ ] Tests added or updated for the changes
- [ ] No secrets (API keys, OTPs, tokens) added or committed
- [ ] Screen IDs and Action IDs preserved (not renamed/renumbered)
- [ ] Documentation updated if user-visible behavior changed
- [ ] `backend-verify.ps1` commands pass locally (ruff check, ruff format --check, mypy app, pytest -q)
- [ ] YAML files validated (`python -c "import yaml; yaml.safe_load(...)"`)
- [ ] No hardcoded health thresholds or normal ranges
- [ ] Consent/permission implications reviewed

## Type of Change

- [ ] Bug fix (non-breaking change which fixes an issue)
- [ ] New feature (non-breaking change which adds new functionality)
- [ ] Breaking change (fix or feature that would cause existing functionality to not work as expected)
- [ ] Documentation update

## Additional Notes

- Follow `.clinerules` for coding standards
- Arabic/Persian UI text should use `i18n/fa.ts` keys
- All health datapoints must keep: user, source/device id, observed time, received time, timezone offset, unit, quality, entry method, provenance, schema version