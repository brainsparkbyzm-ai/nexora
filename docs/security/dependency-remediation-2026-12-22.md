# Dependency remediation: 22 December 2026

The production runtime security gate identified a vulnerable server-side HTML sanitization dependency chain:

- isomorphic-dompurify 2.16.0
- jsdom 25.0.1
- parse5 7.3.0

The direct dependency is updated to isomorphic-dompurify 2.36.0. The npm lockfile was regenerated without running install-time scripts. The resulting resolved graph includes jsdom 28.1.0 and parse5 8.1.1.

The application uses the sanitization wrapper to process user-facing HTML. The upgrade must pass the complete repository CI, including tests, security audit and production build, before merge or production deployment.

No audit rule was disabled and no vulnerability was reclassified to make the gate pass.
