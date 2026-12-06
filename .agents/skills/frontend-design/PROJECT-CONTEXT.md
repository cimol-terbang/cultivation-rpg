# Project Design Context — Cultivation RPG

Apply the `frontend-design` skill with these project-specific constraints.

## Product
A browser-based, turn-based Xianxia cultivation RPG built with Vue 3 and PocketBase. The interface should feel like entering a cultivation world, not a generic SaaS admin panel.

## Visual direction
- Dark fantasy / Xianxia atmosphere.
- Deep ink, charcoal, jade, and restrained antique-gold accents.
- Use ornamental motifs sparingly; preserve strong readability and clear hierarchy.
- Typography may pair a distinctive display face for titles with a highly legible body face.
- Use cultivation-world terminology consistently (Rank, Stage, breakthrough, element, attributes).

## UX priorities
- The character and their current cultivation progress are the dashboard's focal point.
- Make Rank, Stage, progress, attributes, and the next available action immediately understandable.
- Keep navigation compact and avoid exposing nonfunctional destinations as working features.
- Design mobile-first; the game must remain usable on narrow screens.
- Provide clear loading, empty, error, disabled, success, and breakthrough feedback states as applicable.

## Engineering constraints
- Preserve Vue 3 and the existing project structure.
- Preserve PocketBase authentication and persistence.
- Do not change cultivation formulas, rank progression, database schema, or gameplay rules during UI-only work.
- Avoid adding dependencies unless they provide a clear benefit.
- Keep UI components maintainable and behavior accessible.
