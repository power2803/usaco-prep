// Six more topics, in the same format as topics.js. The end of this file puts
// all twelve in order and says how often each one comes up.
window.TOPICS.push(
{
  id: 'lists',
  name: 'Lists and input',
  blurb: 'Read what the problem gives you, and store it so you can use it.',
  idea: [
    'Every USACO program starts the same way: read the input. <code>input()</code> reads one line as text. <code>.split()</code> cuts that line into pieces at the spaces, and <code>int()</code> turns a piece into a number.',
    'A <b>list</b> keeps many values in order. Each value has a position, and positions start at 0. So in a list of 5 things, the first is at position 0 and the last is at position 4.',
    'A <b>tuple</b> is a small group that belongs together, like <code>(x, y)</code>. A list of tuples is a neat way to store cows that each have two or three facts. A <b>string</b> works like a list of letters, so <code>word[0]</code> is its first letter.'
  ],
  spot: [
    'You need this in every single problem.',
    'If each line of input is about one thing, make a list with one entry per line.',
    'If you only need each value once, you may not have to store it at all.'
  ],
  trap: 'Being off by one. Problems usually count from 1, but Python counts from 0. If a problem says "cow 3", she is at position 2 in your list.',
  example: {
    cpid: 987, title: 'Word Processor', contest: '2020 January, Bronze',
    ask: 'Bessie is typing an essay. Each line can hold at most K letters, not counting spaces. If the next word fits on the current line, it goes there. If not, it starts a new line. Print the finished essay.',
    input: 'The first line has N and K. The second line has the N words.',
    output: 'The essay, split into lines.',
    plan: 'Keep a list of the words on the current line, and a count of the letters used so far. Before adding a word, check whether it fits. If it doesn\'t, print the line and start a new one.',
    code: [
      ['n, k = map(int, input().split())', 'Read the two numbers from the first line. <code>map(int, ...)</code> turns both pieces into numbers.'],
      ['words = input().split()', 'Read the second line and cut it into a list of words. These stay as text, so there is no <code>int</code>.'],
      ['', 'Now set up the state: what is on the current line.'],
      ['line = []', 'The words on the current line. It starts empty.'],
      ['used = 0', 'How many letters are on the current line. Spaces don\'t count.'],
      ['for word in words:', 'Go through the words in order.'],
      ['    if used + len(word) > k:', '<code>len(word)</code> is the number of letters. Would adding this word go over the limit?'],
      ['        print(*line)', 'It doesn\'t fit, so this line is finished. The <code>*</code> prints the words with single spaces between them, and no extra space at the end.'],
      ['        line = []', 'Start a new, empty line.'],
      ['        used = 0', 'The new line has no letters yet. Forgetting this is a very common bug.'],
      ['    line.append(word)', 'Add the word to the end of the current line. This happens whether or not we started a new one.'],
      ['    used += len(word)', 'Count its letters.'],
      ['print(*line)', 'The last line never got printed inside the loop, so print it now.']
    ]
  },
  practice: [
    {
      cpid: 665, level: 'Easy', title: 'The Cow-Signal', contest: '2016 December, Bronze',
      ask: 'You get a small picture made of X and . characters. Make it K times bigger: every character becomes a K by K block of the same character.',
      input: 'The first line has M (rows), N (columns) and K. The next M lines are the rows of the picture.',
      output: 'The bigger picture, with K × M rows and K × N columns.',
      starter: `m, n, k = map(int, input().split())

for _ in range(m):
    row = input()
    wide = ''
    for ch in row:
        # TODO: add ch to wide, k times
        pass
    # TODO: print wide k times
`,
      hints: [
        'Do it in two parts. First make one row wider, then print that row more than once.',
        'You can multiply text by a number: <code>\'X\' * 3</code> is <code>\'XXX\'</code>.',
        'Use <code>wide += ch * k</code> inside the loop. After it, print <code>wide</code> with <code>for _ in range(k)</code>.'
      ],
      solution: `m, n, k = map(int, input().split())

for _ in range(m):
    row = input()
    wide = ''
    for ch in row:
        wide += ch * k
    for _ in range(k):
        print(wide)
`
    },
    {
      cpid: 664, level: 'Medium', title: 'Block Game', contest: '2016 December, Bronze',
      ask: 'There are N boards with a word on each side. You will see one side of each board, but you don\'t know which. You spell the words you see with letter blocks. How many blocks of each letter do you need, so that you can always spell every word, whichever sides are showing?',
      input: 'The first line is N. Each of the next N lines has the two words on one board.',
      output: '26 lines: the number of blocks needed for a, then b, and so on up to z.',
      starter: `n = int(input())
boards = [input().split() for _ in range(n)]

# boards is a list like [['fox', 'box'], ['dog', 'cat']]

`,
      hints: [
        'Think about one letter at a time. How many a blocks could one board need, at worst?',
        'For one board, it is the larger of the two counts. <code>word.count(\'a\')</code> tells you how many a\'s are in a word.',
        'The boards don\'t affect each other, so add up the worst case for every board. Loop over <code>\'abcdefghijklmnopqrstuvwxyz\'</code> to do every letter.'
      ],
      solution: `n = int(input())
boards = [input().split() for _ in range(n)]

for letter in 'abcdefghijklmnopqrstuvwxyz':
    need = 0
    for front, back in boards:
        need += max(front.count(letter), back.count(letter))
    print(need)
`
    },
    {
      cpid: 736, level: 'Contest level', title: 'Bovine Genomics', contest: '2017 US Open, Bronze',
      ask: 'You have the genomes of N spotty cows and N plain cows. Each is a string of M letters. A position explains spottiness if looking at just that one letter always tells you whether a cow is spotty. How many positions do?',
      input: 'The first line has N and M. The next N lines are the spotty cows, and the N lines after that are the plain cows.',
      output: 'The number of positions that explain spottiness.',
      starter: `# Blank editor, just like the real contest.
# Try the example by hand first. Look down one column at a time.

`,
      hints: [
        'Store the spotty cows in one list and the plain cows in another. Then look at one position across all the cows.',
        'When does a position fail? When the same letter appears there in a spotty cow and in a plain cow.',
        'For position <code>j</code>, collect the letters <code>cow[j]</code> from each group. If the two groups have no letter in common, count that position.'
      ],
      solution: `n, m = map(int, input().split())
spotty = [input() for _ in range(n)]
plain = [input() for _ in range(n)]

count = 0
for j in range(m):
    a = [cow[j] for cow in spotty]
    b = [cow[j] for cow in plain]
    shared = False
    for letter in a:
        if letter in b:
            shared = True
    if not shared:
        count += 1
print(count)
`
    }
  ]
},
{
  id: 'speed',
  name: 'Time complexity',
  blurb: 'Know whether your code is fast enough before you write it.',
  idea: [
    'Your program has to finish in time, usually 4 seconds for Python. <b>Time complexity</b> is a way to guess how long it will take, without running it: count roughly how many steps it does as N gets bigger.',
    'One loop over N things takes about N steps. We write that as <b>O(N)</b>. A loop inside a loop takes about N × N steps, or <b>O(N²)</b>. Sorting takes a little more than N steps, written <b>O(N log N)</b>.',
    'Python can do very roughly 10 to 50 million simple steps in a second. So look at the limit on N, work out the steps, and you will know whether your idea can pass before you type anything.'
  ],
  spot: [
    'N up to about 100: three loops inside each other are fine.',
    'N up to about 1,000: two loops are fine.',
    'N up to 100,000 or more: use one loop at a time, or sort first.',
    'The scoring notes say some tests have small N. A slow solution can still earn those points.'
  ],
  trap: 'Hidden loops. <code>x in my_list</code>, <code>sum(my_list)</code> and <code>my_list.count(x)</code> each look through the whole list. Put one inside a loop, and you have a loop inside a loop.',
  example: {
    cpid: 1251, title: 'Cow College', contest: '2022 December, Bronze',
    ask: 'Farmer John sets one price for his college. Each cow has a most she will pay, and she comes only if the price isn\'t higher than that. What is the most money he can make, and what price should he charge? If there is a tie, choose the lowest price.',
    input: 'The first line is N, up to 100,000. The second line has the most each cow will pay.',
    output: 'The most money, then the best price.',
    plan: 'The best price is always some cow\'s limit. Counting who would pay for each price takes a loop inside a loop: 100,000 × 100,000 steps, which is far too slow. But if we sort, the cows who can pay are simply that cow and everyone after her, so we don\'t need to count at all.',
    code: [
      ['n = int(input())', 'Read N. The limit is 100,000, so we already know two loops inside each other won\'t work.'],
      ['pay = list(map(int, input().split()))', 'Read what each cow is willing to pay.'],
      ['pay.sort()', 'Sort from smallest to largest. This is O(N log N): under 2 million steps, even for the biggest N.'],
      ['', 'Now one single loop is enough.'],
      ['best_money = 0', 'The most money found so far.'],
      ['best_price = 0', 'The price that made it.'],
      ['for i in range(n):', 'Try each cow\'s limit as the price. This is the only loop, so it is O(N).'],
      ['    price = pay[i]', 'Charge exactly what cow <code>i</code> will pay.'],
      ['    cows = n - i', 'Here is the trick. The list is sorted, so cow <code>i</code> and everyone after her can pay. That is <code>n - i</code> cows, with no counting loop.'],
      ['    money = price * cows', 'How much this price makes.'],
      ['    if money > best_money:', 'Using <code>&gt;</code> and not <code>&gt;=</code> matters. Prices go up as we loop, so on a tie we keep the earlier, lower price.'],
      ['        best_money = money', 'Remember the new best amount.'],
      ['        best_price = price', 'And the price that made it.'],
      ['print(best_money, best_price)', 'Print both, with a space between them.']
    ]
  },
  practice: [
    {
      cpid: 1299, level: 'Easy', title: 'Hungry Cow', contest: '2023 February, Bronze',
      ask: 'Bessie eats one bale of hay every evening, if there is one. Hay arrives on certain mornings. How many bales does she eat in the first T days? T can be 100,000,000,000,000, so you can\'t go day by day.',
      input: 'The first line has N and T. Each of the next N lines has a day and the number of bales that arrive that morning, in order of day.',
      output: 'The number of bales she eats.',
      starter: `n, t = map(int, input().split())
days = []
bales = []
for _ in range(n):
    d, b = map(int, input().split())
    days.append(d)
    bales.append(b)
days.append(t + 1)    # so the last delivery has a "next day" too

hay = 0
eaten = 0
for i in range(n):
    hay += bales[i]
    gap = days[i + 1] - days[i]    # evenings before the next delivery
    # TODO: how many bales does she eat in this gap?
    eat = 0
    hay -= eat
    eaten += eat
print(eaten)
`,
      hints: [
        'Nothing interesting happens between deliveries. So jump from one delivery to the next, instead of one day at a time.',
        'In a gap of 5 evenings, she can eat at most 5 bales. What if there are only 3?',
        'She eats the smaller of the two: <code>eat = min(hay, gap)</code>.'
      ],
      solution: `n, t = map(int, input().split())
days = []
bales = []
for _ in range(n):
    d, b = map(int, input().split())
    days.append(d)
    bales.append(b)
days.append(t + 1)

hay = 0
eaten = 0
for i in range(n):
    hay += bales[i]
    gap = days[i + 1] - days[i]
    eat = min(hay, gap)
    hay -= eat
    eaten += eat
print(eaten)
`
    },
    {
      cpid: 1203, level: 'Medium', title: 'Sleeping in Class', contest: '2022 February, Bronze',
      ask: 'You have a list of numbers. In one move, you can replace two numbers that are next to each other with their sum. What is the fewest moves that makes every number in the list equal?',
      input: 'The first line is T, the number of separate cases. Each case has two lines: N, then the N numbers. N can be up to 100,000, and the numbers in one case add up to at most 1,000,000.',
      output: 'One line for each case: the fewest moves.',
      starter: `t = int(input())
for _ in range(t):
    n = int(input())
    a = list(map(int, input().split()))
    # Solve this case here, then print its answer.

`,
      hints: [
        'The total never changes. If you end with g equal numbers, each one is total ÷ g, so the total must divide evenly by g.',
        'Ending with g numbers takes <code>n - g</code> moves. So you want the most groups that works. Try g = n first, then go down.',
        'To check a target, walk along the list and keep a running sum. When it equals the target, start again from 0. If it goes over, this target fails. Very few values of g divide the total, so you only do this check a few times.'
      ],
      solution: `def works(a, target):
    run = 0
    for x in a:
        run += x
        if run > target:
            return False
        if run == target:
            run = 0
    return run == 0

t = int(input())
for _ in range(t):
    n = int(input())
    a = list(map(int, input().split()))
    total = sum(a)
    for groups in range(n, 0, -1):
        if total % groups == 0 and works(a, total // groups):
            print(n - groups)
            break
`
    },
    {
      cpid: 1155, level: 'Contest level', title: 'Lonely Photo', contest: '2021 December, Bronze',
      ask: 'Cows of two breeds, G and H, stand in a line. Take a photo of every stretch of 3 or more neighboring cows. A photo is lonely if it has exactly one G or exactly one H. How many lonely photos are there?',
      input: 'The first line is N, up to 500,000. The second line is a string of N letters, each G or H.',
      output: 'The number of lonely photos.',
      starter: `# Blank editor, just like the real contest.
# A slow version that checks every photo still earns points on the
# small tests. Try that first, then look for a faster idea.

`,
      hints: [
        'Don\'t go through the photos. Go through the cows, and ask: in how many photos is this cow the lonely one?',
        'If she is a G, the photo can only stretch over H\'s around her. Count how many H\'s are directly to her left, and directly to her right.',
        'With <code>l</code> on the left and <code>r</code> on the right: <code>l * r</code> photos use both sides, <code>l - 1</code> use only the left, and <code>r - 1</code> use only the right. Don\'t let those last two go below 0.'
      ],
      solution: `n = int(input())
s = input()

count = 0
for i in range(n):
    left = 0
    while i - left - 1 >= 0 and s[i - left - 1] != s[i]:
        left += 1
    right = 0
    while i + right + 1 < n and s[i + right + 1] != s[i]:
        right += 1
    count += left * right
    count += max(0, left - 1)
    count += max(0, right - 1)
print(count)
`
    }
  ]
},
{
  id: 'recursion',
  name: 'Recursion',
  blurb: 'Make one choice, then let the same function handle the rest.',
  idea: [
    'Sometimes you have to try every combination of choices, but you can\'t write one loop per choice, because there are too many or the number changes. <b>Recursion</b> solves that: a function that makes one choice, then calls itself to make the next one.',
    'Every recursive function needs two parts. The <b>stopping point</b> says what to do when there are no choices left. The <b>step</b> tries each option for the current choice, and calls the function again for the rest.',
    'The number of combinations grows very quickly. With 10 yes-or-no choices there are 1,024 of them, which is easy. With 20 there are about a million. With 40 there are about a trillion, which is hopeless. So recursion is for small limits.'
  ],
  spot: [
    'A number in the problem is very small, like 10 or less.',
    'You choose yes or no for each item, or an order for a few things.',
    'You would need a different number of loops for each input.'
  ],
  trap: 'Changing a list that other calls are still using. If you change it for one choice, either make a copy first, or undo the change afterwards.',
  example: {
    cpid: 1276, title: 'Air Cownditioning II', contest: '2023 January, Bronze',
    ask: 'Some cows need their stalls cooled. There are at most 10 air conditioners. Each one cools a range of stalls by some amount, and costs money to run. What is the least you can spend and still keep every cow cool enough?',
    input: 'The first line has N (cows) and M (air conditioners). Each cow has a first stall, a last stall and the cooling she needs. Each air conditioner has a first stall, a last stall, its cooling and its cost.',
    output: 'The lowest total cost.',
    plan: 'Each air conditioner is either off or on. With 10 of them, that is only 1,024 combinations. So we decide them one at a time, and at the end we check whether the cows are cool enough.',
    code: [
      ['n, m = map(int, input().split())', 'Read the number of cows and air conditioners. M is at most 10, which is the clue to use recursion.'],
      ['cows = [tuple(map(int, input().split())) for _ in range(n)]', 'Each cow is <code>(first, last, need)</code>.'],
      ['acs = [tuple(map(int, input().split())) for _ in range(m)]', 'Each air conditioner is <code>(first, last, power, cost)</code>.'],
      ['', 'Now the recursive function.'],
      ['def choose(i, cool, cost):', 'Decide air conditioner <code>i</code> and all the ones after it. <code>cool</code> is how much each stall is cooled so far, and <code>cost</code> is what we have spent.'],
      ['    if i == m:', 'The stopping point: every air conditioner has been decided.'],
      ['        for first, last, need in cows:', 'Check every cow.'],
      ['            for stall in range(first, last + 1):', 'Check each of her stalls. We add 1 because <code>range</code> stops before its end.'],
      ['                if cool[stall] < need:', 'Is this stall still too warm for her?'],
      ['                    return 10**9', 'This combination fails. We give back a huge cost, so it can never be chosen as the smallest.'],
      ['        return cost', 'Every cow is happy, so this combination really does cost <code>cost</code>.'],
      ['    off = choose(i + 1, cool, cost)', 'Choice 1: leave it off. Nothing changes, and we move on to the next one.'],
      ['    first, last, power, price = acs[i]', 'Choice 2: turn it on. Look up its numbers.'],
      ['    colder = cool[:]', 'Make a copy with <code>[:]</code>. If we changed <code>cool</code> itself, we would mess up the other choices.'],
      ['    for stall in range(first, last + 1):', 'Go through the stalls it reaches.'],
      ['        colder[stall] += power', 'Each one gets colder.'],
      ['    on = choose(i + 1, colder, cost + price)', 'Move on to the next one, with colder stalls and more money spent.'],
      ['    return min(off, on)', 'Keep whichever choice turned out cheaper.'],
      ['', 'The function is ready, so start it.'],
      ['print(choose(0, [0] * 101, 0))', 'Start from air conditioner 0, with no cooling and no cost. The stalls are numbered 1 to 100, so the list has 101 places and we ignore place 0.']
    ]
  },
  practice: [
    {
      cpid: 1205, level: 'Easy', title: 'Blocks', contest: '2022 February, Bronze',
      ask: 'Bessie has four blocks with a letter on each of their six sides. She lines blocks up so the letters on top spell a word. Each block can be used once per word. For each word on her list, can she spell it?',
      input: 'The first line is N, the number of words. The next four lines are the six letters on each block. The next N lines are the words, each 1 to 4 letters long.',
      output: 'YES or NO for each word.',
      starter: `n = int(input())
blocks = [input() for _ in range(4)]

def spell(word, i, used):
    # Can we spell word from position i, with the blocks not in used?
    if i == len(word):
        return True    # every letter is done
    for b in range(4):
        # TODO: if block b isn't in used and it has the letter word[i],
        #       try the rest of the word with spell(word, i + 1, used + [b]).
        #       If that works, return True.
        pass
    return False

for _ in range(n):
    print('YES' if spell(input(), 0, []) else 'NO')
`,
      hints: [
        'Each call only has to choose a block for one letter. The next call takes care of the next letter.',
        'You need two checks: <code>b not in used</code> and <code>word[i] in blocks[b]</code>.',
        'If both are true, then <code>if spell(word, i + 1, used + [b]): return True</code>. Don\'t return False inside the loop, because a later block might still work.'
      ],
      solution: `n = int(input())
blocks = [input() for _ in range(4)]

def spell(word, i, used):
    if i == len(word):
        return True
    for b in range(4):
        if b not in used and word[i] in blocks[b]:
            if spell(word, i + 1, used + [b]):
                return True
    return False

for _ in range(n):
    print('YES' if spell(input(), 0, []) else 'NO')
`
    },
    {
      cpid: 857, level: 'Contest level', title: 'Back and Forth', contest: '2018 December, Bronze',
      ask: 'Two barns each have a tank with 1,000 units of milk and 10 buckets. On Tuesday, Farmer John fills a bucket at barn 1, carries it to barn 2, empties it into the tank there and leaves the bucket. On Wednesday he does the same from barn 2 to barn 1. Thursday goes like Tuesday, and Friday like Wednesday. How many different amounts could be in barn 1\'s tank at the end?',
      input: 'Two lines with 10 numbers each: the bucket sizes at barn 1, then at barn 2.',
      output: 'The number of different amounts.',
      starter: `# Blank editor, just like the real contest.
# There are 4 trips, with about 10 choices for each one.

`,
      hints: [
        'Four trips with about 10 choices each is around 12,000 combinations. Try them all.',
        'Write a function that takes the day, the buckets at each barn and the milk in barn 1. Choose a bucket, move it, then call the function for the next day.',
        'Make new lists for the next call, so the other choices aren\'t affected. On the last day, add the amount to a set. The answer is the size of the set.'
      ],
      solution: `barn1 = list(map(int, input().split()))
barn2 = list(map(int, input().split()))
results = set()

def trip(day, here, there, milk):
    # here is the barn he leaves from, milk is what is in barn 1
    if day == 4:
        results.add(milk)
        return
    for i in range(len(here)):
        bucket = here[i]
        rest = here[:i] + here[i + 1:]
        if day % 2 == 0:
            new_milk = milk - bucket    # leaving barn 1
        else:
            new_milk = milk + bucket    # coming back to barn 1
        trip(day + 1, there + [bucket], rest, new_milk)

trip(0, barn1, barn2, 1000)
print(len(results))
`
    }
  ]
},
{
  id: 'casework',
  name: 'Casework',
  blurb: 'Split a tricky problem into a few easy situations.',
  idea: [
    'Some problems have no loop and no clever method. There are just a few different situations, and each one has an easy answer. <b>Casework</b> means listing those situations, solving each one, and using <code>if</code> to pick the right one.',
    'The code is short, so it looks easy. The hard part is making sure you haven\'t missed a case. Drawing small examples is the best way to find them.',
    'A good habit is to ask what makes things different. Are they in the same row? Is one between the others? Are they already next to each other? Each answer gives you another case.'
  ],
  spot: [
    'The input is tiny, like 3 or 4 numbers.',
    'Your formula works on most examples, but breaks on a few special ones.',
    'You find yourself saying "it depends".'
  ],
  trap: 'Only testing the ordinary case. Try the edges on purpose: things that are equal, touching, in reverse order, or already finished.',
  example: {
    cpid: 939, title: 'Bucket Brigade', contest: '2019 US Open, Bronze',
    ask: 'On a 10 by 10 grid there is a barn (B), a lake (L) and a rock (R). Cows stand in a chain, each next to the one before, going up, down, left or right, to pass buckets from the lake to the barn. They can\'t stand on the rock. What is the fewest cows needed?',
    input: '10 lines with 10 characters each. Empty squares are dots.',
    output: 'The fewest cows.',
    plan: 'Usually the number of squares between them is the distance minus 1, and the rock doesn\'t matter because you can walk around it for free. There is one special case: all three are in one straight line, with the rock in the middle. Then going around takes 2 extra cows.',
    code: [
      ['for r in range(10):', 'Read the grid, one row at a time.'],
      ['    row = input()', 'Each row is a string with 10 characters.'],
      ['    for c in range(10):', 'Look at each square in the row.'],
      ['        if row[c] == \'B\':', 'Is this the barn?'],
      ['            br, bc = r, c', 'Remember its row and column.'],
      ['        if row[c] == \'L\':', 'Is this the lake?'],
      ['            lr, lc = r, c', 'Remember where it is.'],
      ['        if row[c] == \'R\':', 'Is this the rock?'],
      ['            rr, rc = r, c', 'Remember where it is.'],
      ['', 'We have the three positions. Start with the ordinary case.'],
      ['cows = abs(br - lr) + abs(bc - lc) - 1', 'Rows apart plus columns apart is the distance. The squares in between are one fewer than that.'],
      ['if br == lr == rr:', 'Special case 1: all three are in the same row.'],
      ['    if min(bc, lc) < rc < max(bc, lc):', 'And the rock is between them. Using <code>min</code> and <code>max</code> means it doesn\'t matter which one is on the left.'],
      ['        cows += 2', 'Going around the rock takes one step out and one step back.'],
      ['if bc == lc == rc:', 'Special case 2: all three are in the same column.'],
      ['    if min(br, lr) < rr < max(br, lr):', 'And the rock is between them.'],
      ['        cows += 2', 'The same detour.'],
      ['print(cows)', 'Print the answer.']
    ]
  },
  practice: [
    {
      cpid: 807, level: 'Easy', title: 'Teleportation', contest: '2018 February, Bronze',
      ask: 'You need to get from position a to position b on a straight road. A teleporter joins positions x and y, and it works both ways for free. What is the shortest distance you have to drive?',
      input: 'One line with a, b, x and y.',
      output: 'The shortest driving distance.',
      starter: `a, b, x, y = map(int, input().split())

drive = abs(a - b)    # case 1: don't use the teleporter
# TODO: case 2: drive to x, teleport to y, then drive to b
# TODO: case 3: drive to y, teleport to x, then drive to b

print(drive)    # TODO: print the smallest of the three
`,
      hints: [
        'There are only three routes: no teleporter, going in at x, or going in at y.',
        'Going in at x costs <code>abs(a - x)</code>. You come out at y, so the rest costs <code>abs(y - b)</code>.',
        'Work out all three and use <code>min()</code>. You don\'t have to decide which one is best yourself.'
      ],
      solution: `a, b, x, y = map(int, input().split())

drive = abs(a - b)
use_x = abs(a - x) + abs(y - b)
use_y = abs(a - y) + abs(x - b)

print(min(drive, use_x, use_y))
`
    },
    {
      cpid: 915, level: 'Medium', title: 'Sleepy Cow Herding', contest: '2019 February, Bronze',
      ask: 'Three cows stand at different places on a number line. In one move, you take the cow at either end and put her in an empty spot where she is no longer at an end. You stop when they are in three spots in a row, like 6, 7, 8. What are the fewest and the most moves you could make?',
      input: 'One line with the three positions, in any order. They can be as large as 1,000,000,000.',
      output: 'Two lines: the fewest moves, then the most moves.',
      starter: `a, b, c = sorted(map(int, input().split()))

left = b - a     # gap between the first two cows
right = c - b    # gap between the last two cows

`,
      hints: [
        'Only the two gaps matter. For the fewest moves, try small gaps by hand: 1 and 1, then 1 and 5, then 2 and 5, then 4 and 5.',
        'Both gaps 1: they are done, so 0 moves. A gap of exactly 2 has one empty spot in the middle, and the far cow can jump right into it: 1 move. Anything else takes 2.',
        'For the most moves, work inside the larger gap and shrink it by 1 each time. That gives <code>max(left, right) - 1</code>.'
      ],
      solution: `a, b, c = sorted(map(int, input().split()))

left = b - a
right = c - b

if left == 1 and right == 1:
    print(0)
elif left == 2 or right == 2:
    print(1)
else:
    print(2)

print(max(left, right) - 1)
`
    },
    {
      cpid: 1035, level: 'Contest level', title: 'Social Distancing I', contest: '2020 US Open, Bronze',
      ask: 'A row of N stalls has some cows in it. Add two more cows to empty stalls, so that the smallest distance between any two cows is as large as possible. What is that distance?',
      input: 'The first line is N, up to 100,000. The second line is a string of 0s (empty) and 1s (taken).',
      output: 'The largest possible smallest distance.',
      starter: `# Blank editor, just like the real contest.
# Where could the two new cows go? List the cases before you code.

`,
      hints: [
        'Look at the empty stretches. A stretch between two cows is different from one that reaches the end of the row. And what if there are no cows at all?',
        'There are two main cases: the new cows go in two different stretches, or both go in the same one. For each stretch, work out the best distance with one new cow, and with two.',
        'Between two cows that are g apart, one new cow gives <code>g // 2</code> and two give <code>g // 3</code>. With e empty stalls at an end, one gives <code>e</code> and two give <code>e // 2</code>. The new cows also can\'t fix cows who are already close, so take the minimum with that distance.'
      ],
      solution: `n = int(input())
s = input()
cows = [i for i in range(n) if s[i] == '1']

if not cows:
    print(n - 1)    # one cow at each end
else:
    # Stretches at the two ends of the row
    ends = [cows[0], n - 1 - cows[-1]]
    one = ends[:]                    # best with one new cow there
    two = [e // 2 for e in ends]     # best with both new cows there

    closest = n
    for i in range(len(cows) - 1):
        gap = cows[i + 1] - cows[i]
        closest = min(closest, gap)
        one.append(gap // 2)
        two.append(gap // 3)

    one.sort()
    different = one[-2]    # two stretches: the worse of the best two
    same = max(two)
    print(min(closest, max(different, same)))
`
    }
  ]
},
{
  id: 'graphs',
  name: 'Graphs',
  blurb: 'Dots joined by arrows, and where you can get to by following them.',
  idea: [
    'A <b>graph</b> here isn\'t a chart. It is a set of things, joined by connections: farms joined by roads, cows who pass a ball to each other, or a family tree. Draw the things as dots and the connections as lines or arrows.',
    'To store it, keep a list for each dot of where its arrows go. In Python, that is a list of lists, or a dictionary of lists.',
    'The most useful move is to <b>follow the arrows</b>. Start with one dot in a list called <code>found</code>. For each dot in the list, add any new dots its arrows lead to. When nothing new gets added, you have found everywhere you can reach.'
  ],
  spot: [
    'The input has pairs, like "a leads to b" or "x is the mother of y".',
    'Things point to other things: positions, passes, roads.',
    'It asks what you can reach, or what happens if you keep going.'
  ],
  trap: 'Going around in circles forever. If arrows form a loop, you will visit the same dots again and again. Always check whether you have already found a dot before adding it.',
  example: {
    cpid: 940, title: 'Milk Factory', contest: '2019 US Open, Bronze',
    ask: 'A factory has N stations joined by N - 1 conveyor belts. Each belt moves one way only. Is there a station you can get to from every other station? If there is, print the smallest one. If not, print -1.',
    input: 'The first line is N. Each of the next N - 1 lines has a and b: a belt from station a to station b.',
    output: 'The station number, or -1.',
    plan: 'Try each station as the answer. Instead of starting everywhere else and hoping to arrive, start at this station and follow the belts backwards. If that finds all N stations, then every station can reach it.',
    code: [
      ['n = int(input())', 'Read the number of stations.'],
      ['into = [[] for _ in range(n + 1)]', 'One empty list per station. <code>into[5]</code> will hold every station with a belt into 5. We make <code>n + 1</code> so that we can use the numbers 1 to N directly.'],
      ['for _ in range(n - 1):', 'Read each belt.'],
      ['    a, b = map(int, input().split())', 'The belt goes from <code>a</code> to <code>b</code>.'],
      ['    into[b].append(a)', 'Store it backwards: from <code>b</code>, we can look back to <code>a</code>.'],
      ['', 'Now test each station.'],
      ['answer = -1', 'If no station works, this is what we print.'],
      ['for station in range(1, n + 1):', 'Try them from smallest to largest.'],
      ['    found = [station]', 'Every station we know can reach this one. It can reach itself.'],
      ['    for s in found:', 'Go through the list. We add to it as we go, and Python keeps going until it reaches the real end.'],
      ['        for t in into[s]:', 'Look at each station with a belt into <code>s</code>.'],
      ['            if t not in found:', 'Skip the ones we already have. This is what stops us going in circles.'],
      ['                found.append(t)', 'It can reach <code>s</code>, so it can reach our station too.'],
      ['    if len(found) == n:', 'Did we find every station?'],
      ['        answer = station', 'Then this is the answer.'],
      ['        break', 'We went from smallest to largest, so the first one we find is the smallest. Stop here.'],
      ['print(answer)', 'Print the station, or -1 if we never found one.']
    ]
  },
  practice: [
    {
      cpid: 760, level: 'Easy', title: 'The Bovine Shuffle', contest: '2017 December, Bronze',
      ask: 'N cows stand in a line and do a shuffle: the cow in position i moves to position a[i]. They do the same shuffle three times. You know the order at the end. What was the order at the start?',
      input: 'The first line is N. The second line has a[1] to a[N]. The third line has the cow IDs after three shuffles.',
      output: 'N lines: the cow IDs in their starting order.',
      starter: `n = int(input())
a = [int(x) - 1 for x in input().split()]    # minus 1, to count from 0
cows = input().split()

for _ in range(3):
    # Undo one shuffle. The cow who was at i is now at a[i].
    before = [None] * n
    for i in range(n):
        # TODO: who was at position i before this shuffle?
        pass
    cows = before

for cow in cows:
    print(cow)
`,
      hints: [
        'Think of each position as a dot, with an arrow from i to a[i]. The cows followed the arrows, and you need to go back.',
        'Undo one shuffle at a time. If the cow at position i moved to a[i], where do you look to find her now?',
        'She is at <code>cows[a[i]]</code>. So <code>before[i] = cows[a[i]]</code>.'
      ],
      solution: `n = int(input())
a = [int(x) - 1 for x in input().split()]
cows = input().split()

for _ in range(3):
    before = [None] * n
    for i in range(n):
        before[i] = cows[a[i]]
    cows = before

for cow in cows:
    print(cow)
`
    },
    {
      cpid: 808, level: 'Medium', title: 'Hoofball', contest: '2018 February, Bronze',
      ask: 'Cows stand along a line. When a cow gets a ball, she passes it to the cow nearest to her. If two are equally near, she picks the one on the left. This goes on forever. What is the fewest balls you must hand out so that every cow holds a ball at some point?',
      input: 'The first line is N. The second line has the cows\' positions, in any order.',
      output: 'The fewest balls.',
      starter: `n = int(input())
x = sorted(map(int, input().split()))

# After sorting, a cow's nearest neighbor is right next to her in the list.

`,
      hints: [
        'Draw an arrow from each cow to the one she passes to. If nobody\'s arrow points at a cow, how can she ever get a ball?',
        'Every cow with no arrow coming in needs her own ball. Then find any group that would still be missed.',
        'The only other case is two cows who pass to each other, when nobody else passes to either of them. Each pair like that needs one ball.'
      ],
      solution: `n = int(input())
x = sorted(map(int, input().split()))

to = []
for i in range(n):
    if i == 0:
        to.append(min(1, n - 1))
    elif i == n - 1:
        to.append(i - 1)
    elif x[i] - x[i - 1] <= x[i + 1] - x[i]:
        to.append(i - 1)
    else:
        to.append(i + 1)

coming_in = [0] * n
for i in range(n):
    coming_in[to[i]] += 1

balls = 0
for i in range(n):
    if coming_in[i] == 0:
        balls += 1
    elif to[to[i]] == i and i <= to[i] and coming_in[i] == 1 and coming_in[to[i]] == 1:
        balls += 1
print(balls)
`
    },
    {
      cpid: 833, level: 'Contest level', title: 'Family Tree', contest: '2018 US Open, Bronze',
      ask: 'You are given two cows and a list of who is whose mother. How are the two cows related? Print SIBLINGS if they have the same mother. Print a line like "X is the mother of Y" if one comes directly from the other (mother, grand-mother, great-grand-mother, and so on). Print a line like "X is the aunt of Y" if X is a sibling of one of Y\'s ancestors (aunt, great-aunt, and so on). Print COUSINS if they are related in any other way, and NOT RELATED if they aren\'t.',
      input: 'The first line has N and the two cows\' names. Each of the next N lines has X and Y, which means X is the mother of Y.',
      output: 'One line that describes how they are related. Read the official problem for the exact wording.',
      starter: `# Blank editor, just like the real contest.
# Each cow has at most one mother, so going up the tree is just one path.

`,
      hints: [
        'Store each cow\'s mother in a dictionary. For each of the two cows, build a list: herself, her mother, her grandmother, and so on.',
        'Find the first name that is in both lists. Its position in each list, say i and j, tells you everything.',
        'No shared name: NOT RELATED. Both 1: SIBLINGS. Both more than 1: COUSINS. If one is 0, she is a direct ancestor. If one is 1, she is an aunt. The other position tells you how many times to write "great-".'
      ],
      solution: `words = input().split()
n, x, y = int(words[0]), words[1], words[2]
mother = {}
for _ in range(n):
    m, child = input().split()
    mother[child] = m

def line(cow):
    # The cow, her mother, her grandmother, and so on
    path = [cow]
    while path[-1] in mother:
        path.append(mother[path[-1]])
    return path

a = line(x)
b = line(y)
shared = [cow for cow in a if cow in b]

if not shared:
    print('NOT RELATED')
else:
    i = a.index(shared[0])
    j = b.index(shared[0])
    if i < j:            # make x the younger one
        x, y = y, x
        i, j = j, i
    if i == 1 and j == 1:
        print('SIBLINGS')
    elif j > 1:
        print('COUSINS')
    else:
        if j == 0:
            if i == 1:
                word = 'mother'
            else:
                word = 'great-' * (i - 2) + 'grand-mother'
        else:
            word = 'great-' * (i - 2) + 'aunt'
        print(y, 'is the', word, 'of', x)
`
    }
  ]
},
{
  id: 'ad-hoc',
  name: 'Ad hoc problems',
  blurb: 'No standard method. Explore small cases until you notice something.',
  idea: [
    '<b>Ad hoc</b> means "made for this one thing". These problems don\'t fit any topic. Each one needs its own small discovery, and they come up all the time in Bronze.',
    'You can\'t memorize a method for them, but you can practice how to explore. Solve three or four tiny examples by hand. Write down what stays the same, what always changes, and what never matters.',
    'Then turn what you noticed into something simple to count or check. The code is usually short. If yours is getting long and messy, you probably haven\'t found the key idea yet.'
  ],
  spot: [
    'You have read it twice, and it doesn\'t look like any topic you know.',
    'It has an unusual rule or a made-up machine.',
    'The answer is one number, like a fewest or a most.'
  ],
  trap: 'Starting to code too early. Five minutes with a pencil often saves an hour of fixing. And check that your idea works on the sample before you type it.',
  example: {
    cpid: 1012, title: 'Mad Scientist', contest: '2020 February, Bronze',
    ask: 'You want a line of cows to be A, but it is B. Both are strings of G and H. A machine can take any stretch of neighboring cows and flip all of them, G to H and H to G. What is the fewest times you need to use it to turn B into A?',
    input: 'The first line is N. The next two lines are the strings A and B.',
    output: 'The fewest uses of the machine.',
    plan: 'Don\'t think about G and H at all. Only mark which positions are wrong. One flip can fix a whole block of wrong positions that are side by side. So the answer is the number of separate blocks, and we can count a block by finding where it starts.',
    code: [
      ['n = int(input())', 'Read the length.'],
      ['a = input()', 'The line we want.'],
      ['b = input()', 'The line we have.'],
      ['', 'Now count the blocks of wrong positions.'],
      ['blocks = 0', 'How many separate blocks we have found.'],
      ['inside = False', 'Are we in the middle of a wrong block right now?'],
      ['for i in range(n):', 'Walk along the line once.'],
      ['    if a[i] != b[i]:', 'This position is wrong.'],
      ['        if not inside:', 'And the one before it was fine, so a new block starts here.'],
      ['            blocks += 1', 'Count each block once, at its start.'],
      ['        inside = True', 'We are now inside a wrong block.'],
      ['    else:', 'This position is already right.'],
      ['        inside = False', 'So any block we were in has ended.'],
      ['print(blocks)', 'One flip for each block.']
    ]
  },
  practice: [
    {
      cpid: 1083, level: 'Easy', title: 'Uddered but not Herd', contest: '2021 January, Bronze',
      ask: 'Cows have their own alphabet: the usual 26 letters, but in a different order. Bessie hums the whole alphabet over and over. Farmer John only hears some of the letters. What is the fewest times she must have hummed it for him to hear this string?',
      input: 'The first line is the cow alphabet. The second line is what Farmer John heard.',
      output: 'The fewest times she hummed the alphabet.',
      starter: `alphabet = input()
heard = input()

hums = 1    # she has to hum at least once
for i in range(1, len(heard)):
    before = alphabet.index(heard[i - 1])
    now = alphabet.index(heard[i])
    # TODO: when does she have to start the alphabet again?

print(hums)
`,
      hints: [
        'Try it with the normal alphabet and the word "mood". Say it slowly. When do you have to go back to the start?',
        'If the next letter comes later in the alphabet, she can still be in the same hum. If it doesn\'t, she must have started again.',
        'Add 1 when <code>now &lt;= before</code>. The equals sign matters: hearing the same letter twice needs two hums.'
      ],
      solution: `alphabet = input()
heard = input()

hums = 1
for i in range(1, len(heard)):
    before = alphabet.index(heard[i - 1])
    now = alphabet.index(heard[i])
    if now <= before:
        hums += 1

print(hums)
`
    },
    {
      cpid: 809, level: 'Medium', title: 'Taming the Herd', contest: '2018 February, Bronze',
      ask: 'A counter shows how many days it has been since the cows last broke out. It is 0 on the day of a breakout and goes up by 1 each day. Some entries in the log are missing (-1). There was definitely a breakout on day 1. What are the fewest and the most breakouts there could have been? If the log is impossible, print -1.',
      input: 'The first line is N. The second line has the N entries.',
      output: 'The fewest and the most breakouts on one line, or just -1.',
      starter: `n = int(input())
log = list(map(int, input().split()))

`,
      hints: [
        'One entry tells you about earlier days. If the counter is 3 today, what was it yesterday, and the two days before that?',
        'Fill in backwards from each known entry until you reach 0. If that goes before day 1, or disagrees with another entry, the log is impossible. Remember that day 1 has to be 0.',
        'When everything is filled in, the fewest is the number of 0s. The most is that plus the number of days still unknown, because each of those could be a breakout.'
      ],
      solution: `n = int(input())
log = list(map(int, input().split()))

known = [-1] * n
known[0] = 0
possible = True

for i in range(n):
    if log[i] == -1:
        continue
    for back in range(log[i] + 1):
        day = i - back
        value = log[i] - back
        if day < 0 or known[day] not in (-1, value):
            possible = False
            break
        known[day] = value

if possible:
    fewest = known.count(0)
    print(fewest, fewest + known.count(-1))
else:
    print(-1)
`
    },
    {
      cpid: 988, level: 'Contest level', title: 'Photoshoot', contest: '2020 January, Bronze',
      ask: 'Farmer John wrote down his N cows, numbered 1 to N, in some order, then lost the paper. Bessie only wrote down the sum of each pair of neighbors. Work out the order. If more than one order works, print the one that comes first when you compare them number by number.',
      input: 'The first line is N, up to 1,000. The second line has the N - 1 sums.',
      output: 'The N cows in order, on one line.',
      starter: `# Blank editor, just like the real contest.
# What is the least you would need to know to work out everything else?

`,
      hints: [
        'Suppose someone told you the first cow. What could you work out from the sums?',
        'Everything! The second cow is the first sum minus the first cow, and so on. So there are only N possible orders to try.',
        'Try 1 as the first cow, then 2, and so on. Stop when every number is between 1 and N with no repeats. The first one that works is the answer, because it starts with the smallest number.'
      ],
      solution: `n = int(input())
sums = list(map(int, input().split()))

for first in range(1, n + 1):
    order = [first]
    seen = {first}
    works = True
    for s in sums:
        cow = s - order[-1]
        if cow < 1 or cow > n or cow in seen:
            works = False
            break
        order.append(cow)
        seen.add(cow)
    if works:
        print(*order)
        break
`
    }
  ]
}
);

// The order people see, the group each topic sits in, and how often it comes up.
// How often is based on the labels on usaco.guide/bronze, checked December 22, 2026.
{
  const order = {
    'lists': ['Start here', 'Every problem'],
    'speed': ['Start here', 'Every problem'],
    'simulation': ['Start here', 'Common'],
    'complete-search': ['The big ones', 'Very common'],
    'greedy': ['The big ones', 'Very common'],
    'ad-hoc': ['The big ones', 'Very common'],
    'sorting': ['Useful tools', 'Less common'],
    'sets-dictionaries': ['Useful tools', 'Common'],
    'casework': ['Useful tools', 'Less common'],
    'recursion': ['Useful tools', 'Less common'],
    'rectangles': ['Rarer topics', 'Rare'],
    'graphs': ['Rarer topics', 'Rare']
  };
  const ids = Object.keys(order);
  window.TOPICS.sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id));
  window.TOPICS.forEach(t => { [t.group, t.often] = order[t.id]; });
}
