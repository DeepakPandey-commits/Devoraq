/**
 * NeetCode 150 & Blind 75 Complete Canonical Roadmap Dataset and LeetCode Matching Engine
 * Supports 3-State User Progress: 'solved' | 'unsolved' | 'unknown'
 */

export const NEETCODE_ROADMAP_CATEGORIES = [
  'Arrays & Hashing',
  'Two Pointers',
  'Sliding Window',
  'Stack',
  'Binary Search',
  'Linked List',
  'Trees',
  'Heap / Priority Queue',
  'Backtracking',
  'Tries',
  'Graphs',
  'Advanced Graphs',
  '1-D Dynamic Programming',
  '2-D Dynamic Programming',
  'Greedy',
  'Intervals',
  'Math & Geometry',
  'Bit Manipulation',
];

export const NEETCODE_150_PROBLEMS = [
  // 1. Arrays & Hashing (9 problems)
  { id: 'nc_1', title: 'Contains Duplicate', leetcodeId: '217', difficulty: 'Easy', category: 'Arrays & Hashing', inBlind75: true, url: 'https://leetcode.com/problems/contains-duplicate/' },
  { id: 'nc_2', title: 'Valid Anagram', leetcodeId: '242', difficulty: 'Easy', category: 'Arrays & Hashing', inBlind75: true, url: 'https://leetcode.com/problems/valid-anagram/' },
  { id: 'nc_3', title: 'Two Sum', leetcodeId: '1', difficulty: 'Easy', category: 'Arrays & Hashing', inBlind75: true, url: 'https://leetcode.com/problems/two-sum/' },
  { id: 'nc_4', title: 'Group Anagrams', leetcodeId: '49', difficulty: 'Medium', category: 'Arrays & Hashing', inBlind75: true, url: 'https://leetcode.com/problems/group-anagrams/' },
  { id: 'nc_5', title: 'Top K Frequent Elements', leetcodeId: '347', difficulty: 'Medium', category: 'Arrays & Hashing', inBlind75: true, url: 'https://leetcode.com/problems/top-k-frequent-elements/' },
  { id: 'nc_6', title: 'Product of Array Except Self', leetcodeId: '238', difficulty: 'Medium', category: 'Arrays & Hashing', inBlind75: true, url: 'https://leetcode.com/problems/product-of-array-except-self/' },
  { id: 'nc_7', title: 'Valid Sudoku', leetcodeId: '36', difficulty: 'Medium', category: 'Arrays & Hashing', inBlind75: false, url: 'https://leetcode.com/problems/valid-sudoku/' },
  { id: 'nc_8', title: 'Encode and Decode Strings', leetcodeId: '271', difficulty: 'Medium', category: 'Arrays & Hashing', inBlind75: true, url: 'https://leetcode.com/problems/encode-and-decode-strings/' },
  { id: 'nc_9', title: 'Longest Consecutive Sequence', leetcodeId: '128', difficulty: 'Medium', category: 'Arrays & Hashing', inBlind75: true, url: 'https://leetcode.com/problems/longest-consecutive-sequence/' },

  // 2. Two Pointers (5 problems)
  { id: 'nc_10', title: 'Valid Palindrome', leetcodeId: '125', difficulty: 'Easy', category: 'Two Pointers', inBlind75: true, url: 'https://leetcode.com/problems/valid-palindrome/' },
  { id: 'nc_11', title: 'Two Sum II Input Array Is Sorted', leetcodeId: '167', difficulty: 'Medium', category: 'Two Pointers', inBlind75: false, url: 'https://leetcode.com/problems/two-sum-ii-input-array-is-sorted/' },
  { id: 'nc_12', title: '3Sum', leetcodeId: '15', difficulty: 'Medium', category: 'Two Pointers', inBlind75: true, url: 'https://leetcode.com/problems/3sum/' },
  { id: 'nc_13', title: 'Container With Most Water', leetcodeId: '11', difficulty: 'Medium', category: 'Two Pointers', inBlind75: true, url: 'https://leetcode.com/problems/container-with-most-water/' },
  { id: 'nc_14', title: 'Trapping Rain Water', leetcodeId: '42', difficulty: 'Hard', category: 'Two Pointers', inBlind75: false, url: 'https://leetcode.com/problems/trapping-rain-water/' },

  // 3. Sliding Window (6 problems)
  { id: 'nc_15', title: 'Best Time to Buy and Sell Stock', leetcodeId: '121', difficulty: 'Easy', category: 'Sliding Window', inBlind75: true, url: 'https://leetcode.com/problems/best-time-to-buy-and-sell-stock/' },
  { id: 'nc_16', title: 'Longest Substring Without Repeating Characters', leetcodeId: '3', difficulty: 'Medium', category: 'Sliding Window', inBlind75: true, url: 'https://leetcode.com/problems/longest-substring-without-repeating-characters/' },
  { id: 'nc_17', title: 'Longest Repeating Character Replacement', leetcodeId: '424', difficulty: 'Medium', category: 'Sliding Window', inBlind75: true, url: 'https://leetcode.com/problems/longest-repeating-character-replacement/' },
  { id: 'nc_18', title: 'Permutation in String', leetcodeId: '567', difficulty: 'Medium', category: 'Sliding Window', inBlind75: false, url: 'https://leetcode.com/problems/permutation-in-string/' },
  { id: 'nc_19', title: 'Minimum Window Substring', leetcodeId: '76', difficulty: 'Hard', category: 'Sliding Window', inBlind75: true, url: 'https://leetcode.com/problems/minimum-window-substring/' },
  { id: 'nc_20', title: 'Sliding Window Maximum', leetcodeId: '239', difficulty: 'Hard', category: 'Sliding Window', inBlind75: false, url: 'https://leetcode.com/problems/sliding-window-maximum/' },

  // 4. Stack (7 problems)
  { id: 'nc_21', title: 'Valid Parentheses', leetcodeId: '20', difficulty: 'Easy', category: 'Stack', inBlind75: true, url: 'https://leetcode.com/problems/valid-parentheses/' },
  { id: 'nc_22', title: 'Min Stack', leetcodeId: '155', difficulty: 'Medium', category: 'Stack', inBlind75: false, url: 'https://leetcode.com/problems/min-stack/' },
  { id: 'nc_23', title: 'Evaluate Reverse Polish Notation', leetcodeId: '150', difficulty: 'Medium', category: 'Stack', inBlind75: false, url: 'https://leetcode.com/problems/evaluate-reverse-polish-notation/' },
  { id: 'nc_24', title: 'Generate Parentheses', leetcodeId: '22', difficulty: 'Medium', category: 'Stack', inBlind75: false, url: 'https://leetcode.com/problems/generate-parentheses/' },
  { id: 'nc_25', title: 'Daily Temperatures', leetcodeId: '739', difficulty: 'Medium', category: 'Stack', inBlind75: false, url: 'https://leetcode.com/problems/daily-temperatures/' },
  { id: 'nc_26', title: 'Car Fleet', leetcodeId: '853', difficulty: 'Medium', category: 'Stack', inBlind75: false, url: 'https://leetcode.com/problems/car-fleet/' },
  { id: 'nc_27', title: 'Largest Rectangle in Histogram', leetcodeId: '84', difficulty: 'Hard', category: 'Stack', inBlind75: false, url: 'https://leetcode.com/problems/largest-rectangle-in-histogram/' },

  // 5. Binary Search (7 problems)
  { id: 'nc_28', title: 'Binary Search', leetcodeId: '704', difficulty: 'Easy', category: 'Binary Search', inBlind75: false, url: 'https://leetcode.com/problems/binary-search/' },
  { id: 'nc_29', title: 'Search a 2D Matrix', leetcodeId: '74', difficulty: 'Medium', category: 'Binary Search', inBlind75: false, url: 'https://leetcode.com/problems/search-a-2d-matrix/' },
  { id: 'nc_30', title: 'Koko Eating Bananas', leetcodeId: '875', difficulty: 'Medium', category: 'Binary Search', inBlind75: false, url: 'https://leetcode.com/problems/koko-eating-bananas/' },
  { id: 'nc_31', title: 'Find Minimum in Rotated Sorted Array', leetcodeId: '153', difficulty: 'Medium', category: 'Binary Search', inBlind75: true, url: 'https://leetcode.com/problems/find-minimum-in-rotated-sorted-array/' },
  { id: 'nc_32', title: 'Search in Rotated Sorted Array', leetcodeId: '33', difficulty: 'Medium', category: 'Binary Search', inBlind75: true, url: 'https://leetcode.com/problems/search-in-rotated-sorted-array/' },
  { id: 'nc_33', title: 'Time Based Key-Value Store', leetcodeId: '981', difficulty: 'Medium', category: 'Binary Search', inBlind75: false, url: 'https://leetcode.com/problems/time-based-key-value-store/' },
  { id: 'nc_34', title: 'Median of Two Sorted Arrays', leetcodeId: '4', difficulty: 'Hard', category: 'Binary Search', inBlind75: false, url: 'https://leetcode.com/problems/median-of-two-sorted-arrays/' },

  // 6. Linked List (11 problems)
  { id: 'nc_35', title: 'Reverse Linked List', leetcodeId: '206', difficulty: 'Easy', category: 'Linked List', inBlind75: true, url: 'https://leetcode.com/problems/reverse-linked-list/' },
  { id: 'nc_36', title: 'Merge Two Sorted Lists', leetcodeId: '21', difficulty: 'Easy', category: 'Linked List', inBlind75: true, url: 'https://leetcode.com/problems/merge-two-sorted-lists/' },
  { id: 'nc_37', title: 'Reorder List', leetcodeId: '143', difficulty: 'Medium', category: 'Linked List', inBlind75: true, url: 'https://leetcode.com/problems/reorder-list/' },
  { id: 'nc_38', title: 'Remove Nth Node From End of List', leetcodeId: '19', difficulty: 'Medium', category: 'Linked List', inBlind75: true, url: 'https://leetcode.com/problems/remove-nth-node-from-end-of-list/' },
  { id: 'nc_39', title: 'Copy List with Random Pointer', leetcodeId: '138', difficulty: 'Medium', category: 'Linked List', inBlind75: false, url: 'https://leetcode.com/problems/copy-list-with-random-pointer/' },
  { id: 'nc_40', title: 'Add Two Numbers', leetcodeId: '2', difficulty: 'Medium', category: 'Linked List', inBlind75: false, url: 'https://leetcode.com/problems/add-two-numbers/' },
  { id: 'nc_41', title: 'Linked List Cycle', leetcodeId: '141', difficulty: 'Easy', category: 'Linked List', inBlind75: true, url: 'https://leetcode.com/problems/linked-list-cycle/' },
  { id: 'nc_42', title: 'Find the Duplicate Number', leetcodeId: '287', difficulty: 'Medium', category: 'Linked List', inBlind75: false, url: 'https://leetcode.com/problems/find-the-duplicate-number/' },
  { id: 'nc_43', title: 'LRU Cache', leetcodeId: '146', difficulty: 'Medium', category: 'Linked List', inBlind75: false, url: 'https://leetcode.com/problems/lru-cache/' },
  { id: 'nc_44', title: 'Merge k Sorted Lists', leetcodeId: '23', difficulty: 'Hard', category: 'Linked List', inBlind75: true, url: 'https://leetcode.com/problems/merge-k-sorted-lists/' },
  { id: 'nc_45', title: 'Reverse Nodes in k-Group', leetcodeId: '25', difficulty: 'Hard', category: 'Linked List', inBlind75: false, url: 'https://leetcode.com/problems/reverse-nodes-in-k-group/' },

  // 7. Trees (15 problems)
  { id: 'nc_46', title: 'Invert Binary Tree', leetcodeId: '226', difficulty: 'Easy', category: 'Trees', inBlind75: true, url: 'https://leetcode.com/problems/invert-binary-tree/' },
  { id: 'nc_47', title: 'Maximum Depth of Binary Tree', leetcodeId: '104', difficulty: 'Easy', category: 'Trees', inBlind75: true, url: 'https://leetcode.com/problems/maximum-depth-of-binary-tree/' },
  { id: 'nc_48', title: 'Diameter of Binary Tree', leetcodeId: '543', difficulty: 'Easy', category: 'Trees', inBlind75: false, url: 'https://leetcode.com/problems/diameter-of-binary-tree/' },
  { id: 'nc_49', title: 'Balanced Binary Tree', leetcodeId: '110', difficulty: 'Easy', category: 'Trees', inBlind75: false, url: 'https://leetcode.com/problems/balanced-binary-tree/' },
  { id: 'nc_50', title: 'Same Tree', leetcodeId: '100', difficulty: 'Easy', category: 'Trees', inBlind75: true, url: 'https://leetcode.com/problems/same-tree/' },
  { id: 'nc_51', title: 'Subtree of Another Tree', leetcodeId: '572', difficulty: 'Easy', category: 'Trees', inBlind75: true, url: 'https://leetcode.com/problems/subtree-of-another-tree/' },
  { id: 'nc_52', title: 'Lowest Common Ancestor of a Binary Search Tree', leetcodeId: '235', difficulty: 'Medium', category: 'Trees', inBlind75: true, url: 'https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-search-tree/' },
  { id: 'nc_53', title: 'Binary Tree Level Order Traversal', leetcodeId: '102', difficulty: 'Medium', category: 'Trees', inBlind75: true, url: 'https://leetcode.com/problems/binary-tree-level-order-traversal/' },
  { id: 'nc_54', title: 'Binary Tree Right Side View', leetcodeId: '199', difficulty: 'Medium', category: 'Trees', inBlind75: false, url: 'https://leetcode.com/problems/binary-tree-right-side-view/' },
  { id: 'nc_55', title: 'Count Good Nodes in Binary Tree', leetcodeId: '1448', difficulty: 'Medium', category: 'Trees', inBlind75: false, url: 'https://leetcode.com/problems/count-good-nodes-in-binary-tree/' },
  { id: 'nc_56', title: 'Validate Binary Search Tree', leetcodeId: '98', difficulty: 'Medium', category: 'Trees', inBlind75: true, url: 'https://leetcode.com/problems/validate-binary-search-tree/' },
  { id: 'nc_57', title: 'Kth Smallest Element in a BST', leetcodeId: '230', difficulty: 'Medium', category: 'Trees', inBlind75: true, url: 'https://leetcode.com/problems/kth-smallest-element-in-a-bst/' },
  { id: 'nc_58', title: 'Construct Binary Tree from Preorder and Inorder Traversal', leetcodeId: '105', difficulty: 'Medium', category: 'Trees', inBlind75: true, url: 'https://leetcode.com/problems/construct-binary-tree-from-preorder-and-inorder-traversal/' },
  { id: 'nc_59', title: 'Binary Tree Maximum Path Sum', leetcodeId: '124', difficulty: 'Hard', category: 'Trees', inBlind75: true, url: 'https://leetcode.com/problems/binary-tree-maximum-path-sum/' },
  { id: 'nc_60', title: 'Serialize and Deserialize Binary Tree', leetcodeId: '297', difficulty: 'Hard', category: 'Trees', inBlind75: true, url: 'https://leetcode.com/problems/serialize-and-deserialize-binary-tree/' },

  // 8. Heap / Priority Queue (7 problems)
  { id: 'nc_61', title: 'Kth Largest Element in a Stream', leetcodeId: '703', difficulty: 'Easy', category: 'Heap / Priority Queue', inBlind75: false, url: 'https://leetcode.com/problems/kth-largest-element-in-a-stream/' },
  { id: 'nc_62', title: 'Last Stone Weight', leetcodeId: '1046', difficulty: 'Easy', category: 'Heap / Priority Queue', inBlind75: false, url: 'https://leetcode.com/problems/last-stone-weight/' },
  { id: 'nc_63', title: 'K Closest Points to Origin', leetcodeId: '973', difficulty: 'Medium', category: 'Heap / Priority Queue', inBlind75: false, url: 'https://leetcode.com/problems/k-closest-points-to-origin/' },
  { id: 'nc_64', title: 'Kth Largest Element in an Array', leetcodeId: '215', difficulty: 'Medium', category: 'Heap / Priority Queue', inBlind75: false, url: 'https://leetcode.com/problems/kth-largest-element-in-an-array/' },
  { id: 'nc_65', title: 'Task Scheduler', leetcodeId: '621', difficulty: 'Medium', category: 'Heap / Priority Queue', inBlind75: false, url: 'https://leetcode.com/problems/task-scheduler/' },
  { id: 'nc_66', title: 'Design Twitter', leetcodeId: '355', difficulty: 'Medium', category: 'Heap / Priority Queue', inBlind75: false, url: 'https://leetcode.com/problems/design-twitter/' },
  { id: 'nc_67', title: 'Find Median from Data Stream', leetcodeId: '295', difficulty: 'Hard', category: 'Heap / Priority Queue', inBlind75: true, url: 'https://leetcode.com/problems/find-median-from-data-stream/' },

  // 9. Backtracking (9 problems)
  { id: 'nc_68', title: 'Subsets', leetcodeId: '78', difficulty: 'Medium', category: 'Backtracking', inBlind75: false, url: 'https://leetcode.com/problems/subsets/' },
  { id: 'nc_69', title: 'Combination Sum', leetcodeId: '39', difficulty: 'Medium', category: 'Backtracking', inBlind75: true, url: 'https://leetcode.com/problems/combination-sum/' },
  { id: 'nc_70', title: 'Permutations', leetcodeId: '46', difficulty: 'Medium', category: 'Backtracking', inBlind75: false, url: 'https://leetcode.com/problems/permutations/' },
  { id: 'nc_71', title: 'Subsets II', leetcodeId: '90', difficulty: 'Medium', category: 'Backtracking', inBlind75: false, url: 'https://leetcode.com/problems/subsets-ii/' },
  { id: 'nc_72', title: 'Combination Sum II', leetcodeId: '40', difficulty: 'Medium', category: 'Backtracking', inBlind75: false, url: 'https://leetcode.com/problems/combination-sum-ii/' },
  { id: 'nc_73', title: 'Word Search', leetcodeId: '79', difficulty: 'Medium', category: 'Backtracking', inBlind75: true, url: 'https://leetcode.com/problems/word-search/' },
  { id: 'nc_74', title: 'Palindrome Partitioning', leetcodeId: '131', difficulty: 'Medium', category: 'Backtracking', inBlind75: false, url: 'https://leetcode.com/problems/palindrome-partitioning/' },
  { id: 'nc_75', title: 'Letter Combinations of a Phone Number', leetcodeId: '17', difficulty: 'Medium', category: 'Backtracking', inBlind75: false, url: 'https://leetcode.com/problems/letter-combinations-of-a-phone-number/' },
  { id: 'nc_76', title: 'N Queens', leetcodeId: '51', difficulty: 'Hard', category: 'Backtracking', inBlind75: false, url: 'https://leetcode.com/problems/n-queens/' },

  // 10. Tries (3 problems)
  { id: 'nc_77', title: 'Implement Trie Prefix Tree', leetcodeId: '208', difficulty: 'Medium', category: 'Tries', inBlind75: true, url: 'https://leetcode.com/problems/implement-trie-prefix-tree/' },
  { id: 'nc_78', title: 'Design Add and Search Words Data Structure', leetcodeId: '211', difficulty: 'Medium', category: 'Tries', inBlind75: true, url: 'https://leetcode.com/problems/design-add-and-search-words-data-structure/' },
  { id: 'nc_79', title: 'Word Search II', leetcodeId: '212', difficulty: 'Hard', category: 'Tries', inBlind75: true, url: 'https://leetcode.com/problems/word-search-ii/' },

  // 11. Graphs (13 problems)
  { id: 'nc_80', title: 'Number of Islands', leetcodeId: '200', difficulty: 'Medium', category: 'Graphs', inBlind75: true, url: 'https://leetcode.com/problems/number-of-islands/' },
  { id: 'nc_81', title: 'Max Area of Island', leetcodeId: '695', difficulty: 'Medium', category: 'Graphs', inBlind75: false, url: 'https://leetcode.com/problems/max-area-of-island/' },
  { id: 'nc_82', title: 'Clone Graph', leetcodeId: '133', difficulty: 'Medium', category: 'Graphs', inBlind75: true, url: 'https://leetcode.com/problems/clone-graph/' },
  { id: 'nc_83', title: 'Walls and Gates', leetcodeId: '286', difficulty: 'Medium', category: 'Graphs', inBlind75: false, url: 'https://leetcode.com/problems/walls-and-gates/' },
  { id: 'nc_84', title: 'Rotting Oranges', leetcodeId: '994', difficulty: 'Medium', category: 'Graphs', inBlind75: false, url: 'https://leetcode.com/problems/rotting-oranges/' },
  { id: 'nc_85', title: 'Pacific Atlantic Water Flow', leetcodeId: '417', difficulty: 'Medium', category: 'Graphs', inBlind75: true, url: 'https://leetcode.com/problems/pacific-atlantic-water-flow/' },
  { id: 'nc_86', title: 'Surrounded Regions', leetcodeId: '130', difficulty: 'Medium', category: 'Graphs', inBlind75: false, url: 'https://leetcode.com/problems/surrounded-regions/' },
  { id: 'nc_87', title: 'Course Schedule', leetcodeId: '207', difficulty: 'Medium', category: 'Graphs', inBlind75: true, url: 'https://leetcode.com/problems/course-schedule/' },
  { id: 'nc_88', title: 'Course Schedule II', leetcodeId: '210', difficulty: 'Medium', category: 'Graphs', inBlind75: false, url: 'https://leetcode.com/problems/course-schedule-ii/' },
  { id: 'nc_89', title: 'Graph Valid Tree', leetcodeId: '261', difficulty: 'Medium', category: 'Graphs', inBlind75: true, url: 'https://leetcode.com/problems/graph-valid-tree/' },
  { id: 'nc_90', title: 'Number of Connected Components in an Undirected Graph', leetcodeId: '323', difficulty: 'Medium', category: 'Graphs', inBlind75: true, url: 'https://leetcode.com/problems/number-of-connected-components-in-an-undirected-graph/' },
  { id: 'nc_91', title: 'Redundant Connection', leetcodeId: '684', difficulty: 'Medium', category: 'Graphs', inBlind75: false, url: 'https://leetcode.com/problems/redundant-connection/' },
  { id: 'nc_92', title: 'Word Ladder', leetcodeId: '127', difficulty: 'Hard', category: 'Graphs', inBlind75: false, url: 'https://leetcode.com/problems/word-ladder/' },

  // 12. Advanced Graphs (6 problems)
  { id: 'nc_93', title: 'Reconstruct Itinerary', leetcodeId: '332', difficulty: 'Hard', category: 'Advanced Graphs', inBlind75: false, url: 'https://leetcode.com/problems/reconstruct-itinerary/' },
  { id: 'nc_94', title: 'Min Cost to Connect All Points', leetcodeId: '1584', difficulty: 'Medium', category: 'Advanced Graphs', inBlind75: false, url: 'https://leetcode.com/problems/min-cost-to-connect-all-points/' },
  { id: 'nc_95', title: 'Network Delay Time', leetcodeId: '743', difficulty: 'Medium', category: 'Advanced Graphs', inBlind75: false, url: 'https://leetcode.com/problems/network-delay-time/' },
  { id: 'nc_96', title: 'Swim in Rising Water', leetcodeId: '778', difficulty: 'Hard', category: 'Advanced Graphs', inBlind75: false, url: 'https://leetcode.com/problems/swim-in-rising-water/' },
  { id: 'nc_97', title: 'Alien Dictionary', leetcodeId: '269', difficulty: 'Hard', category: 'Advanced Graphs', inBlind75: true, url: 'https://leetcode.com/problems/alien-dictionary/' },
  { id: 'nc_98', title: 'Cheapest Flights Within K Stops', leetcodeId: '787', difficulty: 'Medium', category: 'Advanced Graphs', inBlind75: false, url: 'https://leetcode.com/problems/cheapest-flights-within-k-stops/' },

  // 13. 1-D Dynamic Programming (12 problems)
  { id: 'nc_99', title: 'Climbing Stairs', leetcodeId: '70', difficulty: 'Easy', category: '1-D Dynamic Programming', inBlind75: true, url: 'https://leetcode.com/problems/climbing-stairs/' },
  { id: 'nc_100', title: 'Min Cost Climbing Stairs', leetcodeId: '746', difficulty: 'Easy', category: '1-D Dynamic Programming', inBlind75: false, url: 'https://leetcode.com/problems/min-cost-climbing-stairs/' },
  { id: 'nc_101', title: 'House Robber', leetcodeId: '198', difficulty: 'Medium', category: '1-D Dynamic Programming', inBlind75: true, url: 'https://leetcode.com/problems/house-robber/' },
  { id: 'nc_102', title: 'House Robber II', leetcodeId: '213', difficulty: 'Medium', category: '1-D Dynamic Programming', inBlind75: true, url: 'https://leetcode.com/problems/house-robber-ii/' },
  { id: 'nc_103', title: 'Longest Palindromic Substring', leetcodeId: '5', difficulty: 'Medium', category: '1-D Dynamic Programming', inBlind75: true, url: 'https://leetcode.com/problems/longest-palindromic-substring/' },
  { id: 'nc_104', title: 'Palindromic Substrings', leetcodeId: '647', difficulty: 'Medium', category: '1-D Dynamic Programming', inBlind75: true, url: 'https://leetcode.com/problems/palindromic-substrings/' },
  { id: 'nc_105', title: 'Decode Ways', leetcodeId: '91', difficulty: 'Medium', category: '1-D Dynamic Programming', inBlind75: true, url: 'https://leetcode.com/problems/decode-ways/' },
  { id: 'nc_106', title: 'Coin Change', leetcodeId: '322', difficulty: 'Medium', category: '1-D Dynamic Programming', inBlind75: true, url: 'https://leetcode.com/problems/coin-change/' },
  { id: 'nc_107', title: 'Maximum Product Subarray', leetcodeId: '152', difficulty: 'Medium', category: '1-D Dynamic Programming', inBlind75: true, url: 'https://leetcode.com/problems/maximum-product-subarray/' },
  { id: 'nc_108', title: 'Word Break', leetcodeId: '139', difficulty: 'Medium', category: '1-D Dynamic Programming', inBlind75: true, url: 'https://leetcode.com/problems/word-break/' },
  { id: 'nc_109', title: 'Longest Increasing Subsequence', leetcodeId: '300', difficulty: 'Medium', category: '1-D Dynamic Programming', inBlind75: true, url: 'https://leetcode.com/problems/longest-increasing-subsequence/' },
  { id: 'nc_110', title: 'Partition Equal Subset Sum', leetcodeId: '416', difficulty: 'Medium', category: '1-D Dynamic Programming', inBlind75: false, url: 'https://leetcode.com/problems/partition-equal-subset-sum/' },

  // 14. 2-D Dynamic Programming (11 problems)
  { id: 'nc_111', title: 'Unique Paths', leetcodeId: '62', difficulty: 'Medium', category: '2-D Dynamic Programming', inBlind75: true, url: 'https://leetcode.com/problems/unique-paths/' },
  { id: 'nc_112', title: 'Longest Common Subsequence', leetcodeId: '1143', difficulty: 'Medium', category: '2-D Dynamic Programming', inBlind75: true, url: 'https://leetcode.com/problems/longest-common-subsequence/' },
  { id: 'nc_113', title: 'Best Time to Buy and Sell Stock with Cooldown', leetcodeId: '309', difficulty: 'Medium', category: '2-D Dynamic Programming', inBlind75: false, url: 'https://leetcode.com/problems/best-time-to-buy-and-sell-stock-with-cooldown/' },
  { id: 'nc_114', title: 'Coin Change II', leetcodeId: '518', difficulty: 'Medium', category: '2-D Dynamic Programming', inBlind75: false, url: 'https://leetcode.com/problems/coin-change-ii/' },
  { id: 'nc_115', title: 'Target Sum', leetcodeId: '494', difficulty: 'Medium', category: '2-D Dynamic Programming', inBlind75: false, url: 'https://leetcode.com/problems/target-sum/' },
  { id: 'nc_116', title: 'Interleaving String', leetcodeId: '97', difficulty: 'Medium', category: '2-D Dynamic Programming', inBlind75: false, url: 'https://leetcode.com/problems/interleaving-string/' },
  { id: 'nc_117', title: 'Longest Increasing Path in a Matrix', leetcodeId: '329', difficulty: 'Hard', category: '2-D Dynamic Programming', inBlind75: false, url: 'https://leetcode.com/problems/longest-increasing-path-in-a-matrix/' },
  { id: 'nc_118', title: 'Distinct Subsequences', leetcodeId: '115', difficulty: 'Hard', category: '2-D Dynamic Programming', inBlind75: false, url: 'https://leetcode.com/problems/distinct-subsequences/' },
  { id: 'nc_119', title: 'Edit Distance', leetcodeId: '72', difficulty: 'Medium', category: '2-D Dynamic Programming', inBlind75: false, url: 'https://leetcode.com/problems/edit-distance/' },
  { id: 'nc_120', title: 'Burst Balloons', leetcodeId: '312', difficulty: 'Hard', category: '2-D Dynamic Programming', inBlind75: false, url: 'https://leetcode.com/problems/burst-balloons/' },
  { id: 'nc_121', title: 'Regular Expression Matching', leetcodeId: '10', difficulty: 'Hard', category: '2-D Dynamic Programming', inBlind75: false, url: 'https://leetcode.com/problems/regular-expression-matching/' },

  // 15. Greedy (8 problems)
  { id: 'nc_122', title: 'Maximum Subarray', leetcodeId: '53', difficulty: 'Medium', category: 'Greedy', inBlind75: true, url: 'https://leetcode.com/problems/maximum-subarray/' },
  { id: 'nc_123', title: 'Jump Game', leetcodeId: '55', difficulty: 'Medium', category: 'Greedy', inBlind75: true, url: 'https://leetcode.com/problems/jump-game/' },
  { id: 'nc_124', title: 'Jump Game II', leetcodeId: '45', difficulty: 'Medium', category: 'Greedy', inBlind75: false, url: 'https://leetcode.com/problems/jump-game-ii/' },
  { id: 'nc_125', title: 'Gas Station', leetcodeId: '134', difficulty: 'Medium', category: 'Greedy', inBlind75: false, url: 'https://leetcode.com/problems/gas-station/' },
  { id: 'nc_126', title: 'Hand of Straights', leetcodeId: '846', difficulty: 'Medium', category: 'Greedy', inBlind75: false, url: 'https://leetcode.com/problems/hand-of-straights/' },
  { id: 'nc_127', title: 'Merge Triplets to Form Target Triplet', leetcodeId: '1899', difficulty: 'Medium', category: 'Greedy', inBlind75: false, url: 'https://leetcode.com/problems/merge-triplets-to-form-target-triplet/' },
  { id: 'nc_128', title: 'Partition Labels', leetcodeId: '763', difficulty: 'Medium', category: 'Greedy', inBlind75: false, url: 'https://leetcode.com/problems/partition-labels/' },
  { id: 'nc_129', title: 'Valid Parenthesis String', leetcodeId: '678', difficulty: 'Medium', category: 'Greedy', inBlind75: false, url: 'https://leetcode.com/problems/valid-parenthesis-string/' },

  // 16. Intervals (6 problems)
  { id: 'nc_130', title: 'Insert Interval', leetcodeId: '57', difficulty: 'Medium', category: 'Intervals', inBlind75: true, url: 'https://leetcode.com/problems/insert-interval/' },
  { id: 'nc_131', title: 'Merge Intervals', leetcodeId: '56', difficulty: 'Medium', category: 'Intervals', inBlind75: true, url: 'https://leetcode.com/problems/merge-intervals/' },
  { id: 'nc_132', title: 'Non overlapping Intervals', leetcodeId: '435', difficulty: 'Medium', category: 'Intervals', inBlind75: true, url: 'https://leetcode.com/problems/non-overlapping-intervals/' },
  { id: 'nc_133', title: 'Meeting Rooms', leetcodeId: '252', difficulty: 'Easy', category: 'Intervals', inBlind75: true, url: 'https://leetcode.com/problems/meeting-rooms/' },
  { id: 'nc_134', title: 'Meeting Rooms II', leetcodeId: '253', difficulty: 'Medium', category: 'Intervals', inBlind75: true, url: 'https://leetcode.com/problems/meeting-rooms-ii/' },
  { id: 'nc_135', title: 'Minimum Interval to Include Each Query', leetcodeId: '1851', difficulty: 'Hard', category: 'Intervals', inBlind75: false, url: 'https://leetcode.com/problems/minimum-interval-to-include-each-query/' },

  // 17. Math & Geometry (8 problems)
  { id: 'nc_136', title: 'Rotate Image', leetcodeId: '48', difficulty: 'Medium', category: 'Math & Geometry', inBlind75: true, url: 'https://leetcode.com/problems/rotate-image/' },
  { id: 'nc_137', title: 'Spiral Matrix', leetcodeId: '54', difficulty: 'Medium', category: 'Math & Geometry', inBlind75: true, url: 'https://leetcode.com/problems/spiral-matrix/' },
  { id: 'nc_138', title: 'Set Matrix Zeroes', leetcodeId: '73', difficulty: 'Medium', category: 'Math & Geometry', inBlind75: true, url: 'https://leetcode.com/problems/set-matrix-zeroes/' },
  { id: 'nc_139', title: 'Happy Number', leetcodeId: '202', difficulty: 'Easy', category: 'Math & Geometry', inBlind75: false, url: 'https://leetcode.com/problems/happy-number/' },
  { id: 'nc_140', title: 'Plus One', leetcodeId: '66', difficulty: 'Easy', category: 'Math & Geometry', inBlind75: false, url: 'https://leetcode.com/problems/plus-one/' },
  { id: 'nc_141', title: 'Pow(x, n)', leetcodeId: '50', difficulty: 'Medium', category: 'Math & Geometry', inBlind75: false, url: 'https://leetcode.com/problems/powx-n/' },
  { id: 'nc_142', title: 'Multiply Strings', leetcodeId: '43', difficulty: 'Medium', category: 'Math & Geometry', inBlind75: false, url: 'https://leetcode.com/problems/multiply-strings/' },
  { id: 'nc_143', title: 'Detect Squares', leetcodeId: '2013', difficulty: 'Medium', category: 'Math & Geometry', inBlind75: false, url: 'https://leetcode.com/problems/detect-squares/' },

  // 18. Bit Manipulation (7 problems)
  { id: 'nc_144', title: 'Single Number', leetcodeId: '136', difficulty: 'Easy', category: 'Bit Manipulation', inBlind75: false, url: 'https://leetcode.com/problems/single-number/' },
  { id: 'nc_145', title: 'Number of 1 Bits', leetcodeId: '191', difficulty: 'Easy', category: 'Bit Manipulation', inBlind75: true, url: 'https://leetcode.com/problems/number-of-1-bits/' },
  { id: 'nc_146', title: 'Counting Bits', leetcodeId: '338', difficulty: 'Easy', category: 'Bit Manipulation', inBlind75: true, url: 'https://leetcode.com/problems/counting-bits/' },
  { id: 'nc_147', title: 'Reverse Bits', leetcodeId: '190', difficulty: 'Easy', category: 'Bit Manipulation', inBlind75: true, url: 'https://leetcode.com/problems/reverse-bits/' },
  { id: 'nc_148', title: 'Missing Number', leetcodeId: '268', difficulty: 'Easy', category: 'Bit Manipulation', inBlind75: true, url: 'https://leetcode.com/problems/missing-number/' },
  { id: 'nc_149', title: 'Sum of Two Integers', leetcodeId: '371', difficulty: 'Medium', category: 'Bit Manipulation', inBlind75: true, url: 'https://leetcode.com/problems/sum-of-two-integers/' },
  { id: 'nc_150', title: 'Reverse Integer', leetcodeId: '7', difficulty: 'Medium', category: 'Bit Manipulation', inBlind75: false, url: 'https://leetcode.com/problems/reverse-integer/' },
];

