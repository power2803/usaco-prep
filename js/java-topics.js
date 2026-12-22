// The Java side of every lesson: worked examples, solutions, and the few
// sentences that differ from Python. Anything not listed here is the same in both.
// USACO runs Java 11, so nothing newer is used.
window.JAVA_TOPICS = (() => {
  // These lines open and close every program, so their notes are shared.
  const top = [
    ['import java.util.*;', 'Bring in Java\'s ready-made tools, like <code>Scanner</code> and <code>ArrayList</code>.'],
    ['', 'A blank line, just to make the code easier to read.'],
    ['public class Main {', 'All Java code lives inside a class. On USACO, the file must have the same name as the public class, so save this one as <code>Main.java</code>.']
  ];
  const main = ['    public static void main(String[] args) {', 'Java starts running here.'];
  const scan = ['        Scanner in = new Scanner(System.in);', 'A <code>Scanner</code> reads the input, one piece at a time.'];
  const start = [...top, main, scan];
  const stop = [['    }', 'The end of <code>main</code>.'], ['}', 'The end of the class.']];

  const topics = {
    'lists': {
      idea: ['Every USACO program starts the same way: read the input. In Java, a <code>Scanner</code> does it. <code>in.nextInt()</code> reads the next number, and <code>in.next()</code> reads the next word. Both skip spaces and new lines for you.',
        'An <b>array</b> keeps many values in order, and its size never changes: <code>int[] a = new int[5]</code>. Positions start at 0, so the first is <code>a[0]</code> and the last is <code>a[4]</code>. An <b>ArrayList</b> does the same job, but it can grow with <code>add()</code>.',
        'If each cow has two or three facts, use one small array for each cow, inside a bigger one: <code>int[][] cows</code>. A <b>String</b> is text, and <code>word.charAt(0)</code> is its first letter. To check whether two strings match, use <code>a.equals(b)</code>, never <code>==</code>.'],
      spot: ['You need this in every single problem.', 'If each line of input is about one thing, make an array with one entry per line.', 'If you only need each value once, you may not have to store it at all.'],
      trap: 'Being off by one. Problems usually count from 1, but Java counts from 0. If a problem says "cow 3", she is at position 2 in your array.',
      code: [...start,
        ['        int n = in.nextInt();', 'Read N, the number of words.'],
        ['        int k = in.nextInt();', 'Read K, the most letters allowed on one line.'],
        ['', 'Now set up the state: what is on the current line.'],
        ['        ArrayList<String> line = new ArrayList<>();', 'The words on the current line. It starts empty. We use an <code>ArrayList</code> because we don\'t know how many words will fit.'],
        ['        int used = 0;', 'How many letters are on the current line. Spaces don\'t count.'],
        ['        for (int i = 0; i < n; i++) {', 'Go through the words in order.'],
        ['            String word = in.next();', 'Read the next word.'],
        ['            if (used + word.length() > k) {', '<code>word.length()</code> is the number of letters. Would adding this word go over the limit?'],
        ['                System.out.println(String.join(" ", line));', 'It doesn\'t fit, so this line is finished. <code>String.join</code> puts single spaces between the words, with no extra space at the end.'],
        ['                line.clear();', 'Empty the list to start a new line.'],
        ['                used = 0;', 'The new line has no letters yet. Forgetting this is a very common bug.'],
        ['            }', 'The end of the <code>if</code>.'],
        ['            line.add(word);', 'Add the word to the end of the current line. This happens whether or not we started a new one.'],
        ['            used += word.length();', 'Count its letters.'],
        ['        }', 'The end of the loop.'],
        ['        System.out.println(String.join(" ", line));', 'The last line never got printed inside the loop, so print it now.'],
        ...stop]
    },
    'speed': {
      idea: ['Your program has to finish in time, usually 4 seconds for Java. <b>Time complexity</b> is a way to guess how long it will take, without running it: count roughly how many steps it does as N gets bigger.',
        'One loop over N things takes about N steps. We write that as <b>O(N)</b>. A loop inside a loop takes about N × N steps, or <b>O(N²)</b>. Sorting takes a little more than N steps, written <b>O(N log N)</b>.',
        'Java can do very roughly 100 to 500 million simple steps in a second. So look at the limit on N, work out the steps, and you will know whether your idea can pass before you type anything.'],
      spot: ['N up to about 300: three loops inside each other are fine.', 'N up to about 5,000: two loops are fine.', 'N up to 100,000 or more: use one loop at a time, or sort first.', 'The scoring notes say some tests have small N. A slow solution can still earn those points.'],
      trap: 'Hidden loops. <code>list.contains(x)</code>, <code>list.indexOf(x)</code> and <code>list.remove(0)</code> can each go through the whole list. Put one inside a loop, and you have a loop inside a loop.',
      code: [...start,
        ['        int n = in.nextInt();', 'Read N. The limit is 100,000, so we already know two loops inside each other won\'t work.'],
        ['        int[] pay = new int[n];', 'Make an array with one place for each cow.'],
        ['        for (int i = 0; i < n; i++) {', 'Go through the places.'],
        ['            pay[i] = in.nextInt();', 'Read what cow <code>i</code> is willing to pay.'],
        ['        }', 'All the input is read.'],
        ['        Arrays.sort(pay);', 'Sort from smallest to largest. This is O(N log N): under 2 million steps, even for the biggest N.'],
        ['', 'Now one single loop is enough.'],
        ['        long bestMoney = 0;', 'The most money found so far. It is a <code>long</code> because 100,000 cows paying up to 1,000,000 each is far more than an <code>int</code> can hold. An <code>int</code> stops at about 2 billion.'],
        ['        int bestPrice = 0;', 'The price that made it.'],
        ['        for (int i = 0; i < n; i++) {', 'Try each cow\'s limit as the price. There is no loop inside this one, so it is O(N).'],
        ['            int cows = n - i;', 'Here is the trick. The array is sorted, so cow <code>i</code> and everyone after her can pay. That is <code>n - i</code> cows, with no counting loop.'],
        ['            long money = (long) pay[i] * cows;', 'How much this price makes. <code>(long)</code> has to come first. Without it, Java multiplies two <code>int</code>s, and the answer is already wrong before it gets stored.'],
        ['            if (money > bestMoney) {', 'Using <code>&gt;</code> and not <code>&gt;=</code> matters. Prices go up as we loop, so on a tie we keep the earlier, lower price.'],
        ['                bestMoney = money;', 'Remember the new best amount.'],
        ['                bestPrice = pay[i];', 'And the price that made it.'],
        ['            }', 'The end of the <code>if</code>.'],
        ['        }', 'The end of the loop.'],
        ['        System.out.println(bestMoney + " " + bestPrice);', 'Print both, with a space between them.'],
        ...stop]
    },
    'simulation': {
      code: [...start,
        ['        int n = in.nextInt();', 'Read how many swaps there are.'],
        ['        int[][] steps = new int[n][3];', 'A table with one row for each swap, and 3 numbers in each row. We need to replay them 3 times, so we have to save them.'],
        ['        for (int i = 0; i < n; i++) {', 'Repeat once for each swap.'],
        ['            for (int j = 0; j < 3; j++) {', 'Each swap has three numbers: the two shells that get swapped, then the guess.'],
        ['                steps[i][j] = in.nextInt();', 'Save one of them.'],
        ['            }', 'This swap is saved.'],
        ['        }', 'All the input is read.'],
        ['', 'A blank line, just to keep reading the input separate from solving the problem.'],
        ['        int best = 0;', 'The best score we have seen so far. We haven\'t played yet, so it is 0.'],
        ['        for (int start = 1; start <= 3; start++) {', 'Try every place the pebble could have started.'],
        ['            int pebble = start;', 'This is the state: where the pebble is right now. Each new game resets it.'],
        ['            int score = 0;', 'Each game also starts with no correct guesses.'],
        ['            for (int[] s : steps) {', 'Replay every swap in order. <code>s[0]</code> and <code>s[1]</code> are the shells, and <code>s[2]</code> is the guess.'],
        ['                if (pebble == s[0]) {', 'Is the pebble under the first shell being moved?'],
        ['                    pebble = s[1];', 'Then it travels with that shell to the other spot.'],
        ['                } else if (pebble == s[1]) {', 'It has to be <code>else if</code>, not a separate <code>if</code>. Otherwise, a pebble that just moved would move straight back.'],
        ['                    pebble = s[0];', 'The other direction. If neither matched, the pebble stays put.'],
        ['                }', 'The swap is done.'],
        ['                if (pebble == s[2]) {', 'The guess happens after the swap, so we check it after moving the pebble.'],
        ['                    score++;', 'A correct guess is worth one point.'],
        ['                }', 'The end of the <code>if</code>.'],
        ['            }', 'This game is over.'],
        ['            best = Math.max(best, score);', 'Keep its score only if it beats the best so far.'],
        ['        }', 'All 3 games are played.'],
        ['        System.out.println(best);', 'Print the answer once.'],
        ...stop]
    },
    'complete-search': {
      code: [...start,
        ['        int n = in.nextInt();', 'Read the number of flowers.'],
        ['        int[] p = new int[n];', 'Make an array for the petals, so <code>p[0]</code> is the first flower.'],
        ['        for (int i = 0; i < n; i++) {', 'Go through the flowers.'],
        ['            p[i] = in.nextInt();', 'Read how many petals this one has.'],
        ['        }', 'Reading is done. Now we solve it.'],
        ['', 'A blank line between reading and solving.'],
        ['        int count = 0;', 'How many photos have worked so far.'],
        ['        for (int i = 0; i < n; i++) {', 'Choose the first flower in the photo.'],
        ['            for (int j = i; j < n; j++) {', 'Choose the last flower. It starts at <code>i</code>, not <code>i + 1</code>, because a photo of one flower is allowed here.'],
        ['                int total = 0;', 'The petals in this photo.'],
        ['                for (int k = i; k <= j; k++) {', 'Go through flowers <code>i</code> to <code>j</code>. We use <code>&lt;=</code> so that flower <code>j</code> is included.'],
        ['                    total += p[k];', 'Add up the petals.'],
        ['                }', 'Now we know the total.'],
        ['                int size = j - i + 1;', 'Count the flowers. From 2 to 4 there are 3 of them, which is why we add 1.'],
        ['                boolean found = false;', 'Have we seen an average flower in this photo yet?'],
        ['                for (int k = i; k <= j; k++) {', 'Look at each flower in the photo again.'],
        ['                    if (p[k] * size == total) {', 'Does this flower match the average? The average is <code>total / size</code>, but in Java, dividing two <code>int</code>s throws away the remainder. Multiplying instead avoids that problem.'],
        ['                        found = true;', 'Yes. We only remember that it happened, so the photo can\'t count twice.'],
        ['                    }', 'The end of the <code>if</code>.'],
        ['                }', 'Every flower in the photo has been checked.'],
        ['                if (found) {', 'Did any flower match?'],
        ['                    count++;', 'Then this photo counts once.'],
        ['                }', 'The end of the <code>if</code>.'],
        ['            }', 'Every photo that starts at flower <code>i</code> is done.'],
        ['        }', 'Every photo is done.'],
        ['        System.out.println(count);', 'Print the total.'],
        ...stop]
    },
    'greedy': {
      code: [...start,
        ['        int n = in.nextInt();', 'Read the size of the grid.'],
        ['        int[][] grid = new int[n][n];', 'A table with n rows and n columns.'],
        ['        for (int r = 0; r < n; r++) {', 'Read one row at a time.'],
        ['            String row = in.next();', 'There are no spaces in a row like <code>011</code>, so we read it as text.'],
        ['            for (int c = 0; c < n; c++) {', 'Go through its characters.'],
        ['                grid[r][c] = row.charAt(c) - \'0\';', 'Turn the character into a number. Subtracting <code>\'0\'</code> makes <code>\'0\'</code> into 0 and <code>\'1\'</code> into 1.'],
        ['            }', 'This row is done.'],
        ['        }', 'The grid is ready. Now we work backwards from the bottom-right corner.'],
        ['        int flips = 0;', 'How many times we have used the machine.'],
        ['        for (int r = n - 1; r >= 0; r--) {', 'Go through the rows from the bottom to the top.'],
        ['            for (int c = n - 1; c >= 0; c--) {', 'In each row, go from right to left.'],
        ['                if (grid[r][c] == 1) {', 'Is this cow tipped? Every later rectangle is too small to reach her, so this is our last chance to fix her.'],
        ['                    flips++;', 'We have no choice, so we use the machine.'],
        ['                    for (int i = 0; i <= r; i++) {', 'The rectangle covers every row from 0 to <code>r</code>.'],
        ['                        for (int j = 0; j <= c; j++) {', 'And every column from 0 to <code>c</code>.'],
        ['                            grid[i][j] = 1 - grid[i][j];', 'Flip the cow. <code>1 - 0</code> is 1 and <code>1 - 1</code> is 0, so this swaps between them.'],
        ['                        }', 'One row of the rectangle is flipped.'],
        ['                    }', 'The whole rectangle is flipped.'],
        ['                }', 'The end of the <code>if</code>.'],
        ['            }', 'This row is fixed.'],
        ['        }', 'Every row is fixed.'],
        ['        System.out.println(flips);', 'Every flip was forced, so nobody can do it in fewer.'],
        ...stop]
    },
    'ad-hoc': {
      code: [...start,
        ['        int n = in.nextInt();', 'Read the length.'],
        ['        String a = in.next();', 'The line we want.'],
        ['        String b = in.next();', 'The line we have.'],
        ['', 'Now count the blocks of wrong positions.'],
        ['        int blocks = 0;', 'How many separate blocks we have found.'],
        ['        boolean inside = false;', 'Are we in the middle of a wrong block right now?'],
        ['        for (int i = 0; i < n; i++) {', 'Walk along the line once.'],
        ['            if (a.charAt(i) != b.charAt(i)) {', 'This position is wrong. Single characters can be compared with <code>!=</code>, unlike whole strings.'],
        ['                if (!inside) {', 'And the one before it was fine, so a new block starts here.'],
        ['                    blocks++;', 'Count each block once, at its start.'],
        ['                }', 'The end of the inner <code>if</code>.'],
        ['                inside = true;', 'We are now inside a wrong block.'],
        ['            } else {', 'This position is already right.'],
        ['                inside = false;', 'So any block we were in has ended.'],
        ['            }', 'This position is done.'],
        ['        }', 'The end of the line.'],
        ['        System.out.println(blocks);', 'One flip for each block.'],
        ...stop]
    },
    'sorting': {
      idea: ['<b>Sorting</b> means putting items in order, like smallest to largest. Java does it for you with <code>Arrays.sort(a)</code> for an array, or <code>Collections.sort(list)</code> for a list. In Bronze you almost never write a sorting algorithm yourself.',
        'The real question is why you would sort. Once things are in order, similar values sit next to each other, the smallest is first, and the largest is last. A messy question about the whole list turns into a simple one about neighbors.',
        'You can also sort by one part of an item, but you have to say which. If each cow is a small array with an arrival and a duration, <code>Arrays.sort(cows, (a, b) -> Integer.compare(a[0], b[0]))</code> sorts by arrival. Use <code>a[1]</code> and <code>b[1]</code> to sort by duration.'],
      trap: 'Losing the original order. <code>Arrays.sort(a)</code> changes the array itself. If you still need the old order, make a copy first with <code>a.clone()</code>.',
      code: [...start,
        ['        int n = in.nextInt();', 'Read the number of diamonds.'],
        ['        int k = in.nextInt();', 'Read the biggest difference allowed.'],
        ['        int[] sizes = new int[n];', 'Make an array for the sizes.'],
        ['        for (int i = 0; i < n; i++) {', 'Go through the diamonds.'],
        ['            sizes[i] = in.nextInt();', 'Read one size.'],
        ['        }', 'All the input is read.'],
        ['        Arrays.sort(sizes);', 'The key step. Now every diamond that could go with <code>sizes[i]</code> comes right after it.'],
        ['', 'The array is ready. Now we look for the best group.'],
        ['        int best = 0;', 'The largest group found so far.'],
        ['        for (int i = 0; i < n; i++) {', 'Let diamond <code>i</code> be the smallest one in the case.'],
        ['            int count = 0;', 'Start a new count for this choice.'],
        ['            for (int j = i; j < n; j++) {', 'Look at diamond <code>i</code> and everything after it. The ones before it are smaller, so they don\'t belong in this group.'],
        ['                if (sizes[j] - sizes[i] > k) {', 'Is this diamond too big to go with the smallest one?'],
        ['                    break;', 'The array is sorted, so everything after this is at least as big. We can stop looking.'],
        ['                }', 'The end of the <code>if</code>.'],
        ['                count++;', 'It fits, so it goes in the case.'],
        ['            }', 'This group is complete.'],
        ['            best = Math.max(best, count);', 'Keep it if it is the biggest so far.'],
        ['        }', 'Every choice has been tried.'],
        ['        System.out.println(best);', 'Print the size of the best group.'],
        ...stop]
    },
    'sets-dictionaries': {
      name: 'Sets and maps',
      idea: ['A <b>set</b> is a bag that ignores duplicates. Add the same name twice and it is still there once. Use it to ask "have I seen this before?" or "how many different ones are there?" In Java, it is a <code>HashSet</code>.',
        'A <b>map</b> remembers one fact about each thing, like a contact list. You look something up by its <b>key</b> (a cow\'s name) and get its <b>value</b> (how much milk she gave). In Java, it is a <code>HashMap</code>. You save with <code>put</code> and look up with <code>get</code>.',
        'You could do both jobs with an array or a list, but you would have to search through it every time. Sets and maps find things almost instantly, however many there are.'],
      trap: 'Looking up a key that isn\'t there. If Elsie was never added, <code>count.get("Elsie")</code> gives <code>null</code>, and using that as a number crashes. Use <code>count.getOrDefault("Elsie", 0)</code> to get 0 instead.',
      example: { plan: 'We only need one fact about each cow: the side where we last saw her. That is exactly what a map is for.' },
      code: [...start,
        ['        int n = in.nextInt();', 'Read the number of sightings.'],
        ['        Map<Integer, Integer> lastSide = new HashMap<>();', 'An empty map. The key will be a cow\'s ID, and the value will be the side we last saw her on. Maps need <code>Integer</code> here, not <code>int</code>.'],
        ['        int crossings = 0;', 'How many crossings we have confirmed.'],
        ['        for (int i = 0; i < n; i++) {', 'Go through the sightings in the order they happened.'],
        ['            int cow = in.nextInt();', 'Read which cow it was.'],
        ['            int side = in.nextInt();', 'Read which side she is on now.'],
        ['            if (lastSide.containsKey(cow)) {', 'Have we seen this cow before? If we haven\'t, there is nothing to compare with.'],
        ['                if (lastSide.get(cow) != side) {', 'Look up where she was last time. Is she on the other side now?'],
        ['                    crossings++;', 'She must have crossed the road.'],
        ['                }', 'The end of the inner <code>if</code>.'],
        ['            }', 'The end of the outer <code>if</code>.'],
        ['            lastSide.put(cow, side);', 'Remember where she is now. This line is outside the <code>if</code>, so it also saves cows we are seeing for the first time.'],
        ['        }', 'The end of the loop.'],
        ['        System.out.println(crossings);', 'Print the total.'],
        ...stop]
    },
    'casework': {
      code: [...start,
        ['        int br = 0, bc = 0, lr = 0, lc = 0, rr = 0, rc = 0;', 'The row and column of the barn, the lake and the rock. Java wants a starting value for each, so we use 0 for now.'],
        ['        for (int r = 0; r < 10; r++) {', 'Read the grid, one row at a time.'],
        ['            String row = in.next();', 'Each row is a string with 10 characters.'],
        ['            for (int c = 0; c < 10; c++) {', 'Look at each square in the row.'],
        ['                char ch = row.charAt(c);', 'Get the character in this square.'],
        ['                if (ch == \'B\') { br = r; bc = c; }', 'If this is the barn, remember its row and column.'],
        ['                if (ch == \'L\') { lr = r; lc = c; }', 'Do the same for the lake.'],
        ['                if (ch == \'R\') { rr = r; rc = c; }', 'And for the rock.'],
        ['            }', 'This row is done.'],
        ['        }', 'We have the three positions. Start with the ordinary case.'],
        ['        int cows = Math.abs(br - lr) + Math.abs(bc - lc) - 1;', 'Rows apart plus columns apart is the distance. The squares in between are one fewer than that.'],
        ['        if (br == lr && lr == rr) {', 'Special case 1: all three are in the same row.'],
        ['            if (Math.min(bc, lc) < rc && rc < Math.max(bc, lc)) {', 'And the rock is between them. Using <code>min</code> and <code>max</code> means it doesn\'t matter which one is on the left.'],
        ['                cows += 2;', 'Going around the rock takes one step out and one step back.'],
        ['            }', 'The end of the inner <code>if</code>.'],
        ['        }', 'The end of case 1.'],
        ['        if (bc == lc && lc == rc) {', 'Special case 2: all three are in the same column.'],
        ['            if (Math.min(br, lr) < rr && rr < Math.max(br, lr)) {', 'And the rock is between them.'],
        ['                cows += 2;', 'The same detour.'],
        ['            }', 'The end of the inner <code>if</code>.'],
        ['        }', 'The end of case 2.'],
        ['        System.out.println(cows);', 'Print the answer.'],
        ...stop]
    },
    'recursion': {
      trap: 'Changing an array or list that other calls are still using. If you change it for one choice, either make a copy first, or undo the change afterwards.',
      code: [...top,
        ['    static int m;', 'The number of air conditioners. We put it here, outside the functions, so that all of them can use it.'],
        ['    static int[][] cows, acs;', 'Each cow is <code>{first, last, need}</code>. Each air conditioner is <code>{first, last, power, cost}</code>.'],
        ['', 'Now the recursive function.'],
        ['    static int choose(int i, int[] cool, int cost) {', 'Decide air conditioner <code>i</code> and all the ones after it. <code>cool</code> is how much each stall is cooled so far, and <code>cost</code> is what we have spent.'],
        ['        if (i == m) {', 'The stopping point: every air conditioner has been decided.'],
        ['            for (int[] cow : cows) {', 'Check every cow.'],
        ['                for (int stall = cow[0]; stall <= cow[1]; stall++) {', 'Check each of her stalls, from the first to the last.'],
        ['                    if (cool[stall] < cow[2]) {', 'Is this stall still too warm for her?'],
        ['                        return 1000000000;', 'This combination fails. We give back a huge cost, so it can never be chosen as the smallest.'],
        ['                    }', 'The end of the <code>if</code>.'],
        ['                }', 'This cow is happy.'],
        ['            }', 'Every cow is happy.'],
        ['            return cost;', 'So this combination really does cost <code>cost</code>.'],
        ['        }', 'The end of the stopping point.'],
        ['        int off = choose(i + 1, cool, cost);', 'Choice 1: leave it off. Nothing changes, and we move on to the next one.'],
        ['        int[] ac = acs[i];', 'Choice 2: turn it on. Look up its numbers.'],
        ['        int[] colder = cool.clone();', 'Make a copy with <code>clone()</code>. If we changed <code>cool</code> itself, we would mess up the other choices.'],
        ['        for (int stall = ac[0]; stall <= ac[1]; stall++) {', 'Go through the stalls it reaches.'],
        ['            colder[stall] += ac[2];', 'Each one gets colder.'],
        ['        }', 'The end of the loop.'],
        ['        int on = choose(i + 1, colder, cost + ac[3]);', 'Move on to the next one, with colder stalls and more money spent.'],
        ['        return Math.min(off, on);', 'Keep whichever choice turned out cheaper.'],
        ['    }', 'The end of the function.'],
        ['', 'The function is ready. Next, read the input and start it.'],
        main, scan,
        ['        int n = in.nextInt();', 'Read the number of cows.'],
        ['        m = in.nextInt();', 'Read the number of air conditioners. It is at most 10, which is the clue to use recursion. There is no <code>int</code> in front, because <code>m</code> was already made at the top.'],
        ['        cows = new int[n][3];', 'A table with 3 numbers for each cow.'],
        ['        for (int[] cow : cows) {', 'Go through the rows of the table.'],
        ['            for (int j = 0; j < 3; j++) cow[j] = in.nextInt();', 'Read her first stall, last stall and the cooling she needs.'],
        ['        }', 'The cows are ready.'],
        ['        acs = new int[m][4];', 'A table with 4 numbers for each air conditioner.'],
        ['        for (int[] ac : acs) {', 'Go through its rows.'],
        ['            for (int j = 0; j < 4; j++) ac[j] = in.nextInt();', 'Read its first stall, last stall, cooling and cost.'],
        ['        }', 'All the input is read.'],
        ['        System.out.println(choose(0, new int[101], 0));', 'Start from air conditioner 0, with no cooling and no cost. The stalls are numbered 1 to 100, so the array has 101 places and we ignore place 0. A new <code>int</code> array is already full of 0s.'],
        ...stop]
    },
    'rectangles': {
      idea: [null, null, 'If it ends before it starts, there is no overlap in that direction, so its length is 0. That is what <code>Math.max(0, ...)</code> takes care of.'],
      trap: 'Forgetting <code>Math.max(0, ...)</code>. If two rectangles are apart in both directions, you get two negative numbers. Multiply them and you get a positive area that doesn\'t exist.',
      code: [...top,
        ['    static int area(int[] r) {', 'A small function, because we need an area more than once.'],
        ['        return (r[2] - r[0]) * (r[3] - r[1]);', 'Width times height. <code>r</code> is <code>{x1, y1, x2, y2}</code>, so the width is <code>r[2] - r[0]</code>.'],
        ['    }', 'The end of the function.'],
        ['', 'Next, the most important function in this topic.'],
        ['    static int overlap(int[] a, int[] b) {', 'How much area do rectangles <code>a</code> and <code>b</code> share?'],
        ['        int width = Math.min(a[2], b[2]) - Math.max(a[0], b[0]);', 'The overlap ends at the smaller right side and starts at the larger left side.'],
        ['        int height = Math.min(a[3], b[3]) - Math.max(a[1], b[1]);', 'The same idea going up: the smaller top minus the larger bottom.'],
        ['        return Math.max(0, width) * Math.max(0, height);', 'A negative length means they don\'t touch in that direction, so we use 0.'],
        ['    }', 'The end of the function.'],
        ['', 'Both tools are ready. Now we use them.'],
        main, scan,
        ['        int[][] r = new int[3][4];', 'Three rectangles with four numbers each: the first billboard, the second billboard, and the truck.'],
        ['        for (int i = 0; i < 3; i++) {', 'Go through the rectangles.'],
        ['            for (int j = 0; j < 4; j++) r[i][j] = in.nextInt();', 'Read the four numbers.'],
        ['        }', 'Start with everything, then remove what is hidden.'],
        ['        int visible = area(r[0]) + area(r[1]);', 'The total area if there were no truck.'],
        ['        visible -= overlap(r[0], r[2]);', 'Take away the part of the first billboard behind the truck. This is 0 if the truck misses it.'],
        ['        visible -= overlap(r[1], r[2]);', 'Do the same for the second billboard.'],
        ['        System.out.println(visible);', 'Whatever is left can be seen.'],
        ...stop]
    },
    'graphs': {
      idea: [null, 'To store it, keep a list for each dot of where its arrows go. In Java, that is a list of lists, or a map from each dot to its list.', null],
      code: [...start,
        ['        int n = in.nextInt();', 'Read the number of stations.'],
        ['        List<List<Integer>> into = new ArrayList<>();', 'A list of lists. <code>into.get(5)</code> will hold every station with a belt into 5.'],
        ['        for (int i = 0; i <= n; i++) into.add(new ArrayList<>());', 'Add an empty list for each station. We go up to <code>n</code>, not <code>n - 1</code>, so that we can use the numbers 1 to N directly.'],
        ['        for (int i = 0; i < n - 1; i++) {', 'Read each belt.'],
        ['            int a = in.nextInt();', 'The belt starts at <code>a</code>.'],
        ['            int b = in.nextInt();', 'And goes to <code>b</code>.'],
        ['            into.get(b).add(a);', 'Store it backwards: from <code>b</code>, we can look back to <code>a</code>.'],
        ['        }', 'Now test each station.'],
        ['        int answer = -1;', 'If no station works, this is what we print.'],
        ['        for (int station = 1; station <= n; station++) {', 'Try them from smallest to largest.'],
        ['            List<Integer> found = new ArrayList<>();', 'Every station we know can reach this one.'],
        ['            found.add(station);', 'It can reach itself.'],
        ['            for (int k = 0; k < found.size(); k++) {', 'Go through the list by position. We add to it as we go, and <code>size()</code> is checked again each time. A for-each loop would crash here.'],
        ['                for (int t : into.get(found.get(k))) {', 'Look at each station with a belt into this one.'],
        ['                    if (!found.contains(t)) {', 'Skip the ones we already have. This is what stops us going in circles.'],
        ['                        found.add(t);', 'It can reach a station that reaches ours, so it can reach ours too.'],
        ['                    }', 'The end of the <code>if</code>.'],
        ['                }', 'Every belt into this one is checked.'],
        ['            }', 'Nothing new is left to find.'],
        ['            if (found.size() == n) {', 'Did we find every station?'],
        ['                answer = station;', 'Then this is the answer.'],
        ['                break;', 'We went from smallest to largest, so the first one we find is the smallest. Stop here.'],
        ['            }', 'The end of the <code>if</code>.'],
        ['        }', 'The end of the loop.'],
        ['        System.out.println(answer);', 'Print the station, or -1 if we never found one.'],
        ...stop]
    }
  };

  // Solutions. Most are the inside of main, and wrap() adds the usual lines around them.
  const wrap = (body, extra = '') => `import java.util.*;

public class Main {
${extra ? extra.trim().split('\n').map(l => l && '    ' + l).join('\n') + '\n\n' : ''}    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
${body.trim().split('\n').map(l => l && '        ' + l).join('\n')}
    }
}
`;
  const practice = {
    665: { hints: [, 'You can repeat text: <code>"X".repeat(3)</code> is <code>"XXX"</code>.'], solution: wrap(`
int m = in.nextInt(), n = in.nextInt(), k = in.nextInt();

for (int r = 0; r < m; r++) {
    String row = in.next();
    String wide = "";
    for (int c = 0; c < n; c++) {
        wide += row.substring(c, c + 1).repeat(k);
    }
    for (int i = 0; i < k; i++) {
        System.out.println(wide);
    }
}`) },
    664: { hints: [, 'For one board, it is the larger of the two counts. To count the a\'s in a word, go through its letters with <code>word.charAt(i)</code>.', 'The boards don\'t affect each other, so add up the worst case for every board. A <code>char</code> can go through a loop like a number, from <code>\'a\'</code> to <code>\'z\'</code>.'], solution: wrap(`
int n = in.nextInt();
int[] need = new int[26];

for (int i = 0; i < n; i++) {
    int[] front = letters(in.next());
    int[] back = letters(in.next());
    for (int c = 0; c < 26; c++) {
        need[c] += Math.max(front[c], back[c]);
    }
}
for (int c = 0; c < 26; c++) {
    System.out.println(need[c]);
}`, `
// How many of each letter a word has. Place 0 is a, place 25 is z.
static int[] letters(String word) {
    int[] count = new int[26];
    for (char ch : word.toCharArray()) {
        count[ch - 'a']++;
    }
    return count;
}`) },
    736: { hints: [, , 'For position <code>j</code>, compare the letters <code>cow.charAt(j)</code> in the two groups. If the groups have no letter in common, count that position.'], solution: wrap(`
int n = in.nextInt(), m = in.nextInt();
String[] spotty = new String[n];
String[] plain = new String[n];
for (int i = 0; i < n; i++) spotty[i] = in.next();
for (int i = 0; i < n; i++) plain[i] = in.next();

int count = 0;
for (int j = 0; j < m; j++) {
    boolean shared = false;
    for (String a : spotty) {
        for (String b : plain) {
            if (a.charAt(j) == b.charAt(j)) {
                shared = true;
            }
        }
    }
    if (!shared) {
        count++;
    }
}
System.out.println(count);`) },
    1299: { more: { input: 'T and the days can be as large as 100,000,000,000,000. That is too big for an <code>int</code>, so use <code>long</code>.' }, solution: wrap(`
int n = in.nextInt();
long t = in.nextLong();
long[] days = new long[n + 1];
long[] bales = new long[n];
for (int i = 0; i < n; i++) {
    days[i] = in.nextLong();
    bales[i] = in.nextLong();
}
days[n] = t + 1;

long hay = 0;
long eaten = 0;
for (int i = 0; i < n; i++) {
    hay += bales[i];
    long gap = days[i + 1] - days[i];
    long eat = Math.min(hay, gap);
    hay -= eat;
    eaten += eat;
}
System.out.println(eaten);`) },
    1203: { solution: wrap(`
int t = in.nextInt();
for (int i = 0; i < t; i++) {
    int n = in.nextInt();
    int[] a = new int[n];
    int total = 0;
    for (int j = 0; j < n; j++) {
        a[j] = in.nextInt();
        total += a[j];
    }
    for (int groups = n; groups > 0; groups--) {
        if (total % groups == 0 && works(a, total / groups)) {
            System.out.println(n - groups);
            break;
        }
    }
}`, `
static boolean works(int[] a, int target) {
    int run = 0;
    for (int x : a) {
        run += x;
        if (run > target) return false;
        if (run == target) run = 0;
    }
    return run == 0;
}`) },
    1155: { more: { output: 'It can be too big for an <code>int</code>, so use <code>long</code>.' }, solution: wrap(`
int n = in.nextInt();
String s = in.next();

long count = 0;
for (int i = 0; i < n; i++) {
    long left = 0;
    for (int j = i - 1; j >= 0 && s.charAt(j) != s.charAt(i); j--) {
        left++;
    }
    long right = 0;
    for (int j = i + 1; j < n && s.charAt(j) != s.charAt(i); j++) {
        right++;
    }
    count += left * right;
    count += Math.max(0, left - 1);
    count += Math.max(0, right - 1);
}
System.out.println(count);`) },
    855: { solution: wrap(`
int[] cap = new int[3];
int[] milk = new int[3];
for (int i = 0; i < 3; i++) {
    cap[i] = in.nextInt();
    milk[i] = in.nextInt();
}

for (int i = 0; i < 100; i++) {
    int a = i % 3;
    int b = (i + 1) % 3;
    int amount = Math.min(milk[a], cap[b] - milk[b]);
    milk[a] -= amount;
    milk[b] += amount;
}

for (int m : milk) {
    System.out.println(m);
}`) },
    568: { hints: [, 'Make an array <code>limit</code> with 100 places, one per mile. A piece of length 40 at 75 puts the number 75 in the next forty places.'], solution: wrap(`
int n = in.nextInt(), m = in.nextInt();
int[] limit = miles(in, n);
int[] speed = miles(in, m);

int worst = 0;
for (int i = 0; i < 100; i++) {
    worst = Math.max(worst, speed[i] - limit[i]);
}
System.out.println(worst);`, `
// Reads the pieces, and writes down the value for each of the 100 miles.
static int[] miles(Scanner in, int pieces) {
    int[] value = new int[100];
    int mile = 0;
    for (int i = 0; i < pieces; i++) {
        int length = in.nextInt();
        int v = in.nextInt();
        for (int j = 0; j < length; j++) {
            value[mile] = v;
            mile++;
        }
    }
    return value;
}`) },
    593: { hints: [, , 'Use a map where the key is the cell and the value is the time of the last visit. Text like <code>"3,-2"</code> makes a good key. Remember to record the starting cell at time 0.'], solution: wrap(`
int n = in.nextInt();
int x = 0, y = 0, time = 0, best = -1;
Map<String, Integer> last = new HashMap<>();
last.put("0,0", 0);

for (int i = 0; i < n; i++) {
    char d = in.next().charAt(0);
    int steps = in.nextInt();
    for (int j = 0; j < steps; j++) {
        if (d == 'N') y++;
        if (d == 'S') y--;
        if (d == 'E') x++;
        if (d == 'W') x--;
        time++;
        String cell = x + "," + y;
        if (last.containsKey(cell)) {
            int gap = time - last.get(cell);
            if (best == -1 || gap < best) {
                best = gap;
            }
        }
        last.put(cell, time);
    }
}
System.out.println(best);`) },
    963: { solution: wrap(`
int k = in.nextInt(), n = in.nextInt();
int[][] place = new int[k][n + 1];    // place[s][cow] is her rank in session s
for (int s = 0; s < k; s++) {
    for (int i = 0; i < n; i++) {
        place[s][in.nextInt()] = i;
    }
}

int count = 0;
for (int a = 1; a <= n; a++) {
    for (int b = a + 1; b <= n; b++) {
        int wins = 0;
        for (int s = 0; s < k; s++) {
            if (place[s][a] < place[s][b]) {
                wins++;
            }
        }
        if (wins == k || wins == 0) {
            count++;
        }
    }
}
System.out.println(count);`) },
    1011: { solution: wrap(`
int n = in.nextInt();
int[] x = new int[n];
int[] y = new int[n];
for (int i = 0; i < n; i++) {
    x[i] = in.nextInt();
    y[i] = in.nextInt();
}

int best = 0;
for (int i = 0; i < n; i++) {             // the square corner
    for (int j = 0; j < n; j++) {         // shares y, so it makes the flat side
        if (y[j] != y[i]) continue;
        for (int k = 0; k < n; k++) {     // shares x, so it makes the tall side
            if (x[k] != x[i]) continue;
            best = Math.max(best, Math.abs(x[j] - x[i]) * Math.abs(y[k] - y[i]));
        }
    }
}
System.out.println(best);`) },
    965: { hints: [, 'Java has no ready-made tool for trying every order. Write a function that puts one unused cow in the next place, then calls itself to fill the place after that. The two names in each rule are the first and last words of the line.'], solution: wrap(`
int n = in.nextInt();
for (int i = 0; i < n; i++) {
    String a = in.next();
    for (int j = 0; j < 4; j++) in.next();    // skip "must be milked beside"
    String b = in.next();
    rules.add(new String[]{a, b});
}
place(new ArrayList<>());`, `
// In alphabetical order, so the first order that works is the answer.
static String[] cows = {"Beatrice", "Belinda", "Bella", "Bessie",
                        "Betsy", "Blue", "Buttercup", "Sue"};
static List<String[]> rules = new ArrayList<>();

// Tries every way to finish the line. Gives back true once one works.
static boolean place(List<String> line) {
    if (line.size() == 8) {
        for (String[] r : rules) {
            if (Math.abs(line.indexOf(r[0]) - line.indexOf(r[1])) != 1) {
                return false;
            }
        }
        for (String cow : line) System.out.println(cow);
        return true;
    }
    for (String cow : cows) {
        if (line.contains(cow)) continue;
        line.add(cow);
        if (place(line)) return true;
        line.remove(line.size() - 1);
    }
    return false;
}`) },
    892: { solution: wrap(`
int n = in.nextInt();
int[] p = new int[n];
for (int i = 0; i < n; i++) p[i] = in.nextInt();

int i = n - 1;
while (i > 0 && p[i - 1] < p[i]) {
    i--;
}
System.out.println(i);`) },
    916: { solution: wrap(`
int n = in.nextInt(), m = in.nextInt();
List<List<Integer>> partners = new ArrayList<>();
for (int i = 0; i <= n; i++) partners.add(new ArrayList<>());
for (int i = 0; i < m; i++) {
    int a = in.nextInt(), b = in.nextInt();
    partners.get(a).add(b);
    partners.get(b).add(a);
}

int[] grass = new int[n + 1];    // 0 means not chosen yet
String answer = "";
for (int i = 1; i <= n; i++) {
    boolean[] used = new boolean[5];
    for (int p : partners.get(i)) {
        used[grass[p]] = true;
    }
    int kind = 1;
    while (used[kind]) kind++;
    grass[i] = kind;
    answer += kind;
}
System.out.println(answer);`) },
    1084: { solution: wrap(`
int n = in.nextInt();
int odd = 0;
for (int i = 0; i < n; i++) {
    if (in.nextInt() % 2 == 1) {
        odd++;
    }
}
int even = n - odd;

while (odd > even) {
    odd -= 2;     // two odd cows together
    even += 1;    // make one even group
}
even = Math.min(even, odd + 1);
System.out.println(even + odd);`) },
    1083: { solution: wrap(`
String alphabet = in.next();
String heard = in.next();

int hums = 1;
for (int i = 1; i < heard.length(); i++) {
    int before = alphabet.indexOf(heard.charAt(i - 1));
    int now = alphabet.indexOf(heard.charAt(i));
    if (now <= before) {
        hums++;
    }
}
System.out.println(hums);`) },
    809: { solution: wrap(`
int n = in.nextInt();
int[] log = new int[n];
int[] known = new int[n];
for (int i = 0; i < n; i++) {
    log[i] = in.nextInt();
    known[i] = -1;
}
known[0] = 0;
boolean possible = true;

for (int i = 0; i < n; i++) {
    for (int back = 0; back <= log[i]; back++) {    // never runs when log[i] is -1
        int day = i - back;
        int value = log[i] - back;
        if (day < 0 || (known[day] != -1 && known[day] != value)) {
            possible = false;
            break;
        }
        known[day] = value;
    }
}

int fewest = 0, unknown = 0;
for (int k : known) {
    if (k == 0) fewest++;
    if (k == -1) unknown++;
}
if (possible) {
    System.out.println(fewest + " " + (fewest + unknown));
} else {
    System.out.println(-1);
}`) },
    988: { solution: wrap(`
int n = in.nextInt();
int[] sums = new int[n - 1];
for (int i = 0; i < n - 1; i++) sums[i] = in.nextInt();

for (int first = 1; first <= n; first++) {
    int[] order = new int[n];
    boolean[] seen = new boolean[n + 1];
    order[0] = first;
    seen[first] = true;
    boolean works = true;
    for (int i = 1; i < n; i++) {
        int cow = sums[i - 1] - order[i - 1];
        if (cow < 1 || cow > n || seen[cow]) {
            works = false;
            break;
        }
        order[i] = cow;
        seen[cow] = true;
    }
    if (works) {
        for (int i = 0; i < n; i++) {
            System.out.print((i > 0 ? " " : "") + order[i]);
        }
        System.out.println();
        break;
    }
}`) },
    785: { solution: wrap(`
int n = in.nextInt();
int[] cows = new int[n];
for (int i = 0; i < n; i++) cows[i] = in.nextInt();

int[] correct = cows.clone();
Arrays.sort(correct);

int wrong = 0;
for (int i = 0; i < n; i++) {
    if (cows[i] != correct[i]) {
        wrong++;
    }
}
System.out.println(Math.max(0, wrong - 1));`) },
    713: { solution: wrap(`
int n = in.nextInt();
int[][] cows = new int[n][2];
for (int i = 0; i < n; i++) {
    cows[i][0] = in.nextInt();
    cows[i][1] = in.nextInt();
}

Arrays.sort(cows, (a, b) -> Integer.compare(a[0], b[0]));

int time = 0;
for (int[] cow : cows) {
    time = Math.max(time, cow[0]) + cow[1];
}
System.out.println(time);`) },
    592: { solution: wrap(`
int n = in.nextInt();
int[] bales = new int[n];
for (int i = 0; i < n; i++) bales[i] = in.nextInt();
Arrays.sort(bales);

int best = 0;
for (int i = 0; i < n; i++) {
    best = Math.max(best, reach(bales, i, 1) - reach(bales, i, -1) + 1);
}
System.out.println(best);`, `
// Follow the blast one way. step is 1 for right, -1 for left.
static int reach(int[] bales, int i, int step) {
    int radius = 1;
    while (true) {
        int j = i;
        while (j + step >= 0 && j + step < bales.length
                && Math.abs(bales[j + step] - bales[i]) <= radius) {
            j += step;
        }
        if (j == i) return i;
        i = j;
        radius++;
    }
}`) },
    964: { solution: wrap(`
int n = in.nextInt();
String s = in.next();

for (int k = 1; k <= n; k++) {
    Set<String> seen = new HashSet<>();
    for (int i = 0; i + k <= n; i++) {
        seen.add(s.substring(i, i + k));
    }
    if (seen.size() == n - k + 1) {
        System.out.println(k);
        break;
    }
}`) },
    687: { hints: ['Start with a map that has all seven cows at 0, so cows who never appear are still counted.'], solution: wrap(`
String[] cows = {"Bessie", "Elsie", "Daisy", "Gertie",
                 "Annabelle", "Maggie", "Henrietta"};
Map<String, Integer> total = new HashMap<>();
for (String cow : cows) total.put(cow, 0);

int n = in.nextInt();
for (int i = 0; i < n; i++) {
    String name = in.next();
    total.put(name, total.get(name) + in.nextInt());
}

// A TreeSet removes repeats and keeps things in order.
TreeSet<Integer> different = new TreeSet<>(total.values());
String answer = "Tie";
if (different.size() > 1) {
    different.pollFirst();              // remove the smallest
    int second = different.first();
    int count = 0;
    for (String cow : cows) {
        if (total.get(cow) == second) {
            answer = cow;
            count++;
        }
    }
    if (count > 1) answer = "Tie";
}
System.out.println(answer);`) },
    893: { hints: [, , 'Store each animal\'s characteristics as a set. <code>a.retainAll(b)</code> keeps only what they share, but it changes <code>a</code>, so use it on a copy. The answer is the largest shared count, plus 1 for the last "yes" that separates them.'], solution: wrap(`
int n = in.nextInt();
List<Set<String>> animals = new ArrayList<>();
for (int i = 0; i < n; i++) {
    in.next();    // the name doesn't matter
    int k = in.nextInt();
    Set<String> traits = new HashSet<>();
    for (int j = 0; j < k; j++) traits.add(in.next());
    animals.add(traits);
}

int best = 0;
for (int i = 0; i < n; i++) {
    for (int j = i + 1; j < n; j++) {
        Set<String> shared = new HashSet<>(animals.get(i));
        shared.retainAll(animals.get(j));
        best = Math.max(best, shared.size());
    }
}
System.out.println(best + 1);`) },
    807: { hints: [, 'Going in at x costs <code>Math.abs(a - x)</code>. You come out at y, so the rest costs <code>Math.abs(y - b)</code>.', 'Work out all three and use <code>Math.min()</code>. You don\'t have to decide which one is best yourself.'], solution: wrap(`
int a = in.nextInt(), b = in.nextInt();
int x = in.nextInt(), y = in.nextInt();

int drive = Math.abs(a - b);
int useX = Math.abs(a - x) + Math.abs(y - b);
int useY = Math.abs(a - y) + Math.abs(x - b);

System.out.println(Math.min(drive, Math.min(useX, useY)));`) },
    915: { solution: wrap(`
int[] p = {in.nextInt(), in.nextInt(), in.nextInt()};
Arrays.sort(p);

int left = p[1] - p[0];
int right = p[2] - p[1];

if (left == 1 && right == 1) {
    System.out.println(0);
} else if (left == 2 || right == 2) {
    System.out.println(1);
} else {
    System.out.println(2);
}
System.out.println(Math.max(left, right) - 1);`) },
    1035: { hints: [, , 'Between two cows that are g apart, one new cow gives <code>g / 2</code> and two give <code>g / 3</code>. Java drops the remainder, which is what you want here. With e empty stalls at an end, one gives <code>e</code> and two give <code>e / 2</code>. The new cows also can\'t fix cows who are already close, so take the minimum with that distance.'], solution: wrap(`
int n = in.nextInt();
String s = in.next();
int first = s.indexOf('1');
int last = s.lastIndexOf('1');

if (first == -1) {
    System.out.println(n - 1);    // one cow at each end
    return;
}

int closest = n;     // the smallest distance between cows already there
int same = 0;        // best with both new cows in one stretch
int big = 0;         // best and second best with one new cow in a stretch
int second = 0;

// Stretches at the two ends of the row
for (int e : new int[]{first, n - 1 - last}) {
    same = Math.max(same, e / 2);
    if (e > big) { second = big; big = e; }
    else second = Math.max(second, e);
}
// Stretches between two cows
int before = first;
for (int i = first + 1; i < n; i++) {
    if (s.charAt(i) == '0') continue;
    int gap = i - before;
    before = i;
    closest = Math.min(closest, gap);
    same = Math.max(same, gap / 3);
    int one = gap / 2;
    if (one > big) { second = big; big = one; }
    else second = Math.max(second, one);
}

// Two stretches: the worse of the best two
System.out.println(Math.min(closest, Math.max(second, same)));`) },
    1205: { solution: wrap(`
int n = in.nextInt();
for (int i = 0; i < 4; i++) blocks[i] = in.next();
for (int i = 0; i < n; i++) {
    System.out.println(spell(in.next(), 0, new boolean[4]) ? "YES" : "NO");
}`, `
static String[] blocks = new String[4];

static boolean spell(String word, int i, boolean[] used) {
    if (i == word.length()) return true;
    for (int b = 0; b < 4; b++) {
        if (!used[b] && blocks[b].indexOf(word.charAt(i)) >= 0) {
            used[b] = true;
            if (spell(word, i + 1, used)) return true;
            used[b] = false;    // that didn't work, so put the block back
        }
    }
    return false;
}`) },
    857: { solution: wrap(`
List<Integer> barn1 = new ArrayList<>();
List<Integer> barn2 = new ArrayList<>();
for (int i = 0; i < 10; i++) barn1.add(in.nextInt());
for (int i = 0; i < 10; i++) barn2.add(in.nextInt());

trip(0, barn1, barn2, 1000);
System.out.println(results.size());`, `
static Set<Integer> results = new HashSet<>();

// here is the barn he leaves from, milk is what is in barn 1
static void trip(int day, List<Integer> here, List<Integer> there, int milk) {
    if (day == 4) {
        results.add(milk);
        return;
    }
    for (int i = 0; i < here.size(); i++) {
        List<Integer> rest = new ArrayList<>(here);    // copies, so the
        List<Integer> next = new ArrayList<>(there);   // other choices are safe
        int bucket = rest.remove(i);
        next.add(bucket);
        if (day % 2 == 0) {
            trip(day + 1, next, rest, milk - bucket);    // leaving barn 1
        } else {
            trip(day + 1, next, rest, milk + bucket);    // coming back to barn 1
        }
    }
}`) },
    663: { solution: wrap(`
int ax1 = in.nextInt(), ay1 = in.nextInt(), ax2 = in.nextInt(), ay2 = in.nextInt();
int bx1 = in.nextInt(), by1 = in.nextInt(), bx2 = in.nextInt(), by2 = in.nextInt();

int left = Math.min(ax1, bx1);
int right = Math.max(ax2, bx2);
int bottom = Math.min(ay1, by1);
int top = Math.max(ay2, by2);

int side = Math.max(right - left, top - bottom);
System.out.println(side * side);`) },
    783: { solution: wrap(`
int ax1 = in.nextInt(), ay1 = in.nextInt(), ax2 = in.nextInt(), ay2 = in.nextInt();
int bx1 = in.nextInt(), by1 = in.nextInt(), bx2 = in.nextInt(), by2 = in.nextInt();

int hidden = 0;
for (int x : new int[]{ax1, ax2}) {
    for (int y : new int[]{ay1, ay2}) {
        if (bx1 <= x && x <= bx2 && by1 <= y && y <= by2) {
            hidden++;
        }
    }
}

int area = (ax2 - ax1) * (ay2 - ay1);
if (hidden < 2) {
    System.out.println(area);
} else if (hidden == 4) {
    System.out.println(0);
} else {
    int width = Math.min(ax2, bx2) - Math.max(ax1, bx1);
    int height = Math.min(ay2, by2) - Math.max(ay1, by1);
    System.out.println(area - width * height);
}`) },
    617: { solution: wrap(`
int n = in.nextInt(), b = in.nextInt();
int[] x = new int[n];
int[] y = new int[n];
for (int i = 0; i < n; i++) {
    x[i] = in.nextInt();
    y[i] = in.nextInt();
}

int best = n;
for (int i = 0; i < n; i++) {
    for (int j = 0; j < n; j++) {
        int fx = x[i] + 1;    // a fence just after cow i
        int fy = y[j] + 1;    // a fence just after cow j
        int[] parts = new int[4];
        for (int c = 0; c < n; c++) {
            int part = 0;
            if (x[c] > fx) part += 2;
            if (y[c] > fy) part += 1;
            parts[part]++;
        }
        Arrays.sort(parts);
        best = Math.min(best, parts[3]);
    }
}
System.out.println(best);`) },
    760: { solution: wrap(`
int n = in.nextInt();
int[] a = new int[n];
for (int i = 0; i < n; i++) a[i] = in.nextInt() - 1;
String[] cows = new String[n];
for (int i = 0; i < n; i++) cows[i] = in.next();

for (int t = 0; t < 3; t++) {
    String[] before = new String[n];
    for (int i = 0; i < n; i++) {
        before[i] = cows[a[i]];
    }
    cows = before;
}

for (String cow : cows) {
    System.out.println(cow);
}`) },
    808: { solution: wrap(`
int n = in.nextInt();
int[] x = new int[n];
for (int i = 0; i < n; i++) x[i] = in.nextInt();
Arrays.sort(x);

int[] to = new int[n];
for (int i = 0; i < n; i++) {
    if (i == 0) {
        to[i] = Math.min(1, n - 1);
    } else if (i == n - 1 || x[i] - x[i - 1] <= x[i + 1] - x[i]) {
        to[i] = i - 1;
    } else {
        to[i] = i + 1;
    }
}

int[] comingIn = new int[n];
for (int t : to) comingIn[t]++;

int balls = 0;
for (int i = 0; i < n; i++) {
    if (comingIn[i] == 0) {
        balls++;
    } else if (to[to[i]] == i && i <= to[i] && comingIn[i] == 1 && comingIn[to[i]] == 1) {
        balls++;
    }
}
System.out.println(balls);`) },
    833: { hints: ['Store each cow\'s mother in a map. For each of the two cows, build a list: herself, her mother, her grandmother, and so on.'], solution: wrap(`
int n = in.nextInt();
String x = in.next(), y = in.next();
for (int k = 0; k < n; k++) {
    String m = in.next();
    mother.put(in.next(), m);
}

List<String> a = line(x);
List<String> b = line(y);
int i = 0;
while (i < a.size() && !b.contains(a.get(i))) i++;

if (i == a.size()) {
    System.out.println("NOT RELATED");
    return;
}
int j = b.indexOf(a.get(i));
if (i < j) {    // make x the younger one
    String name = x; x = y; y = name;
    int steps = i; i = j; j = steps;
}

if (i == 1 && j == 1) {
    System.out.println("SIBLINGS");
} else if (j > 1) {
    System.out.println("COUSINS");
} else {
    String word;
    if (j == 1) word = "great-".repeat(i - 2) + "aunt";
    else if (i == 1) word = "mother";
    else word = "great-".repeat(i - 2) + "grand-mother";
    System.out.println(y + " is the " + word + " of " + x);
}`, `
static Map<String, String> mother = new HashMap<>();

// The cow, her mother, her grandmother, and so on
static List<String> line(String cow) {
    List<String> path = new ArrayList<>();
    while (cow != null) {
        path.add(cow);
        cow = mother.get(cow);    // null when we don't know her mother
    }
    return path;
}`) }
  };

  // Code beside each visual. map[i] is the Java line that matches Python line i.
  // words swaps the few phrases that name a Python feature.
  const p = x => `System.out.println(${x});`;
  const visuals = {
    'simulation': { code: ['int pos = 0;', 'for (int i = 0; i < n; i++) {', '    if (dir[i] == \'R\') {', '        pos += steps[i];', '    } else {', '        pos -= steps[i];', '    }', '}', p('pos')], map: [0, 1, 2, 3, 4, 5, 8] },
    'complete-search': { code: ['int best = 0;', 'for (int i = 0; i < n; i++) {', '    for (int j = i + 1; j < n; j++) {', '        int total = w[i] + w[j];', '        if (total <= limit) {', '            best = Math.max(best, total);', '        }', '    }', '}', p('best')], map: [0, 1, 2, 3, 4, 5, 9] },
    'sorting': { code: ['Arrays.sort(sizes);', 'int best = 0;', 'for (int i = 0; i < n; i++) {', '    int count = 0;', '    for (int j = i; j < n; j++) {', '        if (sizes[j] - sizes[i] <= k) {', '            count++;', '        }', '    }', '    best = Math.max(best, count);', '}', p('best')], map: [0, 1, 2, 3, 4, 5, 6, 9, 11] },
    'sets-dictionaries': { code: ['Set<String> seen = new HashSet<>();', 'Map<String, Integer> count = new HashMap<>();', 'for (String name : names) {', '    seen.add(name);', '    count.put(name,', '        count.getOrDefault(name, 0) + 1);', '}', p('seen.size()')], map: [0, 1, 2, 3, 5, 7], words: [['so get gives 0', 'so getOrDefault gives 0'], ['dictionary', 'map'], ['len(seen)', 'seen.size()']] },
    'greedy': { code: ['int flips = 0;', 'for (int r = n - 1; r >= 0; r--) {', '    for (int c = n - 1; c >= 0; c--) {', '        if (grid[r][c] == 1) {', '            flips++;', '            flipCorner(r, c);', '        }', '    }', '}', p('flips')], map: [0, 1, 2, 3, 4, 5, 9] },
    'rectangles': { code: ['int left   = Math.max(ax1, bx1);', 'int right  = Math.min(ax2, bx2);', 'int bottom = Math.max(ay1, by1);', 'int top    = Math.min(ay2, by2);', 'int width  = Math.max(0, right - left);', 'int height = Math.max(0, top - bottom);', 'int area   = width * height;'], map: [0, 1, 2, 3, 4, 5, 6] },
    'lists': { code: ['String line = in.nextLine();', 'String[] parts = line.split(" ");', 'int[] a = new int[parts.length];', 'for (int i = 0; i < a.length; i++) {', '    a[i] = Integer.parseInt(parts[i]);', '}', 'int total = 0;', 'for (int i = 0; i < a.length; i++) {', '    total += a[i];', '}', p('total')], map: [0, 1, 4, 6, 7, 8, 10],
      words: [['input() gives', 'nextLine() gives'], ['Python doesn\'t', 'Java doesn\'t'], ['Now you have a list', 'Now you have an array'], ['int() turns each piece into a number, so you can do math.', 'Integer.parseInt() turns each piece into a number, so you can do math. (nextInt() does all of this for you.)']] },
    'speed': { code: ['// one loop: N steps', 'for (int i = 0; i < n; i++)', '    work();', '', '// sorting: about N log N steps', 'Arrays.sort(a);', '', '// a loop in a loop: N x N steps', 'for (int i = 0; i < n; i++)', '    for (int j = 0; j < n; j++)', '        work();'], map: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
      words: [['That is now too slow for a 4-second limit.', 'Java can still do that in time, but a slower language might not.'], ['takes minutes', 'takes most of a minute']] },
    'recursion': { code: ['static void choose(int i, int total) {', '    if (i == n) {', '        ' + p('total'), '        return;', '    }', '    choose(i + 1, total);', '    choose(i + 1, total + a[i]);', '}', '', 'choose(0, 0);  // in main'], map: [0, 1, 2, 3, 5, 6, 8, 9] },
    'casework': { code: ['int cows = rows + cols - 1;', 'if (br == lr && lr == rr) {', '    if (rock is between them) {', '        cows += 2;', '    }', '}', 'if (bc == lc && lc == rc) {', '    if (rock is between them) {', '        cows += 2;', '    }', '}', p('cows')], map: [0, 1, 2, 3, 6, 7, 8, 11] },
    'graphs': { code: ['List<Integer> found = new ArrayList<>();', 'found.add(start);', 'for (int k = 0; k < found.size(); k++) {', '    for (int t : to.get(found.get(k))) {', '        if (!found.contains(t)) {', '            found.add(t);', '        }', '    }', '}', p('found.size()')], map: [1, 2, 3, 4, 5, 9] },
    'ad-hoc': { code: ['int blocks = 0;', 'boolean inside = false;', 'for (int i = 0; i < n; i++) {', '    if (a.charAt(i) != b.charAt(i)) {', '        if (!inside) {', '            blocks++;', '        }', '        inside = true;', '    } else {', '        inside = false;', '    }', '}', p('blocks')], map: [0, 1, 2, 3, 4, 5, 7, 8, 9, 12], words: [['True', 'true'], ['False', 'false']] }
  };
  return { topics, practice, visuals };
})();
