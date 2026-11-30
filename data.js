// Transcribed from the group's uploaded 40-page Minecraft Lovers report.
// Q2 screenshot on report p.27 shows 20 visible rows; these are NOT a complete export of Trade.
// Q4 list spans pp.14–15 and contains all 29 reported players.
window.BLOCKHAVEN_REPORT = {
  q2: [
    ['BlockBaron',24],['CaveCrafter',21],['EnchantedElla',21],['CraftKing',20],
    ['RedstoneRex',19],['MineMaster',18],['DiamondDuke',15],['CloudCrafter',14],
    ['CreeperCarl',14],['OakBuilder',14],['RiverRider',13],['CobbleCasey',12],
    ['MossyMia',12],['BeeBuddy',10],['DirtDigger',10],['NewbieNora',10],
    ['PixelPanda',10],['StoneSam',10],['TorchTina',10],['IronWolf',9]
  ].map(([name, trades]) => ({name, trades})),
  q4: [
    ['BlockBaron',34211],['CaveCrafter',32191],['EnchantedElla',31808],
    ['DiamondDuke',31380],['MineMaster',24247],['CraftKing',23013],
    ['IronWolf',19337],['RedstoneRex',18841],['MossyMia',7791],
    ['PixelPanda',7157],['DirtDigger',6652],['CobbleCasey',5293],
    ['TorchTina',5120],['Exclude_MaxLimitFive',5000],['Exclude_TwoPlots',5000],
    ['first_player',5000],['Include_ThreePlots',5000],['random_player',5000],
    ['randomz_player',5000],['CreeperCarl',4475],['BeeBuddy',2994],
    ['RiverRider',2258],['NewbieNora',2196],['CloudCrafter',2046],
    ['OakBuilder',1563],['ExactFour_Test',1000],['MaxLimit_Test',1000],
    ['UnderLimit_Test',1000],['StoneSam',594]
  ].map(([name, coins]) => ({name, coins})),
  sql: {
    q2: `WITH PlayerTrades AS (\n    SELECT BuyerID AS PlayerID, TradeID\n    FROM Trade\n    WHERE Status = 'Completed'\n    UNION ALL\n    SELECT SellerID AS PlayerID, TradeID\n    FROM Trade\n    WHERE Status = 'Completed'\n)\nSELECT p.PlayerID, p.Username,\n       COUNT(pt.TradeID) AS TotalTrades,\n       RANK() OVER (\n           ORDER BY COUNT(pt.TradeID) DESC\n       ) AS TraderRank\nFROM Player p\nLEFT JOIN PlayerTrades pt\n    ON p.PlayerID = pt.PlayerID\nGROUP BY p.PlayerID, p.Username\nORDER BY TotalTrades DESC, p.Username ASC;`,
    q4: `SELECT\n    PlayerID,\n    Username,\n    CoinBalance,\n    RANK() OVER (\n        ORDER BY CoinBalance DESC\n    ) AS CoinRank\nFROM Player\nORDER BY CoinBalance DESC, Username ASC;`
  },
  steps: {
    q2: [
      ['WITH PlayerTrades', 'Creates a temporary named result for the rest of this query. It is called a common table expression, or CTE.'],
      ['BuyerID and SellerID', 'The two sides of a completed trade each represent one participating player.'],
      ['UNION ALL', 'Stacks buyer rows and seller rows together, keeping both participants in each trade.'],
      ["WHERE Status = 'Completed'", 'Excludes incomplete trades from the participation counts.'],
      ['LEFT JOIN', 'Matches participation records to Player, preserving players even when no trade matches.'],
      ['COUNT and GROUP BY', 'Count the completed trade participations for each player.'],
      ['RANK()', 'Assign the same rank to tied totals; later ranks can skip numbers.'],
      ['ORDER BY', 'Show the largest completed-trade totals first, using username to order ties.']
    ],
    q4: [
      ['SELECT', 'Choose the player ID, username, balance, and computed rank to display.'],
      ['FROM Player', 'The current coin balance is already stored in the Player table.'],
      ['RANK()', 'Give each player a rank based on coin balance. Tied balances receive the same rank.'],
      ['ORDER BY CoinBalance DESC', 'Put the highest balances first. DESC means descending.'],
      ['Username ASC', 'For equal balances, list names alphabetically without changing their rank.'],
      ['MAX(CoinBalance)', 'An independent check: the largest stored balance is 34,211, the same as the first result.']
    ]
  }
};