/**
 * Normalizes title for exact matching
 */
export function normalizeTitle(title = '') {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
    .trim();
}

/**
 * Fast lookup maps for smart matching
 */
const CANONICAL_BY_LEETCODE_ID = new Map();
const CANONICAL_BY_URL = new Map();
const CANONICAL_BY_NORM_TITLE = new Map();

NEETCODE_150_PROBLEMS.forEach(prob => {
  if (prob.leetcodeId) CANONICAL_BY_LEETCODE_ID.set(prob.leetcodeId, prob);
  if (prob.url) CANONICAL_BY_URL.set(prob.url.toLowerCase().replace(/\/$/, ''), prob);
  CANONICAL_BY_NORM_TITLE.set(normalizeTitle(prob.title), prob);
});

/**
 * Smart Matcher: Matches any problem input to canonical NeetCode 150 item
 */
export function matchCanonicalRoadmapProblem(input = {}) {
  const title = input.name || input.title || '';
  const url = (input.url || '').toLowerCase().replace(/\/$/, '');
  const normTitle = normalizeTitle(title);

  // 1. Preferred Match: LeetCode Problem ID (e.g., #704)
  const idMatch = title.match(/#?(\d+)/);
  if (idMatch && CANONICAL_BY_LEETCODE_ID.has(idMatch[1])) {
    return CANONICAL_BY_LEETCODE_ID.get(idMatch[1]);
  }

  // 2. Secondary Match: Canonical URL
  if (url && CANONICAL_BY_URL.has(url)) {
    return CANONICAL_BY_URL.get(url);
  }

  // 3. Fallback Match: Exact Normalized Title
  if (normTitle && CANONICAL_BY_NORM_TITLE.has(normTitle)) {
    return CANONICAL_BY_NORM_TITLE.get(normTitle);
  }

  return null;
}

/**
 * Evaluates roadmap status taking separate UserProblemProgress state into account.
 * UserProblemProgress schema per canonical problem:
 * { status: 'solved' | 'unsolved' | 'unknown', source, sourceType, lastUpdated }
 */
export function evaluateNeetCodeRoadmapsWithUserProgress(roadmapProgressState = {}, solvedProblems = []) {
  // Pre-populate matches from solved indexed problems
  const matchedFromSolved = new Map();
  solvedProblems.forEach(p => {
    const matched = matchCanonicalRoadmapProblem(p);
    if (matched) {
      matchedFromSolved.set(matched.id, {
        status: 'solved',
        source: p.sourcePlatform || p.platform || 'LeetCode Match',
        sourceType: p.syncMethod || 'Matched from LeetCode',
        lastUpdated: p.dateSolved || new Date().toISOString().slice(0, 10),
      });
    }
  });

  let neetcode150Solved = 0;
  let neetcode150Unsolved = 0;
  let neetcode150Unknown = 0;

  let blind75Solved = 0;
  let blind75Unsolved = 0;
  let blind75Unknown = 0;

  const categoryStats = {};
  NEETCODE_ROADMAP_CATEGORIES.forEach(cat => {
    categoryStats[cat] = { total: 0, solved: 0, unsolved: 0, unknown: 0 };
  });

  const processedProblems = NEETCODE_150_PROBLEMS.map(item => {
    // Priority: Explicit User Progress state -> Matched from Solved -> Default 'unknown'
    const storedState = roadmapProgressState[item.id];
    const inferredState = matchedFromSolved.get(item.id);

    let status = 'unknown';
    let source = 'Devoraq Index';
    let sourceType = 'Unknown';

    if (storedState && storedState.status) {
      status = storedState.status;
      source = storedState.source || 'Manual Selection';
      sourceType = storedState.sourceType || 'User Action';
    } else if (inferredState) {
      status = 'solved';
      source = inferredState.source;
      sourceType = inferredState.sourceType;
    }

    // Update Category Statistics
    if (categoryStats[item.category]) {
      categoryStats[item.category].total += 1;
      if (status === 'solved') categoryStats[item.category].solved += 1;
      else if (status === 'unsolved') categoryStats[item.category].unsolved += 1;
      else categoryStats[item.category].unknown += 1;
    }

    // Update Overall Totals
    if (status === 'solved') {
      neetcode150Solved += 1;
      if (item.inBlind75) blind75Solved += 1;
    } else if (status === 'unsolved') {
      neetcode150Unsolved += 1;
      if (item.inBlind75) blind75Unsolved += 1;
    } else {
      neetcode150Unknown += 1;
      if (item.inBlind75) blind75Unknown += 1;
    }

    return {
      ...item,
      status, // 'solved' | 'unsolved' | 'unknown'
      source,
      sourceType,
    };
  });

  const neetcode150Total = 150;
  const blind75Total = 75;

  return {
    neetcode150: {
      solved: neetcode150Solved,
      unsolved: neetcode150Unsolved,
      unknown: neetcode150Unknown,
      total: neetcode150Total,
      percentage: Math.min(100, Math.round((neetcode150Solved / neetcode150Total) * 100)),
    },
    blind75: {
      solved: blind75Solved,
      unsolved: blind75Unsolved,
      unknown: blind75Unknown,
      total: blind75Total,
      percentage: Math.min(100, Math.round((blind75Solved / blind75Total) * 100)),
    },
    categoryStats,
    problems: processedProblems,
  };
}

/**
 * Text/URL List Parser for Bulk Import
 */
export function parsePastedProblemsList(rawText = '') {
  if (!rawText || !rawText.trim()) return { matched: [], unmatched: [], preview: { matchedCount: 0, unmatchedCount: 0 } };

  const lines = rawText.split('\n').map(l => l.trim()).filter(Boolean);
  const matched = [];
  const unmatched = [];

  lines.forEach(line => {
    const matchedCanonical = matchCanonicalRoadmapProblem({ name: line, url: line });
    if (matchedCanonical) {
      matched.push(matchedCanonical);
    } else {
      unmatched.push(line);
    }
  });

  return {
    matched,
    unmatched,
    preview: {
      matchedCount: matched.length,
      unmatchedCount: unmatched.length,
    }
  };
}
