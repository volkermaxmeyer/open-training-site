# Court Cards

Pickleball sessions a group of advanced players (around 4.0 and up) can run without a coach, one phone page per session:
https://courtcards.org/

A free, non-commercial side project, built in my spare time by Volker Max Meyer, a product manager and service designer in Berlin, with Claude Code.

<p>
  <img src="docs/screenshot-start.png" width="240" alt="Goals home: the group picks what it wants to get better at">
  <img src="docs/screenshot-session.png" width="240" alt="Session Card: three drills, the video plays inside the card">
  <img src="docs/screenshot-drill.png" width="240" alt="Drill Card: one drill for one shot, with the part of the video that shows it">
</p>

## The problem

I coach an advanced group in my pickleball club and play along while I do. Good drills are spread across hundreds of YouTube videos, most of them written for two players, and none of them is a plan a group can pull up on court. My assumption is that players who want to train without a coach mostly end up playing matches instead. The test under Status is there to check it.

## What it does

Goals home, the first page, asks what the group wants to get better at and offers ten goals, such as "Win the dink battle". Each goal opens a 30-minute session of three drills. Each of the three Stages shows one sentence, the part of a coach's video that demonstrates the drill (it plays inside the card after a tap), the rules, how to make it easier or harder, and what good looks like. At the end two thumbs ask whether the session worked without anyone explaining it. A second way in, Shots, leads from twelve shots to 50 Drill Cards, each one drill for one shot.

## Where it comes from

This site is one of three interfaces on a private training system I built for my group.

```text
                  ┌──────────────── private ────────────────┐
 YouTube videos   │ Base: skill ladders, drills, weekly     │──▶ Coach: plan a session, plus
 + research on    │ themes, session frame, tactical and     │    a Coach Card for a second court
 teaching tactics │ mental cues, strategy playbook          │──▶ Court Cards (this repo)  
                  │                                         │──▶ Under the hood: what the base
                  │ Quality loop: guard scripts, feedback   │    contains, on one page
                  │ after every session                     │
                  └─────────────────────────────────────────┘
```

In December 2026 the base holds 122 drills distilled from 205 reviewed videos, all in one shared vocabulary. The interfaces only read from it, so a new one is cheap to add, and the base was built with more of them in mind. It started as a Google Doc for my own training and grew into a system once I saw that other players could use the same material.

## How I keep AI output honest

Claude Code wrote most of the code and much of the content. I set the goal, the rules and the priorities, and I approve or reject the work at fixed points. The checks themselves run by machine:

- 167 tests, among them a contrast test that fails below 7:1 and a test that keeps `DESIGN.md` and the CSS tokens in sync. They run before every publish commit and every push; red tests stop the release.
- A leak guard on every commit and push, so private notes and paths never reach this public repository ([how it works](docs/how-it-works.md#leak-guard)).
- A version number and a changelog line for every push, and a script that waits until Vercel serves the pushed commit.
- In the private base, three scripts check the vocabulary, the cue consistency and the links on every change. Every new drill's video link is checked against frames from the video before the drill is saved, because an audit in July 2026 found 26 of 100 links pointing to the wrong moment.

## Product decisions

- Cards follow the video, which is usually a pair drill, and groups of four get one warning line: never two balls with pace on one court. Translating every drill for four players had been the most expensive step, and it produced forms nobody had played.
- The video plays inside the card and stops where the drill ends, because court time is short.
- Taps only: no typing, no login, no cookies. Text and background keep at least 7:1 contrast so the page stays readable in the sun.
- The look is playful on purpose. The players should enjoy opening it, and a sober dashboard style was tried and dropped.
- The AI kept proposing test programmes sized for a startup. I cut the first test down to one question: is it needed?

## Status

Live since November 2026 with nine sessions, ten since December. Groups beyond my own have not used it yet. A lean test through the club's coaches runs until January 2027: do groups play a session and come back to it? The project goes on if at least one thumb comes from someone other than me by 15 January 2027.

## What I learned

- Building got cheap, reach did not. Ten sessions and 50 Drill Cards are live, and the feedback so far comes only from the club's coaches and organisers.
- Reading my own pages as the target player found 11 wording problems I had missed.

How the site is built, published and guarded: [docs/how-it-works.md](docs/how-it-works.md).

## Credits

The drills are demonstrated in videos by these channels. Each card plays only the part that shows the drill; all
videos remain theirs.

- Backpaddle Pickleball
- Briones Pickleball Academy
- Building Pickleball
- Cam Luhring
- Catherine Parenteau
- Coach Jess | Athena Pickleball
- Cracked Pickleball
- Ed Ju
- Enhance Pickleball
- Friday Pickleball
- In2Pickle
- Jack Munro
- John Cincola Pickleball
- Pickleball Hub
- Pickleball Instruction
- Pickleball Studio
- PickleballCentral
- Pickleballdotcom
- PickleballPlaybook - Austin Hardy
- Pickleburner
- PlayPickleball.com
- PrimeTime Pickleball
- Richard Pickleball
- Selkirk TV
- Simone Jardim Pickleball
- tanner.pickleball
- ThatPickleballGuy - Kyle Koszuta
- Troy Akin Pickleball
- Walker Sisters Pickleball - Angie & Alex Walker
- Zane Navratil Pickleball

## License

The code is under the [MIT license](LICENSE). The content is not covered by it: the session texts and drill cards in
`src/content/` and the counts in `src/data/overview.json`. Ask before reusing them. The videos belong to the channels
listed above.

## Contact

Volker Max Meyer · [LinkedIn](https://www.linkedin.com/in/volkermaxmeyer/) · pickleballinberlin@gmail.com
