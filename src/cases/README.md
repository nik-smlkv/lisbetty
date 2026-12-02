# Smart Home content

`smart-home.json` is the local, structured copy of the designer's supplied Notion case. `SmartHomePage.jsx` renders the original block order, and media lives in `public/cases/smart-home/`.

Sources:

- Overview: https://app.notion.com/p/3f3b5d7501c380cea584f89233cc18af
- Registration and access: https://app.notion.com/p/40db5d7501c38099a26ecb94f534a378
- Home screen and quick actions: https://app.notion.com/p/592b5d7501c383b29570814bb28fd410
- Creating and tracking requests: https://app.notion.com/p/54db5d7501c38256bf0601946c6cbaa0
- Layout reference: https://tamirlan.space/cases/redgevity

The 2354 words of body text were checked against the four source pages in order. The user approved one correction: the requests UX test had 8 participants, replacing the inconsistent mention of 7. The original Notion pages were not edited.

Rich text was compiled with an explicit HTML element/attribute allowlist. It is static local content, not user input. Keep this sanitization boundary if adding an importer or CMS later. Preserve existing captions, disclosures, source-image aspect ratios and reduced-motion posters.
