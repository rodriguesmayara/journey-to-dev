<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Keep final-contract-month detection in the shared plans helper, using the same month boundaries as billing so renewal notices and charges agree.
- Keep renewal ordering in the shared plans module and render the dashboard list in a dedicated dialog so priority rules remain testable outside the UI.
- Student exports use an authenticated report route and native browser printing with a landscape A4 stylesheet, preserving privacy and page fidelity without a PDF library.
- Permanent student deletion uses an authenticated SECURITY INVOKER database RPC to remove owned lessons, payments and the student atomically under RLS.
- Share lesson cards and scheduling forms between agenda and history so attendance, notes and scheduled-lesson actions stay consistent.
- Validate every repeated lesson interval in the shared scheduling helper and recheck fresh rows before saving; an owner-serialized database trigger also rejects overlaps while allowing back-to-back, cancelled, and same-slot group-plan lessons (same start and duration).
- Build history ranges with local calendar days and Monday-start weeks so daylight-saving changes do not shift lesson times.
- Painel navigation is a controlled tab state rendered as a desktop sidebar and a mobile bottom bar, so new sections must be added to the shared NAV list.
