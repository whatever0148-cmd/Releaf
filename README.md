# Releaf

An offline worksheet for a copy shop deciding which loose booklet sheets to keep after an edit.

**VentureForge · Community and Social Good · Muhammad Ahmad, solo**

## Try the worksheet

1. Open [index.html](index.html) in a modern browser. The single file runs locally without installation, a server or a network connection.
2. Select **Revise page 5**. The third sheet now has 8 and 5b on the front and 6 and 7 on the back. Keep sheets 1 and 2.
3. Select **Insert ABCD in middle**. Check the new innermost sheet. D and A face out, B and C face in. The three original sheets stay intact.
4. Set **Duplex sheet** to 5 cents and **Extra handling** to 16 USD. For 100 copies, reuse costs $5 in printing plus $16 in handling. Printing all 400 sheets costs $20, which is $1 cheaper.
5. Select **Append ABCD**. No sheet matches. Only the $20 full job appears. The examples replace both page lists and keep your prices.
6. To try your own edit, enter the old and revised IDs in reading order. Separate them with spaces or commas. Try an extra comma between IDs to check input validation.

The worksheet opens at 12 cents and $8 handling. All prices are examples. Handling is the additional total for reuse, including extra setup, sorting and checks. Original print costs are already incurred. The fresh-sheet count describes the reuse plan even when full printing costs less.

## Before using the plan

- Use one nested, left-bound duplex booklet with four pages per sheet and 100 loose, complete sets. Exclude stapled, glued or trimmed books.
- An ID means identical printed artwork. Give every changed page a new ID, including pages with changed printed numbers. IDs are case-sensitive. Releaf does not read PDFs.
- Check paper, dimensions, orientation, scaling, bleed, marks and any position-dependent alignment adjustments. Stop if an old sheet cannot be used intact. Fold a proof and check both sides and the reading order before committing the run.
- Only compare placements the editor approves. Moving the insert changes the reading order.

## What the planner checks

Each list gets trailing blanks to reach a multiple of four. For a padded length N, the outer sheet has front [N, 1] and back [2, N-1]. Move two pages inward from each end for each next sheet. The planner matches all four IDs in order, consuming one old sheet per match. Identical IDs can repeat. No physical sheet can be used twice.

Under these assumptions, the maximum reusable quantity for each layout is the smaller of its old and new counts. Matching exhausts that quantity independently for every layout. This minimises fresh sheets. An experienced operator may achieve the same result with selective printing.

## Reproduce the checks

Run these commands in this folder with Node.js 22 or newer and Python 3. No extra packages are needed.

```sh
node --test worksheet.test.cjs
python3 -B -m unittest test_planner
```

The six Node tests exercise the logic embedded in the worksheet. The fold sweep changes each position once for every length from 1 through 128, giving 8,256 edits. The six Python tests check the reference planner in [planner.py](planner.py). Both suites rebuild reading order from printed and reused faces.

This additional Python check tries each gap from before the first page to after the last for lengths 4, 8, …, 200. It produced `5150 insertions reconstructed`.

```sh
python3 -B - <<'PY'
from planner import plan, sheets
from test_planner import fold

cases = 0
for n in range(4, 201, 4):
    old = list(range(1, n+1))
    stock = sheets(old)
    for gap in range(n+1):
        new = old[:gap] + list("ABCD") + old[gap:]
        mapping = plan(old, new)
        used = [s for s in mapping.values() if s is not None]
        assert len(set(used)) == len(used)
        target = sheets(new)
        stack = [stock[s-1] if s else target[i-1] for i, s in mapping.items()]
        assert fold(stack) == new
        cases += 1
print(cases, "insertions reconstructed")
PY
```

These are mathematical checks. No physical savings, customer interviews or willingness to pay have been verified. See the [one-page business brief](Releaf-Business-Brief.pdf) for the proposed pilot and [Devpost copy](Devpost.md) for the project story.

## Credits

Muhammad Ahmad is the sole entrant. OpenAI Codex assisted with design, code, tests, copy, the business brief and the scripted demo. Google Text-to-Speech (TTS) is the narration tool for the demo. The worksheet runs without AI services.

[Revision Lens](https://github.com/akapoor308/revision-lens) is a reference for PDF comparison. Releaf starts from operator-supplied IDs and checks intact sheet reuse. The sheet diagram and implementation are original to this project.
