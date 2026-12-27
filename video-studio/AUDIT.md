# Champuter Studios — V2 production audit
27 December 2026

## Findings and changes
- The old Video Production Hub search applied its visibility rule to all groups. The branding group contained no studio cards, so it disappeared even with an empty search. Branding now has its own independent panel.
- Yoga under Classroom2 was V0.1.41; Classroom1 has V0.1.70, including the current mobility schema and newer breathing movement renderer. Yoga Nidra was similarly V0.1.37 vs. V0.1.39. The latest versions are primary; the previous versions remain accessible under Classic & local.
- Auto Shorts and Screenplay Studio had working entry points but no distinct hub cards. Both are now discoverable, including the screenplay syntax guide.
- The old hub labelled a while-loop lesson as "Latest lesson"; the verified sample links are still available without implying recency.
- The hub now provides category/search filtering, favorites, recently opened links, a local production checklist, branding preview, capability/voice diagnostics and read-only JSON structural preflight.
- Classroom2 now links to the newer wellness studios, retains an autosave failure message rather than silently replacing it with "Ready", derives saved JSON filenames from the lesson title, and disables screenplay apply/play/import/sample controls while the player is busy.
- Screenplay apply/play now reports the actual apply failure rather than stating the lesson loaded regardless of the result.
- All previous engine URLs, project schemas and recording pipelines are preserved. The preflight does not upload, execute, rewrite or automatically import a project; the destination player's own validator is authoritative. Browser settings are device-local and readiness is not proof of recording quality.

## Validation
- All 26 studio links checked against the repository source tree (external setup links identify known repos).
- Node syntax checks of changed JavaScript modules.
- Six automated structural preflight tests, including malformed data, timing gaps, unsupported format, Python disclosure and bilingual Shorts.
- Seven real repository sample projects checked: Classroom2, Shorts Factory, exercise, dance, singing, computer use, and Yoga Nidra. All passed the structural checks; the Hello World lesson flagged a learning-objectives review.
- Complete voice/renderer/recording behavior still requires the target browser, installed voices and capture permissions. This upgrade does not change the underlying animation rigs or implement a new thumbnail engine.
