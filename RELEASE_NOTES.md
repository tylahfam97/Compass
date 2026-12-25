# Created by @tylahfam97 
# Check us out at https://privatecompass.app
# Hello! Another release just dropped 🧭 

## Compass 1.3.30 — Month's End 🧭

Everything since 1.3.29. A detected recurring charge dated the 29th, 30th or 31st keeps its own day after it posts on the last day of a shorter month, so rent on the 31st that posted on February 28 is projected on March 31 and April 30 instead of the 28th of each month. The two-month cutoff that treats a detected charge as cancelled no longer lands on the wrong day at the end of some months (#154).

### Detected charges dated the 29th to 31st (#154)
- The day of a detected charge was taken from its newest posting. A bill dated the 31st posts on February 28, so after that posting Compass took it as a bill on the 28th: rent on the 31st was projected on March 28 and April 28 instead of March 31 and April 30. From March 29 the March rent was no longer in the rest of March at all, until its next posting was imported. A bill dated the 31st was also one day early after any 30-day month, and a bill dated the 29th or 30th could be one or two days early after February.
- This affected the Plan forecast and the planned figures built from detected charges. With detected bills included in Plan, it also affected the Insights cards that read the next 14 days of bills: bills due in the next 7 days, a coming shortfall, and the amount per day until payday. The subscriptions lists on Insights and Reports and the new recurring charge card showed "28th of the month".
- When the newest posting is on the last day of its month, the latest day of the month seen in the charge's run of months is now taken as its day. The rent above is projected on March 31 and April 30, stays in the rest of March until the 31st, and the lists show "31st of the month".
- Confirming a detected bill as a scheduled bill in Plan saves the day it is projected on. For the rent above that was the 28th; it is now the 31st.
- Only detected charges change. Bills you scheduled yourself in Plan were already placed on the day set for them.

### When a detected charge counts as cancelled (#154)
- A detected charge not seen for two months is treated as cancelled and leaves the subscriptions lists and the forecast. The cutoff was today's date with two taken from the month, and when that month was too short for the day, it ran into the month after it. For example, on April 30, 2027 the cutoff would have been March 2 ("February 30"), so a charge last seen on March 1 would have disappeared for that one day and been back on May 1. On January 31 and August 31 the cutoff was one day late, so a charge last seen on November 30 or June 30 was dropped one day early. Outside leap years, a charge last seen on February 28 was dropped on April 29 instead of May 1; in a leap year, one last seen on February 29 was dropped on April 30 instead of May 1. The cutoff is now the same day two months earlier, or the last day of that month when it is shorter: February 28 on April 30, or February 29 in a leap year.
- Detected charges are read from the last 12 months, starting on the 1st of a month. On February 29 that start came out as March 1 of the year before instead of February 1. It is now February 1.

### Tests and limits
- On the 1.3.29 sources, 16 of the 21 new tests fail and the 5 that check what already worked pass; with the fixes all 21 pass. One of them checks every bill day from the 1st to the 31st with the newest posting in each month of 2027 and 2028. The unit tests pass (664 in 46 files) and the web front end builds. The three changed or new test files also pass with the clock set to New York and to Auckland.
- If the newest posting is on the last day of its month and an earlier posting in the same run of months came late in a longer month, the projected day can be up to 3 days late until the next posting is imported. A bill confirmed as a scheduled bill while it shows that day keeps it until you edit the day in Plan.
- A shortfall warning dismissed on Insights is remembered by the date of the bill behind it, so one tied to a detected bill whose day changes can come back once.
- A charge billed on an "Nth weekday" pattern, such as the 3rd Thursday, is still projected from its newest posting's day.
- A bill confirmed from a detected charge while it was projected on the earlier day keeps that day. This release does not change saved bills; the day can be edited in Plan.
- All test charges and dates are made up, and no real statement was involved.
- Windows WebView2 and macOS WKWebView were not exercised.

## Compass 1.3.29 — True Count 🧭

Everything since 1.3.28. The pay cycle card on the Dashboard no longer calls a month with two paydays a three-paycheck month after a payday was paid a day or more off its usual date. The "Possible duplicates found" step of an import now takes statement rows and manual entries in date order, so a statement listed newest first no longer gets crossed pairs, and the balance check on PDF statements reads a minus printed after a balance (#153).

### This pay cycle (#153)
- With an every-two-weeks rhythm read from your deposits, the pay cycle card on the Dashboard counted the month's paydays as the deposits in the month, plus dates from the rhythm: forward from the next payday and back from the last one. When a payday due in the month was paid a day or more off its usual date, the dates counted back from the last payday no longer lined up with the paydays on record, and one of them was counted as an extra payday. The card then said "A three-paycheck month." and "Three paydays land this month, one more than your bills expect." in a month with two paydays. For example, Friday, December 25, 2026 and Friday, January 1, 2027 are holidays: pay that came on Thursday, December 24 could bring up the note for December, and pay for January 1 that came on December 31 could bring it up for January after the January 15 deposit. Dates from the rhythm now count only before the first or after the last payday on record; between those, the paydays on record are the count. A month with three paydays still gets the note when they are on record or fall after the last payday on record.

### Import (#153)
- When you import a statement into an account that has transactions you entered by hand, the "Possible duplicates found" step pairs a statement row with a manual entry of the same amount, a date within 3 days and a similar description. Each row took the first such entry in the order the rows and the entries happened to come, and the step did not put either in date order. So with a statement listed newest first and two such entries a few days apart, such as two purchases of the same amount at one store, the pairs could come out crossed: the March 12 row with the March 10 entry and the March 10 row with the March 12 entry. "Keep the imported one" on one of the two rows then removed the entry from the other date. Rows and manual entries are now both taken in date order, earliest first, which is what the step already did when both came in date order. As before, each manual entry is paired with one row at most, every pair starts on "Keep both (not a duplicate)", and a manual entry is removed only when you pick "Keep the imported one".
- The balance check on PDF statements compares the rows found with the change between the statement's previous and new balance, and warns "The N rows found add up to $X, but the statement's balance changed by $Y ..." when they differ. A balance printed with a minus after the number, such as 50.00-, was read as positive. A minus or parentheses before the number were already read. On a statement whose rows do add up, such a balance could bring up the warning, and the import then did not take the starting sign of the amounts from the balances: a card import took it from whether most amounts are positive, and other imports kept the amounts as printed. With a minus after both balances, the import started with the sign of every amount reversed. A minus right after a balance is now read like a minus before it.

### Tests and limits
- Each fix has new unit tests. On the 1.3.28 sources, 9 of the 14 new tests fail and the 5 that check what already worked pass; with the fixes all 14 pass. The unit tests pass (643 in 45 files) and the web front end builds. The three changed test files also pass with the clock set to New York and to Auckland.
- The duplicates step pairs a row with the earliest matching manual entry, which is not always the one nearest in date: a lone March 12 row is paired with a matching March 10 entry rather than a March 12 one.
- No real statement with a minus after its previous or new balance has been seen. The rows reader already read this form on amounts. A minus after a balance is read only when it touches the number, as in 50.00-.
- A balance printed with CR or DR after it is still read as if the marker were not there, so a card statement whose new balance is a credit printed as 50.00 CR can still bring up the warning. CR is not read because a card prints it on a credit and some banks print it on every balance above zero.
- The "Current balance" field on a card import still stores a card balance as owed, so a credit balance entered there is stored as an amount owed, as before.
- All test statements, deposits and entries are made up.
- Windows WebView2 and macOS WKWebView were not exercised.

## Compass 1.3.28 — Squared Away 🧭

Everything since 1.3.27. On the Chart, a card row filed under Transfers is no longer counted as spending, and a category, scheduled bill or recurring charge of your own named "Other" stays apart from the bar that holds the remaining ones. Debt payoff plans no longer pass on part of a final minimum payment twice, no longer read as never paying off when half a cent is left, and name the right payoff month at the end of a month. An E*TRADE security transfer is no longer imported as income or tax, a money cell that holds words is read as unknown rather than $0, and a Wells Fargo Advisors holding whose name starts with "Total" is no longer dropped (#152).

### Chart (#152)
- A card row filed under Transfers that took money off the card, such as a cash advance or a balance transfer, was drawn as a purchase category named "Transfers" in the "On the card" column, and its amount was added to "Spent". On checking, such a row already went to "Transfers out" (or to the account it moved to) and was not counted, and the app's other spending totals leave Transfers out as well. A card row filed under Transfers now goes to a "Transfers out" box under that card and is not counted in "Spent". When the money landed in a checking account, the checking side shows it coming from the card, as before.
- The map keeps the largest categories, scheduled bills and recurring charges and gathers the rest into one bar each: "Other spending", "Other purchases" under a card, "Other scheduled bills" and "Other recurring charges". When one of your own categories, scheduled bills or recurring charges was named "Other" and there were more of them than the map shows, that bar and yours were taken for one. If yours was among those kept, the remaining ones were added into your "Other" and the bar for them did not appear. If yours was among those gathered up, that bar and the ribbons into it were missing, while "Spent" still counted the money. Your "Other" and the bar for the remaining ones are now kept apart.

### Debt payoff plans (#152)
- Each month a plan pays every minimum, then puts the extra amount and the minimums of debts already paid off toward one debt at a time. In the month a debt's own minimum paid it off, its whole minimum was also passed on to the next debt, although part or all of it had just gone to the debt that was paid off. A plan with more than one debt could finish up to a month too early and show a little too little interest. Now only the part of that minimum the debt did not need is passed on that month, and the whole minimum from the next month. This changes the months, "Debt-free by", "Total interest paid", the payoff timeline and "vs. Stay the Course" in the debt payoff window, and the dates, interest and "You'd save" under "Put your spare money to work" on Plan.
- When a month's payment left half a cent or less on a debt (interest can work out to a fraction of a cent), that debt was not marked paid off that month. If it was the last debt left, the plan stopped there and read "Won't pay off" in the debt payoff window, with "at this pace" in place of a "Debt-free by" date, and "Never" on Plan. If other debts were left, its payoff showed a month late. Half a cent or less now counts as paid off. This was rare.
- On the 29th, 30th or 31st, the payoff month was counted on from today's date, so a payoff landing in a month with fewer days rolled into the month after it: on January 31, a payoff one month away read "Mar" instead of "Feb". The month is now counted from the 1st. This applied to "Debt-free by" in the debt payoff window and to the payoff dates under "Minimums only" and "Redirecting that margin" on Plan.

### Investments (#152)
- An E*TRADE statement row for shares moved into or out of the account ("Transfer into Account" or "Transfer out of Account") was classed by the words in the security's name, so a fund with "Dividend" in its name was imported as a dividend for the value moved, and likewise "Interest" as interest and "Tax" as tax. That value counted in "Dividends Received", "Interest Received" or "Fees & Tax" on the Income & Gains tab of Investments, and a dividend or interest row also counted in "Income Received by Month" and in "... in investment income received this year" on Insights. These rows are now imported as transfers, whatever the security is called.
- A cost basis, market value, price, dividend per share or estimated annual income cell that held words instead of a number, such as "Unavailable", was read as $0, so a holding with a cost basis whose market value cell held words could read as a total loss. A cell with no digit in it is now read as unknown, like a blank cell or a dash.
- In a Wells Fargo Advisors holdings file, a row whose first cell starts with the word "Total" ended its section. A holding whose name starts with "Total", such as a fund named "Total Return ...", was dropped together with every holding after it in that section, so the portfolio value for that import read low. A row starting with "Total" now ends the section only when it has no symbol, as the section subtotal rows do.

### Tests and limits
- Each fix has new unit tests for its logic, written before the fix. Before the fixes, 17 of the 20 new tests failed and the 3 that check what already worked passed; with the fixes all 20 pass. Two lines of an existing Chart test that name the internal ids of the "Other deposits" and "Other spending" bars were changed to the new ids. The unit tests pass (629 in 45 files) and the web front end builds.
- On the Chart, only card rows filed under Transfers move. A cash advance filed under another category still counts as a purchase in that category, as it does in the app's other spending totals. A card with such a row now has a "Transfers out" box under it.
- The "Other" change on the Chart makes no difference unless one of your categories, scheduled bills or recurring charges is named "Other" and there are more of them than the map shows.
- A debt payoff plan with more than one debt can now read up to a month later, with a little more interest, than in 1.3.27, because part of a final minimum payment was counted twice. For example, a $3,000 card at 22% APR with a $60 minimum and an $8,000 loan at 7% APR with a $250 minimum, paying only the minimums, now take 46 months instead of 45, with $24.95 more interest; with $200 a month on top, the plan still takes 24 months and the interest rises by $1.29. Apart from the date fix, a plan with a single debt changes only in the half-cent case.
- The investment changes apply to files imported from now on. Activity already imported keeps the type it was given: importing the same statement again skips activity rows that are already on file. Undo on that import under Import History on the Import page removes what it added, and importing the statement again then reads its rows anew. Importing a holdings file again for an account and date that already have positions asks first, and "Replace that snapshot" stores the holdings as now read.
- A money cell holding words has not been seen in a real export. The change applies to holdings read through a column header (Wells Fargo Advisors, Fidelity and Thrivent files, and E*TRADE holdings tables with a column header) and to columns chosen with "Fix columns".
- Windows WebView2 and macOS WKWebView were not exercised.

## Compass 1.3.27 — Told Apart 🧭

Everything since 1.3.26. Merchants billed through PayPal, Google and similar payment services are told apart, the month recap counts spending with no category, the payday insight counts a paycheck from the last days of the month before, an investment lot with no value on file no longer reads as a total loss, Trends keeps a category of your own named "Other" apart from the remaining categories, and a paid-off card that is used again no longer shows paydown levels (#151).

### Merchants billed through a payment service (#151)
- A bank description where a payment service name longer than four letters is followed by a star and the merchant's name, as PayPal and Google charges are often written (PAYPAL *NAME, GOOGLE *NAME), lost the first word after the star. A one-word merchant name was dropped entirely, so those lines were grouped under the payment service alone and every such merchant billed through the same service counted as one merchant.
- "Review categories before importing (optional)" put them in one group, so a category set for the group applied to all of them.
- "Annual charge coming up" on Insights did not announce a yearly charge billed through PayPal when the PayPal charges of $20 or more from all merchants together fell in four or more different months of the past year, because the combined group looked monthly.
- The "identical charges" insight could pair two charges from different merchants billed through PayPal on the same day, for the same amount, on the same account.
- "Top merchants this month" and the "times in 30 days" insight on Insights, and the Merchant view of the Report builder on Reports, added them together as one merchant.
- The text after the star is now kept as part of the merchant when it has no digit in it, so two merchants billed through PayPal are two merchants. Text after a star that has a digit in it is still read as an order or reference code and dropped, as before, so a line ending in a code such as *1A52U9IQ3 still groups with the merchant's other lines.

### Month recap (#151)
- The month-in-review recap shown when a new month starts left spending with no category on file out of its "Most went to" line, even when that was the largest group, while its own spending total included it. It now names Uncategorized when that spending is the largest.

### Payday insight on Insights (#151)
- "...% of your flexible spending happens within three days of payday" only looked at paychecks dated in the month itself. Spending on the first days of a month after a paycheck in the last three days of the month before counted as outside the window, so for people paid at the end of the month the figure could read low, or the insight could be left out. That paycheck's window now covers the first days of the next month too.

### Investments (#151)
- A lot whose latest statement row had no market value, such as a crypto wallet row with units but no price, was counted as worth $0. When the lot had a cost basis, or an earlier statement with a value and units to compare against, it read as a total loss and pulled down the portfolio return on Insights ("Portfolio down ...") and the Investment health score. A lot with no value on file is now left out of the return until a statement gives it a value. A $0 value that a statement does report still counts as a loss.

### Trends (#151)
- In "Where it went" on Trends, the readout beside the section title skipped any category named "Other", so when a category of your own named "Other" was the largest, it named the second-largest one instead. It now names the largest category, whatever its name.
- When your own "Other" was among the six largest and more than six categories had spending, it shared its name with the bar that holds the remaining categories: there were two "Other" bars, picking one highlighted both, and the month-by-month amounts for your "Other" included the remaining categories. When one of your categories is named "Other", the bar for the remaining categories is now called "Other categories".

### Debt milestones on Insights (#151)
- After a card showed "Debt paid off", carrying a balance on it again measured the new balance against the card's first known balance, so a small new balance could show "75% paid down". A debt that has shown "Debt paid off" now gets no paydown levels after that. This replaces the limit listed for 1.3.26.

### Tests and limits
- Each fix has new unit tests for its logic, written before the fix. The one-line change to the Trends readout is covered by type checking and review, not by a unit test. Before the fixes, 10 of the 12 new tests failed and the 2 that check what already worked passed; with the fixes all 12 pass. The unit tests pass (609 in 45 files) and the web front end builds.
- Merchant grouping changes only for descriptions with a star that is not part of a short tag of two to four letters at the start (such as SQ * or TST*), and only when the text after the star has no digit. A merchant name with a digit after the star is still read as a code and grouped under the payment service. A reference code made only of letters is now read as a name, so that line is grouped on its own. Every place that groups transactions by merchant uses the same key, so the other merchant lists change the same way.
- Insights you dismissed for the old combined PayPal or Google group (an annual charge, identical charges or a merchant seen many times in 30 days) can appear once more under the separate merchants. Categories chosen during past imports are not changed.
- The month recap ranks spending with no category on file and spending in the Uncategorized category as two groups, both shown as Uncategorized.
- A lot with no value on file is left out of the portfolio return rather than guessed. A holding without a cost basis is left out entirely when any of its latest rows has no value.
- A card that has shown "Debt paid off" gets no further paydown levels, even while a new balance on it is paid down.
- Windows WebView2 and macOS WKWebView were not exercised.

## Compass 1.3.26 — Counted Once 🧭

Everything since 1.3.25. The month recap and Suggest budgets no longer treat Transfers or Excluded as spending, debt milestones on Insights are shown once, a detected recurring charge is no longer hidden by an income rule with the same name or projected twice on the day it posts, and the missed-bill insight only judges a bill by the account it is bound to (#150).

### Month recap and budgets (#150)
- The month-in-review recap shown when a new month starts could say "Most went to Transfers", for example after a credit card payment, while its own spending total left transfers out. It now names the largest spending category and leaves out Transfers and Excluded, as the total does. A month whose only money out is transfers shows no "Most went to" line.
- "Suggest budgets from my spending" on the Budgets page could create a budget for Transfers or Excluded when they were among the six largest outflows. That budget always read $0 spent, because the Budgets page leaves those categories out of its totals. Suggestions now leave them out.
- In the recap's count of budgets held, a budget on Transfers or Excluded now reads $0 spent, as it does on the Budgets page.

### Debt milestones on Insights (#150)
- A debt at 80% paid down showed "75% paid down" on one visit to Insights, "50% paid down" on the next and "25% paid down" on the one after, with no change in the balance. Each level now shows once, and showing a level also retires the levels below it.
- A paid-off debt showed "Debt paid off" and then the same countdown from 75% on later visits. It now shows "Debt paid off" once, and no paydown level while the balance stays at zero.
- A card whose balance history never showed an amount owed, such as a new or unused card at $0, got the full-screen "Debt paid off" moment. It no longer does. If that card later carries a balance and pays it off, it gets the moment then.

### Plan and forecast (#150)
- A detected recurring charge disappeared from Plan, the forecast and planned payments when you had an income rule with the same payee name, or a similar name and a similar amount. Only a bill rule now stands in for a detected charge.
- On the day a detected monthly charge posted and was imported, the forecast took it off the balance a second time that day, because the posted charge is already in the starting balance. A detected charge is now projected from the day after it was last seen. A detected bill scheduled from Plan starts on that day too.

### Missed bills on Insights (#150)
- A bill bound to an account showed "scheduled for ... has not posted" every cycle when Compass could not see that account's transactions: an account excluded from insights, a loan account, or an account with nothing imported. A bill bound to an account is now judged only by that account's own newest imported date, and is not reported when Compass has no rows for it from the last 120 days. That includes an account hidden from the Dashboard, which was judged by the profile-wide newest date before. Bills not bound to an account are checked as before.

### Dependencies (#150)
- The cookie crate in the Rust lockfile moves from 0.18.1 to 0.18.3. The advisory behind it concerns the crate's private-cookie feature, which Compass's dependencies do not enable, so the advisory did not apply to Compass.
- react-router and react-router-dom in the npm lockfile move from 7.18.3 to 7.18.7, and their dependency set-cookie-parser from 2.7.2 to 2.7.3. The advisories fixed since 7.18.3 concern the framework and server-rendering modes, which Compass does not use: it runs the plain browser router inside the app window. No route or screen changes.

### Tests and limits
- Each fix has new unit tests for its logic, written before the fix. The two one-line connections on the Insights side (the per-account dates passed to the missed-bill check and the ever-owed flag passed to the milestones) are covered by type checking and review, not by a unit test. Before the fixes, 14 of the 22 new tests failed and the 8 that check what already worked passed; with the fixes all 22 pass. The unit tests pass (597 in 45 files) and the web front end builds.
- Budgets already created for Transfers or Excluded by Suggest budgets are not removed. Delete them on the Budgets page if you do not want them.
- Milestone banners already shown are not shown again or withdrawn. A debt that showed 75% under an earlier version but not yet 50% or 25% does not show those now at the same balance.
- A card that is used again after it was paid off can still show a paydown level for the new balance, measured against its first known balance. That was so before this version and is not changed here.
- Whether a card ever owed is read from the balance history Compass has. A card whose first imported balance is already $0 does not get the paid-off moment for a balance paid before that.
- The forecast change only affects the day a detected charge posts. From the next day the forecast is as before.
- Bills bound to an account excluded from insights, a loan account or an account with no transactions in the last 120 days are no longer checked for missed payments.
- The Rust lockfile change was not compiled on the build host; the pull request's Rust check is the first to compile it. Windows WebView2 and macOS WKWebView were not exercised.

## Compass 1.3.25 — As Written 🧭

Everything since 1.3.24. Imports now read a minus sign written after a currency symbol, keep the date a timestamp was written with, and read dotted dates day first. A $0 cost basis no longer inflates a holding's return, the three-paycheck note is now tied to an every-two-weeks rhythm, a savings rate streak counts finished months, and the app's database read command refuses statements that would write (#149).

### Imports (#149)
- An amount with the minus sign after the currency symbol or code, such as $-5.00, USD -12.34 or EUR -12,34, was imported as money coming in. It is now read as money going out. Amounts written -$5.00, (5.00), 5.00- or 5.00 DR read as before.
- A date written as a timestamp with a time zone or offset, such as 2026-01-05T00:00:00Z or 2026-01-05T23:30:00-05:00, could be imported as the day before or the day after, depending on your computer's time zone. Compass now keeps the date written in the cell. Timestamps with fractions of a second are read the same way.
- Dates written with dots, such as 25.12.2026 or 5.1.26, are read day first, the way German, Swiss and Austrian exports write them. Before, a dotted date with a day above 12 could be skipped, and 05.01.2026 could be read as May 1 instead of January 5. A dotted date that only works month first, such as 12.25.2026, is still read as December 25. Dates with slashes or dashes are read as before, so 05/01/2026 is still May 1.
- Investment imports use the same date and amount reader, so they read these cells the same way.

### Investments (#149)
- A lot reported with a $0 cost basis was counted as a lot that cost nothing, so its whole value was set against the other lots' cost. A holding with one lot bought for $800 and now worth $1,000, plus a $5,000 lot reported at $0 cost, showed +650% where +25% is right. A $0 cost basis now counts as unknown in the ROI column of the Investments page and in Top performers on Insights, as it already did in the portfolio totals and return figures.
- A holding whose only cost basis is $0 shows no ROI, as before.

### This pay cycle (#149)
- The pay cycle card on the Dashboard said "A three-paycheck month" to people paid twice a month, on the 1st and 15th for example, and to people paid every week. It now keeps the note for pay that arrives every two weeks. Twice-monthly pay is told apart by the 16 to 18 day gap it leaves across a month end, and weekly pay by its seven-day rhythm.

### Goals (#149)
- A savings rate habit goal counted the month in progress, so its streak read 0 for much of every month, until enough income came in. The streak now counts finished months only, as the budget streak goal already does.

### Database guard (#149)
- The app's database read command checked how a statement starts and refused ; and --, so a single statement that starts like a read but writes could get through. It now asks SQLite whether the prepared statement only reads, and refuses it before it runs if not. Only script already running inside the app window can send such a statement. Compass's own reads only read and are not affected.

### Tests and limits
- Each change has new unit tests, written before the fix. Before the fixes, 11 of the 14 new tests failed and the 3 that check what already worked passed; with the fixes all 14 pass. The time zone tests were also run with the clock set to New York, where 2026-01-05T00:00:00Z had been read as January 4. The unit tests pass (575 in 43 files) and the web front end builds.
- Dotted dates are always read day first. A file that writes month-first dates with dots is now read the other way, except where the day is above 12.
- Amounts and dates already imported are not changed. To correct a statement imported before this release, undo it in Import History and import it again.
- The three-paycheck note is decided from the gaps between known paydays. Someone paid every two weeks whose payday moved by two days or more does not see the note while that payday is in the 200 days of history the card reads. Twice-monthly pay with only a few months of history, moved off weekends, can still be read as every two weeks in an occasional month.
- A savings rate streak now counts finished months only, so it no longer moves during the month.
- The read-only check changes nothing for normal use. The Rust change was not compiled on the build host; the pull request's Rust check is the first to compile it and the first to run its tests against SQLCipher. The same check and tests were run in a separate test project against plain SQLite 3.45.0: the four writing statements were refused, and with the check removed they ran and changed the test table.
- Windows WebView2 and macOS WKWebView were not exercised.
- One browser test of the Reports page failed whenever it ran on the 1st of a month, because the test's sample data puts every row on that day and three rows then matched where the test expected one. The test now opens the first matching row. No app code changed for this.

## Compass 1.3.24 — Plain Text 🧭

Everything since 1.3.23. The Transactions CSV export now writes descriptions, categories and notes so spreadsheet apps treat them as text, backup files are named with your local date, and the TLS library under the in-app updater takes a patch release (#148).

### CSV export (#148)
- In an exported CSV file, a description, category or note that begins with =, +, - or @, or with a tab or carriage return, now starts with an apostrophe ('). Excel, LibreOffice Calc and Google Sheets can read text that starts this way as a formula, so a payee name or transfer memo from an imported statement could show an error or run as a formula when the exported file was opened.
- Date, Amount and Balance are written as before, so negative amounts stay numbers. The columns, their order, the number format and the quoting are unchanged.

### Backups (#148)
- Backup files are named with your local calendar date. They used the UTC date, so a backup made in the evening in the Americas could be named with the next day's date.

### Updater connection (#148)
- rustls, the TLS library under the in-app updater's HTTPS connections, moves from 0.23.41 to 0.23.46, and its certificate checker rustls-webpki from 0.103.13 to 0.103.17. This closes four published advisories against 0.23.41.
- One of them applies to Compass: TLS 1.3 handshake messages could be accepted at the wrong encryption level. The other three need Brotli certificate compression, post-quantum key exchange or a session store that logs, none of which this build uses.
- Update files are still checked against Compass's update signature before they are installed, as before.

### Website (#147)
- The website's focus rings and text contrast were polished in #147. That change is already live and changed no app code.
- The home page's version fields are set to 1.3.24, matching the app manifests.

### Tests and limits
- The CSV export text now comes from one function with its own unit test, written first. Before the apostrophe rule was added, the test's 7 formula-start cases failed and its 3 unchanged-output cases passed; with the rule all 10 pass. The unit tests pass (561 in 43 files) and the app builds.
- The apostrophe is part of the exported text: it can show in the spreadsheet cell, and it stays in the text if the file is imported back into Compass.
- The backup name change has no test of its own; it uses the local-date helper the rest of the app already uses and tests.
- This release changes no Rust source. The Rust lock file update was checked to resolve but was not compiled on the build host; the pull request's Rust check is the first to compile it.
- Windows WebView2 and macOS WKWebView were not exercised.

## Compass 1.3.23 — Clean Sheet 🧭

Everything since 1.3.22. The spreadsheet reader behind Excel imports is updated to a release that fixes two published security advisories, and the build and test tools take their patch releases (#145).

### Spreadsheet imports (#145)
- The reader Compass uses for Excel statement and brokerage workbook imports (.xlsx and .xls) moves from SheetJS 0.18.5 to SheetJS 0.20.3. This fixes two published advisories in the old reader: a crafted workbook could tamper with JavaScript's shared object prototype while it was being read, and a crafted workbook could stall the reader.
- npm's copy of the reader stopped at 0.18.5, so the 0.20.3 package from SheetJS ships inside the repository under vendor/ with its SHA-256 checksum, and builds install it from there.
- The new reader has no dependencies of its own, so the eight small packages the old one pulled in are no longer installed.

### Build and test tools (#145)
- Vite 7.3.8, Vitest 5.0.3 and source-map-js 1.2.2 take patch releases that fix published advisories in those tools. They run only while Compass is built and tested and are not part of the installed app.

### Tests and limits
- The unit tests pass (551 in 42 files, the same count as 1.3.22), the app builds, and the built bundle contains the new reader. The browser test that imports a synthetic Vanguard holdings and activity workbook through the reader passes.
- The old and new readers were compared through the calls Compass makes, on synthetic .xlsx, .xls, .xlsb and .ods workbooks written by both versions or by hand. Sheet names, text, amounts, account numbers and ordinary dates came out the same. The only differences were in unusual date cells. A time stored with fractions of a second, less than half a second before midnight, now shows as midnight of the next day; in a workbook that uses the 1904 date system the new reader shows that date four years early. Dates stored as ISO date cells in a 1904-date-system workbook now follow that date system, as the Vanguard import expects. An ISO date cell for the year 0001 now reads as 1901.
- No workbook saved by Excel itself was available on the build host, so the comparison used workbooks written by the reader's own library and by hand.
- Release publishing now keeps the GitHub release page under GitHub's 125,000-character limit by showing the newest notes and linking the full history. The first 1.3.23 publish attempt stopped at that limit before anything was released.
- This release changes no Rust source. Browser tests use a mocked native bridge and don't exercise Windows WebView2 or macOS WKWebView.

## Compass 1.3.22 — Thumbs 🧭

Everything since 1.3.21. Send feedback now has an optional Like or Dislike (#144).

### Send feedback (#144)
- Two optional buttons, Like and Dislike, sit under the reply email field. Neither is picked at first, pressing the picked one again clears it, and both work from the keyboard.
- The rating (like, dislike, or empty when neither is picked) goes with the message. The note in the dialog now lists it; nothing else was added to what is sent.
- The README's "What leaves your machine" table lists the rating.

### Website (#144)
- The privacy policy, the home page FAQ and llms.txt list the rating among what Send feedback sends. The privacy policy also says where feedback is kept and for how long.
- The home page's version fields are set to 1.3.22, matching the app manifests.

### Tests and limits
- A unit test checks that the rating is sent only as like, dislike or empty, and the browser test for Send feedback now picks, switches and clears a rating before sending.
- This release changes no Rust source. Browser tests use a mocked native bridge and don't exercise Windows WebView2 or macOS WKWebView.

## Compass 1.3.21 — In Plain Sight 🧭

Everything since 1.3.20. Crypto is now an asset class on the Investments page, and coins imported from a Ledger Live export count as Crypto without labelling each one (#143). The README now shows how to check that the file you downloaded is the one that was published, and lists every connection the app makes, with a test that fails if a new one appears (#143). On the website, Microsoft Clarity runs behind the site's privacy controls with a privacy policy and terms (#142), and one privacy notice at the bottom of each page now asks about Clarity's cookies and the visit counter together (#143).

### Investments (#143)
- Crypto joins Equity, Bond and Cash in the Asset class card and in each holding's class picker. Holdings imported as crypto (today, Ledger Live operation exports) count as Crypto unless you choose another class for them, and a class you set always wins. Funds and ETFs are still never classified for you, so a crypto ETF held at a brokerage is labelled by hand; the Crypto option is now there for it.
- The allocation total adds up every class, so no class can drop out of the percentages.
- The class picker lists Equity, Bond, Crypto and Cash in the same order as the bars. Unclassified is not offered for a coin, because clearing its label would put it straight back in Crypto.
- Nothing is stored or migrated. The Crypto default is worked out when the page is drawn, and labels you already set are untouched.
- The investment import screen now names every supported source: Wells Fargo Advisors, Vanguard, Fidelity, Thrivent, Principal, E*TRADE / Morgan Stanley and Ledger Live.
- Coinbase exports are still not imported.

### Checking Compass for yourself (#143)
- README "Verify your download": the publisher Windows shows (Chrysis Networks), how to compare a file's SHA-256 with the one GitHub lists beside it on the release page, with the PowerShell and Terminal commands, and that in-app updates are checked against the signing key built into the app before they install.
- README "What leaves your machine": the update check (GitHub, 2.5 seconds after the expanded sidebar appears, and whenever you check), the update download (only after you accept it) and Send feedback (only when you press Send), with what each one sends. The app makes no other connections.
- A unit test fails if the app's Content Security Policy, its update endpoint or the web addresses in its source gain a new destination, or if its Rust dependencies gain an HTTP client, and points to that README section. App behaviour is unchanged.

### README (#143)
- A 20-second tour of Compass plays as an animated image at the top, linked to the captioned video on the website.
- The No telemetry line now mentions feedback, Demo Mode is listed as a way to try Compass first, the Investments row names the asset classes, and the investment importer list adds Vanguard and Ledger Live.

### Website (#140, #141, #142, #143)
- The promo video became the home page hero, and the demo clips were re-recorded on 1.3.20 (#140).
- Optional visit counting with a privacy page, and download statistics that count complete installer transfers only (#141).
- Microsoft Clarity records how the site's pages are used, behind privacy controls, with a privacy policy and website terms (#142). Clarity never runs in the app.
- A correction to #142's privacy policy: the site's choice controls only Clarity's cookies on the site's own domain (_clck and _clsk). Microsoft may read or set its own cookies, such as MUID, whenever Clarity loads, including on the first page before any choice, if your browser allows third-party cookies. The policy now says so and how to prevent it (#143).
- One privacy notice now sits at the bottom of each page, with Accept and Decline. Accept turns on Clarity's cookies and the visit counter; Decline leaves both off, and Clarity keeps recording without cookies. Following a link to another page of the site before you answer counts as Accept for any choice you haven't made yet. It never replaces a saved choice, and it doesn't apply under a Global Privacy Control or Do Not Track signal, after you turned website recording off, for a choice your browser won't let the site store, or for links to the privacy policy, the terms or an installer download. Privacy settings still changes each choice on its own (#143).
- The download section notes that installers can be checked against GitHub's SHA-256, a new FAQ explains how, and the guides mention the asset classes and Vanguard workbooks (#143).
- The home page's version fields are set to 1.3.21, matching the app manifests.

### Tests and limits
- Unit tests (`npm test`, run locally; CI runs the browser suite and the Rust tests) include the new Crypto allocation test, which fails when the Crypto default is removed, and the outbound guard, which fails when a throwaway request to another host is added to the source.
- The privacy notice is checked in Playwright's Chromium and Firefox with the site served from disk under its real hostname and every Clarity and counting request intercepted: a first visit, Accept, Decline, an implied Accept through a link, privacy, terms, download and same-page links that imply nothing, saved choices, Global Privacy Control and Do Not Track, storage that can't be written, recording turned off, and the layout at 375, 600, 601 and 1366 pixels wide with the page padded so nothing ends under the notice.
- This release changes no Rust source. Browser tests use a mocked native bridge and don't exercise Windows WebView2 or macOS WKWebView.
- 1.3.20's installers were rebuilt from the same app source on 2026-11-14, when #142 was merged, so a 1.3.20 file downloaded before that day has a different SHA-256 from the one listed now, and GitHub's download counts for 1.3.20 restarted.

## Compass 1.3.20 — Second Look 🧭

Everything since 1.3.18. Compass is now source-available under the PolyForm Strict License 1.0.0 (#137), and Crypto purchases that may have funded a deposit in your crypto portfolio, but were not matched automatically, are now listed for review instead of silently staying spending (#107). Nothing is changed until you decide. On the website, the videos play in every browser again and a 20-second tour opens "See it in action" (#139). Version 1.3.19 was never released; its license change ships here.

### License (#137)
- From 1.3.20, Compass is licensed only under the PolyForm Strict License 1.0.0, in LICENSE.txt. It stays free to download and use for yourself, and the code stays public on GitHub so you can read exactly what it does with your money. The code may not be copied, modified, redistributed or reused in other software.
- Compass 1.3.18 and earlier were released under the MIT License, and those releases remain under it.
- CONTRIBUTING.md now explains how contributions are licensed: by submitting one, you confirm you wrote it and agree that Tyler Fameli may use, modify, relicense and distribute it as part of Compass under any license terms.
- The README, home page, the four guides, the import guide, llms.txt, the Reddit banners and the social preview image now say "source-available" where they said "open source", and name the PolyForm Strict License where they named MIT. Structured data points its license field at the PolyForm Strict License 1.0.0, and each FAQ answer still matches its structured data word for word.

### Crypto purchases to review (#107, #138)
- Compass already moves a Crypto purchase to Transfers when it matches a deposit in a tracked crypto portfolio to the cent, within 5 days, and no other purchase or deposit fits. Purchases that miss that rule (a few cents of fees, two equal purchases near one deposit, a purchase that was partly spent) stayed Crypto spending, and nothing pointed them out.
- The review list holds each Crypto purchase from an account that is not an investment account that has at least one deposit the transaction editor would offer for it: same profile, within 10 days, and not already linked to another purchase. The list and the editor use one shared rule, so every listed purchase has a deposit to choose when it is opened. Purchases already matched, confirmed, split or kept as spending are not listed.
- Where it appears: a notice on Transactions with the count and a Review button; the review list itself, which shows only these purchases from all dates and ignores the month, search and filters until you go back to all transactions, which returns to the month, search and filters you had; a line in the import summary after a bank or portfolio import that counts the Crypto purchases with a deposit within 10 days that were not matched automatically, with a button that opens the list (the count is the profile's current total, not only that file's); and a "Possible crypto deposit - review" label on each listed row.
- In the list, clicking a row (or its description or amount in the activity view) opens the transaction editor with its Crypto portfolio panel. There you can confirm the deposit (unequal amounts need the existing acknowledgement), split the purchase into an invested part and a spending part, or keep it as spending.
- Nothing is changed automatically. There is no amount tolerance, no re-categorizing, no new rows and no change to the matching rule; amounts stay as imported. "Keep as spending", or undoing a confirmed match or a split, removes a purchase from the list; "Allow automatic matching" in the editor brings it back. When the last purchase is handled, the page goes back to all transactions.

### Still not in this release (#107)
- Coinbase exports are not imported. Coinbase's help page on statements explains how to download one but does not document its columns (checked 2026-11-11), and no real export was available to verify a parser against.
- Wallet sends are recorded as transfers and are never assumed to be spending.

### Website (#139)
- The "See it in action" clips could fail to load on a first visit, which Firefox reports as "No video with supported format and MIME type found". The files were never the problem: the site's edge refused the clip requests with 429 Too Many Requests once a visit had made about ten requests in ten seconds. Each clip now loads again by itself after eleven seconds, up to twice.
- Each clip is offered as VP9 WebM first and H.264 MP4 second, at 1920 pixels wide instead of 2558, so it also plays in browsers without H.264 support. The three clips are 3.1 MB as WebM, down from 7 MB.
- A 20-second tour of Compass opens the section: a vertical cut on phones held upright and a widescreen cut elsewhere. It starts muted with player controls, has English captions, and is described in the page's structured data and sitemap.
- The home page's version fields (structured-data softwareVersion, hero chip and both download badges) are set to 1.3.20, matching the app manifests.

### Tests and limits
- Unit tests on a real in-memory SQLite database with the app's migrations cover the issue's example (212.23 against 212.33 listed, the exact match moved, the partly spent purchase listed, no amounts or rows changed), both import orders, a portfolio added later, repeated reconciling, two equal purchases near one deposit, confirm, undo and allow again with unequal amounts, split and undo split, keep as spending, rows outside the rule (another profile, a coin the account does not hold, a cash deposit, 11 days away, an investment account, another category, a Crypto refund), a split's Crypto spending part that stays unlisted while another deposit nearby is still free, duplicate purchases, the editor's order (closest amount, then earliest date), a row without a profile that is offered the default profile's deposits, and that every listed row has a deposit in the editor.
- A browser test saves an All time view, imports a synthetic Ledger export, follows the summary line to the review list, leaves it with Show all transactions (back on All time, with the count in the notice and the label on the row) and returns with the Review button, confirms the one-cent near miss from the editor, and checks that the purchase is Transfers with its amount unchanged and that the notice stays gone after a reload.
- The candidate lookup is limited to crypto accounts and a 10-day date range so the Transactions list stays fast (measured with 300 synthetic Crypto purchases and 10,000 portfolio rows).
- Browser tests run against a mocked native bridge with a real SQLite fixture. They do not exercise Windows WebView2 or macOS WKWebView. This release changes no Rust source; the Cargo manifest version is first compiled in the release build.
- The website videos were checked in Playwright's Firefox 155, Chromium 153 and WebKit 26.6 on Linux, at 1366 and 390 pixels wide: every clip and both promo cuts reach a playable state and advance, through WebM and, with WebM blocked, through MP4, and they recover from a simulated 429 limit. The captions track loads its nine cues. Desktop Safari, iOS and Android browsers were not tested on devices.

## Compass 1.3.18 — New Bearings 🧭

Everything since 1.3.17. Insights now opens with what changed since your last visit and adds two findings (#134). The workspace gains a Ctrl/Cmd+K palette, grouped navigation and a page readout, alongside two data-safety fixes (#133).

### Insights: what changed since your last visit (#134)
- Insights now opens with a briefing: which findings are new, which observations became action items and which action items are no longer flagged since the last day you opened the page, with the health-score change and how many more transactions are on file beside it. Reopening the page the same day keeps comparing against the earlier day. Each new finding takes you to its row in Review, by mouse or keyboard, and the top-ranked action item sits beside the list with its action.
- When nothing changed, the briefing says why (for example, no new transactions are on file) instead of filling the space. A first reading says there is nothing to compare yet.
- The briefing states what the reading is based on: the number of transactions, accounts, the date range they cover and the visit it is compared with.
- To compare visits, Compass keeps a small note per profile in local storage, outside the encrypted database. For each finding it holds only the type, the severity and a one-way hash of its identifier; per visit the health score, the transaction count and the newest transaction date. No titles, merchants, amounts or balances. Erasing a profile's data clears the note. It is not part of backups.
- New finding, a thin stretch before payday: when the checking balance covers the scheduled bills due before the next scheduled income but leaves well under your usual everyday spending per day, Insights shows the per-day figure, the bills it counted and its assumptions. It needs a balance no more than 3 days old and the same typical-spending median Plan uses, and it does not count card purchases until their payment is due. When the bills alone overdraw the account, the existing shortfall warning reports that instead.
- New finding, small purchases: for the month that just ended, flexible purchases under $10 are counted and set against that month's flexible spending. It appears only with at least 20 such purchases, $100 in total and 10% of flexible spending, and only when the data reaches back to the start of that month. Scheduled bills, recurring charges and transfers are left out.
- Motion is one sweep along the briefing's top edge and a single ping on each new finding; neither plays under reduced motion. Colour tokens, logo, login scene and Plan map are unchanged.

### Workspace navigation and reading (#133)
- Add a searchable Ctrl/Cmd+K page/action palette with keyboard selection, focus return, native text editing and modal shortcut protection.
- Group the sidebar into clusters, and show a page's label beside the collapsed icon rail as soon as the pointer or keyboard focus reaches its icon.
- Add a scroll-following page readout that mirrors the displayed figure and account scope, including settled theme colours; it is visual-only and does not duplicate screen-reader content.
- Align financial summary and account rows; render flat-balance sparklines as lines, place negative axis-label signs before the currency symbol, and match pay-cycle legend swatches to their lines. Use existing theme tokens for confirmation/status button text and native controls without replacing the colour tokens, login scene or Plan map.
- Preserve reduced-motion handling alongside route, skeleton and insight accents.

### Safer clearing and PIN entry (#133)
- Keep investment import sessions/holdings when Dashboard clears transactions; Clear all also removes empty non-investment sessions only in the active profile.
- Prevent overlapping PIN verification, preserve cooldown across Cancel/reopen, and ignore late dialog callbacks after a profile switch or close. This remains a per-launch UI guard, not database encryption.

### Website (#132, #133)
- The FAQ answer to "Does Compass connect to the internet?" now includes Send feedback, on the home page and the private budgeting guide. The home page adds an entry on what the Send feedback button sends. Visible text and structured data match, using the wording approved in #132.
- llms.txt gains a network-use section and a list of what 1.3.18 added. robots.txt now applies the /stats/ and /downloads/ exclusions to the named AI crawlers as well as everyone else. Neither promises indexing or assistant citations.
- The home page's version fields (structured-data softwareVersion, hero chip and both download badges) are set to 1.3.18, matching the app manifests.

### Tests and limits
- Insights coverage: unit tests for the comparison, same-day revisits, profile reset, scope changes, month rollover and both new findings; browser tests through the mocked SQLite bridge for the briefing, the keyboard jump to a finding, the narrow layout and both findings.
- Add browser coverage for palette/modal focus, native editing, readout theme/scope/navigation, reduced motion, bank-data clearing and queued PIN dialogs.
- Make the real-SQLite duplicate-account test bridge bind integer IDs like Rust rather than node:sqlite REAL values; production money logic is unchanged.
- Browser tests run against a mocked native bridge. They do not exercise Windows WebView2 or macOS WKWebView. This release changes no Rust source.

## Compass 1.3.17 — Send Feedback 🧭

### Send feedback from inside the app (#131)
- A new "Send feedback" button sits in the sidebar footer, just above "Report an issue". It opens a short form: your message (up to 4,000 characters) and, only if you want a reply, your email.
- The email contains exactly that: the message, the email if you typed one, your Compass version and your OS type. No financial data, account names or file contents are included, and nothing is sent until you press Send. As with any web request, the server sees your IP address; it is not put in the email.
- It goes straight to the maintainer's inbox as a plain-text email. It is not posted anywhere public, unlike a GitHub issue.
- If sending fails (offline, or too many messages in a short time), you get an error message and your text stays in the form so you can try again. A very long message in a non-Latin script can exceed the size limit before 4,000 characters; the form says so instead of sending.
- Under the hood: one form POST to privatecompass.app, which is rate-limited and size-capped. The app's content security policy adds only that one address. No account, token or secret is built into the app.

## Compass 1.3.16 — Clean Merge 🧭

### Merging duplicate accounts keeps splits counted once (#130; related to #107)
- When two same-named accounts held the same statement row and the duplicate's copy had been split into an investment part and a spending part, merging kept the primary account's full-amount copy but moved the duplicate's spending part across with it, so that money was counted twice. The merge now removes the spending part together with the discarded copy, along with that copy's split and portfolio-link records, so the deposit can be matched again.
- Splits on rows that move to the merged account are kept intact and can still be undone. The primary account's own splits and other profiles' accounts are unchanged; the primary account's copy still wins wherever both accounts held the same row.
- The cleanup runs as one all-or-nothing database step, so a failure partway through cannot leave a split half-removed.
- A real-SQLite regression covers the discarded split, a moved split that is still undoable, the primary's split and another profile's untouched account, checking amounts and totals.
- This release does not repair rows already double-counted by an earlier merge.

## Compass 1.3.15 — Vanguard import and asset allocation 🧭

### Vanguard Excel import
- Detect Vanguard's holdings and activity tables by column headers, including reordered columns and multi-account downloads.
- Preview every source account and require separate account destinations plus an explicit holdings valuation date. Use source market values for snapshots, not cost basis or realized gains.
- Preserve original activity cells locally, including signed net amount, fees, principal, accrued interest, account type and both dates. Repeated-file imports are idempotent without collapsing legitimate repeated rows.
- Keep distributions and corporate actions under review instead of inventing income, basis or lot adjustments. Warn about incomplete rows, numeric account identifiers and assumed currency/date conventions.

### Editable asset classes
- Add optional Cash, Equity and Bond labels, with equity region/size and free-text bond details. Preserve the source security type and leave unlabeled values Unclassified.
- Show a separate asset-class breakdown using the latest holdings snapshots and selected account scope. No automatic fund look-through or estimated regional exposure is added.
- Persist labels within the active profile across reloads and replacement snapshots; account/profile deletion cleans up their labels.

### Import safeguards
- Apply a multi-account snapshot replacement atomically and surface save failures. Preserve legacy import paths.
- Add synthetic XLSX, allocation, migration and browser regression coverage. No private brokerage workbook or financial records are included.

Implementation PR: #128.

## Compass 1.3.14 — Fresh Count 🧭

A small maintenance release: nothing changes inside the app, but the public download numbers now
keep up with releases on their own.

### Download statistics refresh after each release (follow-up to #113)
- **The stats page updates right after a release is hosted.** Once a new stable release's installers
  are placed on privatecompass.app, the download statistics page is refreshed straight away instead
  of waiting for the nightly update. The automatic refresh added in 1.3.10 never actually started,
  because GitHub does not chain workflows that its own release automation kicks off; the hosting step
  now starts the refresh directly. The nightly update still runs as a fallback.
- The counts themselves are unchanged: they are download requests and transfers, not people or
  completed installs.

## Compass 1.3.13 — Clear Horizon 🧭

Plan stops guessing how much money you have to play with, and it can now show your forecast three
ways. Imports gain a category review and stop counting crypto portfolio deposits as spending. And the
whole app has a new finish: smoother page changes, a calmer, sharper glow on clickable cards and a
quiet instrument-panel backdrop, without changing its colors or the sign-in screen. This release
brings together the 1.3.11 and 1.3.12 development builds (#120, #121, #122) and the Plan work in #123.

### Plan: limits that follow your money (#123)
- **The sliders now top out at the money you actually have.** "Keep in reserve" used to stop at a
  fixed $2,000. It now runs from $0 up to your liquid cash: the latest balances of your bank
  accounts (checking or savings statements imported as Bank), added together, which is the same cash
  the forecast starts from. Credit cards, investments, crypto and loans are never counted.
  The top of the range is printed under the slider.
- **Spending and income changes scale too.** The everyday-spending and extra-income sliders run up to
  the larger of your liquid cash and your scheduled monthly income, so a raise or a big month can still
  be modeled when checking is low. A spending cut reaches down to your typical spending.
- **Steps that fit the range.** Each slider moves in round steps sized to its range ($10 steps on
  $1,000, $250 steps on $25,000), by mouse or arrow keys.
- **Your saved choices are kept.** If a saved cushion is more than you have today, it is shown and used
  at your current maximum, with a note, but the saved value is not overwritten; it comes back once the
  balance does. Move the slider and the new value is saved.
- **No balance on file, a zero balance or an overdraft** keep the previous ranges, labeled as such, so
  every control stays usable.

### Plan: three ways to read the forecast (#123)
- **Line** (still the default) is the Cash-flow horizon you know, and it now draws itself in from today.
- **Map** shows this window's money as currents, the same map the Chart page uses: what you have now,
  paychecks and any what-if income on the left, through checking, to bills by category, everyday
  spending, your what-ifs (in gold) and what is left at the end, split into your reserve and the rest.
  If the window runs short, the gap shows as a red Shortfall. Scrub or play the window to watch it fill.
- **Calendar** lays the window out as weeks. Each day shows its end-of-day balance, shaded brighter as
  it holds more, amber below your cushion and red below zero, with dots for money in, money out and a
  one-off. Pick a day to see what lands on it.
- **Customize** (the sliders icon next to the window picker) hides sections you don't use (Next steps,
  Upcoming cash flow, Put your spare money to work) and turns the bill and payday markers on the line
  chart on or off. The view and these choices are saved per profile; Reset still clears only your
  what-ifs.
- Safe to spend and Lowest point count smoothly to their new values as you drag, the window and unit
  switches glide between settings, and the headline's top edge lights amber or red when the forecast is
  at risk or short.
  All of it respects the reduced-motion setting.

### A smoother, sharper finish (#123)
- **Card glow, rebuilt.** The gold glow on clickable cards used to be a blurred blob with visible rings
  in its fade. It is now a soft light that follows your pointer, fading in an even curve with a faint
  grain so no rings show, plus a clean lit edge. It only redraws the card under the pointer. Insight card icons got
  the same smooth falloff.
- **Page changes.** Pages fade and rise a little more gently, a thin gold line sweeps across the top as
  a page arrives, and the gold marker in the sidebar glides to the page you picked instead of jumping.
- **Backdrop.** Behind the workspace there is now a faint aurora and a bearing dial. The dial turns to a
  new heading when you change page and then rests, so an idle window does no animation work. It sits
  behind the opaque sign-in screen, which is unchanged.
- **Instrument controls.** Sliders across Plan and the Chart page show a gold fill from zero to the value
  and a ringed thumb that lights while held; signed sliders mark where zero is. Loading placeholders
  get a slow scanning light. Text selection and the text cursor use the app's colors, and so do scrollbars on
  Windows.
- The color palette, the Chart page's map, the graticule, the sign-in particles and the gold borders
  that mark clickable boxes are all kept.

### Review categories before you import (#103, #120)
- The import Preview has a new **Review categories before importing** panel, closed by default, so
  importing without it works exactly as before.
- Rows are grouped by merchant, each with its count, total and the category your saved rules would
  give it. Pick a category for a whole group, or open it to change single rows.
- Nothing is saved until you click Import; Cancel, a new file or a mapping change throws the choices
  away. Amounts, signs and duplicate detection are unchanged. Files imported automatically after it in
  a batch use your saved rules, as before.

### Crypto purchases matched to your crypto portfolio (#107, partial; #120, #121)
- A bank or card purchase categorized **Crypto** moves to **Transfers** when it matches a deposit into a
  crypto portfolio you track: exactly the same amount to the cent, within five days either side, and
  nothing else that could also match. It works in either import order. Amounts and dates are never
  changed, and nothing is created or deleted automatically.
- Matches are re-checked whenever the data changes: later imports, category changes, deleted or edited
  rows and re-run rules. A match that has become ambiguous is undone. Re-categorizing a matched
  purchase yourself is remembered per account, and that purchase is never auto-matched again.
- Matched rows are labelled "Auto-matched crypto deposit" or "Confirmed crypto deposit".
- You can confirm a deposit yourself, including unequal amounts once you confirm the difference is fees
  or price movement, or split a purchase into the invested part and the part that stays spending. The
  two parts always add up to the original amount, and "Undo split" restores the row exactly.
- **Partial:** #107 stays open. There is no Coinbase import, wallet sends are not matched,
  and no cost basis is inferred. Ledger Live's dollar figure is the coins' value when they arrived, so
  most real purchases differ by fees or spreads and stay Crypto spending.

### Ledger Live crypto (#109)
- The Ledger Live import that shipped in 1.3.7 has one correction: a send that is still pending no
  longer has its network fee subtracted.

### Cash-flow horizon (#110, #112, #120)
- Have now, Expected and Your scenario sit above the chart, with this month so far beneath them; a stale
  or missing balance is called out, and a Month end marker shows where the month closes.
- The lines are named, hovering a day shows both balances, and the Balance breakdown keeps scheduled
  money and what-if money in separate sums.
- What-ifs: everyday spending per day or per month (a cut never goes below zero spending), extra income,
  skipping the next paycheck, and a one-off money out or in. Nothing here writes a transaction. The
  forecast covers checking accounts only and is not a guarantee.

### Under the hood
- **Ready for main.** This release brings main's 1.3.2 to 1.3.10 work and the development builds
  together, so the development branch merges into main without conflicts. One end-to-end test was
  present twice after that merge, which stopped the whole browser suite from loading; the duplicate is
  removed.
- **Release tags point at the right commit (#120).** The Windows release publisher tags the exact commit
  it built (`GITHUB_SHA` as `target_commitish`) and stops before deleting or creating anything if that
  commit is missing or doesn't match the checkout. The earlier `v1.3.9-dev` tag still points at main.
- **Builds restored on dev (#122).** Fixed the two type errors that stopped the 1.3.11 dev build (a local
  name shadowing `crypto`, and `Array.at` under the ES2020 library).

## Compass 1.3.10 — Clear Readings 🧭

Trends is easier to read, the download statistics count only verified complete website
transfers, and two date-dependent UI tests no longer fail on certain days of the month.

### Trends
- **Theme colors.** Trends charts use the app's shared chart colors: income in sea blue,
  expenses in gold, and category and card colors adjusted to the light or dark theme, instead of
  bright stored colors and red/green bars. (#106)
- **Income and expenses for the range.** The monthly chart's legend shows the total income and
  expenses for the selected 3, 6 or 12 months next to each label. (#106)
- **Spending ranked by category.** The stacked monthly category chart is replaced by a ranked list
  of the range's top categories, each with its amount and share of spending, and the remainder
  grouped as Other. Selecting a category still shows its month-by-month amounts and a link to its
  transactions. Totals use the same spending rules as before. (#106)

### Download statistics
- **Website columns show verified complete transfers only.** On the download statistics page,
  the BY VERSION Site .exe, .msi and .dmg columns and their total now show the verified complete
  bucket (a GET answered 200 whose logged bytes equal that version's installer size). Requests
  classified as automation, such as release-verification checks, are excluded from these
  columns. Versions without full verification coverage show "unknown" or note that earlier
  requests are unknown. (#118)
- **Raw request counts kept as diagnostics.** The raw website request totals (all time, last 30
  days, last 7 days) move to a section labelled diagnostic and including automation, and the
  per-day table header now reads "Installer requests (raw)". The per-version verified table,
  including its Automation column, is unchanged. (#118)
- **GitHub and updater figures unchanged.** GitHub installer counts are GitHub's own
  download_count and cannot be filtered to exclude automation; they and the in-app update
  package counts are reported exactly as before. (#118)

### Tests
- **Plan tests use a fixed date.** The Plan UI tests pin the browser and fixture to a mid-month
  date, so they no longer fail when the 1st of the month falls before payday. (#116)
- **Reports fixture stays in the current month.** The UI test fixture keeps its recent rows on or
  after the 1st, so the Reports month totals hold on the first days of a month. (#117)

## Compass 1.3.9 — Open Water 🧭

Wide windows no longer leave a field of empty space beside the content. Several sections had a
fixed width cap while the page around them spans the whole workspace, so on a large screen they
stopped short of the right edge while the sections above and below them did not.

### Layout
- **Overview uses the whole width.** The Accounts table fills its column instead of stopping at
  880px under the full-width net worth chart. It still scrolls sideways inside its own box on a
  narrow window, and the Profiles rail beside it on very wide windows is unchanged. (#108, #115)
- **The same fix on Dashboard and Insights.** The month bar and the pay-cycle Watch on Dashboard,
  and the Fixed and flexible and Cost of money sections on Insights, now span the page like the
  sections above and below them instead of stopping at 1040px. (#108, #115)

### Download statistics
- **Set to refresh after each release.** The download statistics are now configured to
  regenerate after every successful release-hosting run, so a new version can appear without
  waiting for the nightly run, which remains as the fallback. (#113)
- **Website transfers are verified.** A website download counts as complete only when the origin
  logged a full GET response (status 200) with a positive byte count equal to that version's
  installer size. Partial (206) responses never count as complete, known automated probes are
  reported separately, and aborted or unverifiable requests have their own buckets. These are
  request counts, not people, saved files or installs. (#114)

## Compass 1.3.8 — True Bearing 🧭

Investments now opens with what your portfolio is worth and which account each figure comes
from. The Insights scores were checked line by line: several calculation bugs are fixed, and
parts of a score that have nothing to measure yet now say so. One new insight compares spare
cash with the card interest it could stop.

### Investments
- **Portfolio value comes first.** A summary bar under the page title shows portfolio value,
  unrealized gain or loss, estimated annual income and the date values are priced as of. When
  accounts were last priced on different dates it says "Mixed" and shows the range, instead of
  implying one common date. (#111)
- **One account or all of them.** An Account menu scopes the summary, holdings, activity, income
  and gains, the value chart and the statements to a single account. Clicking an account's name in
  the Accounts table does the same. (#111)
- **Every statement names its account.** Each account's latest statement now has its own card with
  the account name and that account's own period. Before, only the most recent statement across
  all accounts was shown, under a generic "Latest Statement Period" title. Realized gain (YTD) now
  adds up every account's own figure from this year's statements instead of showing one
  account's. (#111)
- **No invented gains.** Unrealized gain is measured only on holdings with a known cost basis.
  Holdings without one, such as a Ledger crypto export or a balance-only 401(k) line, used to count
  their whole value as gain. The summary shows what share of the portfolio has a known cost basis.
  (#111)

### Insights scores
- **Being overdrawn no longer outscores a thin cushion.** A zero or negative checking balance got
  the neutral 10 of 20 runway points, more than a small positive balance earned. It now scores the
  lowest band. (#111)
- **A card in credit isn't debt.** Credit Card Health added every card's balance together and took
  the absolute value, so a refund or overpayment on one card counted as debt, or hid what another
  card owed. Each card's amount owed is now counted on its own, and a card with no balance on file
  is treated as no data rather than a perfect score. (#111)
- **Deposits aren't investment returns.** For holdings without a cost basis, Investment Health
  compared today's value with the first snapshot, so money you added counted as growth: a fund that
  doubled from deposits looked up 100%. It now measures price change only, using the number of
  shares or coins, and leaves out holdings that don't report units. Where a cost basis is known,
  it is compared only with the value of the lots it belongs to. (#111)
- **"No data yet" instead of a made-up result.** A part of the health score with nothing to measure
  (no budgets, no checking balance, no income history) still counts at its neutral midpoint, but now
  says "No data yet" rather than showing that midpoint as a result, and a score with nothing
  measured at all shows no grade. A savings window with no transactions at all counted as 0 of 40;
  it now gets the same neutral midpoint as the other parts. The score explainer also states that
  investments and debt are scored on their own cards. Realized gains year to date count only this
  year's statements. (#111)

### New insight
- **Spare cash vs. card interest.** When checking holds more than a month of your average spending
  and a card charged interest last month, Insights estimates how much interest a year you would
  stop by paying part of that card from the spare cash, costliest card first. The estimate uses the
  interest your statements actually show, not an assumed rate. (#111)

## Compass 1.3.7 — Paper Trail 🧭

Two import fixes. PDF card and bank statements now import their real rows, or say clearly why they
can't. Ledger Live crypto exports can now be imported into Investments.

### Fixed
- **PDF statements no longer lose rows to small layout differences.** Many statements print the
  amount a point or so above or below the description. Compass read that as two lines with half a
  row each and dropped both. Lines are now grouped with a tolerance based on the font size, and
  sideways margin text is ignored. (#109)
- **Dates printed without a year get the right year.** Statements that print `12/28` used to import
  as 2001. The year now comes from the statement period, so a December charge on a
  December–January statement keeps the earlier year. The posting date column is no longer added
  to the description. (#109)
- **Signs and columns are read the way the statement prints them.** A separate `-` or `+` before an
  amount, `CR` amounts, and Debit/Credit/Balance or Withdrawals/Deposits columns (in any order) are
  now read correctly, including a month where only one of the two columns has entries. Merchant
  names that wrap onto a second line are joined. On a card statement,
  charges import as spending and payments as payments, based on the statement's own previous and
  new balance. (#109)
- **Missing rows are reported.** If the rows Compass finds don't add up to the change between the
  statement's previous and new balance, or a dated line has no readable amount, the preview lists
  it before you import. A statement that prints no balances to check against gets a review
  warning too. Dated balance lines (beginning/ending or daily balances) are not read as
  transactions. Auto-Import All stops at that file and opens it in the wizard instead of
  importing part of it. It does the same for a file whose columns differ from the first file's.
  (#109)
- **Statements imported by an earlier version aren't duplicated.** Rows this version reads differ
  in shape from the ones 1.3.6 and earlier stored, so re-importing such a statement, by hand or with
  Auto-Import All, would have added every row again. Compass now recognizes rows an earlier version
  already imported from the same statement and skips them. A charge that really does repeat on the
  statement is still kept. (#109)
- **Clearer messages when there is nothing to import.** A statement with no transactions in the
  period now says so. Card statements are no longer called loan statements because they mention a
  "minimum payment due". Scanned PDFs without text get their own message. (#109)

### Added
- **Ledger Live crypto in Investments.** Import a Ledger Live operations CSV with the
  Investment / Brokerage option. Each coin becomes a Crypto holding, and every receive and send is
  recorded as a transfer, not as income, spending, a buy or a sell. Balances follow Ledger's own
  rule: a send already includes its network fee, so fees are not subtracted twice. Amounts are summed
  exactly, so very small balances are kept. Cost basis is shown as unknown, since the export
  doesn't include what you paid. The holding is valued at the price in the export, not a live price,
  and dated the day you import it. Failed or unsupported operations are left out and listed. The
  network fee a failed send still cost is subtracted from the balance. Importing the same export again doesn't
  duplicate anything. (#109)

### Tests
- New tests check positioned-text statement layouts: offset amounts, two date columns, wrapped
  names, a December–January statement, reordered bank columns over two pages, `CR` amounts, an
  unreadable amount, a missing row, a statement with no activity, one-sided Debit/Credit months and
  daily balance tables. Further tests cover Ledger
  balance precision, fees and skipped operations.
- New browser tests build small invented PDFs and CSVs in the test and run them through the real
  import wizard and database layer. They check the exact saved rows, signs and years, that
  importing the same statement again adds nothing, the no-activity message, and Ledger holdings
  and transfers with no new transactions. Re-importing a statement that 1.3.6 already imported adds
  only rows that weren't imported before, both by hand and with Auto-Import All, and keeps genuine
  repeated charges.

## Compass 1.3.6 — Honest Counts 🧭

A maintenance release for the private download-statistics page. The app itself is unchanged.

### Fixed
- **Website downloads are counted again.** The nightly stats job read the server's general
  `access.log`, while Compass's site logs to its own `compass.access.log`, so no website download
  was recorded after the logs were split. It now reads `compass.access.log*`, including rotated
  `.gz` files, and only that site's log. (#105)
- **Recorded history never shrinks.** A day seen again replaces the stored day only if its count is
  not smaller, so a day partly rotated out of the logs, or an empty read, cannot lower it.
  Re-running on the same logs gives the same result. A corrupt state file stops the job instead of
  being overwritten, and the state is saved atomically with a copy kept before each run. (#105)
- **GitHub figures are never silently wrong.** All pages of releases are read, not just the first
  100. If the GitHub API fails, the page keeps the last good figures and says they are stale,
  instead of showing zero. (#105)
- **Stable-link downloads go to the right version.** Requests for `Compass.exe/.msi/.dmg` are matched
  to the hosted version by the hosted file's timestamp instead of only its date, so a day with two
  releases is split. The 7- and 30-day windows now cover exactly 7 and 30 days. (#105)

### Changed
- In-app update packages (`.nsis.zip`) are shown in their own column and never added to installer
  totals. Signatures and `latest.json` are not counted anywhere.
- The page states what each number is: GitHub counts include automated fetches (the hosting job
  fetches each installer once per release) and are shown unadjusted; website counts are requests
  that reached the server (200/206), not people or completed installs. Origin 304 revalidations are
  listed separately and not counted.
- Downloads that Cloudflare serves from its cache never reach the server log. The edge-proxy change
  that marks `/downloads/` as `no-store` (separate ReverseProxy PR) tells Cloudflare not to cache
  installers, so requests reach the server unless a Cloudflare cache rule overrides it or a copy
  cached before the change is still held; browser revalidations show up as 304s and are not counted.
  Until it is deployed, the website figures are a lower bound.

### Tests
- New `scripts/test_download_stats.py` (Python standard library only) checks rotation, range
  dedupe, 304/HEAD exclusion, reprocessing, partial days, API failure and pagination against
  synthetic logs and a fake API. (#105)

## Compass 1.3.5 — Plain Answers 🧭

A data-protection fix plus website and documentation updates. Compass no longer creates an
unencrypted database, or uses an encryption key it has not saved, when the OS credential store
fails on first launch, and it no longer lets a stale keyring entry overwrite the key that opens
your database.

### Fixed
- **No unencrypted database when the keyring fails.** On a fresh install where Windows Credential
  Manager / macOS Keychain could not be opened or read, and no `compass.key` existed yet, 1.3.4
  opened `compass.db` without a key - an unencrypted database - and the next launch then refused to
  open it. Compass now creates or converts a database only after `compass.key` has been saved
  (flushed to disk, read back; created 0600 on macOS/Linux, inheriting the per-user app data folder
  permissions on Windows). If it cannot be saved, Compass stops with an error naming the folder to
  fix and creates nothing. (#104)
- **A new key is never used unless it was saved.** 1.3.4 ignored key-file write failures, so a key
  that reached only the keyring, or nowhere, could encrypt a database that Export Backup or a later
  launch could not use. (#104)
- **The key that opens your database wins, and no key is thrown away.** 1.3.4 copied the keyring's
  key over `compass.key` on every launch, and overwrote an unreadable or invalid key file with a new
  key. Compass now tries each saved key against the database and keeps the one that opens it. Any
  different key in the credential store or `compass.key` is first saved as a new
  `compass.key.unmatched-<n>` (never overwriting an earlier one); if that copy cannot be made, the
  old key is left in place. Leftover key temp files are never overwritten or deleted. (#104)
- **Unencrypted databases from earlier versions are converted safely.** A plaintext `compass.db`
  (including one created by the bug above) is now encrypted on launch instead of blocking startup.
  The encrypted copy is checked with the key before the original is moved. If conversion fails,
  Compass attempts to restore the original; if that rollback also fails, startup stops and the
  error identifies the preserved original for manual recovery.
  A leftover `compass.db.bak` or `compass.enc.db` is no longer deleted or
  reused: it stops the conversion with a message saying what to move. (#104)
- **Never an empty start next to your data.** If `compass.db` is missing while an interrupted upgrade
  or restore left `compass.db.bak`, `compass.enc.db`, `compass.db.pending` or
  `compass.db.beforerestore*` behind, Compass stops instead of creating an empty database.
  (#104)
- **Backup and restore.** Export Backup now confirms the key file opens the database snapshot. A
  restore that cannot stage its key reports an error instead of claiming success. Applying a restore
  no longer overwrites an earlier `.beforerestore` copy (it uses `.beforerestore-<n>`), and if a
  failed restore cannot be fully undone, Compass stops at startup naming the files instead of
  opening an empty database. (#104)

### Unchanged
- An existing encrypted database is still never re-keyed, replaced, renamed or opened as empty: with
  a missing or wrong key Compass stops and leaves every file as it was.
- No new encryption scheme, key format or file format. Copies of `compass.db` made outside Compass
  before upgrading are not changed by this release.

### Tests
- New Rust tests run real SQLCipher databases in temp folders with a stand-in credential store,
  including a backup -> restore round trip. A new test-only `Rust Tests` pull-request workflow runs
  them on the exact PR commit, then runs the same tests against the 1.3.4 code and requires exactly
  the expected ones to fail. (#104)

### Website and docs
- **New import guide.** `privatecompass.app/import-guide.html` walks through importing a bank or
  card statement from CSV or Excel (.xlsx): choosing the statement type, checking the column
  mapping, the three amount layouts and sign labels, the preview and import summary, saved
  layouts versus category rules, and keeping backups private. It reuses the existing import
  poster plus a labelled field-mapping illustration with no real data, and is linked from the
  homepage, README and llms.txt and listed in the sitemap. (#104)
- **Security answers say where things live.** The homepage security section now states that the
  `compass.key` fallback can decrypt the database, that a `.compassbackup` contains the database
  and its key, where the app data folder is, and that the app checks GitHub for updates, replacing
  the earlier "only you can open it" and "only outbound request" wording. The visible questions
  and the FAQPage structured data use the same text. (#104)
- **Comparison table rebuilt from vendor documentation.** `#compare` now covers Actual Budget,
  Quicken Simplifi and Firefly III with dated source links, and drops the unsupported price,
  Monarch and HomeBank cells. (#104)
- **Homepage, README and llms.txt name Excel (.xlsx) import** alongside CSV, and the trust row
  reads "Signed Windows installer" and "No paid tier" instead of "Signed installer" and "Free
  forever". The import showcase caption no longer gives a step count. (#104)

### Notes
- No dependency or data-format changes.
- The macOS first-launch instructions on the download card are unchanged in this release.

## Compass 1.3.4 — Both Columns 🧭

A maintenance release. Card and bank statements that split money out and money in
across separate Debit and Credit columns now import both sides - whether the unused side is
left blank or filled with "0.00" - so card payments and refunds stop disappearing from the import.

### Fixed
- **Import: separate Debit and Credit columns are both read.** When no saved column profile or
  bank preset applied, the import wizard mapped a single amount column - the first header
  containing "amount", "debit" or "credit". Rows with a value only in the other column - on a
  card statement, usually payments and refunds - parsed as $0 and were left out as unreadable
  rows, and Debit values were read as positive. The wizard now detects distinct Debit and
  Credit headers and maps both, so debits import as charges (negative) and credits as payments
  or refunds (positive). (#102)
- **Import: warning before a populated partner column is dropped.** A column profile saved by
  an earlier import (or a manual "One amount column" choice) can still map only one of the two
  columns. When the file has rows with an amount only in the unmapped Debit/Credit column, the
  Amount and Preview steps now say how many rows would be left out and offer a one-click switch
  to read both columns. The import itself is not blocked. (#102)
- **Import: zero-filled Debit/Credit rows keep their amount.** A "0.00" in the unused column no
  longer hides the value in the other one, so a payment listed as Debit "0.00" / Credit "150.00"
  imports as +$150.00 instead of being left out. This includes the existing dev-branch fix from
  #92 (credits beside zero debits), which the both-columns default above depends on.
- **Import: Auto-Import All stops before dropping a later file's payments.** When the mapping
  approved for the first file reads only one of a later file's Debit/Credit columns and that file
  has amounts only in the other one, automatic mode pauses and opens that file in the normal
  wizard with the warning, before anything from it is imported. Files already imported stay
  imported, and the rest of the batch continues from "Next File". (#102)

### Notes
- Detection is header-based: it needs plain amount headers such as "Debit"/"Credit",
  "Debit Amount"/"Credit Amount" or "Debits ($)"/"Credits ($)". Headers like "Credit Card No." or
  "Credit Limit" are not read as amounts. Paired columns named any other way (for example
  "Purchases" and "Payments") are not detected and still need the "Two columns: Debit and Credit"
  choice.
- Purchase-only statements are unchanged: a single Amount column keeps its existing mapping, and
  an empty Credit column raises no warning. Compass does not invent payments that aren't in the
  file.
- Transactions imported by earlier versions are not retroactively repaired. Re-importing the
  same file adds the rows that were previously left out, but rows already imported are still
  recognized as duplicates and keep their original amounts and signs. If payments were entered
  by hand as a workaround, re-importing can create a second copy that may need to be removed.
- No schema migrations, no new dependencies.

## Compass 1.3.3 — Rafting Up 🧭

A one-fix maintenance release. Merging duplicate accounts now brings everything attached to
the duplicate along with it, not just its transactions and holdings.

### Fixed
- **Accounts: merging duplicates keeps investment data, goals and scheduled rules.** Merging
  duplicate accounts (same type and name) kept the oldest account and moved only transactions
  and holdings onto it before deleting the rest. Investment activity, investment statement
  summaries, goal links and recurring/scheduled-rule links on a duplicate were left pointing
  at an account that no longer existed. The merge now moves all of them onto the surviving
  account before the duplicate is deleted. (#101)

### Notes
- The oldest account in each duplicate group survives the merge, as before.
- When both accounts hold the same record, the surviving account's copy wins. Investment
  activity with the same import fingerprint, and statement summaries for the same period end,
  are kept from the surviving account and the duplicate's copy is discarded, even if the
  duplicate's summary is newer or corrected. This matches how duplicate transactions were
  already handled.
- The merge is still a series of individual database steps, not one atomic operation.
- Investment rows, goal links and scheduled-rule links already detached by merges in earlier
  versions are not retroactively repaired.
- No schema migrations, no new dependencies.

## Compass 1.3.2 — Dead Reckoning 🧭

A maintenance release. Five fixes, no new instruments: imports that refuse bad dates instead
of swallowing them, profile deletion that actually deletes everything, investment returns that
only count what you still hold, and a website that says what the app says.

### Fixed
- **Import: unparseable dates are rejected, not imported.** Statement cells like "Pending",
  "N/A" or "Total" used to slip through as raw text in the date column. The parser now returns
  nothing for anything it cannot turn into a real date, and the import skips those rows. (#99)
- **Import: the first-five-rows preview no longer crashes on a bad date.** A blank, "Pending"
  or impossible date (02/30/2026) in the preview threw a formatting error before you could see
  the table. It now shows "Couldn't parse" for that cell, same as the column-mapping card. (#100)
- **Profiles: deleting a profile erases all of its data.** The old deletion path covered seven
  tables and left orphaned rows behind — holdings, investment activity and summaries, recurring
  rules and categorization rules survived the profile that owned them. Deletion now uses the
  same complete-erasure path as Settings, covering all twelve profile-owned tables. Other
  profiles and shared categories are untouched. (#97)
- **Investments: returns are measured against what each account currently holds.** The return
  calculation grouped securities across accounts and could keep counting positions you had
  already sold, or let one account's newer statement hide another account's holding. It now
  follows each account's own latest snapshot, the same way net worth already did. Displayed
  returns and Investment Health grades can change — intentionally. (#98)
- **Website: the FAQ schema and the Actual Budget comparison now match reality.** Drifted
  structured data was removed and two comparison cells corrected. (#96)

### Notes
- No schema migrations, no new dependencies. Previously imported invalid-date rows are not
  retroactively cleaned up.

## Compass 1.3.1 — Soundings 🧭

Overview used to repeat the Dashboard. It opened on account admin, then showed you the same
month's income and spending you had just read one page over. It now answers the one question
nothing else in Compass answered: where you stand across everything you own and owe, and which
way that is moving.

### New: Soundings
- Overview opens on your net worth drawn as depth. Zero is a waterline across the page.
  Everything you own rises above it, everything you owe hangs below it, and the line running
  between them is your net worth, month by month, for the last two years.
- When you are below the waterline, Compass measures the pace you have actually been climbing
  at over the last six months and continues it as a dashed line to the month you cross zero.
  That month is printed as a figure of its own, next to the date it lands on.
- The pace is measured, never flattered. Three months of statements are needed before Compass
  will name one at all, movement under a dollar a month is called level rather than progress,
  and a net worth that is flat or falling is told plainly that it is not on course to clear
  zero instead of being given an invented date.
- Above water, the instrument says so, and names the month you last came up.

### New: the account roster
- Every account in view is listed in one table, grouped into bank, investments, credit cards
  and loans, with its latest balance, the date that balance was recorded, and its recent
  shape. Investment accounts appear here alongside the rest for the first time.
- In Global view the table spans profiles, and each profile gets its own row of cash,
  invested, owed and net, so you can see who is carrying what before switching.
- Accounts you have hidden are still listed, marked as not counted, rather than disappearing.

### Changed
- The month picker and the monthly income, expenses and net figures have left Overview. They
  belong to the Dashboard, which is where the month lives; Overview is about standing, not
  about a month.
- Manage Accounts moved from the top of the page to the foot, and lost its box. It is account
  housekeeping, not the first thing worth your attention.
- Overview now uses the same type, spacing and icons as the rest of the app, including the
  shared notice for PIN-locked profiles in place of its old amber banner.

### Below decks
- The net worth history behind Soundings is read in two queries instead of forty-eight, so
  Overview settles immediately rather than sitting in a loading state.
- Its figures and the roster beneath them are computed from one shared set of rules, so a
  statement dated ahead of today can no longer make the headline and the table disagree.
- Compass is a desktop application, so the phone-width layout tests and the leftover mobile
  navigation drawer have been removed rather than maintained.
- The end-to-end layout suite no longer times out on slower continuous integration machines.
- Version 1.3.1 across the app, installers, and website.

## Compass 1.3.0 — The Chart 🧭

Compass has always been able to tell you what your money did. This release shows you where it
went, what it cost you to hold and borrow, and how fast this pay cycle is running against your
own usual pace. Three new instruments, all computed on your computer from statements you have
already imported.

### New: The Chart
- A new page draws one month of money as currents. Paychecks and other deposits run into your
  accounts on the left, then out to scheduled bills (named by their Plan rule), recurring charges
  Compass detected (named by the charge), spending categories, card payments, savings, investments,
  and debt. Each card's own purchases fan out from the payment that funded it.
- Ribbons are as wide as the money. A faint channel shows the whole month; the brighter current
  fills it up to the day under the scrubber, and gold particles ride each ribbon. Scrub or play
  the days to watch paydays arrive and rent leave; the rows that posted on the selected day send
  a short burst.
- Every account is drawn as an honest junction. When a month spent more than came in, a "From
  balance" leg shows the difference; when less, "Stayed in checking" shows what was not spoken
  for. A card whose purchases outran its payments shows the difference as "Carried on card"; one
  paid down beyond its purchases shows "Paid down".
- Moves between your own accounts are paired from both statements, so a transfer to savings or a
  card payment is drawn once and never counted as spending or income. Card refunds net against
  their category.
- Click any ribbon or place to dim the rest and see the transactions behind it in the same ledger
  rows Transactions uses, with a link into Transactions for categories. With nothing selected,
  the panel shows the scrubbed day's movements.
- The figures above the map: money that reached savings, investments and debt, what came in,
  what was spent (card purchases counted once, never their payments), and what stayed in
  checking or was drawn from balance.
- Node positions never move while scrubbing. Reduced motion hides the particles and the Play
  button. On a narrow window the map keeps its width and pans sideways.

### New: Cost of money
- Insights gains a second instrument under Fixed and flexible: what your money cost you or earned
  you last month. Interest paid is read from the interest lines on your card statements and
  estimated for loans from the balance and APR on file; interest and dividends earned come from
  interest lines on your bank accounts and dividend and interest rows on brokerage statements.
- Underneath, today's balances accrue by the second: what your debts are costing so far today,
  and what idle checking above your Plan reserve is forgoing at a savings yield you can edit.
  That yield is the one assumption on the page, labelled as such and remembered.
- Each card and loan is listed with its balance, rate, and daily cost. A card that was not
  charged interest costs nothing however large its statement balance; a loan with no APR on
  file is named so you can add one.

### New: This pay cycle
- The Dashboard shows the current pay cycle when you are looking at the current month. Paydays
  come from your Plan schedule, or, when nothing is scheduled, from the rhythm of your payroll
  deposits (with a link to make it exact).
- Everyday spending since payday is drawn as a gold line against the average of your past
  cycles aligned on the same day, with past cycles faint behind it. Scheduled bills and detected
  recurring charges are left out, since they land on fixed dates regardless of pace.
- The figure that matters is what each remaining day can carry and still land where the cycle
  usually does. Three-paycheck months are called out.

### Below decks
- Pure, unit-tested modules behind each instrument: transfer pairing and flow layout, cost of
  money, and pay cycle detection.
- Version 1.3.0 across the app, installers, and website.

## Compass 1.2.3 — Statements From Anywhere 🧭

A statement should import correctly the first time, whatever bank it came from and however
that bank likes to write its dates. This release widens the import wizard's understanding of
real-world files, makes sure no row ever disappears silently, and quietly tightens the hull.

### The import wizard reads more banks' dialects
- Dates now parse in the forms banks actually export: two-digit years ("3/5/24"), dash
  separators ("03-05-2024"), compact "20260905", trailing times ("09/05/2026 14:32", "2:32 PM"),
  and unambiguous day-first dates ("25/12/2026"). Impossible dates are still rejected rather
  than guessed.
- Amounts now understand trailing minus signs ("12.34-"), currency codes ("USD 12.34"),
  euro/pound/yen symbols, and European decimal commas ("1.234,56") - alongside the existing
  parentheses, CR/DR suffixes, and separate debit/credit columns.
- Multi-sheet Excel workbooks no longer assume the first sheet is the statement: the wizard
  finds the sheet with a date-labeled header and data under it, so a "Summary" cover sheet
  can't hijack the import.
- A brokerage statement's "Priced as of" date is now found even behind a cover page or a long
  disclaimer block, instead of silently stamping holdings with today's date.
- Nothing vanishes without a trace: rows left out because they had no usable date and amount
  (headers, totals, memo lines) are counted and named on the import summary, separate from
  duplicates and real errors.
- Fixed a subtle timezone bug where a written-out date ("March 5, 2024") could import as the
  previous day for anyone east of UTC.

### Rules that show their work
- The Rules Manager now tests every rule as you type it: a live preview shows how many of your
  last 1,000 transactions match, with the matched text marked in gold on real examples - so you
  know a rule works before you save it, not after.
- Saving a rule can now categorize your existing uncategorized transactions in the same breath,
  and tells you exactly how many it touched.
- Each rule row shows its priority, and editing tools moved to proper icons.

### The amount step shows, not tells
- Every previewed amount on the import wizard's Amount step is now labeled with exactly what
  Compass will record it as - "money out" or "money in" on bank files, "purchase / charge" or
  "payment / refund" on card statements. Flip the signs and the labels update in front of you;
  two dense paragraphs of sign theory are gone.
- The column-layout question now speaks plainly: one amount column, a Debit/Credit label
  column, or two separate Debit and Credit columns.

### The line chart knows its accounts
- Slice a report by account and the line view draws one line per account. Keep the scope on
  all accounts and it draws your cash &amp; debit and your credit cards as two independent
  lines instead of one merged total - the two halves of your money, told apart.

### Trust, visibly
- If your system's credential store ever loses Compass's encryption key, Compass restores it
  from the local backup key file - and now tells you it happened, right in the app, instead of
  only whispering to a terminal nobody has open.

### Blending in
- The Transfers &amp; Excluded explainer on Transactions traded its bright blue emoji box for
  the app's own quiet hairline-and-gold language.
- The last off-palette colors are gone: indigo bars and lines in the debt payoff timeline and
  portfolio charts now use Compass's own sea and success tones, stray emoji gave way to the
  app's icon set, and new categories default to Compass gold instead of a borrowed blue.

### Below decks
- Deleting an account with a long import history now cleans up its orphaned import sessions in
  one statement instead of one query per session.
- Version 1.2.3 across the app, installers, and website.

## Compass 1.2.2 — Money That Is Actually Yours 🧭

This release makes Compass honest about which money is spoken for and which is genuinely free,
puts a report builder on the plotting table, and gives Trends a voice of its own.

### New: The report builder
- Reports opens with a plotting table: measure spending, income, net, or purchase counts;
  slice by category, merchant, account, month, or weekday; look back 3, 6, 12 months or all
  time; and draw the result as a line-by-line sheet, ranked bars, a wheel, or a line through
  time. Split any cut by month or by account - pivot columns on the sheet, segments on the
  bars, one series per account on the line - and scope it to all accounts, cash &amp; debit
  only, or credit cards only.
- Merchants fold on their cleaned identity ("SQ *BLUE BOTTLE 05/21…" and "BLUE BOTTLE #12"
  are one row), a description search narrows any cut, and everything past the top rows folds
  into one honest "Everything else" line. Name a cut and save it; presets live on the page.

### Your plan is the source of truth now
- The "Fixed and flexible" instrument on Insights runs on your Plan schedule: planned income
  (paychecks, dividends, anything you hard-set) and scheduled bills at their planned monthly
  amounts, exactly matching the Plan page. A bonus, a one-off deposit, or a bank descriptor
  that doesn't match a rule name no longer distorts the picture.
- Flexible spending measured from history is now an overlay you turn on, off by default. It
  inherits your categorization - card payments or moves between your own accounts that aren't
  categorized as Transfers read as spending - so the instrument names its top flexible
  categories to help you find and fix exactly that.
- Money into investment categories (crypto, brokerage, retirement) and single purchases of
  $1,000+ are reported separately as set-aside money, never as flexible spending.
- Months that spend past planned income but are covered by supplemental deposits say so
  plainly; the track only turns red when spending passed all income. With no income scheduled
  yet, the instrument still works from averaged deposits, says so, and points at Plan.
- The plan view and the measured view never mix: measured mode shows the bill payments actually
  matched from history next to measured flexible spending, so a bill whose bank descriptor
  doesn't match its rule is never counted twice - once as a planned bill and again as
  "flexible" - which had been inflating both flexible spending and the over-income figure.
- The "fixed costs take X% of income" insight runs on the same maths, so the row and the
  instrument can never disagree.

### Debt payoff spends only free money
- The payoff plan now works out what a typical month genuinely leaves over - planned income
  minus scheduled bills, minus detected recurring charges, minus your normal everyday spending -
  and shows the derivation right above the slider. The slider redirects a share of that free
  money, not a share of spending you were always going to do.
- Cutting categories (dining, shopping, subscriptions...) is now an explicit opt-in on top of
  the free-cash redirect, instead of being pre-counted as available. When spending runs past
  income, the plan says there is no free cash rather than inventing some.

### Trends is the ship's log now
- The three summary tiles and the identical chart cards are gone. The page opens with one serif
  figure - everything the log records, net - over a gold running line of the whole voyage,
  then reads as one column: the monthly rhythm, where it went, cash on hand, what the cards carry.
- Every section header carries its own figure (kept in a typical month, top category of the
  range, latest balances), so a heading is never just a label. A gold rule on a section means
  it opens for detail - the same affordance gold already means everywhere else in Compass.
- Category chips under "Where it went" toggle a category's trend directly; the generic chart
  legends are gone.

### New insight
- **Supplemental income**: when deposits land beyond your Plan schedule, Compass names them and
  the total, and suggests directing the money - an extra debt payment or a goal contribution -
  before it dissolves into the month. Only appears once you have scheduled income to measure
  against.

## Compass 1.2.0 — Night Navigation 🧭

This release gives Compass a visual identity of its own. The logo, the navy-and-gold palette,
every page, and every keyboard shortcut are where you left them; what changed is how it all
looks, plus one new planning view.

### New: Planned payments against planned income
- Plan now shows the money you have scheduled as one bar: planned income as the track,
  planned payments filling it from the left, and the remainder labelled **Left for unplanned**.
  It replaces the two separate "Scheduled margin" and "In vs out" figures, which said the same
  thing twice. Detected recurring charges count when the existing "Include detected bills"
  toggle is on; budgets are not counted.
- The Dashboard's new bearing bar shows the current month as spent, still due, and free
  against expected income (income received so far plus scheduled deposits still to come),
  with a marker for today. Past months show spent against actual income.

### New: Insights that use everything you have imported
- The bills and paychecks you schedule in Plan now drive the Insights page. "Bills due this
  week" lists what is coming with the day and amount, and turns into a warning with the exact
  shortfall when your checking balance will not cover a bill before the next deposit lands. A
  scheduled bill or paycheck that has not posted by its date is called out by name.
- Recurring charges are watched for what changes: a subscription that quietly went up (with the
  old and new price and the yearly difference), a charge that has just started recurring, a
  yearly renewal about to hit, and two identical charges on the same day.
- A new "Fixed and flexible" instrument in the context section shows an average month as one
  track: scheduled bills you confirmed, recurring charges Compass detected, flexible spending,
  and what was left, as lengths of income. The serif figure is the money not spoken for before
  the month starts. A companion row warns when fixed costs pass half of income.
- Goals join the engine: a balance floor that is short, a spending limit already over or on pace
  to be, a streak that reset, and a projected landing date for savings and debt-paydown goals.
- Cards and investments: interest actually charged on each card, cards paid in full for two
  months running, payments covering only part of new charges, and the fees your investments
  cost over the last year.
- Housekeeping first: when the newest transaction is weeks old or a tenth of spending is
  uncategorized, that is said before anything else, with a one-click way to fix it.
- Every row now carries the money at stake and its time frame, and the list is ordered by that
  figure inside each severity band rather than by severity alone. Rows with more to show open
  inline (a ranked list, a dated timeline, or a share bar) instead of repeating themselves in a
  separate spotlight card. The Dashboard's "Worth a look" picks one row per type from the same
  ranking.
- Retired: the "ghost subscription" rows (which were just the five largest recurring charges),
  the subscription total that summed every price a subscription ever had, and "most improved"
  comparing a half-finished month with a whole one. Averages no longer include the partial
  current month, rules that ignored "exclude from insights" now honour it, month boundaries are
  computed in local time, and dismissed warnings no longer light the navigation badge.

### New: A typeface, a token system, and a night sky
- Source Serif 4 sets page titles and the one hero figure on each page; Source Sans 3 sets
  everything else, with tabular numerals for money. Both fonts ship inside the app, so nothing
  is fetched from the network.
- The palette is now Compass's own. Dark mode is the navy of the compass mark with a soft
  moonlight gradient, a faint graticule of chart lines, and a fine grain; light mode is cool
  chart paper with navy ink. Gold is the accent for anything you act on (active navigation,
  buttons, focus, clickable charts, what-if values), and a sea blue is reserved for recorded
  data such as balances and income.
- Three corner radii, navy-tinted shadows, and one chart language (grid, ticks, tooltips,
  series colors) replace the mix of defaults that had accumulated.
- Category and account colors are harmonized at paint time: each keeps its hue but sits in
  the same lightness band as its neighbours, in both themes. Nothing in your data changes.

### Changed: Dashboard
- The Dashboard moves to the rule-and-space layout the newer pages already used: the month's
  net figure, income and spending with their comparison to last month, then the bearing bar.
  Insight cards sit below the numbers they refer to.
- Accounts are rows grouped as bank, credit cards, and loans instead of three grids of
  tiles; top categories are ranked bars; recent activity uses the same ledger rows as
  Transactions. On wide windows the accounts sit beside the categories and insights.
- The empty state is a calm single pattern with a one-sentence explanation and one action.
  Other pages keep their layouts for now and pick up the new type, tokens, icons, and copy.

### Changed: Insights page
- Same sections in the same order; the KPI strip's four figures now live inside the new
  instrument. Charts use the shared sea-blue series and tooltip, grade colours come from the
  theme tokens, the score modal loses its emoji, the PIN-lock notice matches the other pages,
  and the Category trends and Subscription inventory tables gain a 3-month average, a "since"
  month, and a price-change column.

### Changed: Icons, chrome, and copy
- Icons are now Phosphor. The sidebar is the instrument panel: navy in both themes, the
  compass mark in the rail, a gold bearing mark on the active item, and a compass-needle
  loading indicator.
- Copy is sentence case throughout; arrows, middle dots, and exclamation marks are gone from
  buttons and labels, and two garbled strings on Overview and Trends are fixed.

### Website
- privatecompass.app mirrors the new palette and fonts, uses the vector mark instead of a
  bitmap, and now honours the reduce-motion setting.

## Compass 1.0.2 — A Plan That Knows How You Actually Spend ✨

This release simplifies Plan, Transactions, and Goals while preserving Compass's colors,
themes, and branding.

### New: Cash-Flow Horizon
- Compare the current projection with extra spending and one dated purchase preview.
  Previews never create transactions or scheduled bills.
- Inspect daily balances, scheduled events, detected estimates, and hypothetical changes
  with the date scrubber or optional playback. The chart uses exact daily steps.
- Scenario amounts allocate every cent exactly and stay separate for each profile.
  A purchase outside the selected window remains saved but inactive.
- Recorded checking-balance dates are available in source details. Missing balances make
  safe-to-spend unavailable instead of treating unknown cash as a confirmed zero.

### Fixed: Signed Budgets And Rollover
- Category credits can produce negative net usage. A $200 budget with -$50 net used shows
  $250 remaining; only the $200 allowance carries forward, plus any prior carry.
- Weekly bars show signed daily values and drill into the exact labelled week.
- Budget streak goals and celebrations use covered, completed months and effective limits.
  Insights no longer describe a count of qualifying months as a consecutive streak.
- Income targets and existing credit/loan account treatment remain unchanged.

### Changed: A Workspace That Fits The Window
- All pages use available width and reflow as the window or sidebar changes. Narrow-screen
  navigation opens as a dismissible overlay.
- Insights puts readable action rows first, with compact context and expandable scores.
  Limited history no longer hides otherwise available sections.
- Transaction filters, view and sort are remembered per profile for the session, along with
  report date ranges and trend windows. Search text is not added to URLs.
- Settings prioritizes backups and appearance, remembers System/Light/Dark themes, and
  recovers from failed account checks. Bulk data controls remain behind disclosures.
- Login particles use restrained depth-aware parallax, retain positions during resize,
  and stop when hidden or when reduced motion is enabled, including live preference changes.

### Fixed: Safe To Spend Can Go Negative
Plan now displays the actual negative allowance in red instead of stopping at zero.
The number includes your reserved cushion, and a negative allowance no longer produces a
suggestion to move surplus cash.

### Changed: Decision-First Workspaces
- **Categories:** custom categories can be renamed, reordered, or removed from the manager.
  Rename and reorder preserve IDs. Removal reassigns linked records atomically; conflicting
  budgets or rules must be resolved first. System categories remain protected.
- **Transaction colors:** category colors now provide a subtle whole-row gradient in both
  activity and table views, with neutral category controls.
- **Budgets:** the default view emphasizes limits and remaining amounts, with an over-limit
  filter and an on-demand editor. Weekly limits now use spending from the labelled week.
- **Reports:** exact selected-period totals, income/spending trends, category shares, and
  expense drill-downs lead. Detailed tables and all-time payees expand on demand. Balance
  charts use consistent currency units and stop at the selected end date.
- **Plan:** cash outlook and forecast lead; scenario controls sit alongside the chart on wide
  screens. Balance arithmetic, action explanations, and scheduled-rule setup expand on demand.
- **Transactions:** a date-grouped activity view emphasizes merchant, account, category, and
  amount. The full table remains available, along with search, filters, bulk actions, and editing.
  Export and categorization tools now live in a compact menu.
- **Goals:** progress, target gaps, and status filters lead. A compact editor opens when adding
  or editing a goal, replacing the always-visible grid of goal types.

### New: The Forecast Can Use Your Real Spending
Plan projected your balance from scheduled bills and income only — everyday spending was
always $0 unless you dragged a slider, so the picture was permanently rosier than reality.

Turn on **"Include my typical spending"** and the forecast folds in what you actually spend
day to day, derived from your last three months of transactions (with your scheduled bills
excluded so nothing counts twice). It uses the median week — a one-off car repair won't
inflate what "typical" means. With it on:

- **Safe to spend** accounts for the selected everyday-spending baseline
- The math breakdown shows **typical spending** as its own line, separate from what-if spending
- The extra-spend slider becomes "on top of what you typically spend"

It's opt-in and clearly labelled, and it needs about a month of imported history before it
trusts itself enough to turn on.

### New: Confirm Detected Charges In One Click
Compass has always spotted charges repeating in your history, but the only thing you could do
about one was hide it. Now every detected item in **Upcoming cash flow** has a confirm button that
turns it into a real scheduled bill — pre-filled with its amount and usual date, editable
in the schedule editor like any other rule. The forecast stops guessing about it, and the
"Estimated" label disappears.

### New: "What To Do Next" Actually Takes You There
The suggested actions used to describe what you could do. Now they're buttons:

- **Schedule your paycheck** scrolls you to the rules panel with the income form already open
- **Confirm detected charges** jumps you to the list
- **You have room to move $X** opens the debt payoff planner directly

### Changed: Plan Remembers Your Scenario
The what-if sliders, the set-aside amount, and the detected-charges toggle all survive
navigating away and coming back — and the window selector has moved up to the page header,
since it's how you *look at* the page, not a scenario you're trying.

### Changed: Quieter When Things Are Fine
The Plan headline no longer glows green when you're okay — a calm border is the good state, so
the red shortfall warning stands out by being the only loud thing on the page. Same principle
applied across the app: saturated color is reserved for things that need your attention.

### Changed: Livelier, Smoother, Easier To Read
- Headline numbers **count up** when they load or change (Dashboard, Overview, Insights).
  Plan updates its safe-to-spend amount immediately as scenarios change.
- Pages fade in on navigation; cards rise in with a gentle stagger
- Dashboard's Income / Expenses / Net cards now show **how they compare to last month**
- The Reports category donut and Investments allocation donut are now **horizontal bars** — shares
  you compare by length at a glance instead of decoding arc angles
- Updated metrics use tabular digits to keep columns aligned
- Buttons have pressed-state feedback and shared keyboard focus styling

### Changed: More Accessible Throughout
- Added dialog semantics to shared modals and keyboard handlers to selected account and insight cards
- Added text alternatives to selected sparklines and mini-charts
- Deepened light-theme status colors and added labels alongside key status indicators

### New: First End-To-End Test Suite
`npm run test:e2e` runs isolated browser tests using an in-memory SQLite database; it does not
read or modify your desktop data. Tests cover negative Plan values, scenario controls,
transaction views and editing, goal filters, and desktop/mobile layouts in both themes.
The optional native smoke suite runs when `COMPASS_CDP_URL` points at a Tauri debug window
launched with `WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS=--remote-debugging-port=9222`.

All local, all offline, as always. 🧭

---

## Compass 1.0.1 — Forecast Accuracy & Loading Feedback 🔧

A fast follow-up to v1.0 fixing the things real use turned up immediately.

### New: Plan Connects Your Spare Money To Your Debt
Plan knew what was coming in and going out, but nothing about what you owe — so a surplus just
sat there being described as a surplus.

**Put your spare money to work** now takes the gap between your scheduled income and your
scheduled bills, and shows what redirecting it at your cards and loans would actually do: the
date they'd clear under minimum payments, the date they'd clear with your surplus behind them,
and the interest that difference saves. One click opens the full payoff planner already in
Compass, pre-loaded with those accounts.

The suggested actions know about your debt too — instead of "that surplus could go toward a
goal or a debt", it now names the account and the balance still costing you interest.

### New: Plan Now Shows What's Actually Yours To Decide
Plan could tell you your balance over time, but never the number people actually want: how much
of what's coming in is genuinely free once your bills are paid.

- An **After bills** figure sits alongside safe-to-spend and the low point — the income arriving
  in this window minus the bills scheduled against it. When it's negative, your bills for the
  period exceed the pay arriving and the difference is coming out of savings, which is worth
  knowing.
- A one-line breakdown spells out the whole picture —
  `$3,834 now + $2,331 coming in − $2,374 bills − $2,449 everyday = $1,342 left on Aug 31` —
  so where the projection lands is arithmetic you can follow rather than a number to trust
- The chart now shades **bills still due** at each point, so the gap between your balance and
  that band is what's left for everyday life and saving. It steps down only when a bill is
  actually due — everyday spending is deliberately left out of it, since an estimate of your own
  choices isn't an obligation
- Setting money aside draws a line on the chart, so it's something you can see the balance
  approach rather than just a number

### Fixed: Chart Amounts Were 100× Too Small
The projection chart's vertical axis showed `$15` where it meant `$1,500` — the axis was reading
dollars as cents. Hovering a point gave the right figure, which made the mismatch easy to miss.

### Changed: Plan Layout
The green summary is followed by the sliders, then the chart, then what to do next — so a change
to a slider and its effect on both the numbers and the chart are visible together instead of
needing a scroll between them.

### Changed: Plan Now Asks You What Window To Use
The forecast used to run over a fixed 30, 60 or 90 days — while the What-if slider said "this
month", which wasn't the period it was actually calculating. Two different answers to the same
question, which made the whole panel hard to trust.

Plan now has three windows that match how people actually think about their balance:

- **Rest of month** *(the new default)* — today through the last day of this month
- **To next paycheck** — today through your next scheduled income
- **Through next month** — today through the last day of the following month

That third one deliberately ends on a month boundary rather than counting a flat 30 days. A
rolling 30-day window starting mid-month stops before the *next* month's rent is due, so a bill
you definitely owe simply vanished from the list. Ending on the last day of next month means
every bill in both months is accounted for.

Bills more than a fortnight out are now grouped under their real month name too — a window
spanning two months used to label September's bills "later this month", which made them look
like duplicates of August's.

Every figure moves with the window: safe to spend, the projected low point, money in versus out,
the chart, the bill list and the suggested actions. The headline states the exact range it used
(`Aug 18 – Aug 31 · 14 days`) so there's no ambiguity about what any number covers.

"To next paycheck" needs a scheduled income to aim at. If you haven't added one yet, Compass
falls back to the rest of the month and tells you why rather than quietly showing something else.

### Improved: The What-if Panel Explains Itself
The window picker now sits inside the What-if box alongside the sliders, since it's the same
kind of question. Each control explains what it does and what it doesn't:

- **Spend an extra…** is an amount across the whole window, spread evenly — and now shows the
  per-day figure that works out to. Previously it always divided by 30 regardless of the window
  being shown, so the arithmetic didn't match the label.
- **Keep … untouched** makes clear it comes off "safe to spend" and doesn't move the projection.
- The panel states up front that nothing here is saved or changes your data.

### Fixed: Cancelled Subscriptions Never Went Away
A charge that recurred for a few months and then stopped kept its streak forever — so a
subscription you cancelled in April was still listed under Subscriptions and still being billed
against you in the Plan forecast months later. Anything not seen for **2 months** is now treated
as cancelled and drops out of both. If it ever reappears in an import, it comes straight back.

### Fixed: Your Own Bills Counted Twice in the Forecast
Compass only skipped a detected charge if its description matched a scheduled bill *exactly*.
In practice nobody types `SOFI BANK PL DES:PL PYMT ID:T86083200 INDN:...WEB` — they type "SoFi".
So the bill you entered and the charge Compass detected were both projected, doubling it. Matching
is now based on the amount plus a recognisable overlap in the description, so a hand-typed name
lines up with whatever your bank actually writes.

### New: Hide a Detected Charge
Detected charges are guesses, and sometimes the guess is wrong — a one-off that looked like a
pattern, or a transfer that isn't a bill. Hover any detected item on **Plan → What's coming**, or
any row under **Insights → Subscriptions**, and hide it. It's removed from the forecast, the
subscription totals and the insights, with an Undo and a "Restore hidden" link if you change your
mind. Bills you scheduled yourself are never hidden this way — they're facts, not guesses.

### Fixed: The App Looked Frozen While Importing
Two separate causes. The import step showed a **static** icon while it wrote transactions to the
database, so a large file looked like a hang. It now shows a moving spinner. Separately, the
reduce-motion support added in v1.0 was too aggressive and stopped loading spinners and skeletons
animating at all — for anyone with reduce-motion enabled, every loading state in the app appeared
frozen. Loading indicators now keep moving (just slowly) because they're feedback, not decoration.

### Fixed: Pages Could Get Stuck Loading Forever
v1.0 made failed page loads show an error, but the loading skeleton underneath never cleared — so
you'd get an error message floating over a page that span forever. The skeleton now clears and you
get the page, the explanation and a Retry button.

### Fixed: Transactions Silently Stopped at 500
A month with more than 500 transactions quietly dropped the rest with no indication. It now tells
you how many are shown and suggests narrowing the search.

### Fixed: Erasing a Profile Left Traces
Erasing a profile's data removed everything from the database but left behind app memory tied to
it — celebrated milestones, dismissed insights, hidden charges. A fresh start now really is one.

### Improved: Faster First Launch After Updating
The new database indexes are created in a single operation rather than three, which matters if
you have years of history.

## Compass 1.0.0 — Version One 🧭

Compass is out of pre-release. Version one is the same app you've been using, finished: nothing
here changes how your money is counted, and nothing needs to be re-imported.

### New: Plan — Compass Now Looks Forward
Every screen in Compass has described the past. The new **Plan** tab describes what's coming.

It projects your checking balance forward 30, 60 or 90 days using the bills and income you've
scheduled, the recurring charges Compass spots in your history, and an estimate of everyday
spending drawn from your last 3 months. The headline answers the question people actually have:
**do I make it to payday?** Underneath it are three numbers — what's safe to spend today, the
lowest point your balance is projected to reach and when, and total money in versus out over the
window.

Below the chart, **What if…** lets you drag a slider to see what an extra few hundred dollars of
spending does to that low point, or set aside a cushion you don't want to dip into, and watch
the whole projection respond instantly.

**What's coming** lists every bill and paycheck the forecast is counting on, grouped by week.
Charges Compass inferred from your history are marked as detected rather than confirmed — they
are an educated guess about a pattern, not something you told us, and they're labelled that way.
You can switch them off entirely if you'd rather only plan against what you've entered yourself.

### New: What To Do Next
Compass has always described your money. Plan adds a short list that *recommends* — the amount
you'd need to find before a projected shortfall and what that works out to per day, a nudge to
schedule your paycheck if nothing is scheduled, a heads-up when your cushion gets thin, and a
prompt to put a surplus to work when you're comfortably ahead. Only what applies to you appears,
ordered by how pressing it is, and the list is empty when there's genuinely nothing to do.

### New: Last Month In Review
The "Welcome to August" message that appeared when the calendar turned over now actually says
something. It recaps the month that just ended: money in, money out, what you kept, how your
spending compared to the month before, where most of it went, and how many budgets you held.
It waits for you to dismiss it rather than disappearing on a timer, and falls back to the old
welcome message when there's nothing to summarise.

Some deliberate limits, so the number means something:

- **Checking and debit accounts only.** "Will I make it to payday" is a question about spendable
  cash. Folding revolving credit balances in would make the figure harder to explain than it is
  useful.
- **At least 2 months of history required.** With less than that, a spending estimate is noise,
  and a forecast you might actually rely on shouldn't be built from noise. Compass tells you how
  much history you have instead of guessing.
- **Bills you've scheduled are never double-counted.** The everyday-spending estimate has your
  known bills removed from it first, so rent doesn't get charged twice.
- **If you haven't scheduled any income, Compass says so** — without a paycheck in the picture a
  forecast only ever slopes downward, which looks far worse than reality.

### Moved: Scheduled Bills & Income
Recurring bills and paychecks now live on the Plan page, directly beneath the forecast they
drive, rather than at the bottom of Settings. Settings links across to it. They're still
reminder-only: nothing ever posts a real transaction on your behalf.

### New: Compass Now Celebrates When You Hit Something
Progress with money is slow and mostly invisible. A card balance drops a little each month, a
goal creeps toward its target, and the moment it actually lands passes without anything marking
it. Compass now notices those moments and says something.

Celebrations come in two sizes. The big ones — a debt reaching zero, a goal completed, net worth
crossing into positive territory — get a full congratulations dialog and a confetti burst, and
wait for you to dismiss them. The smaller ones appear as a banner at the top of the screen and
clear themselves after a few seconds.

What Compass watches for:

- **Debt paid off** — a loan or credit card reaching a zero balance
- **Debt paid down** — passing 25%, 50% and 75% of the way to zero, measured against the
  earliest balance on record for that account
- **Net worth turning positive** — the first month you own more than you owe
- **Net worth milestones** — passing $1K, $5K, $10K, $25K, $50K, $100K, $250K, $500K and $1M
- **Goals reached** — any goal hitting 100%
- **Budgets held** — finishing a full calendar month inside your monthly budgets
- **Health Score grade up** — your Financial Health Score moving up a letter grade

Each milestone celebrates once, per profile, and is remembered across restarts — so reopening
the Insights page doesn't replay it. The exception is the Health Score grade, which celebrates
again if you lose a grade and earn it back, because that's a real accomplishment the second time
too. If you've turned on your system's "reduce motion" setting, the confetti is skipped and you
still get the message.

A few deliberate details, so nothing feels random:

- Only the highest milestone you've newly passed is announced. Importing years of history at
  once gives you a single "$100K net worth" moment rather than nine banners counting up to it.
- Budget celebrations only ever refer to a month that has actually finished — a budget you're
  still in the middle of can still be blown, and congratulating you early would be dishonest.
- Multiple budgets held in the same month are announced together ("3 budgets held"), not one
  after another.
- The first time you open Compass after updating, your current Health Score grade is recorded
  quietly as a starting point. You won't be congratulated for a grade you already had — only for
  the next one you earn.

Because net worth milestones are new, one may fire shortly after updating if you're already past
one of those marks. That's a one-time catch-up, not a bug.

### Fixed: Failures No Longer Happen in Silence
If loading a page failed — a database problem, a permissions issue — Compass showed you an empty
page and said nothing. In an app about your money, an empty page reads like lost data. Every page
now tells you when something went wrong and offers to try again.

### New: Suggested Budgets
A blank Budgets page asks you to invent numbers you don't have, which is where most people give
up. Compass can now propose a starter set from your last 3 months of spending, rounded to
sensible figures. Nothing is final — edit or delete any of them.

### Improved: Accessibility
Compass now honours your system's "reduce motion" setting throughout — the confetti, the
particle field, the glows and the page transitions all stand down. There's also a **Reduce
motion in Compass** switch in Settings, for calmer animation in this app without turning it on
system-wide. Dialogs now keep keyboard focus inside them while open and hand it back where it
came from on close, and the remaining unlabelled icon buttons have been named for screen readers.

### New: Erase a Profile's Data
Settings gains a way to permanently delete everything belonging to one profile — transactions,
accounts, budgets, goals, scheduled items and custom categories — while leaving your other
profiles untouched. It takes a typed confirmation, and it points you at Backup first, because it
cannot be undone. An app that promises your data never leaves your machine should also be able to
forget it on request.

### Improved: The Guided Tour Is Easier To Find
"Replay the guided tour" now also lives in Settings, not only tucked in the sidebar footer.

### Improved: Speed on Larger Histories
Transactions were only indexed by date, while nearly every screen also filters by profile. On a
few years of data that meant scanning the whole table repeatedly. Added the indexes that were
missing — the difference grows with the size of your history.

### Improved: Empty Goals Page
The Goals page now shows all eight goal types with a one-line explanation of each, and clicking
one sets up the form for it, instead of an empty list and a sentence.

## Compass 0.9.9 — Brokerage Statements & Honest Numbers 📊

Full E\*TRADE statement support, plus a round of accuracy fixes to how your savings rate and
investment totals are calculated. **Some of your numbers will change after updating — that's
intentional, and explained below.**

### New: E\*TRADE / Morgan Stanley Client Statements
Compass now reads an E\*TRADE (Morgan Stanley) monthly or quarterly client statement PDF
directly. Unlike a portfolio-positions export, a statement carries the whole picture, and
Compass now imports all of it:

- **Holdings** — symbol, shares, share price, total cost, market value and estimated annual income
- **Activity** — the period's buys, sells, dividends, interest, fees, deposits, withdrawals and
  transfers, each categorized automatically
- **Period totals** — beginning and ending value, change in value, cash balance, and realized
  and unrealized gain

The statement's own period-end date is used as the snapshot date, so importing a few months of
back statements builds a real portfolio history rather than stacking them all on today.

### New: Activity and Income & Gains Views
The Investments page gains two new tabs alongside Holdings. **Activity** lists every transaction
from your imported statements, filterable by type. **Income & Gains** shows dividends and
interest you actually received, charted by month, next to realized gains — a real counterpart to
the "Est. Annual Income" tile, which has always been the brokerage's forward-looking projection
rather than a record of anything paid.

### New: Re-Import Protection for Statements
Importing the same statement twice used to silently double every position in it. Compass now
notices when a snapshot already exists for that account and date and asks whether to replace it,
rather than quietly counting everything twice.

### Fixed: One Account's Statement Could Hide All Your Other Investment Accounts
If you held, say, a 401(k) that reports quarterly and a brokerage account that reports monthly,
importing the monthly statement made the 401(k) disappear from the Investments page, your
portfolio value, and your net worth. Nothing was ever deleted — Compass was looking for holdings
dated on one single "most recent" date and quietly dropping every account that hadn't filed a
statement on exactly that day. Each account is now read as of its own latest statement. The
portfolio value chart was affected by the same issue and no longer collapses toward zero on
months where only one account reported. The Investments page also now lists each account with
its own "priced as of" date so mixed statement schedules are visible rather than silent.

### Fixed: Savings Rate Ignored Credit Card Spending
Your savings rate is meant to be the share of income you didn't spend. It was only counting
money that left your checking account, so anything charged to a credit card was invisible to it —
which could show a comfortable savings rate in a month you actually spent more than you earned.
Card purchases now count as spending, while the card payment itself is still treated as a
transfer so nothing is counted twice.

**Expect your savings rate to drop** if you use credit cards regularly. The old number was
flattering, not accurate. Your Financial Health Score may drop alongside it, and budgets now
count card purchases against their category the same way the Budgets page always has.

### Fixed: Savings Rate Math and Labelling
Three separate problems made the savings rate on the Insights page disagree with the savings
rate chart directly above it:

- It averaged each month's percentage rather than dividing the actual dollars, so a single
  unusual month could swing the figure wildly past anything your real income and spending
  justified
- It blended in the current, half-finished month, so the number drifted every day
- It was labelled "Current rate" while actually being a multi-month average — now labelled
  "3-month average"

### Fixed: Pages Disagreeing About the Same Numbers
Several figures were calculated independently in different places and had drifted apart. The
Trends expense chart excluded credit card spending while the cumulative-net line on the same
page included it; the All Accounts overview counted transfers and loan statement rows as
spending while the Dashboard didn't; a budget-streak goal could break a streak the Budgets page
showed as under budget; and the "low balance" insight reported only one checking account's
balance if you had more than one. Every reporting figure now comes from a single shared
definition, so the same number means the same thing everywhere.

### Improved: Existing Investment Formats
The other supported formats got the same depth of extraction while this work was underway.
Fidelity exports now use the file's own download date instead of today's, and correctly identify
stocks, ETFs and funds even when the export leaves its type column blank (previously everything
landed under "Other"). Thrivent's combined stock/ETF holdings are now filed individually rather
than all as ETFs, cash sweep funds are recognized as cash, and holdings without a ticker fall
back to their CUSIP. Principal 401(k) statements now also record their period totals.

## Compass 0.9.8 — Quality of Life 🛠️

A round of small but real quality-of-life improvements ahead of v1.0.

### New: Edit an Account's Interest Rate & Minimum Payment Anytime
Previously, a credit card's APR and minimum payment could only be set once, during import -
there was no way to update them later if a rate changed. Both are now editable directly from an
account's detail view (click any credit card or loan tile), no re-import required.

### New: Backup Reminder
Settings now shows how long it's been since your last backup, with a gentle nudge if it's been
30+ days (or if you've never backed up at all) - so it's easier to notice before it matters.

### Improved: Insights Page Loading State
The Insights page now shows the same loading skeleton as every other page while your data is
being analyzed, instead of a different one-off spinner.

### Improved: Roadmap Refresh
The README's "Path to v1.0" section now reflects everything shipped in the last few releases -
the visual refresh, the balance-integrity fixes, and import duplicate detection.

## Compass 0.9.7 — Import Duplicate Protection 🔍

A focused release closing a real gap: a transaction entered by hand and later seen on an
imported statement had no way to be recognized as the same one.

### New: The Import Wizard Now Catches Possible Duplicates of Manual Entries
Manually-added transactions never had a way to match against a real import - so entering one by
hand and later importing a statement that includes it could quietly double-count it. The import
wizard now checks incoming statement rows against your existing manual entries (same amount, a
close date, and a similar description) and, only when it finds a likely match, shows a
side-by-side comparison before anything is saved: keep both, keep your manual entry, or keep the
imported one. Nothing is ever deleted automatically - "keep both" is the default for anything you
don't explicitly resolve. This step stays out of the way entirely when nothing looks like a
duplicate, which is the common case.

## Compass 0.9.6 — Premier UI Refresh ✨

A visual polish pass ahead of v1.0 - a calmer, more professional look plus a handful of real
month-picker bugs found along the way.

### Fixed: Manually Adding/Editing/Deleting a Transaction Could Corrupt Your Account Balance
If you manually added, edited, or deleted a transaction dated on or before the day you last
entered your account's real balance, the running balance could silently fail to update - e.g.
adding a $300 transfer out of an account showing $315 could still show $315 afterward instead of
$15, throwing off every balance calculated from that point on. This is now fixed: your entered
balance correctly shifts by the change instead of absorbing it. The same stale-balance problem
could also happen when importing another batch of transactions right after - the Import
wizard's "Current balance" field now correctly suggests your balance including the new
transactions instead of the old, pre-import figure, so accepting the suggested value is safe
again. A third, deeper case affected accounts that were originally imported with their own
running-balance column and never had a manually-entered balance at all: adding a second manual
transaction right after a first one could bump every earlier transaction's balance up by the
new amount instead of applying it correctly. All three now share the same fix, so your real
balance stays correct through any combination of manual entries and imports. If an account was
already thrown off by this before updating, re-confirm its real balance once (via a small
re-import through the Import wizard's "Current balance" field) to reset it - this fix prevents
it happening again, but can't retroactively repair a balance that was already thrown off.

### New: A Calmer, More Professional Look
The tiled background texture is gone, replaced by a barely-there gradient. Gold is now reserved
specifically for things you can click or interact with (chart cards, profile switching, the
onboarding checklist), while blue carries everything else - navigation, buttons, and structural
chrome - for a more consistent, less "busy" feel throughout the app.

### Improved: Dimmed and Contained the Glow on Clickable Cards
The gold glow that signals a chart card can be clicked for detail was brighter than intended and
bled out past the card's own edges. It's now dimmer and clipped to the card itself.

### Fixed: Some Month Pickers Were Missing Their Forward/Back Buttons
The Transactions page's month picker had no way to step forward or backward a month - only
Dashboard, Overview, Budgets, Goals, and Reports had them. All month pickers are now consistent.

### Fixed: The Month Picker Could Silently Jump to a Different Month Than Expected
If the real current month had no transactions yet, every month picker used to quietly jump to
whichever past month last had data - easy to miss, and confusing right at the start of a new
month. Every page now always defaults to the actual current month, and each page's selection is
now remembered independently when navigating between tabs, resetting to the current month again
on profile switch.

### New: A Friendlier Empty State for a Transaction-Free Month
The Transactions page now says "No transactions for this month - Add some now!" (with a button
to add one directly) when a month is genuinely empty, instead of a generic "no results" message
meant for search/filters.

### Fixed: "Try Demo Mode" Could Appear After You Already Had Real Data
The empty-month Demo Mode button only checked whether demo accounts already existed, not whether
the profile had any real transactions at all - so it could resurface on a month with no data even
after you'd been actively using the app. It now only appears for a profile that has never had any
real transactions, and correctly reappears if everything is later cleared.

## Compass 0.9.5 — Data Integrity Hardening 🔒

A behind-the-scenes release focused on making sure your data stays correct and intact, even when
something goes wrong mid-operation - plus a handful of real import correctness fixes found during
the audit.

### Fixed: Schema Migrations Could Be Left Half-Applied
Migrations that rebuild a table (rename → recreate → copy → drop) previously ran as several
separate, independently-committed database statements. If Compass or the computer crashed partway
through, the database could be left with a renamed-away table and no replacement. Every migration
now runs inside one real database transaction - a crash or error midway rolls back the whole thing,
leaving your existing data untouched instead of half-migrated.

### Fixed: A Crash Mid-Import Could Leave a Partially Imported File
CSV/XLSX imports inserted transactions one row at a time, each its own independent database write.
Imports now run inside one transaction, so an interruption partway through can no longer leave a
statement half-imported.

### Fixed: Import Summaries Could Mislabel Real Errors as "Duplicates"
Any row that failed to insert - for any reason - was previously counted as a "duplicate skipped,"
even if the real cause was a genuine data or constraint error unrelated to it already existing.
Compass now distinguishes true duplicates from real errors and reports them separately, so the
import summary never quietly hides a real problem behind a reassuring "duplicates skipped" message.

### Fixed: Two Legitimately Identical Transactions in One File Could Be Wrongly Treated as a Duplicate
Two genuinely separate transactions with identical details (e.g. two $5 purchases at the same
merchant on the same day) could collide and get silently dropped as if the second one were a
re-import of the first. Both are now imported correctly, while re-importing an already-imported
file is still correctly recognized as all duplicates.

### Fixed: Capital One-Style Statements (Separate Debit/Credit Columns) Silently Dropped Rows
Banks that export two separate amount columns instead of one signed column - Capital One being the
common example - previously only read the Debit column, so any row with a value only in the Credit
column (a payment, refund, or cashback) was silently skipped. Compass now supports mapping separate
Debit and Credit columns directly, so nothing gets left out.

### Fixed: Saved Column Mappings Could Collide Across Profiles
Two profiles importing the same bank's CSV format could overwrite each other's saved column
mapping. Mappings are now scoped per profile.

### Fixed: A Manually Chosen Sign-Flip Setting Wasn't Saved
The "flip amounts" choice for banks that export expenses as positive numbers wasn't persisted with
the rest of a saved column mapping, so it could be lost on a later import for a custom bank. It's
now saved and restored correctly.

### Fixed: Backups Read the Database File Directly
Backups previously read `compass.db` straight off disk while the app had it open, relying on the
assumption that nothing would ever be mid-write. Backups now take a proper SQLite snapshot first,
guaranteeing a consistent copy every time.

### Fixed: A Restore Could Leave a Mismatched Database/Key Pair
If restoring a backup failed partway through swapping files into place, the live database and its
encryption key could end up as a mismatched pair. Restores are now fully rolled back on any
failure, and the newly restored database is verified to actually open before being trusted.

### Fixed: Impossible Calendar Dates Could Be Silently Accepted
A date like February 31st could previously be normalized into a string and imported as if it were
valid. Dates are now validated against the real calendar before being accepted; amount parsing also
now recognizes trailing "CR"/"DR" suffixes some statements use.

### Cleanup: Removed Dead Code
Removed several unused/unreachable leftovers found during this pass, including an entire unused
Rust command module that wasn't even compiled into the app.

A correctness release for anyone who gets money back into a spending category - a reimbursement,
refund, or shared-cost repayment deposited back into your account and categorized alongside the
original expense.

### Fixed: Spending Categories Ignored Credits Filed Under Them
Category totals across Insights, Reports, Trends, Budgets, Goals, and the Dashboard only ever
summed the debits in a category, completely ignoring any credits (refunds, reimbursements, a
roommate paying you back) filed under that same category. For example, $2,740 spent on Rent with
a $1,700 reimbursement credited back would previously show as $2,740 spent instead of the correct
net $1,040. Every category total now nets debits against credits (excluding credit card/loan
payment credits, which are debt reduction, not refunds, and continue to be tracked separately).
This affects budget progress, category breakdowns, spending insights (unusual spikes, budget
suggestions, category creep, most-improved), and reduce-spend goals.

### New: Clickable Cards Now Signal Themselves
Cards that open more detail on click - Credit Card/Investment Health, debt payoff accounts, and
Dashboard's Bank/Credit Card/Loan tiles - now glow softly and shimmer to signal they're
interactive, and show a "Click for more details" hint after a second of hovering.

### New: A Settings Page
A dedicated home for backup/restore and recurring transactions, linked from the sidebar.
Currency stays USD-only for now.

### New: One-Click Encrypted Backup & Restore
Export Backup bundles your entire database and its encryption key into a single
`.compassbackup` file - no more manually copying `compass.db` and `compass.key` separately.
Restoring is validated before anything touches your live data (a bad or mismatched-key backup
is rejected up front) and takes effect on the next relaunch, which Compass triggers
automatically.

### New: User-Defined Recurring Transactions
Schedule a bill or paycheck ahead of time - monthly, weekly, or every two weeks - from the new
Settings page, instead of only finding out it's recurring after it's already happened a few
times. Reminder-only: nothing is ever posted automatically, you stay in control of every real
transaction.

### New: Bulk Transaction Operations
Select multiple transactions on the Transactions page (checkbox column, "select all" in the
header) to recategorize or delete them all at once, instead of one at a time.

### New: Automated Test Suite
The core balance/category-netting math (`utils.ts`, `voice.ts`, the new `recurring.ts`) now has
unit test coverage via Vitest (`npm test`), so future changes to this arithmetic have a
regression safety net.

### Docs: README Accuracy Pass
Fixed a couple of stale claims - loan and investment statements already accept PDF (the
"Known Limitations" table said otherwise), and the Goals table was missing three real goal
types (Balance Floor, Debt Paydown, Savings Target). The Roadmap section now reflects the
actual path to v1.0.

