// All lesson content lives here. To add a topic, copy one block and change it.
// Example code is a list of [line of code, what it does and why], so the
// explanations can never drift away from the lines they describe.
// After changing a solution, run:  python3 tools/build_tests.py

window.TOPICS = [
{
  id: 'simulation',
  name: 'Simulation',
  blurb: 'Do exactly what the story says, one step at a time.',
  idea: [
    'Some problems tell you a set of rules and ask what happens at the end. You don\'t need a clever trick. You keep track of what is true right now, then change it exactly the way the rules say.',
    'The things you keep track of are called the <b>state</b>. It might be where a cow is standing, how much milk is in each bucket, or what time it is. Pick the state first, and the code almost writes itself: read a step, update the state, repeat.'
  ],
  spot: [
    'The problem describes steps that happen in order.',
    'The number of steps is small, often 100 or 1,000.',
    'It asks what things look like at the end, or what happened along the way.'
  ],
  trap: 'Updating things in the wrong order. If two values swap, change both at once, or you will overwrite one before you have used it.',
  example: {
    cpid: 891, title: 'Shell Game', contest: '2019 January, Bronze',
    ask: 'A pebble is hidden under shell 1, 2 or 3. Bessie swaps two shells at a time, and after each swap Elsie guesses where the pebble is. You know the swaps and the guesses, but not where the pebble started. What is the most guesses Elsie could have got right?',
    input: 'The first line is N, the number of swaps. Each of the next N lines has three numbers: the two shells swapped, then the shell guessed.',
    output: 'The highest score Elsie could have.',
    plan: 'We don\'t know where the pebble starts, but there are only 3 choices. So we play the whole game 3 times, once for each start, and keep the best score.',
    code: [
      ['n = int(input())', 'Read how many swaps there are. <code>input()</code> gives text, so <code>int()</code> turns it into a number.'],
      ['steps = []', 'An empty list that will hold every swap and guess. We need to replay them 3 times, so we have to save them.'],
      ['for _ in range(n):', 'Repeat once for each swap. The name <code>_</code> means we don\'t need the counter.'],
      ['    a, b, g = map(int, input().split())', 'Split the line into three numbers: shells <code>a</code> and <code>b</code> get swapped, and <code>g</code> is the guess.'],
      ['    steps.append((a, b, g))', 'Save this step for later.'],
      ['', 'A blank line, just to keep reading the input separate from solving the problem.'],
      ['best = 0', 'The best score we have seen so far. We haven\'t played yet, so it is 0.'],
      ['for start in [1, 2, 3]:', 'Try every place the pebble could have started.'],
      ['    pebble = start', 'This is the state: where the pebble is right now. Each new game resets it.'],
      ['    score = 0', 'Each game also starts with no correct guesses.'],
      ['    for a, b, g in steps:', 'Replay every swap in order.'],
      ['        if pebble == a:', 'Is the pebble under the first shell being moved?'],
      ['            pebble = b', 'Then it travels with that shell to spot <code>b</code>.'],
      ['        elif pebble == b:', 'It has to be <code>elif</code>, not <code>if</code>. With a second <code>if</code>, a pebble that just moved to <code>b</code> would move straight back to <code>a</code>.'],
      ['            pebble = a', 'The other direction: from spot <code>b</code> to spot <code>a</code>. If neither matched, the pebble stays put.'],
      ['        if pebble == g:', 'The guess happens after the swap, so we check it after moving the pebble.'],
      ['            score += 1', 'A correct guess is worth one point.'],
      ['    best = max(best, score)', 'This game is over. Keep its score only if it beats the best so far.'],
      ['print(best)', 'Print the answer once, after all 3 games.']
    ]
  },
  practice: [
    {
      cpid: 855, level: 'Easy', title: 'Mixing Milk', contest: '2018 December, Bronze',
      ask: 'Three buckets hold milk. Pour bucket 1 into 2, then 2 into 3, then 3 into 1, and keep going around for 100 pours in total. Each pour stops when the first bucket is empty or the second one is full. How much milk is in each bucket at the end?',
      input: 'Three lines. Each has a bucket\'s capacity, then how much milk it starts with.',
      output: 'Three lines: the final amount in buckets 1, 2 and 3.',
      starter: `cap = []
milk = []
for _ in range(3):
    c, m = map(int, input().split())
    cap.append(c)
    milk.append(m)

for i in range(100):
    a = i % 3          # pour from this bucket (0, 1, 2, 0, 1, ...)
    b = (i + 1) % 3    # into this bucket
    # TODO: how much can move from a to b?
    amount = 0
    # TODO: take it out of a and add it to b

for m in milk:
    print(m)
`,
      hints: [
        'The state is just the list <code>milk</code>. Each pour changes two of its numbers.',
        'Two things can stop a pour. Bucket <code>a</code> only has <code>milk[a]</code> to give, and bucket <code>b</code> only has <code>cap[b] - milk[b]</code> space left.',
        'The amount that moves is the smaller of those two: <code>min(milk[a], cap[b] - milk[b])</code>. Subtract it from <code>a</code> and add it to <code>b</code>.'
      ],
      solution: `cap = []
milk = []
for _ in range(3):
    c, m = map(int, input().split())
    cap.append(c)
    milk.append(m)

for i in range(100):
    a = i % 3
    b = (i + 1) % 3
    amount = min(milk[a], cap[b] - milk[b])
    milk[a] -= amount
    milk[b] += amount

for m in milk:
    print(m)
`
    },
    {
      cpid: 568, level: 'Medium', title: 'Speeding Ticket', contest: '2015 December, Bronze',
      ask: 'A road is exactly 100 miles long and split into pieces, each with its own speed limit. Bessie\'s drive is also split into pieces, each at one speed. The two sets of pieces don\'t line up. What is the most she ever went over the limit? Print 0 if she never did.',
      input: 'The first line has N and M. The next N lines describe the road: length, then speed limit. The next M lines describe the drive: length, then speed.',
      output: 'The largest amount over the limit, or 0.',
      starter: `n, m = map(int, input().split())
road = [tuple(map(int, input().split())) for _ in range(n)]
drive = [tuple(map(int, input().split())) for _ in range(m)]

# road is a list of (length, limit)
# drive is a list of (length, speed)

`,
      hints: [
        'Matching up pieces of different lengths is messy. The road is only 100 miles, so could you look at every mile on its own?',
        'Make a list <code>limit</code> with 100 entries, one per mile. A piece of length 40 at 75 adds the number 75 forty times.',
        'Do the same for <code>speed</code>. Then the answer is the largest <code>speed[i] - limit[i]</code>, but never below 0.'
      ],
      solution: `n, m = map(int, input().split())
road = [tuple(map(int, input().split())) for _ in range(n)]
drive = [tuple(map(int, input().split())) for _ in range(m)]

limit = []
for length, value in road:
    limit += [value] * length

speed = []
for length, value in drive:
    speed += [value] * length

worst = 0
for i in range(100):
    worst = max(worst, speed[i] - limit[i])
print(worst)
`
    },
    {
      cpid: 593, level: 'Contest level', title: 'Mowing the Field', contest: '2016 January, Bronze',
      ask: 'Farmer John walks around a grid, mowing each cell he steps on, one step per unit of time. Cut grass grows back after x units of time. He says he never stepped on a cell that was still cut. What is the largest x that makes this true? Print -1 if he never visits a cell twice.',
      input: 'The first line is N. Each of the next N lines has a direction (N, E, S or W) and a number of steps.',
      output: 'The largest possible x, or -1.',
      starter: `# Blank editor, just like the real contest.
# Start by reading the input.

`,
      hints: [
        'Walk one step at a time, not one instruction at a time. "W 10" is ten separate steps.',
        'Whenever he comes back to a cell, the time since his last visit there puts a limit on x. You need the smallest of those gaps.',
        'Use a dictionary where the key is the cell <code>(x, y)</code> and the value is the time of the last visit. Remember to record the starting cell at time 0.'
      ],
      solution: `n = int(input())
moves = {'N': (0, 1), 'S': (0, -1), 'E': (1, 0), 'W': (-1, 0)}

x, y, time = 0, 0, 0
last = {(0, 0): 0}
best = -1

for _ in range(n):
    d, s = input().split()
    dx, dy = moves[d]
    for _ in range(int(s)):
        x += dx
        y += dy
        time += 1
        if (x, y) in last:
            gap = time - last[(x, y)]
            if best == -1 or gap < best:
                best = gap
        last[(x, y)] = time
print(best)
`
    }
  ]
},
{
  id: 'complete-search',
  name: 'Complete search',
  blurb: 'When there aren\'t many options, just check them all.',
  idea: [
    'Computers are fast. If a question has only a few thousand possible answers, you can try every one and keep the best. That is <b>complete search</b>, also called brute force, and it is a real strategy, not a lazy one.',
    'Two loops, one inside the other, will check every pair. Three loops will check every group of three. The skill is working out what you are trying, and whether there are few enough to try them all.'
  ],
  spot: [
    'N is small. With N = 1,000 there are about 500,000 pairs, which is fine. With N = 100,000 there are about 5 billion, which is far too many.',
    'It asks for the best, the most, or how many.',
    'You could solve it by hand if you were very patient.'
  ],
  trap: 'Starting the inner loop at 0. That pairs a cow with itself and counts every other pair twice. Start at <code>i + 1</code>.',
  example: {
    cpid: 1060, title: 'Daisy Chains', contest: '2020 December, Bronze',
    ask: 'Flowers stand in a row, each with some number of petals. Bessie takes a photo of every stretch of neighboring flowers. A photo counts if at least one flower in it has exactly the average number of petals for that photo. How many photos count?',
    input: 'The first line is N, the number of flowers. The second line has the petal counts.',
    output: 'The number of photos that have an average flower.',
    plan: 'A photo is just a start and an end. With 100 flowers there are only 5,050 photos, so we can check every single one.',
    code: [
      ['n = int(input())', 'Read the number of flowers.'],
      ['p = list(map(int, input().split()))', 'Read the petals into a list, so <code>p[0]</code> is the first flower.'],
      ['', 'Reading is done. Now we solve it.'],
      ['count = 0', 'How many photos have worked so far.'],
      ['for i in range(n):', 'Choose the first flower in the photo.'],
      ['    for j in range(i, n):', 'Choose the last flower. It starts at <code>i</code>, not <code>i + 1</code>, because a photo of one flower is allowed here.'],
      ['        photo = p[i:j + 1]', 'Cut out flowers <code>i</code> to <code>j</code>. Python stops just before the second number, so we need <code>j + 1</code> to include flower <code>j</code>.'],
      ['        total = sum(photo)', 'Add up the petals in this photo.'],
      ['        size = len(photo)', 'Count the flowers. The average is <code>total / size</code>.'],
      ['        if total % size == 0:', 'Flowers have whole numbers of petals. If the division leaves a remainder, no flower can match the average.'],
      ['            if total // size in photo:', 'The average is a whole number. Does any flower in this photo have exactly that many petals?'],
      ['                count += 1', 'Yes, so this photo counts. It counts once, even if several flowers match.'],
      ['print(count)', 'Print the total after checking every photo.']
    ]
  },
  practice: [
    {
      cpid: 963, level: 'Easy', title: 'Cow Gymnastics', contest: '2019 December, Bronze',
      ask: 'Cows are ranked in several practice sessions. A pair of cows is consistent if one of them beat the other in every single session. How many consistent pairs are there?',
      input: 'The first line has K (sessions) and N (cows). Each of the next K lines lists the cows from best to worst.',
      output: 'The number of consistent pairs.',
      starter: `k, n = map(int, input().split())
sessions = [list(map(int, input().split())) for _ in range(k)]

count = 0
for a in range(1, n + 1):
    for b in range(a + 1, n + 1):
        wins = 0    # how many sessions cow a beat cow b
        for s in sessions:
            # TODO: s.index(a) is cow a's place in this session.
            # If a came before b, add 1 to wins.
            pass
        # TODO: when is this pair consistent?

print(count)
`,
      hints: [
        'The two loops already give you every pair. You only need to judge one pair at a time.',
        'Cow <code>a</code> beat cow <code>b</code> if it appears earlier: <code>s.index(a) &lt; s.index(b)</code>.',
        'The pair is consistent if <code>a</code> won every session (<code>wins == k</code>) or lost every session (<code>wins == 0</code>).'
      ],
      solution: `k, n = map(int, input().split())
sessions = [list(map(int, input().split())) for _ in range(k)]

count = 0
for a in range(1, n + 1):
    for b in range(a + 1, n + 1):
        wins = 0
        for s in sessions:
            if s.index(a) < s.index(b):
                wins += 1
        if wins == k or wins == 0:
            count += 1

print(count)
`
    },
    {
      cpid: 1011, level: 'Medium', title: 'Triangles', contest: '2020 February, Bronze',
      ask: 'There are N fence posts on a grid. Pick three of them to make a triangle with one side flat (parallel to the x-axis) and one side straight up (parallel to the y-axis). What is twice the largest area you can make?',
      input: 'The first line is N. Each of the next N lines has the x and y of a post.',
      output: 'Two times the largest area. It is always a whole number.',
      starter: `n = int(input())
posts = [tuple(map(int, input().split())) for _ in range(n)]

`,
      hints: [
        'N is at most 100, so three loops give a million combinations. That is fine.',
        'Think about the post at the square corner. One other post shares its y, and the other shares its x.',
        'For corner <code>(x, y)</code>, find a post with the same y and one with the same x. Twice the area is the width times the height, so you don\'t need to divide by 2.'
      ],
      solution: `n = int(input())
posts = [tuple(map(int, input().split())) for _ in range(n)]

best = 0
for x, y in posts:              # the square corner
    for x2, y2 in posts:        # shares y, so it makes the flat side
        if y2 == y:
            for x3, y3 in posts:    # shares x, so it makes the tall side
                if x3 == x:
                    best = max(best, abs(x2 - x) * abs(y3 - y))
print(best)
`
    },
    {
      cpid: 965, level: 'Contest level', title: 'Livestock Lineup', contest: '2019 December, Bronze',
      ask: 'Eight cows, Bessie, Buttercup, Belinda, Beatrice, Bella, Blue, Betsy and Sue, must stand in a line. Some pairs have to stand next to each other. Of all the orders that work, print the one that comes first alphabetically.',
      input: 'The first line is N. Each of the next N lines looks like "Bella must be milked beside Sue".',
      output: 'Eight lines: the cows in order.',
      starter: `# Blank editor, just like the real contest.
# There are 8 cows. How many ways can they line up?

`,
      hints: [
        'Eight cows can line up in 8 × 7 × 6 × 5 × 4 × 3 × 2 × 1 = 40,320 ways. That is small enough to try them all.',
        '<code>from itertools import permutations</code> gives you every order. The two names in each rule are the first and last words of the line.',
        'If you sort the names first, the orders come out alphabetically. So the first order that passes every rule is the answer. Two cows are neighbors when their positions differ by 1.'
      ],
      solution: `from itertools import permutations

cows = sorted(['Bessie', 'Buttercup', 'Belinda', 'Beatrice',
               'Bella', 'Blue', 'Betsy', 'Sue'])

n = int(input())
rules = []
for _ in range(n):
    words = input().split()
    rules.append((words[0], words[-1]))

for order in permutations(cows):
    works = True
    for a, b in rules:
        if abs(order.index(a) - order.index(b)) != 1:
            works = False
            break
    if works:
        for cow in order:
            print(cow)
        break
`
    }
  ]
},
{
  id: 'sorting',
  name: 'Sorting',
  blurb: 'Put things in order first, and the hard part often disappears.',
  idea: [
    '<b>Sorting</b> means putting items in order, like smallest to largest. Python does it for you with <code>sorted(items)</code>, so in Bronze you almost never write a sorting algorithm yourself.',
    'The real question is why you would sort. Once things are in order, similar values sit next to each other, the smallest is first, and the largest is last. A messy question about the whole list turns into a simple one about neighbors.',
    'You can also sort by one part of an item. If each cow is a pair like <code>(arrival, duration)</code>, plain <code>sorted()</code> orders them by arrival. To sort by the second part, use <code>sorted(cows, key=lambda c: c[1])</code>.'
  ],
  spot: [
    'The order of the input doesn\'t matter, but the sizes do.',
    'You need things that are close together, or the few smallest or largest.',
    'Events have times, and you have to handle them in time order.'
  ],
  trap: 'Mixing up the two ways to sort. <code>a.sort()</code> changes the list and gives back nothing. <code>sorted(a)</code> leaves the list alone and gives back a new one. Writing <code>a = a.sort()</code> loses your list.',
  example: {
    cpid: 639, title: 'Diamond Collector', contest: '2016 US Open, Bronze',
    ask: 'Bessie has N diamonds of different sizes. She wants to display as many as she can, but no two diamonds in the case may differ in size by more than K. How many can she show?',
    input: 'The first line has N and K. Each of the next N lines has the size of one diamond.',
    output: 'The most diamonds she can display.',
    plan: 'If the smallest and largest diamonds in the case are within K, all the others are too. So we choose the smallest one, then count everything from there up to K bigger. Sorting puts those diamonds side by side.',
    code: [
      ['n, k = map(int, input().split())', 'Read the number of diamonds and the biggest difference allowed.'],
      ['sizes = [int(input()) for _ in range(n)]', 'Read one size per line, N times, into a list.'],
      ['sizes.sort()', 'The key step. Now every diamond that could go with <code>sizes[i]</code> comes right after it.'],
      ['', 'The list is ready. Now we look for the best group.'],
      ['best = 0', 'The largest group found so far.'],
      ['for i in range(n):', 'Let diamond <code>i</code> be the smallest one in the case.'],
      ['    count = 0', 'Start a new count for this choice.'],
      ['    for j in range(i, n):', 'Look at diamond <code>i</code> and everything after it. The ones before it are smaller, so they don\'t belong in this group.'],
      ['        if sizes[j] - sizes[i] > k:', 'Is this diamond too big to go with the smallest one?'],
      ['            break', 'The list is sorted, so everything after this is even bigger. We can stop looking.'],
      ['        count += 1', 'It fits, so it goes in the case.'],
      ['    best = max(best, count)', 'Keep this group if it is the biggest so far.'],
      ['print(best)', 'Print the size of the best group.']
    ]
  },
  practice: [
    {
      cpid: 785, level: 'Easy', title: 'Out of Place', contest: '2018 January, Bronze',
      ask: 'The cows were lined up from shortest to tallest. Then one cow, Bessie, stepped out and squeezed in somewhere else. Farmer John fixes the line by swapping pairs of cows. What is the fewest swaps he needs?',
      input: 'The first line is N. Each of the next N lines has one cow\'s height, in the current order.',
      output: 'The fewest swaps.',
      starter: `n = int(input())
cows = [int(input()) for _ in range(n)]

correct = sorted(cows)

wrong = 0    # how many positions have the wrong height
for i in range(n):
    # TODO: compare cows[i] with correct[i]
    pass

# TODO: turn the number of wrong positions into a number of swaps.
# Careful: what if nothing is wrong?
print(wrong)
`,
      hints: [
        'Compare the line you have with the sorted line. Which positions are different?',
        'Try it by hand with heights 2 4 7 7 9 3. The sorted line is 2 3 4 7 7 9. Count the wrong positions, then count the swaps you need.',
        'Each swap fixes one cow, and the last swap fixes two. So it is <code>wrong - 1</code>, or 0 if nothing was wrong.'
      ],
      solution: `n = int(input())
cows = [int(input()) for _ in range(n)]

correct = sorted(cows)

wrong = 0
for i in range(n):
    if cows[i] != correct[i]:
        wrong += 1

print(max(0, wrong - 1))
`
    },
    {
      cpid: 713, level: 'Medium', title: 'Why Did the Cow Cross the Road III', contest: '2017 February, Bronze',
      ask: 'Cows arrive at a gate, and each one has to answer questions before going in. Only one cow can be questioned at a time, so others may have to wait. When does the last cow finish?',
      input: 'The first line is N. Each of the next N lines has a cow\'s arrival time and how long her questions take.',
      output: 'The earliest time when every cow is done.',
      starter: `n = int(input())
cows = [tuple(map(int, input().split())) for _ in range(n)]

# cows is a list of (arrival, duration)

`,
      hints: [
        'The cows aren\'t listed in the order they arrive. What should you do first?',
        'Keep one number: the time when the gate is next free. Handle the cows in order of arrival.',
        'A cow starts at the later of two times: when she arrives, or when the gate is free. So <code>time = max(time, arrival) + duration</code>.'
      ],
      solution: `n = int(input())
cows = [tuple(map(int, input().split())) for _ in range(n)]

cows.sort()

time = 0
for arrival, duration in cows:
    time = max(time, arrival) + duration
print(time)
`
    },
    {
      cpid: 592, level: 'Contest level', title: 'Angry Cows', contest: '2016 January, Bronze',
      ask: 'Hay bales sit on a number line. Launch a cow at one bale and it explodes, setting off every bale within distance 1. Those explode with radius 2, the next ones with radius 3, and so on. If you choose the best first bale, how many can explode in total?',
      input: 'The first line is N. Each of the next N lines has the position of one bale.',
      output: 'The most bales that can explode.',
      starter: `# Blank editor, just like the real contest.
# N is at most 100, so you can try every bale as the first one.

`,
      hints: [
        'Try each bale as the first one. Now you only have to work out how far one chain reaction goes.',
        'Sort the bales. The blast spreads left and right separately, and on each side only the furthest exploded bale matters.',
        'Going right from bale <code>i</code> with radius <code>r</code>: find the furthest bale within <code>r</code>, move there, and add 1 to <code>r</code>. Stop when you can\'t move. Do the same going left, then count the bales in between.'
      ],
      solution: `n = int(input())
bales = sorted(int(input()) for _ in range(n))

def reach(i, step):
    # Follow the blast one way. step is 1 for right, -1 for left.
    radius = 1
    while True:
        j = i
        while 0 <= j + step < n and abs(bales[j + step] - bales[i]) <= radius:
            j += step
        if j == i:
            return i
        i = j
        radius += 1

best = 0
for i in range(n):
    best = max(best, reach(i, 1) - reach(i, -1) + 1)
print(best)
`
    }
  ]
},
{
  id: 'sets-dictionaries',
  name: 'Sets and dictionaries',
  blurb: 'Remember what you\'ve seen, and look it up instantly.',
  idea: [
    'A <b>set</b> is a bag that ignores duplicates. Add the same name twice and it is still there once. Use it to ask "have I seen this before?" or "how many different ones are there?"',
    'A <b>dictionary</b> remembers one fact about each thing, like a contact list. You look something up by its <b>key</b> (a cow\'s name) and get its <b>value</b> (how much milk she gave).',
    'You could do both jobs with a list, but you would have to search through it every time. Sets and dictionaries find things almost instantly, however many there are.'
  ],
  spot: [
    'The input has names or ID numbers that repeat.',
    'You need totals, counts, or the last time something happened.',
    'It asks how many <i>different</i> things there are.'
  ],
  trap: 'Looking up a key that isn\'t there. <code>count["Elsie"]</code> crashes if Elsie was never added. Use <code>count.get("Elsie", 0)</code> to get 0 instead.',
  example: {
    cpid: 711, title: 'Why Did the Cow Cross the Road', contest: '2017 February, Bronze',
    ask: 'Farmer John writes down each time he sees one of his cows, and which side of the road she is on (0 or 1). If a cow is seen on one side and next seen on the other, she must have crossed. How many crossings can he be sure of?',
    input: 'The first line is N, the number of sightings. Each of the next N lines has a cow\'s ID and a side, in time order.',
    output: 'The number of crossings.',
    plan: 'We only need one fact about each cow: the side where we last saw her. That is exactly what a dictionary is for.',
    code: [
      ['n = int(input())', 'Read the number of sightings.'],
      ['last_side = {}', 'An empty dictionary. The key will be a cow\'s ID, and the value will be the side we last saw her on.'],
      ['crossings = 0', 'How many crossings we have confirmed.'],
      ['for _ in range(n):', 'Go through the sightings in the order they happened.'],
      ['    cow, side = map(int, input().split())', 'Read which cow it was, and which side she is on now.'],
      ['    if cow in last_side:', 'Have we seen this cow before? If we haven\'t, there is nothing to compare with.'],
      ['        if last_side[cow] != side:', 'Look up where she was last time. Is she on the other side now?'],
      ['            crossings += 1', 'She must have crossed the road.'],
      ['    last_side[cow] = side', 'Remember where she is now. This line is outside the <code>if</code>, so it also saves cows we are seeing for the first time.'],
      ['print(crossings)', 'Print the total.']
    ]
  },
  practice: [
    {
      cpid: 964, level: 'Easy', title: 'Where Am I?', contest: '2019 December, Bronze',
      ask: 'A road has N mailboxes, each with a color (a letter). Farmer John looks at K mailboxes in a row and wants to know exactly where he is. What is the smallest K that always works, wherever he looks?',
      input: 'The first line is N. The second line is a string of N letters.',
      output: 'The smallest K where every group of K in a row is different from all the others.',
      starter: `n = int(input())
s = input()

for k in range(1, n + 1):
    seen = set()
    for i in range(n - k + 1):
        piece = s[i:i + k]
        # TODO: put this piece in the set

    # There are n - k + 1 pieces of length k.
    # TODO: if they were all different, print k and stop.
`,
      hints: [
        'Try K = 1, then 2, then 3, and stop at the first one that works.',
        'A set ignores duplicates. So what does it tell you if the set has fewer items than you added?',
        'You added <code>n - k + 1</code> pieces. If <code>len(seen) == n - k + 1</code>, they were all different. Print <code>k</code> and <code>break</code>.'
      ],
      solution: `n = int(input())
s = input()

for k in range(1, n + 1):
    seen = set()
    for i in range(n - k + 1):
        seen.add(s[i:i + k])
    if len(seen) == n - k + 1:
        print(k)
        break
`
    },
    {
      cpid: 687, level: 'Medium', title: 'Don\'t Be Last!', contest: '2017 January, Bronze',
      ask: 'Seven cows, Bessie, Elsie, Daisy, Gertie, Annabelle, Maggie and Henrietta, give milk, and a log records each milking. Which cow gave the second-smallest total? If several cows share that total, or no cow has it, print Tie.',
      input: 'The first line is N. Each of the next N lines has a cow\'s name and an amount of milk. A cow who is never listed gave 0.',
      output: 'The cow\'s name, or Tie.',
      starter: `n = int(input())
log = [input().split() for _ in range(n)]

# log is a list like [['Bessie', '5'], ['Elsie', '3']]
# The amounts are still text, so use int() on them.

`,
      hints: [
        'Start with a dictionary that has all seven cows at 0, so cows who never appear are still counted.',
        'After adding up the totals, "second-smallest" means the smallest total that is <i>bigger than</i> the minimum. A set of the totals removes the repeats.',
        'Sort the different totals. If there is only one, print Tie. Otherwise find every cow whose total is the second value, and print her name only if there is exactly one.'
      ],
      solution: `n = int(input())
log = [input().split() for _ in range(n)]

cows = ['Bessie', 'Elsie', 'Daisy', 'Gertie',
        'Annabelle', 'Maggie', 'Henrietta']
total = {cow: 0 for cow in cows}
for name, amount in log:
    total[name] += int(amount)

different = sorted(set(total.values()))
if len(different) == 1:
    print('Tie')
else:
    second = [cow for cow in cows if total[cow] == different[1]]
    if len(second) == 1:
        print(second[0])
    else:
        print('Tie')
`
    },
    {
      cpid: 893, level: 'Contest level', title: 'Guess the Animal', contest: '2019 January, Bronze',
      ask: 'Bessie thinks of an animal. Elsie asks about one characteristic at a time, always one that some animal still in the running has, until only one animal is left. What is the most "yes" answers she could hear before she knows the animal?',
      input: 'The first line is N. Each of the next N lines has an animal\'s name, a number K, then its K characteristics.',
      output: 'The most "yes" answers possible.',
      starter: `# Blank editor, just like the real contest.
# Try the sample by hand before you write any code.

`,
      hints: [
        'The game goes on while at least two animals are still possible. What must be true of every "yes" answer up to then?',
        'If two animals are both still possible, they share every characteristic that got a "yes". So look at what each pair has in common.',
        'Store each animal\'s characteristics as a set. For two sets, <code>a &amp; b</code> gives what they share. The answer is the largest shared count, plus 1 for the last "yes" that separates them.'
      ],
      solution: `n = int(input())
animals = []
for _ in range(n):
    words = input().split()
    animals.append(set(words[2:]))

best = 0
for i in range(n):
    for j in range(i + 1, n):
        shared = animals[i] & animals[j]
        best = max(best, len(shared))
print(best + 1)
`
    }
  ]
},
{
  id: 'greedy',
  name: 'Greedy',
  blurb: 'Find the one move you\'re forced to make, then repeat.',
  idea: [
    'A <b>greedy</b> solution makes the best choice it can right now and never goes back to change it. It is short and fast, but it only works when that choice is always safe.',
    'So the hard part isn\'t the code. It is being sure. The best way is to look for a <b>forced move</b>: something that only one action can fix. If you have no choice, you can\'t choose wrong.',
    'In the picture below, every flip starts from the top-left corner. Only one flip can change the bottom-right cow, so you know right away whether you need it.'
  ],
  spot: [
    'It asks for the fewest moves or the most groups.',
    'One item, such as the last, smallest or furthest, can only be handled one way.',
    'There are far too many combinations to try them all.'
  ],
  trap: 'Trusting a greedy idea because it feels right. Test it on a few tiny cases by hand, and try to break it. If you have time, write a slow version that tries everything and compare the answers.',
  example: {
    cpid: 689, title: 'Cow Tipping', contest: '2017 January, Bronze',
    ask: 'Cows stand in an N by N grid. Some are tipped over (1) and some are standing (0). A machine flips every cow in a rectangle, but the rectangle must include the top-left cow. What is the fewest flips that gets every cow standing?',
    input: 'The first line is N. Each of the next N lines is a row of 0s and 1s.',
    output: 'The fewest flips.',
    plan: 'Only one rectangle reaches the bottom-right cow: the whole grid. So if she is tipped, we must use it, and if she is standing, we must not. Then the next cow is in the same position, and so on, moving back towards the top-left.',
    code: [
      ['n = int(input())', 'Read the size of the grid.'],
      ['grid = [list(map(int, input())) for _ in range(n)]', 'Turn each row, like <code>011</code>, into a list of numbers, like <code>[0, 1, 1]</code>. There are no spaces, so we don\'t use <code>split()</code>.'],
      ['', 'Now we work backwards from the bottom-right corner.'],
      ['flips = 0', 'How many times we have used the machine.'],
      ['for r in range(n - 1, -1, -1):', 'Go through the rows from the bottom to the top. The last <code>-1</code> means count down.'],
      ['    for c in range(n - 1, -1, -1):', 'In each row, go from right to left.'],
      ['        if grid[r][c] == 1:', 'Is this cow tipped? Every later rectangle is too small to reach her, so this is our last chance to fix her.'],
      ['            flips += 1', 'We have no choice, so we use the machine.'],
      ['            for i in range(r + 1):', 'The rectangle covers every row from 0 to <code>r</code>.'],
      ['                for j in range(c + 1):', 'And every column from 0 to <code>c</code>.'],
      ['                    grid[i][j] = 1 - grid[i][j]', 'Flip the cow. <code>1 - 0</code> is 1 and <code>1 - 1</code> is 0, so this swaps between them.'],
      ['print(flips)', 'Every flip was forced, so nobody can do it in fewer.']
    ]
  },
  practice: [
    {
      cpid: 892, level: 'Easy', title: 'Sleepy Cow Sorting', contest: '2019 January, Bronze',
      ask: 'Cows numbered 1 to N stand in a line. In one step, only the cow at the front can move, and she can go back as many places as you like. What is the fewest steps to get them in order?',
      input: 'The first line is N. The second line has the cows in their current order, front first.',
      output: 'The fewest steps.',
      starter: `n = int(input())
p = list(map(int, input().split()))

# Some cows at the back may already be in increasing order.
# They never have to move.
i = n - 1
# TODO: while the cow before position i is smaller than the cow at i,
#       move i back by one

# Everyone before position i has to move once.
print(i)
`,
      hints: [
        'A cow in the middle can\'t move until every cow in front of her has moved. So who can stay where they are?',
        'The cows who never move must already be in order at the back. Find the longest increasing run at the end of the line.',
        '<code>while i &gt; 0 and p[i - 1] &lt; p[i]: i -= 1</code>. Now <code>i</code> is the number of cows in front of that run, and each one moves exactly once.'
      ],
      solution: `n = int(input())
p = list(map(int, input().split()))

i = n - 1
while i > 0 and p[i - 1] < p[i]:
    i -= 1

print(i)
`
    },
    {
      cpid: 916, level: 'Medium', title: 'The Great Revegetation', contest: '2019 February, Bronze',
      ask: 'Plant one of 4 grass types in each of N pastures. Each cow has two favorite pastures, and those two must get different types. No pasture is a favorite of more than 3 cows. Print the smallest possible answer, reading the types as one long number.',
      input: 'The first line has N and M. Each of the next M lines has the two favorite pastures of one cow.',
      output: 'N digits in a row, each from 1 to 4.',
      starter: `n, m = map(int, input().split())
pairs = [tuple(map(int, input().split())) for _ in range(m)]

`,
      hints: [
        'To make the whole number as small as possible, the first digit matters most. Decide the pastures in order, starting from 1.',
        'For each pasture, look at the pastures it is paired with that already have a type. You can\'t use any of those types.',
        'A pasture has at most 3 partners, so at least one of the 4 types is always free. Take the smallest free one. You can never get stuck, so greedy is safe.'
      ],
      solution: `n, m = map(int, input().split())
pairs = [tuple(map(int, input().split())) for _ in range(m)]

partners = {i: [] for i in range(1, n + 1)}
for a, b in pairs:
    partners[a].append(b)
    partners[b].append(a)

grass = {}
for i in range(1, n + 1):
    used = [grass[p] for p in partners[i] if p in grass]
    for kind in [1, 2, 3, 4]:
        if kind not in used:
            grass[i] = kind
            break

print(''.join(str(grass[i]) for i in range(1, n + 1)))
`
    },
    {
      cpid: 1084, level: 'Contest level', title: 'Even More Odd Photos', contest: '2021 January, Bronze',
      ask: 'Put every cow into a group, and line the groups up so that the sum of the IDs is even in the first group, odd in the second, even in the third, and so on. What is the most groups you can make?',
      input: 'The first line is N. The second line has the N breed IDs.',
      output: 'The most groups possible.',
      starter: `# Blank editor, just like the real contest.
# Do the exact ID numbers matter, or only part of them?

`,
      hints: [
        'Only odd or even matters. Count how many of each you have. Then the whole problem is two numbers.',
        'The smallest even group is one even cow, or two odd cows. The smallest odd group is one odd cow. So two odds can stand in for one even.',
        'While you have more odds than evens, turn two odds into one even. After that, if there are too many evens, the extras can join another group. The most you can use is one more even than odd.'
      ],
      solution: `n = int(input())
ids = list(map(int, input().split()))

odd = 0
for x in ids:
    if x % 2 == 1:
        odd += 1
even = n - odd

while odd > even:
    odd -= 2      # two odd cows together
    even += 1     # make one even group

even = min(even, odd + 1)
print(even + odd)
`
    }
  ]
},
{
  id: 'rectangles',
  name: 'Grids and rectangles',
  blurb: 'Turn a picture into a few simple comparisons.',
  idea: [
    'Bronze loves rectangles: billboards, pastures, trucks parked in front of things. A rectangle is only four numbers: left, bottom, right and top.',
    'The most useful thing to know is how to find the <b>overlap</b> of two rectangles. Do the x direction and the y direction separately. The overlap starts at the <b>later</b> of the two left sides and ends at the <b>earlier</b> of the two right sides.',
    'If it ends before it starts, there is no overlap in that direction, so its length is 0. That is what <code>max(0, ...)</code> takes care of.'
  ],
  spot: [
    'The input gives corners of rectangles, or positions on a grid.',
    'It asks about area, covering, or what can still be seen.',
    'You would start by drawing a picture. Always draw the picture.'
  ],
  trap: 'Forgetting <code>max(0, ...)</code>. If two rectangles are apart in both directions, you get two negative numbers. Multiply them and you get a positive area that doesn\'t exist.',
  example: {
    cpid: 759, title: 'Blocked Billboard', contest: '2017 December, Bronze',
    ask: 'Two billboards stand side by side without overlapping. A truck parks in front and may hide part of them. How much of the billboards can Bessie still see, in total?',
    input: 'Three lines, each with x1 y1 x2 y2: the lower-left and upper-right corners. The first two are the billboards and the third is the truck.',
    output: 'The total area that can still be seen.',
    plan: 'Add the areas of both billboards, then take away the part of each one the truck covers. The billboards don\'t overlap, so nothing gets counted twice.',
    code: [
      ['def area(r):', 'A small function, because we need an area more than once.'],
      ['    return (r[2] - r[0]) * (r[3] - r[1])', 'Width times height. <code>r</code> is <code>[x1, y1, x2, y2]</code>, so the width is <code>r[2] - r[0]</code>.'],
      ['', 'Next, the most important function in this topic.'],
      ['def overlap(a, b):', 'How much area do rectangles <code>a</code> and <code>b</code> share?'],
      ['    width = min(a[2], b[2]) - max(a[0], b[0])', 'The overlap ends at the smaller right side and starts at the larger left side.'],
      ['    height = min(a[3], b[3]) - max(a[1], b[1])', 'The same idea going up: the smaller top minus the larger bottom.'],
      ['    return max(0, width) * max(0, height)', 'A negative length means they don\'t touch in that direction, so we use 0.'],
      ['', 'Both tools are ready. Now we use them.'],
      ['board1 = list(map(int, input().split()))', 'Read the first billboard as a list of four numbers.'],
      ['board2 = list(map(int, input().split()))', 'Read the second billboard.'],
      ['truck = list(map(int, input().split()))', 'Read the truck.'],
      ['', 'Start with everything, then remove what is hidden.'],
      ['visible = area(board1) + area(board2)', 'The total area if there were no truck.'],
      ['visible -= overlap(board1, truck)', 'Take away the part of the first billboard behind the truck. This is 0 if the truck misses it.'],
      ['visible -= overlap(board2, truck)', 'Do the same for the second billboard.'],
      ['print(visible)', 'Whatever is left can be seen.']
    ]
  },
  practice: [
    {
      cpid: 663, level: 'Easy', title: 'Square Pasture', contest: '2016 December, Bronze',
      ask: 'Farmer John has two rectangular pastures. He wants to replace them with one square pasture that covers both. What is the smallest area the square can have?',
      input: 'Two lines, each with x1 y1 x2 y2: the lower-left and upper-right corners of a pasture.',
      output: 'The area of the smallest square.',
      starter: `ax1, ay1, ax2, ay2 = map(int, input().split())
bx1, by1, bx2, by2 = map(int, input().split())

left = min(ax1, bx1)
right = max(ax2, bx2)
# TODO: find the bottom and the top in the same way

# TODO: how long must each side of the square be?
side = 0

print(side * side)
`,
      hints: [
        'Draw both rectangles, then draw one box around them. How wide is the box, and how tall?',
        'The box runs from the smallest left to the largest right, and from the smallest bottom to the largest top.',
        'A square has equal sides, so its side has to be the larger of the box\'s width and height.'
      ],
      solution: `ax1, ay1, ax2, ay2 = map(int, input().split())
bx1, by1, bx2, by2 = map(int, input().split())

left = min(ax1, bx1)
right = max(ax2, bx2)
bottom = min(ay1, by1)
top = max(ay2, by2)

side = max(right - left, top - bottom)

print(side * side)
`
    },
    {
      cpid: 783, level: 'Medium', title: 'Blocked Billboard II', contest: '2018 January, Bronze',
      ask: 'A lawnmower billboard stands behind a cow feed billboard, which may hide some of it. Bessie wants to cover whatever still shows, using one rectangular tarp. What is the smallest area the tarp can have?',
      input: 'Two lines, each with x1 y1 x2 y2. The first is the lawnmower billboard and the second is the cow feed billboard in front.',
      output: 'The smallest tarp area.',
      starter: `ax1, ay1, ax2, ay2 = map(int, input().split())    # lawnmower (behind)
bx1, by1, bx2, by2 = map(int, input().split())    # cow feed (in front)

`,
      hints: [
        'The tarp is one rectangle. If the feed billboard only hides a corner, or a strip across the middle, does that make the tarp any smaller?',
        'It only helps if a whole side of the lawnmower billboard is hidden. That means at least two of its corners are covered.',
        'Count the hidden corners. With fewer than 2, the tarp is the whole billboard. With all 4, it is 0. With exactly 2, it is the billboard\'s area minus the overlap.'
      ],
      solution: `ax1, ay1, ax2, ay2 = map(int, input().split())
bx1, by1, bx2, by2 = map(int, input().split())

hidden = 0
for x in [ax1, ax2]:
    for y in [ay1, ay2]:
        if bx1 <= x <= bx2 and by1 <= y <= by2:
            hidden += 1

area = (ax2 - ax1) * (ay2 - ay1)
if hidden < 2:
    print(area)
elif hidden == 4:
    print(0)
else:
    width = min(ax2, bx2) - max(ax1, bx1)
    height = min(ay2, by2) - max(ay1, by1)
    print(area - width * height)
`
    },
    {
      cpid: 617, level: 'Contest level', title: 'Load Balancing', contest: '2016 February, Bronze',
      ask: 'Cows stand at odd coordinates. Build one straight fence up and down and one across, both at even coordinates, to split the field into four parts. Place them so the fullest part has as few cows as possible. How many cows are in that part?',
      input: 'The first line has N and B, where B is the largest coordinate. Each of the next N lines has the x and y of a cow.',
      output: 'The smallest possible number of cows in the fullest part.',
      starter: `# Blank editor, just like the real contest.
# B can be 1,000,000. Do you really need to try every fence position?

`,
      hints: [
        'Trying every even number up to a million is too slow. When you slide a fence, when does anything actually change?',
        'The counts only change when a fence passes a cow. So it is enough to try placing a fence just after each cow: <code>x + 1</code> and <code>y + 1</code>.',
        'That gives at most 100 × 100 pairs of fences. For each pair, count the cows in the four parts, take the largest count, and keep the smallest result.'
      ],
      solution: `n, b = map(int, input().split())
cows = [tuple(map(int, input().split())) for _ in range(n)]

fences_x = set(x + 1 for x, y in cows)
fences_y = set(y + 1 for x, y in cows)

best = n
for fx in fences_x:
    for fy in fences_y:
        parts = [0, 0, 0, 0]
        for x, y in cows:
            parts[2 * (x > fx) + (y > fy)] += 1
        best = min(best, max(parts))
print(best)
`
    }
  ]
}
];
