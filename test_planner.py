import unittest

from planner import plan, sheets


def fold(stack):
    """Wrap each folded sheet around the inner booklet, starting at the center."""
    book = []
    for (last, first), (second, penultimate) in reversed(stack):
        book = [first, second] + book + [penultimate, last]
    return book


class PlannerTests(unittest.TestCase):
    original = list(range(1, 13))
    revised = [1, 2, 3, 4, '5b', 6, 7, 8, 9, 10, 11, 12]

    def check_plan(self, old, new, expected):
        mapping = plan(old, new)
        self.assertEqual(mapping, expected)
        used = [p for p in mapping.values() if p is not None]
        self.assertEqual(len(used), len(set(used)))
        stock = sheets(old)
        stack = [sheet if mapping[i] is None else stock[mapping[i]-1]
                 for i, sheet in enumerate(sheets(new), 1)]
        self.assertEqual(fold(stack), new + [None] * (-len(new) % 4))

    def test_revision(self):
        self.assertEqual(sheets(self.original)[2], ((8, 5), (6, 7)))
        self.check_plan(self.original, self.revised, {1: 1, 2: 2, 3: None})

    def test_append(self):
        self.check_plan(self.revised, self.revised + [13, 14, 15, 16],
                        {1: None, 2: None, 3: None, 4: None})

    def test_center_insert(self):
        new = self.revised[:6] + list('abcd') + self.revised[6:]
        self.check_plan(self.revised, new, {1: 1, 2: 2, 3: 3, 4: None})

    def test_outer_insert(self):
        new = ['a', 'b'] + self.original + ['c', 'd']
        self.check_plan(self.original, new, {1: None, 2: 1, 3: 2, 4: 3})

    def test_duplicates(self):
        self.check_plan(['x'] * 8, ['x'] * 12, {1: 1, 2: 2, 3: None})

    def test_padding(self):
        for n in range(13):
            pages = self.original[:n]
            self.check_plan(pages, pages, {i+1: i+1 for i in range((n+3)//4)})
