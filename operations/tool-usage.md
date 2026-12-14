# Reading tool events

The existing GA4 loader must be present and analytics permitted at the time of use. There is no separate tracker, storage, identity, custom data dimension, command to grant consent or replay of past inputs. Custom names combine the tool and stage. Neither the input text nor the full URL is part of the custom payload. Standard GA configuration remains unchanged.

| Prefix | Widget |
| --- | --- |
| matchup | Type calculator on its host page |
| team | Standalone team calculator |
| builder | Named team builder |
| defense | Defensive mode of the coverage calculator |
| moves | Offensive mode of the coverage calculator |
| matrix | Interactive type chart |
| dual | Explicit selection on the dual chart |
| water_ground | Species or attack selection on the Water/Ground guide |

Each stage fires at most once per mounted widget. A reload can count again. Opening a preset, viewing a demo, navigation alone, empty results and re-rendering do not create a result.

* **result** follows an explicit valid edit when the updated report renders. An exact name typed on the way to a longer form can also render a result.
* **visible** indicates at least half of the observed summary element entered a visible tab's viewport after an edit. It does not imply reading or dwell time. For the team calculator it refers to the full report section's introduction, below the six slots.
* **refine** is a later valid edit during the same mount, even if the user has not scrolled to the first report.
* Independent actions include builder_import (user confirmed), team_share or defense_share (share link generated), moves_add_suggestion, matrix_swap, matrix_print (button only), dual_filter, dual_open_guide, matchup_open_team and water_ground_open_team.

Use GA event counts by event name and page path. Compare visible/result and refine/result separately, and compare builder_import to builder_result as an adoption indicator. For rates per organic landing session use GA session segments with identical source, device, dates and landing page. Never divide event counts by GSC clicks or ad impressions. If data is absent or thresholded, mark it unavailable. A successful stub or browser test is not proof of production ingestion.

Partial teams can trigger builder_compare on an exact candidate search and builder_add_partner when adding a compared or recommended teammate. These are independent actions, deduplicated once per mounted builder. Neither carries a species name. Check the overlap in GA sessions, not by treating events as unique players.

Move coverage events are deduplicated once per builder mount. builder_attack_import counts a confirmed import with at least one recognized attack. An unchanged built-in example is excluded from import and automatic builder result counts. builder_edit_move, builder_try_move and builder_undo_move track manual edits, suggestion previews and reversals, including interactions after loading an example. They send no team text or move names. A preview does not establish adoption. Compare sessions with real imports and subsequent trials separately from all trials.

For the tap-first builder, builder_sample records opening the example, builder_quick_pick a first card selection, builder_browse_pick a confirmed roster browser selection, builder_auto_fill an automatic draft and builder_undo_fill its reversal. Each is deduplicated per component mount. An untouched example alone does not produce builder_import or builder_result. Auto-fill can follow an example, so evaluate quick picks followed by auto-fill in the same session and keep sample sessions separate. builder_visible continues to refer to the detailed snapshot, not the new inline weakness hint. No selected names or typed queries are included.

builder_random_team starts a six-species draw. builder_random_fill draws into vacant slots only. builder_keep records locking a random member, builder_shuffle rerolls unlocked random members and builder_undo_random reverses the last draw. As with other tool events, these are consent-gated and deduplicated per mount. Separate first draws and subsequent detailed report views, including builder_visible. Do not interpret a shuffle as approval or as the number of times the button was pressed.

builder_draw_filter indicates the visitor changed a random filter. builder_save records a successful local save. builder_restore is a deliberate load from local storage. builder_share records creation of a copyable link even if manual copy is necessary. Link visits are not counted as manual edits. These events are deduplicated per tool mount and contain no team data.

### TypeMatchup Picks

With the existing consent gate, count once per mounted picker. picks_guide_open and picks_pair_open indicate marked arrivals from the guide or pair links. picks_friend_open means a valid card was loaded in a visible document, including possible self-opens. picks_start is an explicit selection change. picks_card and picks_compare distinguish creating a card from comparing with an incoming one. picks_copied means clipboard success, picks_manual_copy means a fallback prompt, and picks_share means the native share call resolved. None proves delivery or distinct identities. No automatic attribution to the original sender. The events omit the URL fragment. No consent means incomplete coverage.

On /type-coverage-calculator, defense_summary_visible measures the leading defensive result line after a valid edit. At least half must remain in the viewport in a foreground tab continuously for one second. Edits restart the timer. The existing consent and per-mount limits apply. Keep defense_visible as the report introduction metric. Exclude defense_sample sessions. Neither event demonstrates comprehension.

### One Roll and Picks replies

Use a single page, source, device and time window. The existing consent gate and per-mounted-stage limits apply. roll_start opens the chooser for an existing random team. roll_pick is a choice. roll_copied records a successful clipboard write, roll_share a resolved native share request. roll_friend_open indicates a foreground visit with a valid challenge, roll_squad_open a regular team link. roll_draw is a recipient's separate six, roll_reply_pick their choice, roll_reply_copied and roll_reply_share their outbound actions. roll_manual_copy signals the fallback only. These events never include the selected slot, roster or fragment. Reloading, editing or self-opening limits attribution. builder_share still covers ordinary link creation only.

picks_invite_copied and picks_reply_copied are successful message copies. picks_copied remains the bare card link. picks_share includes native replies, also identified by picks_reply_share. Never sum overlapping stages. Look for picks_friend_open then picks_compare, or roll_friend_open then roll_draw then roll_reply_pick within a session. Exclude tests. A copy or share action does not demonstrate delivery, an independent recipient or further invitations.
