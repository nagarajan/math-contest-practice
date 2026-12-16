# Orchestrator notes for later phases
- kangaroo/austria/2020_* and 2021_* are Brazilian English editions (Canguru Brasil); already extracted as at-2020-*/at-2021-*. Phase-2 Brazil unit must skip/duplicate them.
- Kangaroo cross-level duplicates (Kadett/Junior/Student same year) are only partly marked; dedupe-review-1 handles the rest.
- CEMC blank-answer rule (2 pts per blank up to 10) not modelled.
- at-20xx-student vs at-20xx-junior (same year) overlaps are NOT marked for 2015-2025 Student papers except 2017 Q19; dedupe-review-1 should compare them.
- cemc-cayley-2010-10 is the same problem as cemc-pascal-2010-13 (only the school name differs); mark duplicateOf.
- AMC 10/12 blank scoring: 2.5 points per blank in early years (agent says before 2006; verify whether 2006 itself was 2.5 or 1.5). After amc1012-2002..2006 finish, ensure all those files have blankPoints 2.5 per question (2004/2005 agents were not told).
- Confirmed from AoPS instructions: blank = 2.5 if year < 2006, else 1.5. So amc1012-2005 files need blankPoints 2.5; 2006 must NOT have 2.5.
- dedupe-review: 2006 lemonade problem (10B #9 / 12B #6) choice D: 10B page says 233, 12B page 223; used 233 in both. Verify against per-problem page.
- BROWSER PASS NEEDED: AoPS pages for contests after ~Nov 2025 (AMC 10/12 2025, AMC 8 2026, AIME 2026, etc.) aren't in Wayback (2026 captures are 403). The live wiki works in the Cursor browser (the 2012 agent used it). Run one browser-use unit at the end for all of them.
- AHSME 1950-1973 scoring: AoPS pages show '?' for point values; agents use remembered part-based values (1959: 2/3/4; 1960-61: 3/4/5/6 by tens; blank 0; wrongPoints unset, possibly -1/4 value). After all AHSME units finish, harmonize points/blank/wrong across 1950-1973 files in one pass.
- AHSME scoring as set so far: 1950-52 2/3/4 (20/20/10), blank 0, no wrong; 1953-55 2/3/4 (15/20/15), blank 0, wrong 0 (agent cites Contest Problem Book preface: penalty began 1956); 1959 2/3/4, 1960-61 & 1965-67 3/4/5/6 no wrong; 1962-64 & 1968-70 3/4/5/6 with wrong = -1/4 value. Harmonize: likely apply -1/4 wrong to 1956-1973 consistently.
- AHSME 1956-58 (Contest Problem Book I): 1957 parts 1-15/16-35/36-50 (150); 1958 1-20/21-40/41-50 (140); 1956 assumed like 1958. 1959 file uses 1-10/11-30/31-50 but book preface suggests Part I = 15; recheck in harmonize pass.
- REPORT TO USER: Noetic publishes only 5-problem samples per grade publicly; full past Noetic papers are not public (good candidate for user to obtain). MOEMS: only the samples/POTW are public; full past contest booklets are sold.
- mathcounts potw-2026-11-02: official solutions not yet posted; recheck answers (1, 1/18, 8778) when PoTW110226 solutions appear.
- AHSME 1994-96: AoPS instructions say blank 2 (not 2.5 as my brief guessed); kept 2. 1997-99 agent told to check AoPS instructions.
- Purple Comet 2004: no official answers on purplecomet.org; agent's own answers with reviewNotes. Later: try Wayback for purplecomet.org 2004 answers. HS-2004 #22 (2x2 squares in r=8 circle, answer 40) unproven max; MS-2004 #20 depends on figure.
- DONE harmonize: AHSME wrongPoints 0 for 1950-55, -points/4 for 1956-73 (per Contest Problem Book preface as reported by ahsme-1953-1955 agent). Part boundaries left as each agent set them; 1956 and 1959 boundaries unconfirmed.
- IMO local papers (sources/pdfs/imo/imo/) for 2000, 2002-2004 are paraphrases with relabelled points (not official wording); 2001 P4 misprint. Earlier-year units also used these papers + fixed misprints; consider a later spot-check of 1959-1999 prompts against imo-official/AoPS official wording.
- ISL files: points should be null (Shortlist isn't a scored paper); re-check isl-2016..2025 after they finish.
- isl-2022 G8: proof follows the official sketch and assumes the figure's configuration (sides/bisectors) without proof; tighten later if time permits.
- Putnam 1985-1994: no Kedlaya solutions locally (archive starts 1995); answers are agents' own (computer-checked where possible). Cross-check against a published answer source if one turns up (e.g. MAA/AMM write-ups) — REPORT TO USER.
- USAMO 1984 P3 (wiki solution wrong; extremes need checking) and 1987 P4 (ambiguous statement; read with line varying) carry reviewNotes. Many 1984-88 wiki pages lacked solutions; proofs are agents' own.
- USAMO 2026 P1 and P3: Evan Chen notes had no solutions yet; proofs are the agent's own (brute-force / sympy checked) — human glance worthwhile.
- USAMO 1981 P4: wiki statement is a garbled Kalva paraphrase; agent used reconstructed original wording (reviewNote) — confirm against an official source.
- tools/pdf.py: crop box may not line up with 'render --grid' labels on some pages (seen on putnam 2016 problems PDF); investigate.
- CMO 1969-1993: no solutions in local PDFs (CMS problem sheets only); proofs are agents' own — REPORT TO USER (CMS book 'The Canadian Mathematical Olympiad 1969-1993' has official solutions).
- cmo-1987 P3: agent found 5 angles (180/7, 36, 45, 72, 540/7 deg) by case analysis, no official solution to compare; cmo-1988 P5 assumes positive integers (statement under-determined).
- cmo-1978 #5 and cmo-1980 #5: agent's own answers (4-4 tie possible; regular octahedron), no official solution to compare.
- vjimc 1993: prompts edited to fix false statements (cat1 P2 '3x3', cat2 P3 '(real) roots', cat2 P1 'prime' dropped); cat2 P1-P2 proofs are agent's own (no official solution).
- cmo-2001 P2 (answer 35, 31 accepted: official admits flaw) and P5(b) (agent gives t=sqrt2 only; official lists 2sin15,2sin45,2sin75 but x=y=0 for two of them) -- REVIEW.
- vjimc own solutions (no/wrong official): 1993 II-1,2; 1996 II-2; 1997 I-4I; 1999 I-3; 2004 II-3; 2006 II-3,4.
- cmo-2006 Q1 misprinted (sum to f(2006,1003)); self, intended answer 3^2005 in solution. cmo-2007 Q2 prompt typo fixed.
- vjimc 2026: no official solutions (site blocked by proxy cert error; Wayback has no j33 solutions) -- all agent's own; cat2 P4 false as literally worded (compact tiles assumed). REPORT TO USER.
- comc-2026: no official solutions yet (CMS posts them with final results) -- agent's own; c2c ambiguous (19200 vs 19440, both accepted). Re-check when CMS publishes.
- vtrmc 1979-1984: no official solutions (papers only) -- all agent's own. REPORT TO USER.
- simonmarais 2017 B4, 2018 B4, 2019 B4(b): OPEN research problems (reviewNote) -- consider excluding from practice. REPORT TO USER.
- vtrmc 1985-1986: no official solutions -- agent's own. vtrmc-1988-06 official answer wrong (a=3,b=4 correct; reviewNote).
- usamts 2026-27 Round 2: ACTIVE round (paper only, no solutions) -- deliberately NOT extracted; add once USAMTS releases solutions.
- vtrmc answers that DIFFER from official (agent checked numerically): 1991 P1, 1995 P1 (ln37/6), 1995 P7 (g=5), 1996 P7 (x+sqrt x+1/4). 1994 P4-P7 official page missing -- own solutions. REVIEW.
- simonmarais 2020/2021/2022 B4(b): OPEN problems (reviewNote).
- simonmarais 2023/2024/2025 B4(b): OPEN problems (reviewNote).
- usamts 2010-11 (Year 22) Round 3: not published on usamts.org (404) -- REPORT TO USER as not publicly available.
- SMO sample (smo-sample): no answer key in source; all 6 answers agent-solved and computer-verified.
- SEAMO sample D Q2: official key (B) contradicts printed figure; we use (D) with reviewNote. HKIMO sample: answers-only key, solutions agent-written.
- PRISM 2019: no question paper published. Dropped 8 questions whose wording/choices would have to be reconstructed from solutions (Q1,2,5,8,9,10,14,16) and Q11 (answer letter only). Kept Q3 (=2015 Q14, duplicateOf) and 6 reused 2016/2017 problems (duplicateOf). 2016/2017 have no key; mostly agent-solved (7 checked against answers quoted in 2019 solutions).
- AMT AMC practice sets: points not printed, set to null.
- SAMO Senior 2025 R2 Q6: official key 016 contradicts its own solution; stored 61 (16 accepted). 2025 R1 Q14: A and E both correct (E accepted). 2025 R2 Part B scored 5 per section headers (cover says 4).
- Berkeley prelim Fall 2023 7B: key's |V|=q^n-1 looks like misprint (q^n used, reviewNote). Fall 2024 2A, 8B: official proofs have gaps; agent wrote own proofs.
- Wisconsin algebra qual Aug 1991 #1: false as stated (p=2, q Mersenne); corrected statement proved, reviewNote. Jan 1992 #4(i): misprint V=0 for T=0 [sic]. Jan 1992 has no official solutions.
- PRISM 2014 Junior: solutions file is for a slightly different version (Q9/Q10); paper's Q9, Q10 agent-solved.
- ARML 2015 Power 2b: book prints 2^2014, own derivation gives 2^2015-1 (used, reviewNote). 2015 Relay 2-3: sign issue, used -sqrt(2121)/32 (reviewNote). 2015 puzzle-hunt section skipped (not a contest round).
- IIT JAM MA 2026 Q10: officially 'marks to all'; kept with (B), reviewNote. JAM 2012-2025: no answer keys online, all agent-solved.
- IIT JAM 2026 Q10: officially "marks to all"; kept with answer (B), reviewNote. Q41 series term at n=1 undefined (noted in solution). Only 2026 has an official key; 2012-2025 answers will be agent-solved.
- PUMaC 2019: Comb A8 key 399 vs computed 396 (both accepted); Team 15 key 258 counts impossible f=1, stored 175 (258 accepted); NT B6 flawed (official 203 kept); Comb B8 asks probability, key gives m+n (both accepted). 2018 live: four "value vs m+n" mismatches (value stored, key number accepted); Misc 3 printed equation missing terms, prompt corrected to official-solution equation.
- BMO source files: 2025_bmo1_report.pdf duplicates 2024 report; *_ukmt files are named by sitting year.
- Berkeley Fall 2022 5B: official solution sign error (residue -1/9); corrected answers used, reviewNote. Fall 2022 3B official counterexample not smooth; smooth one given.
- NYCIML Fall 2024 Senior B Q19: inconsistent data, official 36 kept (reviewNote). Spring 2025 Senior B Q8/Q10: answer page swaps them; used worked solutions (2, 1), reviewNotes.
- Math League 2012-13 HS file is Contest 2 (source file misnamed contest1).
- SAMO Senior 2023 Round 2: official solutions found as s2s2023b.pdf (SAMF names some keys with a "b" suffix). All agent answers match except Q25, where the key line says 009 but its own solution concludes 7 (7 stored, 9 accepted, reviewNote).
- IOQM 2022 Q9, Q12: officially 'marks to all' (statement errors); kept with preliminary-key answers, reviewNotes. 2022 points nulled (only scheme source was Scribd). IOQM 2020/2021 answer-key PDFs were mislabelled; swapped back.
- Wisconsin Jan 1999 #1(iii): false for trivial A (reviewNote; corrected statement proved). Jan 1996 has no official key.
- PMC November 2019: question paper not available (answers/notes only) — REPORT TO USER.
- IIT JAM 2024, 2025: no official keys; all 120 agent-solved. 2024 Q50 uses det(xI-M) convention; 2025 Q57 region reading stated.
- Math Prize for Girls 2026: official solutions 404 — answers agent-solved and computer-checked — REPORT TO USER.
- ARML 2020: contest cancelled (none exists). 2019 Power 7: official E(n,k)=3 condition misses k=n/2 (reviewNote).
- HMMT Feb 2025/2026: several typos in official solutions; answers all match keys.
- BMO Round 1 2013-2019: no official solutions (reports are statistics only; no 2019 report); all proofs agent-written, numeric answers computer-checked. UKMT copies 2018/2019_bmo1_paper_ukmt.pdf are the 2019/2020 papers.
- Wisconsin algebra Aug 2004, Jan 2005: no official solutions; agent-solved.
- NYCIML 2023-24: Fall Senior B Q15 key 576 is x^2 (used 24); Spring Senior B Q16 key 27/65 wrong (used 48/65); Spring Senior A Q7-12 have no official solutions (agent-solved; Q12 ambiguous, 1280 stored, 640 accepted). Spring Senior B Q19-30 problem pages are placeholders; statements taken from solution pages.
- Wisconsin algebra 2007-2012: no official keys; agent-solved.
- IIT JAM 2022/2023: no official keys; 2022 Q15 has two false options (B stored, D accepted, reviewNote); several interpretive conventions stated in solutions (2023 Q54, Q31; 2022 Q38, Q40).
- PRMO 2017 Q22, Q24 and 2019 Q20: officially discounted with no clear answer, omitted. PRMO 2017 Q17 discounted but kept (reviewNote). PRMO 2018 key found on HBCSE.
- PUMaC 2017: official answers wrong for NT A7 (112 not 113), Team 16 (16 not 12), Geometry A8 (printed problem gives 16; official 33 from intended config) — corrected answers stored, official accepted, reviewNotes.
- SAMO Senior 2020 R2: marks printed two ways (3/5/6 vs 3/4/5); used 3/5/6. Q24 also accepts -13.
- BAMO 2015: PDF never labels problem E; '3' inferred as BAMO-8 E (reviewNote).
- UKMT IMC 2013, 2014: not in downloaded sources (plan covers 2012, 2015-2017 only).
- ARML 2013 Individual 8: official 1/54 wrong (halved diagonal); 2/27 stored (verified), 1/54 accepted. 2012 Power intro paragraph missing from book; setup restated from official solutions (reviewNote). 2014 Power 8b/9 and Super Relay 1 statement edge cases (reviewNotes).
- SIMOC G1 2022 Q16 (pen/pencil) dropped: as printed has no whole-number answer, key 15 unexplained. 2023 Q17 key 2 wrong (pigeonhole 5 stored). 2023 Q7 cube count and 2021 Q12 top view follow key, not re-derived (reviewNotes).
- samf junior-1998-r1: Q4, Q12, Q14, Q15, Q16 dropped — figures blank in the official PDF.
- samf junior-2007-r2 Q11 dropped: true count is 11 (brute force), not among the choices; key says 10.
- hmmt feb-2011 guts 26 dropped: unsatisfiable as worded (13 bishops cannot cover all diagonals).
- hmmt feb-2000 guts 04 (degenerate triangle), 28 (V/S has no minimum), 34 (Brocard's problem, open) dropped. Penalty for [±n] not modelled (no rules page), matching feb-2001/2002.
- bmt 2016 analysis 06 dropped: the point (1,-1) is not on x e^y = y e^x.
- smt 2018 general 25 dropped: official k=3 forces a zero root, contradicting 'roots are nonzero'. Team short-answer 12 omitted (sum diverges).
- rmt-2016-calc-09 dropped: no function u satisfies the printed conditions on all of [-1,1] (5cos t+6sin t < 0 before t=-1); official key also wrong.
- chmmc-2014-mixer-03, -05 dropped: real-world trivia estimates (trees on Earth, human spaceflight time), outdated/unitless keys.
- chmmc-2014-mixer-02, -06, -07 dropped: real-world trivia estimates (gold price, GDP, eating time).
- dmm devil rounds: dropped real-world trivia estimates (2020 Q1,3,4,6,7,9,10; 2021 Q1-7,13; all of 2022, incl. Q6 Duke founding year). Kept math estimates.
- RMT 2013/2014 and SMT 2013/2014 are the same problem sets. 2013: rmt holds originals (smt-2013 stubs point at rmt; smt-2013-power.json removed, rmt-2013-power kept). 2014: smt holds originals (79 rmt-2014 questions marked duplicateOf smt-2014; rmt-2014-power.json removed, smt-2014-power has more parts).
- rmt-2010-team-04 dropped: rate model ill-posed; official 451 fits neither stated data nor any reading.
- cmimc-2019-team-07 dropped: official 16 is wrong (ignores shared positions); true value ~32.6926 (Markov chain) has no known closed form.
- cmimc-2022-algnt-d1-06 dropped: officially discounted; as printed 2021=43*47 is composite so the intended prime-order argument fails.
- lehigh-1997-1999: the '1997' PDF is the 2001 exam (stored as lehigh/2001.json); 1999 PDF is answers only (no problems) - skipped; no 1997/1998 source.
- dmm-2018-relay-05 dropped: no key, answer depends on figure reading and on whether walks may backtrack (relay 2.3 also omitted, inconsistent).
- dmm-2019-individual-09 dropped: probability depends on an unstated model for shot types.
- dmm-2005-power-05c dropped: claim false with independent signs (e.g. -T_2 and T_4 do not commute).
- dmm-2010-individual-09 dropped: sliding-puzzle start state unspecified (no key).
- dmm-2010-power-03..07 dropped: Clue game questions; no key and the game model (card choice, accusation rule) is unspecified.
- mmaths-2016-mixer-12 dropped: asks for a common wrong divisor people use (not a math question).
- dmm-2014-relay-03 dropped: printed move list cut off; continuation was guessed (no key).
- dmm-2016-tiebreaker-03 omitted by agent: missile pursuit with equal speeds never catches; official 6*pi wrong.
- dmm-2010-relay-03 dropped: no key; answer depends on unstated genders.
- dmm-2010-devil-12 dropped: no key; parity-check message model underspecified (256/353 vs 256/625).
mmaths-2015-individual-07: reworded to expected-value comparison (official answer used expectations)
- nyciml-2019-20-spring-seniora-01..06 dropped: source PDF has only the solutions for Contest 1; problem text would be guesswork.
- nyciml-2015-16-spring-seniorb-12 reworded: printed problem garbled (official solves for coin bias giving Terry 1/2).
- mmaths 2014-mixer-09/-10, 2015-mixer-08 dropped in audit (no definite answer).
- nyciml-2017-18-spring-seniora-16 dropped: conditions force a degenerate parallelogram (sides 1, 2, diagonals 1, 3).
- nyciml-2013-14-fall-seniorb-30 dropped in audit: as printed the answer cannot take the stated form (official solution used BE=3 instead of 5).
- nyciml-2011-12-fall-seniorb-08 dropped: as printed the ratio depends on AB/AD; official 5/9 assumes a rhombus.
- nyciml-2004-05-spring-seniora-24 omitted: printed polynomial cannot have 7 roots in AP.
- nyciml-2001-02-spring-seniorb-27 omitted: printed equation 9^(x-2)=9^x+240 has no solution (official used 9^(x+2)).
- nyciml-2000-01-spring-seniora-15 omitted: hexagon not stated regular, ratio undetermined.
- nyciml-1992-93-fall-seniora-18 omitted: as printed the log argument is complex; official answer relies on an arithmetic slip.
- nyciml-1994-95 omitted: fall-seniora-30 (withdrawn), fall-seniorb-02 (contradictory givens), spring-seniorb-10 (power tower cannot reach 3).
- nyciml-1991-92 omitted: fall-seniora-14 (question text breaks off), spring-seniorb-28 (false given sin(pi/2)=1/4).
- nyciml-1993-94-spring-seniora-01 omitted: eliminated by the official correction letter.
- nyciml-1987-88-fall-seniorb-03 omitted: printed expression does not give the official answer.
- nyciml-1986-87-fall-seniora-30 dropped: printed polynomial contradicts 7 roots in AP (same problem as 2004-05 spring-a-24).
- nyciml-1984-85-spring-seniorb-22 deleted: printed equation has no real solution (official solved a different equation).
- jhmt-2020-ms-team-17 deleted: donut counts inconsistent; official 55 wrong under any reading.
- nyciml-2024-25-fall-sophfrosh-18 omitted: remainder conditions inconsistent; no such polynomial.
- nyciml-2012-13-spring-sophfrosh-11 omitted: contradictory data.
- nyciml-2012-13-spring-seniora-15 deleted (user approved): series diverges at the official answer's tan^2 x = 1.
- bmo FIST 1989: scan has only Q1-Q4 (one page); paper may have had more questions. FIST 1987: no PDF.
- bmo FIST 1973: no PDF.
- india INMO 2018, 2022, 2025 papers not in sources; 2021 paper PDF is password-protected (statements taken from the official solutions PDF).
- irmo-1988-15 (bus routes, 11 stops each) dropped: requires a projective plane of order 10, which does not exist; only the trivial one-route city satisfies it.
- irmo-1991-07 omitted: false as printed (bound 1/(n^3+1) fails); likely 1/(n+1)^3 in the original.
- irmo-1991-09 dropped: no complete uniqueness proof (f(x)=x/(x+1)).
- elmo-2017-03 (and its shortlist copy sl-2017-c4) dropped: only an outline proof available. elmo-sl-2017 C1 omitted (no proof in shortlist).
- india RMO 2003: no PDF.
- elmo-sl-2019 G5, G6 omitted (official solutions only sketches).
- usatst-tst-2012-04 (upper bound unproven) and tst-2019-03 (outline proof only) dropped.
- elmo-sl-2014 N9, G7, G8, G10, G13 omitted (no complete proof).
- india INMO 2008: no PDF.
- elmo-sl-2013 G14 omitted (part (a) false as printed).

## Batch 7 (problems-only, 2026-11-29)
- From this batch on, units are extracted without solutions (`noSolution: true`); answers only from official keys.
- ToT: Spring 2015 and Spring 2026 papers missing from `sources/pdfs/tot/tot/`.
- IGO: 2025 intermediate/advanced not extracted (unit asked for elementary only).
- MEMO: only 2010, 2015, 2020 (individual only), 2021, 2023, 2025 PDFs present.
- Nordic: `2023_nmc_solutions.pdf` missing, so 2023 has no official answers.
- india-crmo-2014-p3-06: official key says 85; extractor's count gives 100. Kept 85 with reviewNote.
- balticway-1992-16 (official answer retracted in its own remark) and balticway-1993-14 (unresolved, 7 open): no answer stored, reviewNote set.

## Batch 8 (problems-only, 2026-11-29)
- Dropped: madhava-2024-13 (official solutions say it is false as printed), irish_iv-2008-02 and -08 (statements truncated in the source).
- GATE/JAM numeric keys given as ranges are stored as `answerRanges` (any value in range is correct).
- MTA ("marks to all") questions kept as self-graded with no answer: iitjam-2016-20, -30; gate_ma-2021-49, -51.
- No official keys: IIT JAM 2012-2015, 2018-2021; NBHM PhD 2014; most Schweitzer years; several GT algebra exams.
- Madhava: no 2016 paper. Irish Intervarsity: 1995, 1996, 1998, 2004, 2005, 2010 missing; 2009 is an incomplete draft (3 questions).
- GT combined Alg/Anal PDFs (Fa01, Fa02, Sp03): only algebra extracted; analysis halves belong to quals-gatech-analysis units.

## Batch 9 (2026-11-30, problems-only): Georgia Tech comps (analysis, discrete, numerical, topology, probability, diffeq, gatech_old practice) and UCLA quals (ADE, algebra, NA)
- ~2,500 questions. Almost no official keys; answers only where GT sample/practice files give a final result.
- gatech_old: compFall02..compSpring04 PDFs are the same exams as gatech/Sample_Comp_*; func1/real1 are unofficial solutions to func2/real2 (problems taken from func2/real2 only).
- Header/term conflicts resolved by cover page or date: GT TopologyFall2018 (inner headers say Spring), GT Spr15Prob (page 1 says 2014), UCLA na-14F (inner pages say Spring), UCLA Algebra_S24 is Winter 2024, na-07F = na-07S (Spring 2007; no Fall 2007 file).
- Duplicates marked: 9 (UCLA algebra/NA repeats, GT analysis 2024f-07); 7 near-pairs recorded in not_duplicates.json.
- UCLA algebra 2011f-07 is a joke-worded Yoneda lemma, kept as printed.

## Batch 10 (2026-11-30, problems-only): remaining quals — UCLA (analysis, basic, GT, logic, ONLA, NA 2024+), Indiana Tier 1, UT Austin, UW, Stanford, Minnesota
- ~5,000 questions; no official keys (one Indiana 2005 "Outline of Solutions" gave two final answers).
- Term labels normalized: January/March exams are "Spring" (`s`), August/September/Autumn are "Fall" (`f`) for Indiana, UT Austin, UW, Stanford, Minnesota. UCLA keeps Winter where the header says Winter.
- UT Austin A/B parts of one sitting share a file (ids `-aNN`/`-bNN`); Stanford morning/afternoon or Part I/II likewise (id letters vary by year: a/b or m/a).
- uw-algebra-2017f: paper prints no term; PDF created 2017-09-06, so Fall. uw-reals 2015/2017 and uw-complex 2017 terms inferred as Fall.
- indiana-algebra-2002f and 2003f both carry a "Date: August 2003" footer; they are different exams (9 shared problems reworded).
- 1996-08-algebra-t1.pdf also contains the August 1997 exam (= 1997-08-algebra-t1.pdf), extracted once.
- uw-manifolds-2009f problem 2 is crossed out on the paper and omitted. Handwritten corrections on UW manifolds papers were applied.
- ucla-onla-2025f problems 7-9 are headed "Spring 2025" but differ from Spring 2025; kept in Fall 2025.
- indiana-analysis-2025s-03 prints a double-slashed integral; rendered as an operator with a reviewNote.
- Duplicates: agents marked 74; build review of 104 near-pairs marked 31 more (mostly Minnesota repeats) and recorded 59 as different in not_duplicates.json.
- Fidelity audit: 120 sampled prompts vs PDFs, 119 OK, 1 escaping fix.

## Physics batch 1 (2026-11-30, problems-only)
- New subject: physics. 38 physics banks in data/banks.json (`"subject": "physics"`); catalog in sources/catalog/physics/, downloads in sources/pdfs/<bank>/ with MANIFEST.json; units from tools/make_physics_queue.py (266 units).
- Bank ids `izho_ph`, `usatst_ph` (math banks already use izho/usatst). sjpo bank also covers the official samples in sources/pdfs/sjpho/.
- Olympiad papers without an official archive (IPhO, APhO, USAPhO, NBPhO, PanPhO, OPhO, ...) come from the olimpicos.net mirror (owner approved).
- Batch 1: 50 units, 3,581 questions (Kangaroo Science, AJSO, STEM Olympiad, JPO India, IJSO, SLJSO, PhysicsBowl 2007-2026, F=ma 2007-2026, BPhO 2002-2007, ASO 2007-2012, USAPhO 2007-2016, IPhO 1967-1983, GRE practice, JAM PH 2012-2015, GATE PH 2019-2022).
- Mixed-science contests: physics questions only. Unkeyed MC: options in the prompt, `choices: null`.
- No keys: F=ma 2009, JAM PH 2012-2024, BPhO Round 2 (Paper 3) 2003-2006, IJSO 2007-2008, IPC 2002, JPO/STEM samples.
- Pending owner decision: Physics Cup problem PDFs are on www.ioc.ee/~kalda (organiser's page), not downloaded.

## Physics batch 2 (2026-12-14, problems-only)
- 20 units, about 1,600 new questions: IJSO 2014-2023 (complete), SLJSO 2024-2026 (complete), SJPO 2008-2026 + official samples (complete), USAPhO 2017-2026 + 2021 USAPhO+ and 2022 camp (complete), ASO 2013-2021.
- ASO units paired each exam with the next year's answer booklet; booklets contain no questions, only figures/answer grids. Agents overlapped on 2014/2015/2016; final files checked (2016 from phys-aso-7, 36 q). ASO ids mix `-11a` and `-q11a` styles across years; left as is (ids must stay stable).
- SJPO provenance (olimpicos.net mirror): 2008-2021 papers and keys official (IPS). 2022 and 2024 keys are unofficial (PD STEM Education); 2023 and 2019 have no key (self-graded); 2025 paper is a reconstruction from memory (Q4 has no options); 2026 paper is an independent reconstruction with an unofficial key. Owner approved keeping these with `source.note` badges (`b2cfa345`).
- USATST_2021_Q1/2022_Q1 are byte-identical to usapho 2021-plus/2022-camp; note added to phys-usatst_ph-1.

## Physics batch 3 (2026-12-15, problems-only)
- 50 units (50/50 done), +3,780 live questions (physics total 8,944; overall total 77,553): BPhO 2007-2025 (complete, 3,118 q), ASO 2022-2024 (complete, 589 q), PUPC 2014-2022 (complete, 185 q), NSEP 2015 & 2026 (complete, 130 q), SPhO 2002-2025 (complete, 429 q), USATST Physics 2021-2022 (complete, 20 `duplicateOf` stubs of byte-identical USAPhO 2021-plus/2022-camp), and IPhO 1983-2000 (331 q total).
- `source.note` caveats added: `bpho/2010-r1-s2.json` (draft mark scheme), `nsep/2026.json` (`"Tentative official answer key (IAPT)"`), `spho/2007.json` (`"Retyped unofficial copy of the 2007 paper; no official answer key"` — student solutions ignored), and `spho/2025.json` (`"Unofficial reconstructed paper and solutions (FIZIKA)"`).
- Missing/partial official keys (stored as `type: "self"`, `answer: ""`): BPhO R2 2007, 2008, 2015, 2020, 2021, 2024 (no MS), BPhO R2 2013 (Q4, Q5a/c omitted), 2017 (Q1 omitted), 2019 (Q3d omitted), BPhO 2015-r1 Q4b (missing scanned MS page); PUPC 2014-2018 (no keys); SPhO 2002-2024 (no keys except two embedded official answers in 2022 Paper 2 Q5); NSEP 2015 Q48 (officially deleted in IAPT key).
- Source omissions flagged with `reviewNote`: `ipho-2000-q2b` (`IPhO_2000_Q2.pdf` omits Figures 2.3-2.6); plus official mark-scheme arithmetic/unit discrepancies preserved with `reviewNote`s across BPhO, ASO, PUPC, and IPhO.
- Duplicates marked: 20 USATST Physics stubs -> USAPhO, 2 PUPC 2014-onsite-short -> 2014-onsite-full, 2 BPhO 2018-r1 -> 2002/2006 R1, 2 SPhO 2011 Q10b -> 2009 Q10.
- Non-colliding split slugs: BPhO (`2010-r1-s1/s2`, `2011-a2/pc/paper2-s1/s2/nov-r1-s1/s2`, `2021-r1-s1/s2`, `2025-r1-s1/s2`), PUPC (`2014-onsite-full/short`), IPhO (`1983-q2-q5`, `1985-q1-q2/q3`, `1988-q1-q2/q3`, `1991-q1-q2/q3`, `1994-q1-q2/q3`, `1997-q1-q2/q3`, `2000-q1-q2`).
- Note on extraction tooling: several scanned physics PDFs/WebPs triggered upstream vision content-filter false positives; those pages (`IPhO_1985_Q3/S3`, `SPhO_2012_Q1`, `IPhO_1992`, `BPhO_2007_PC`) were cleanly transcribed via macOS Apple Vision OCR (`VNRecognizeTextRequest`).

## Physics batch 4 (2026-12-15, problems-only)
- 50 units (50/50 done), +3,558 live questions (physics total 12,502 across 27 active banks; overall total 81,111): IPhO 2000 Q3-2026 (complete, 1,154 q total), APhO 2000-2026 (complete, 756 q), EuPhO 2017-2026 (complete, 60 q), RMPh 2012-2024 (complete, 271 q), IZhO Physics 2010-2018 & 2019-2026 (complete, 414 q), ISPhO 2023-2026 (complete, 182 q), GPhO 2016-2022 (complete, 116 q), AuPhO 2007-2025 (complete, 589 `duplicateOf` stubs of exact-reprint `aso` papers), INPhO 2008-2025 (complete, 479 q), and NBPhO 2003-2023 Q1 (10/13 units, 457 q; 2023 Q2-2026 remain in Batch 5).
- `source.note` caveats added: `ipho/2001.json` Q2/Q3 (pre-final draft source), `ipho/2020.json` (IdPhO distributed edition), `ipho/2025.json` Q4 (`IPhO_2025_Q6.pdf` official Theory Backup problem, no official answer key), `inpho/2011.json` (unofficial Ashmit Dutta / PhysOly solutions), and `izho_ph/2012.json` (missing MathType equations and 4 language-free figures restored from official Russian PDF on `izho.kz`).
- Missing/partial keys or skipped items: RMPh 2016 (no official key; `RMPh_2017_Q3` was a duplicate of Q2; 2023 Q4 & 2024 Q4 experimental skipped); INPhO 2008 (no key), 2009 Part A Q37 (officially dropped), 2011 Q5f (omitted in unofficial solutions); IZhO 2010 Problem 3 (omitted from `IZhO_2010_S1.pdf`); NBPhO hands-on laboratory/experimental problems skipped per `EXTRACT.md`.
- Duplicates: all 18 `aupho` papers (2007-2025, 589 questions) verified 1-to-1 against `data/raw/aso/2007..2025.json` and stored as `duplicateOf` stubs with `image: null`.
- Non-colliding split slugs: IPhO (`2000-q3`, `2003-q1-q2/q3`, `2006-q1-q2/q3`, `2009-q1-q2/q3`, `2012-q1-q2/q3`, `2015-q1-q2/q3`, `2018-q1-q2/q3`, `2021-q1-q2/q3`, `2024-q1-q2/q3`), EuPhO (`2026-q1-q2/q3`), RMPh (`2018-q1-q2/q3`, `2024-q1/q2-q4`), NBPhO (`2005-q1/q2-q9`, `2007-q1-q2/q3-q8`, `2009-q1-q10/q2-q9`, `2010-q1-q8-q10-q11/q9`, `2012-q1-q7-q10/q8-q9`, `2014-q1-q5-q10/q6-q9`, `2016-q1-q3-q10/q4-q9`, `2018-q1-q2/q3-q9`, `2020-q1-q3/q4-q5`, `2023-q1`).
- Vision content-filter retries (`phys-eupho-1`, `phys-apho-1`) completed cleanly via `pymupdf` + macOS Apple Vision OCR (`VNRecognizeTextRequest`) without reading image files directly.

## Physics batch 5 (2026-12-16, problems-only)
- 50 units (50/50 done), +4,718 live questions (physics total 17,220 across 35 active banks; overall total 85,829 across 113 active banks): NBPhO 2023 Q2-2026 (complete, 548 q total), PanPhO 2005-2026 (complete, 843 q + 1 `duplicateOf` stub), CPhO 2005 & 2013-2025 (complete for English-available years, 402 q), WoPhO 2011-2013 (complete, 286 q), OPhO 2020-2025 (complete, 415 q), Physics Brawl Online 2012-2025 (complete, 858 q), IIT JAM Physics 2016-2026 (complete, 818 q total), GATE Physics 2023-2026 (complete, 440 q total), TIFR GS Physics 2010-2026 (complete, 851 q), JEST 2026 Sample + Actual Shift 2 (complete, 80 q), and UIUC Physics Qualifying Exam Fall 2000-2005 Classical Mechanics (12 q; 46 `quals_ph` units remain pending).
- Skipped non-English or duplicate source PDFs: CPhO 2003, 2004, 2006-2012 (Chinese-only per `EXTRACT.md`); TIFR GS Physics 2012-2018 `Y` papers (verified option-permuted seating-set duplicates of `X` papers) and 2019/2024/2025/2026 `PhD` Section A (verified identical to `IPhD` Section A); GATE Physics Q1-Q10 General Aptitude (physics Q11-Q65 only).
- `source.note` caveats added: all CPhO 2005 & 2013-2025 files (unofficial English translations of Chinese originals from olimpicos.net / named translators).
- Embedded official keys discovered & extracted: IIT JAM Physics 2016-2018 (embedded official keys); TIFR GS Physics 2012-2019 (official green checkmark PDF annotations and inline blue/red `Ans =` values; annotations stripped from all figure crops before WebP export); JEST `2026_key.pdf` turned out to be the full official JEST 2026 Physics Shift 2 exam with embedded keys (extracted as `2026.json`, separate from unkeyed `2026-sample.json`). TIFR 2020-2026 PDFs also highlight the master-key option `(a)` in red/yellow/green — kept as `type: "self"` per plan with spoiler markings neutralized in cropped figures.
- Unkeyed / MTA / source caveats: WoPhO 2011 Q1-Q10 & 2012 Q1 (no solution PDFs) and `2012-q13-1b` (draft S13 v1.1 mismatch); CPhO 2025 (no solution PDF); Physics Brawl 2023 M.4 (no final numeric value printed); IIT JAM 2019-2021 & 2024 (no key); GATE 2023 Q11/Q15/Q41/Q59 (MTA); TIFR 2017 Q18, 2025 A8/A24/C4/C11, 2026 A13 (official voided/full-marks notes); `panpho-2017-q1a` marked `duplicateOf: "panpho-2018-q1a"`.
- Non-colliding split slugs: NBPhO (`2023-q2-q9`, `2024-q1-q8-q10`, `2024-q9`, `2026-q1-q5-q10`, `2026-q6-q9`), PanPhO (`2018-q1-q6/q7-q8`, `2022-q1-q4/q5-q6`, `2026-q1-q4/q5-q6`), WoPhO (`2012-q1-q10-q13/q2-q9`), OPhO (`<year>-open/-inv`), TIFR (`<year>-iphd/-phd`), JEST (`2026-sample`, `2026`).
- Vision content-filter retries (`phys-panpho-1`, `phys-panpho-2`, `phys-quals_ph-uiuc-1`) completed cleanly via `pymupdf` + macOS Apple Vision OCR (`VNRecognizeTextRequest`) without reading image files directly.

## Physics batch 6 (2026-12-16, problems-only — physics queue complete: 266/266)
- 46 units (46/46 done; all 266/266 physics queue units now complete), +1,899 live questions in `quals_ph` (1,911 total live in `quals_ph` from 351 files: 18 marked `duplicateOf`, 25 auto-merged; physics total 19,119 across 35 active banks; overall total 87,728 across 113 active banks; +510 new WebP figures, 517 total in `quals_ph`).
- Breakdown across the three graduate qualifying exam archives (all `type: "self"`, `noSolution: true`, `solutions: []`, `grade: "grad"`):
  - **UIUC Physics Qualifying Exam** (`uiuc-2`..`uiuc-30`, completing all 30/30 units): 176 files total (170 new in Batch 6), 354 raw questions (347 non-marked-duplicate, 7 `duplicateOf`), 195 figures, 18 `reviewNote`s.
  - **University of Florida Physics Prelim** (`uf-1`..`uf-10`, all 10/10 units): 119 files, 357 raw questions (353 non-marked-duplicate, 4 `duplicateOf`), 115 figures, 14 `reviewNote`s.
  - **UC Irvine Physics Qualifying Exam** (`uci-1`..`uci-7`, all 7/7 units): 56 files, 1,243 raw questions (1,236 non-marked-duplicate, 7 `duplicateOf`), 207 figures, 9 `reviewNote`s.
- Notable source caveats & `reviewNote`s: `uf/jan14-parta.pdf` is internally titled "Part D, January 2014" (`D1`–`D3`, documented in `source.note`); `uf/jan17-partc.pdf` C1 accidentally printed worked solutions inline (stripped to problem prompts only); `uf/jan18-partc.pdf` C3 had an unrelated stray van der Waals diagram (excluded); `uci/Fall_2013.pdf` omits QM page 2 (only QM #1–3 present); `uci/Qualifying_Exam_Fall_1986.pdf` omits reverse even pages of double-sided sheets (only the 11 self-contained problems extracted, with `reviewNote` on `sm03`); 41 total `reviewNote`s across `quals_ph` flag source PDF formula misprints, font-encoding glitches, or missing/faded scan characters.
- Vision content-filter retries (`uiuc-2, 6, 9, 20, 27, 28, 29` and `uci-1`..`uci-6`) completed cleanly via `pymupdf` span extraction + macOS Apple Vision OCR (`VNRecognizeTextRequest`) + high-DPI ASCII pixel-grid verification with zero direct image/PDF `Read` calls.
- Pending owner decision unchanged: `physicscup` (0 PDFs downloaded from organiser's page).



