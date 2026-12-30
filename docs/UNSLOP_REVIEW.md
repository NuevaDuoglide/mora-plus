# Stage 1 Unslop review

Unslop by Damir Sokolovsky (@heydamir), CC BY 4.0, was installed using the Codex skill installer and read at revision `7b01aa91a3f0074dadc00d6d4b3d098ab12dcbfd`. The branch began without a screen. The audit baseline is the first actual running Stage 1 shell, captured at 1440×900 and 390×844. See the [five-line direction](DESIGN_DIRECTION.md) and [upstream skill](https://github.com/heydamir/unslop).

The baseline needed light polish. The whole main region received a purple outline on initial navigation, the desktop trace sat high in the viewport, and a wrapped mobile recovery label displaced its value. The first-pass chart and table gave visual context to the real public measurements. The observed source needed a direct secondary action on the landing.

| Pass    | Applied in this scope                                                                                                                                                 |
| ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Spacing | Aligned the mobile recovery values and tightened mobile timeline rows within the four-pixel rhythm                                                                    |
| Color   | Reserved purple for actions and the trace, teal for verified recovery, and removed the page-wide initial focus outline by restoring the expected keyboard entry point |
| Icons   | Kept the original flat signal-plus as a brand mark and used plain text for status                                                                                     |
| Copy    | Kept broadband-specific verbs and added a direct action to review sampled network data                                                                                |
| Type    | Preserved a local system sans, two weights and tabular counts                                                                                                         |
| Layout  | Centered the asymmetric desktop trace in the available viewport and kept mobile reading order                                                                         |
| Details | Preserved a visible skip target, focus indication and mobile touch targets                                                                                            |
| Visuals | Used rendered canonical checkpoints and the sourced RIPE Atlas chart as the product visuals                                                                           |
| Motion  | Kept the shell static                                                                                                                                                 |

Desktop comparison [before](../reports/screenshots/unslop-before-desktop.png) and [after](../reports/screenshots/chromium-desktop.png). Mobile comparison [before](../reports/screenshots/unslop-before-mobile.png) and [after](../reports/screenshots/chromium-mobile.png). The [observed network screen](../reports/screenshots/observed-desktop.png) shows the real source, window, chart and table. The full workflow and proposal screenshot audit is scheduled for Stage 5.

## Stage 2 customer screens

The new customer view uses the existing direction, with a calm support desk as its setting and the scoped incident notice and arrival window as its focal points. The first running mobile chat exposed excess vertical space above the service notice and a wrapped navigation row. The light polish tightened spacing and the introduction, kept the established color and type scale, used browser-native disclosure indicators, fitted mobile navigation on one row at 390 px, and retained the provenance line next to the notice. The screens use static layout and focus indicators.

[First customer render](../reports/screenshots/stage2-chat-before.png) · [S1 notification after review](../reports/screenshots/02_customer_first_notification_mobile.png) · [S3 case with approved arrival window](../reports/screenshots/03_customer_status_eta_mobile.png)

## Stage 3 agent and operations

The direction remains a calm customer help desk paired with a precise broadband operations workspace. The candidate evidence and technician window history carry the visual emphasis. The first running candidate screen was inspected at desktop size and the technician detail at 390 px. The final pass scoped action feedback to its own route, placed the evidence above the human decision, kept only the primary action filled, and used a logical node list with labelled bars instead of a decorative map. The customer chat preserves the provenance line and shows operator updates as distinct events. The screens use the existing spacing grid, neutral palette, type hierarchy, native controls, focus indicators and static motion.

[Candidate before local polish](../reports/screenshots/stage3-candidate-before.png) · [Candidate final](../reports/screenshots/05_candidate_review_desktop.png) · [Technician mobile](../reports/screenshots/06_technician_workorder_mobile.png)

## Stage 4 dashboards

The existing design direction carries through as a calm network desk. The focal signals are the recovery distribution, the historical measurement trace and the economics waterfall. The first running business page had stretched KPI blocks and a late-session timeline dominated by repeated recovery entries. The local review tightened the KPI rows, kept the surface palette restrained, aligned values, labelled series with text, grouped timeline milestones by time and meaning, and preserved the native filters and metric disclosures. Charts are static and have tabular or text equivalents. Earlier public-observation evidence and the Stage 4 captures are linked below.

[Business before polish](../reports/screenshots/stage4-business-before.png) · [Business after polish](../reports/screenshots/07_verified_recovery_dashboard_desktop.png) · [Observability before expansion](../reports/screenshots/observed-desktop.png) · [Observability dashboard](../reports/screenshots/11_observed_network_context.png)

## Stage 5 responsive and accessibility review

The first mobile rendering put all scenario choices behind the main action. The final layout adds three direct scenario links below the existing recovery trace. Spacing follows the shared grid. Brand color marks actions, semantic colors mark outcomes, and labels carry the same meaning in plain text. The NOC episode table scrolls within a named, keyboard-focusable region. The business timing disclosures identify the sample and evidence while keeping the recovery chart as the main visual. Existing typography, native controls, static charts and visible keyboard focus carry across the shell.

The production preview passed keyboard, reduced-motion, width and axe checks on 16 routes at 390, 768 and 1440 pixels. The links below are actual browser captures. Reviewer E's device sign-off and QR review remain pending.

[Mobile before the review](../reports/screenshots/stage5-mobile-before.png) · [Mobile after the review](../reports/screenshots/10_mobile_demo_landing.png) · [Tablet observability](../reports/screenshots/stage5-tablet-observed.png)

## Stage 6 visual audit

**Direction.** Keep the existing restrained support-desk visual language, with the service recovery trace and historical chart as the moments that carry colour. Use labels, timestamps and units as the signature. At 320 px, the starting layout showed uneven navigation wrapping, chart labels rendered at approximately seven CSS pixels, and a clipped source caption in the scrollable table.

**Light polish.** Mobile navigation now uses two balanced rows with the current section highlighted in the existing violet tint. Text and icons retain the existing system type and signal-plus mark. The chart uses larger mobile axis labels and a wider inset. The measurement method and retrieval timestamp sit above the scrollable table with a separate short hint. Switching between routes returns keyboard focus to the content and scrolls to the top. The chart and navigation remain static under reduced motion. No new imagery was needed.

[Landing before](../reports/screenshots/stage6/landing-before-320.png) · [Landing after](../reports/screenshots/stage6/landing-after-320.png) · [Observed before](../reports/screenshots/stage6/observed-before-320.png) · [Observed after](../reports/screenshots/stage6/observed-after-320.png)

## Stage 8 WhatsApp-channel simulator

The actual Stage 7 desktop and mobile `/#/demo` captures show a checkpoint list with a separate action for entering the customer page. The mobile navigation took two rows and pushed the first checkpoint below the introduction. The redesign uses the Stage 8 direction and places the customer conversation at the entry route. [Desktop baseline](../reports/screenshots/stage8/baseline-desktop.png) · [Mobile baseline](../reports/screenshots/stage8/baseline-mobile.png)

| Pass    | Stage 8 decision                                                                                                                                                                                    |
| ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Spacing | Used 4px increments for message groups, panels and controls. Kept scrollable rail and chat content inside the viewport.                                                                             |
| Colour  | Reserved purple for simulator controls and the original mark. Used deep green in the business account header, a quiet chat surface, and teal on completed milestones.                               |
| Icons   | Kept the existing mark and used text labels for drawer, composer and scenario actions.                                                                                                              |
| Copy    | Replaced checkpoint entry instructions with fictional customer selection. Used Indonesian network, technician and billing language from simulated facts.                                            |
| Type    | Kept the local system sans, limited font weights and used tabular figures.                                                                                                                          |
| Layout  | Focused the center on chat. Moved judge controls and evidence into independent native dialogs on compact widths. Placed evidence before account controls after reviewing the first desktop capture. |
| Details | Used labeled inputs, timestamps, date separators, focus outlines and 44px action targets. Tightened quick-reply spacing after inspecting the rendered conversation.                                 |
| Visuals | Used actual conversations and domain receipts as the product visual.                                                                                                                                |
| Motion  | Used static surfaces and native scrolling and dialog behavior.                                                                                                                                      |

[Final desktop](../reports/screenshots/stage8/01_simulator_desktop.png) · [Final mobile](../reports/screenshots/stage8/02_simulator_mobile.png) · [Walkthrough captures](STAGE8_JUDGE_WALKTHROUGH.md)

Unslop by Damir Sokolovsky (@heydamir), CC BY 4.0. [Upstream skill](https://github.com/heydamir/unslop)
