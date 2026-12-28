"""Left-bound nested duplex booklet. IDs describe printed pages, None is blank."""
from collections import defaultdict, deque


def sheets(pages):
    """Outer to inner, each face viewed upright as (left, right)."""
    pages = list(pages)
    pages.extend([None] * (-len(pages) % 4))
    return [((pages[-1-i], pages[i]), (pages[i+1], pages[-2-i]))
            for i in range(0, len(pages) // 2, 2)]


def plan(old, new):
    """Map each 1-based new position to an old sheet or None for a fresh print."""
    stock = defaultdict(deque)
    for position, sheet in enumerate(sheets(old), 1):
        stock[sheet].append(position)
    result = {}
    for position, sheet in enumerate(sheets(new), 1):
        copies = stock[sheet]
        result[position] = copies.popleft() if copies else None
    return result
