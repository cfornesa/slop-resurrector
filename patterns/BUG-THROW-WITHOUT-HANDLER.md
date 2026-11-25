# BUG-THROW-WITHOUT-HANDLER

The local pattern set defines JSON.parse, readFileSync, writeFileSync, and createConnection as operations that can throw. Report a potential finding when one appears in a function without a visible try/catch in that function. Keep the finding POTENTIAL.
