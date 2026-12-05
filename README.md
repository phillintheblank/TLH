# MIGS Simulator

A browser-based simulator of laparoscopic gynaecological surgery: a 3D scope view of the pelvis, a uterine
manipulator, instruments driven by your hands or the mouse, complications and an end-of-case debrief. Eight cases
share the one pelvis, and you choose between them on the start screen:

- **Total laparoscopic hysterectomy** with bilateral salpingectomy: 21 steps, five instruments.
- **Robot-assisted total laparoscopic hysterectomy**: the same operation, step for step, with the wristed
  instruments of a surgical robot in place of the straight ones. The wrists turn by themselves to suit each step.
  21 steps, five instruments.
- **Laparoscopic myomectomy** of a single anterior fundal fibroid: 9 steps, seven instruments.
- **Laparoscopic salpingectomy** for a ruptured right tubal ectopic pregnancy with haemoperitoneum: 7 steps, three
  instruments.
- **Laparoscopic ovarian cystectomy** for a dermoid cyst of the right ovary, keeping the ovary: 7 steps, four
  instruments.
- **Laparoscopic supracervical hysterectomy** with bilateral salpingectomy, for prolapse, keeping the cervix: 19
  steps, four instruments.
- **Laparoscopic sacrocolpopexy**, which carries on from the supracervical hysterectomy in the same patient: a
  Y-shaped mesh from the vagina and cervix to the sacral promontory. 11 steps, five instruments.
- **Pelvic anatomy**, which is not an operation: 54 structures of the normal pelvis, at the surface and under the
  peritoneum of the sidewall and of the front of the sacrum, to be toured, found and named. A tour can add
  pathology to the pelvis: fibroids, of any of the FIGO types, and benign ovarian cysts (a simple cyst, a dermoid and
  an endometrioma), each shown through the scope, cut open and on ultrasound.

Two things set it apart. **Hand control:** cameras track both hands, each hand drives its own instrument at the
same time, a pinch works the instrument, and an open, flat hand acts as a clutch. With two cameras a hand also
drives depth: push it forward and the instrument goes in. With one camera the tip follows the tissue under it.
**A picture built to look like a scope view:** light that comes from the scope tip, a camera pipeline with automatic
exposure and glare, wet translucent tissue, and sealing, smoke and bleeding that behave like the real thing.

**Try it:** https://phillintheblank.github.io/TLH/ (Chrome or Edge on a laptop or desktop; the camera needs the
`https` address or `localhost`).

**The review site:** https://laparoscape.com/ carries the hysterectomy and the pelvic anatomy case as they were in
Build 1.9, played with the mouse, for colleagues to review before they go to learners. It is built from this repository (see [The review site](#the-review-site)).

**The lab:** https://phillintheblank.github.io/TLH/lab/ is a separate page for tissue that moves. Its first model
is a free-play dissection of the right retroperitoneum to find the ureter (see [The lab](#the-lab)). The simulator
above is not changed by it.

It is an educational rehearsal tool with simplified anatomy and tissue behaviour. It is not a validated assessment and
does not replace supervised training. The score comes from the simulator's own rules.

## Controls

| | Hands | Mouse |
|---|---|---|
| Move an instrument | Move that hand; both work at once | Move the mouse: the selected instrument swings about its port |
| Depth | Two cameras: push that hand forward to go in, draw it back to come out. One camera: the tip follows the tissue under it | Wheel: slides the instrument in and out along its shaft |
| Grasp, seal, cut with the hook, aspirate, place a bite | Pinch thumb to first two fingers, hold as needed | Click, hold as needed |
| Fire the bipolar cut blade | Relax, then pinch again on the sealed zone, or `C` | Right-click or `C` |
| Hold an instrument still | Open that hand flat (clutch); curl it again to carry on | `Space` or `X` switches hands; the other holds |
| Hold with one hand and work with the other | Keep that hand pinched on what it holds, and work with the other | Click with the grasper to take hold, then `Space` or `X` for the other hand: the grasper keeps what it holds until it is clicked again |

Keyboard in either mode: the number keys change the selected hand's instrument (`1` up to the number of instruments
on the case's tray), `W A S D` tilt and deviate the uterus, `Q E` push it cephalad (in the sacrocolpopexy these move
the vault on its probe), `+` and `-` advance and withdraw the scope, arrow keys aim it, `G` guidance, `U` the positioning guide, `L` anatomy labels,
`M` sound. Withdrawn all the way to the port, the scope looks more toward the head, to show the brim and the edge of
the bowel and omentum above it. The picture holds still unless the scope is moved or a step moves it. With the mouse, `Esc` frees the cursor for the panels and a click on the picture takes the instruments again.

The anatomy case is played by pointing and has its own short list on its start sheet: click a structure, `Space` or
`Enter` for the next, `B` back, `1` to `4` to choose a name, `P` to put the peritoneum back or open it again (at a
fibroid, to see through the uterus or show its surface again).

## Cases

The start screen offers the cases; the choice is remembered, and `?case=tlh`, `?case=rtlh`, `?case=myo`, `?case=ect`,
`?case=cyst`, `?case=lsh`, `?case=scp` or `?case=anat` in the address picks one.
Everything outside the case is shared: the pelvis, the instruments, hand and mouse control, depth, the picture,
bleeding, the step engine and the debrief. The pelvis comes two ways. *Plain*, it is the bowl of the wall with the
ureters and the iliac vessels under its peritoneum, the uterus and adnexa, the bladder and the rectosigmoid.
*Dressed*, it is the pelvis the anatomy case shows: sidewalls with their vessels, nerves and ureters under the
peritoneum, the folds of the front wall, the uterosacral folds and the pouch behind the cervix, the sigmoid over the
left brim on its mesocolon, the promontory, and the bowel above the brim. The anatomy case and, since Build 1.9, the
total hysterectomy (the laparoscopic one and, with it, the robot-assisted one) have the dressed pelvis. The other
five operations still have the plain one.

**Total laparoscopic hysterectomy.** One side is finished before the other is started, the right first. The advanced
bipolar does everything up to the colpotomy, and the monopolar hook is used for the colpotomy alone.

| Step | What you do | What it teaches |
|---|---|---|
| Survey | Hold a tip at each sidewall beside the ureter, under the adnexa. While it is there the ovary on that side lifts anteriorly and the ureter's course along the sidewall shows. On the left the sigmoid, which lies over the brim, is drawn toward the midline with the ovary | Both ureters found before any energy is used; the adnexa has to be lifted off the sidewall to show the ureter under it |
| Mesosalpinx | The grasper in the other hand takes the tube near its fimbrial end, lifts it and keeps hold. Then four bites, each sealed and then cut: the first on the mesosalpinx between the fimbriae and the ovary, the others just under the tube, in order to the cornu. As each is cut the tube comes free that far and is lifted further, clear of the next bite. The freed tube is let go, stays on the cornu and falls back behind the uterus | Lifting the tube shows the first bite and keeps the jaws off the ovary; traction on what is already free shows the next. Hug the tube: the ovary keeps its supply |
| Utero-ovarian ligament | Three burns between the cornu and the ovary: toward the uterus, toward the ovary, then between the two. Cut through the middle burn | Sealed tissue on both sides of the cut; a pedicle left on the uterine side |
| Round ligament | From the utero-ovarian pedicle, two bites of peritoneum carry the incision forward across the top of the broad ligament: seal each, then cut it. Then seal and cut the round ligament | One incision from the back of the broad ligament to the front; divide mid-ligament |
| Posterior leaf | The grasper in the other hand takes the cut end of the round ligament on the uterus, retracts it toward the midline and keeps hold. Then four bites down the marked line: a short burn seals each, the blade cuts it | The round ligament retracted opens the broad ligament and puts the leaf on stretch; skeletonized vessels; the ureter falls away laterally |
| Anterior leaf | With the round ligament still retracted, three bites down to the vesicouterine fold, then two across that side's half of the fold to the midline, each sealed and then cut | Where the fold lifts freely off the lower segment |
| Bladder | The grasper in the other hand takes the cut edge of the bladder flap, lifts it and keeps hold. Hold the closed bipolar, or the suction tip, under the lifted edge: three places, from beside the bladder pillar in to the midline. No pinch or click. The instrument sweeps the edge down by itself, and the flap stays one sheet with the leaf beside it | The plane on stretch, entered laterally and carried in to the midline, and no energy in it |
| Uterine vessels | Three burns at the cervicouterine junction: against the uterus, beside that one, then between the two. Cut through the middle burn | Sealed vessel on both sides of the cut; the ureter is 1.5 to 2 cm lateral |
| Cardinal ligament | Seal and cut along the cervix, down to the cup rim. Then the other side, starting with its tube | Staying inside the uterine pedicle |
| Colpotomy | Hook round the cup rim: the front and the sides, then the back with the uterus anteverted | Staying on the cup |
| Delivery, cuff | Deliver through the vagina (a button). Close the cuff in two layers with one suture: five stitches from the right angle to the left, each an anterior bite and then a posterior one, then four run back to the right, each a single bite through both edges | Full-thickness bites; a second layer over the first |
| Final check | Lower the pressure to 8 mmHg. The right uterine pedicle oozes and blood collects in the posterior cul-de-sac until the bipolar controls it. Aspirate the blood from the cul-de-sac, then confirm both ureters | A second look at low pressure; a dry pelvis before leaving |

- **The peritoneum of the cul-de-sac is one sheet, and it stretches** (Build 2.2), asked for by the surgeon after he
  looked at 2.1. The peritoneum over the uterosacral ligaments was two folds, and the medial face of each ended at
  the rectosigmoid: with the uterus moved to one side or the other that edge was seen to cut through the bowel, and
  the peritoneum's surface slid over the ligament under it. It is now one sheet from sidewall to sidewall, joined in
  the midline, which runs into the back of the cervix above and into the rectosigmoid below; and it stays in place
  and stretches as the uterus is moved, as the round ligaments do. It is described with the uterosacral ligaments,
  below.
- **Three corrections by a surgeon after he looked at 2.0** (Build 2.1): where the first bite of mesosalpinx is
  asked for; a tube that comes free of the ovary and lifts as its mesosalpinx is divided; and the uterosacral folds,
  redrawn against two operative photographs of the posterior cul-de-sac that he sent. The photographs were looked
  at and nothing of them is in the page. Each correction is described in its place below. The five operations
  whose description names the scope now give a 5 mm umbilical scope, where they gave a 10 mm one (the
  sacrocolpopexy, which carries on from the supracervical hysterectomy, names none).
- **A colleague's review** (Build 2.0). Build 1.9 was shown to a second surgeon, and this build is what she asked
  for: a guide to where the uterus should be at each step, the other hand's grasper in the steps that need it, the
  mesosalpinx in four bites from its most distal part, three burns on the utero-ovarian ligament, the bladder taken
  from lateral to medial, the uterosacral ligaments under their peritoneum, and five changes of wording
  (*vermiculation* for the ureter's movement; contained morcellation recommended if the uterus cannot be removed
  intact; venous bleeding that *may* show itself once the pressure is lowered; cystoscopy as an individualized
  decision that depends on the case and the attending surgeon).
- **Where the uterus should be.** Each step that wants the uterus somewhere shows a transparent outline of it
  there. Bring the uterus into the outline with the manipulator: the pad shows a ring where its knob belongs, and the
  slider a mark for how far to push. When the fundus is within a centimetre and the cervix within 4 mm of where the
  step wants them, the outline turns green and fades and the step's prompts begin. Until then the one prompt is to
  position the uterus, and the scope stays back far enough to show the uterus and the outline together. It asks once
  a step. *Position guide*, on the step card beside *Set this exposure for me*, or `U` turns it off, and it stays
  as it was set from one case to the next. *Set this exposure for me* still takes the uterus there. The guide
  belongs to the step engine, so the supracervical hysterectomy, the myomectomy, the salpingectomy and the
  cystectomy have it too. The sacrocolpopexy, which has a probe and no manipulator, and the anatomy case do not.
  The picture is the size it was: the button is on the step card, and the slider's mark is drawn over its track.
- **The other hand.** Three things have to be held by the grasper in the other hand before a step's work can be
  done, and each is prompted first: grasp at a mark, carry to a second mark, and keep hold. The **tube**, near its
  fimbrial end, lifted about 1.3 cm, for the mesosalpinx, and further as each bite frees it (below). The **cut end of the round ligament** on the uterus,
  retracted about a centimetre toward the midline, for the posterior leaf and the three bites of the anterior
  leaf. The **cut edge of the bladder flap**, lifted about a centimetre, for the bladder. A prompt names no hand:
  either may hold, and the other works. Without the hold the bipolar gives no seal there and the bladder is not
  swept, the page says what to hold first, and energy pressed there counts as a step begun without its exposure.
  The checklist beside the step lists the hold with the uterus's position. The grasper lets go by itself when the
  hold is over: the tube when its last bite is cut, the round ligament when that side's upper pedicles are all
  free, the flap when that side's bladder is down. What is held gives a little and no more: a divided round
  ligament moves only on the held side of its cut, and the flap's edge tents where it is held.
- **The uterosacral ligaments lie under peritoneum** (Build 2.0; redrawn in Builds 2.1 and 2.2). They are
  retroperitoneal, like the ureter, and are drawn like it. Each raises a ridge of peritoneum, a little paler along
  its crest where the ligament shows through, which comes down on its lateral side to the peritoneum of the pelvic
  sidewall, at the foot of the posterior leaf, and on its medial side into the cul-de-sac, with no edge and no bare
  ligament anywhere. In Build 1.9 the ligament itself was seen, as a cord with a sheet of peritoneum hung from it.
  **Since Build 2.1 it is drawn on stretch, in the wall's own peritoneum.** It has the pelvic wall's colour, fat and
  vessels, a narrow crest, and hollow sides that leave the ligament steeply and flatten into what they meet. In 2.0
  it was the leaves' translucent peritoneum, lighter than the wall, and read as a loose sheet gathered at the
  sidewall. **The two ligaments diverge round the rectosigmoid.** They leave the back of the cervix 2 cm apart and
  each runs up and out before it sinks into the wall (8.6 cm apart at their far ends, against 6.4 in 2.0), thinner
  toward the sacrum where 2.0's thickened (2.7 mm at the cervix to 1.8 mm, from 2 to 3.2), and each ridge runs out
  to nothing where its ligament goes into the wall.
  **Since Build 2.2 the peritoneum behind the cervix is one sheet.** In 2.1 there were two folds, one over each
  ligament, and each fold's medial face stopped at the near flank of the rectosigmoid, with an edge there: between
  the two edges the bowel ran up bare to the vagina, and with the uterus held to one side an edge stood in the
  bowel's side and was seen to cut through it. Now one sheet runs from the right sidewall up over the right
  ligament, down into the cul-de-sac, across the midline, up over the left ligament and down to the left sidewall.
  In front it is fixed to the back of the cervix and vagina, 1.3 cm further down the vagina in the midline than at
  the ligaments, and from there it comes back to the rectum: the bottom of the cul-de-sac, which 2.1 left open
  between the vagina and the bowel. Close behind the cervix, where the ligaments are near each other, it hangs
  between the two and the rectum lies under it; further out, where they have parted, each side of it comes down to
  the floor of its pararectal gutter or onto the flank of the rectosigmoid and passes into the bowel there, a
  millimetre under the bowel's surface, so that the bowel is seen to come out from under the peritoneum. None of it
  ends in the open. **It stretches and does not slide.** Every place on the sheet is a place in the peritoneum,
  settled once with the uterus in the middle. Over a ligament it is fixed to the ligament. Three centimetres or
  more from a ligament it is fixed to what it lies on: the floor, the wall, or the bowel, with which it goes when
  the sigmoid is moved. Between, it goes with the ligament less and less the further from it, so that beside a
  ligament that is drawn across the pelvis the sheet is stretched on one side and gathered on the other, and a
  ligament never overruns the place where its own peritoneum comes down. The sheet carries the wall's pattern from
  where it lies at rest: when the uterus is pushed up or held to one side the vessels on a ridge are drawn out with
  it, as a round ligament's are. In 2.1 a fold was laid out afresh for each position of the uterus, feet and all,
  and took the colour, fat and vessels of whatever part of the wall it then stood over, so the pattern stood still
  while the fold moved through it. The skirt below each posterior leaf's foot carries its pattern in the same way.
  On the lateral side there is a trough between the ridge and the sidewall with the wall for its floor, where 2.0
  had a crease along the ligament. The hypogastric nerve's lower end lies deeper, under the ridge's lateral side. A
  click on a crest is that side's uterosacral ligament; lateral to it, it is that side's posterior leaf; between
  the two ligaments it is the peritoneum of the pelvic wall, and belongs to neither side. The ridges follow the
  ligaments as the uterus is moved and, with the uterus out, to the cuff. Blood in the cul-de-sac lies on the sheet
  between the ridges and beside them, not under it. The suction is asked for at a place in that blood which the
  scope sees and which an instrument can be brought to in a straight line from one port or the other (Build 2.1):
  the longer ridges stand between the ports and part of the floor behind them, and in free depth an instrument
  aimed there stops on the ridge. This is the dressed pelvis, so the anatomy case shows the same sheet. Where its
  tour opens a sidewall, that side's ridge opens with it, as a ureter's does, and the ligament is seen bare with
  the cul-de-sac's peritoneum still coming up to its medial side. Where it opens the rectovaginal space, the
  sheet's front edge is cut from the vagina and goes down with the rectum, and the back of the vagina is bare
  between the ligaments (Build 2.2). Its mark for the posterior cul-de-sac is on the sheet, in the bottom of the
  pouch; in 2.1 it was on the back of the vagina, which the sheet now covers there. The plain pelvis of the other
  five operations still draws the ligaments as cords, and since 2.1 on the same new course and with the same taper.
- **The pelvis is the anatomy case's** (Build 1.9). The operation is done in the pelvis that the pelvic anatomy case
  shows, with nothing of the tour's own: no windows in the peritoneum, no marks, and no pathology. What lies under
  the peritoneum is seen as the tour sees it with the peritoneum whole, as ridges: each ureter, the common, external
  and internal iliac vessels, the genitofemoral nerve, the ovarian vessels above the brim, the umbilical folds. The
  ureter that is identified, marked, measured from and injured by heat is that one ureter, on its course under the
  peritoneum. Energy on the peritoneum over an iliac vessel, the aorta or the vena cava is a major vascular injury,
  as it was on the plain pelvis's iliac vessels, and the record names the vessel. The names under the pointer are the operation's, with the anatomy
  case's names for what the plain pelvis did not have. Three things had to be settled for an operation that the
  tour, which cuts nothing, never met:
  - *The left ureter.* The sigmoid lies over the left brim and, with the ovary, hides nearly all of the left ureter.
    The lift that shows a ureter (below) also draws the sigmoid toward the midline on the left, by six tenths of
    what the tour's views of the left sidewall sweep it, and the ureter then shows along the sidewall as on the right.
  - *The posterior leaf.* Below the leaf's foot the anatomy case has a sheet of peritoneum that joins the leaf to the
    uterosacral fold. It is the foot of the same leaf, and the leaf's fourth bite opens it: it draws back to the
    sidewall with the cut edge, and the uterine vessels are seen from behind as they were.
  - *Behind the cervix.* The peritoneum on the back of the cervix goes with the specimen. What lies on the back of
    the vagina below the colpotomy stays, open at the cuff's edge, and closes with the cuff. The uterosacral folds
    stay on their ligaments and follow them to the cuff (redrawn in Builds 2.0 and 2.1, above).

  The deep uterine vein and the superior vesical artery, which lie under the leaves, are the tour's to show: an
  operation that opens the leaves shows its own uterine vessels and cardinal ligament there and does not draw them.
  The ovarian vessels inside their ligament are drawn only where the tour opens a sidewall, as before. The steps, the instruments, energy, the scoring and the debrief are unchanged.
- **Seal, then the blade.** Everything the bipolar divides is sealed first and then cut with the blade: right-click
  or C with the mouse, a second pinch by hand. A burn on a pedicle (a bite of mesosalpinx, the utero-ovarian and
  round ligaments, the uterine vessels, the cardinal ligament) takes 1.3 to 2 seconds, until the tone completes. A bite of peritoneum is
  thin and takes about a fifth of a second. Holding on does not cut. The blade on a bite that was not sealed cuts
  it and it bleeds. The hook opens nothing before the colpotomy.
- **The uterine vessels and the utero-ovarian ligament** each take three burns, a jaw's width apiece, and the step
  asks for them in order: on the vessels against the uterus, beside that one, then between the two; on the ligament
  toward the uterus, toward the ovary, then between the two (Build 2.0; it was one seal). Cut anywhere but through
  the middle of the three and the debrief says so and the pedicle oozes. In free depth a tip within about half a
  centimetre of the burn asked for counts as on it.
- **The mesosalpinx** is four bites in order from the fimbrial end (Build 2.0; it was two), and each is asked for
  by name. A seal or a cut anywhere but on the next bite is refused, and the page says which way to go. The tube
  stands for its mesosalpinx: jaws on the lifted tube over a bite are on that bite.
  **The first bite** (Build 2.1) is asked for on the web of mesosalpinx between the fimbriae and the ovary, halfway
  between the tube and the ovary's side of it. In 2.0 its mark was 1.4 mm from the middle of the tube, which is on
  the tube; it is now 3.3 mm from it. The other three are 4 mm under the tube, as they were.
  **The tube comes free as it is divided** (Build 2.1). Once the first bite is cut the fimbriated end is no longer
  tied to the ovary, and the grasper that holds it lifts it off the ovary; each further bite frees more of the
  tube, which lifts with it. A whole tube may be carried 1.6 cm from where it lies, as before; after each cut that
  grows by the length of tube between the jaws and the last part still attached (2.1, 3.7 and 5.3 cm after one, two
  and three bites on the right). The
  freed length hangs straight between the jaws and the last part still attached, and the fimbriae hang from the
  jaws. After each cut the grasper keeps its traction by itself: anteriorly, a quarter of a centimetre further for
  each bite, and half a centimetre a bite back toward its own port, which keeps its shaft and the tube off the
  next bite. A hand that is being driven carries the tube where it likes within the same limit. The cut edge of
  mesosalpinx on the ovary's side stays where it lay, and the scope stays on the bites and does not follow the
  lifted tube. On the right the fimbriated end is 1.5 cm from the middle of the ovary when the tube is first held,
  and 2.6 and 3.6 cm from it after the first and third cuts. In 2.0 the tube stayed tied along its whole length
  until the last bite, however much had been divided: it could not be lifted off the ovary, and the grasper that
  held it lay over the next bite. The tube is grasped a little nearer its end than it was (nine tenths of the way
  along it, from 0.84), so that the jaws are clear of the second bite.
- **The ovary lift.** At the survey, and when the ureters are confirmed at the end, the ovary on a side lifts about
  2 cm anteriorly while a driven tip is within about 3 cm of that side's ureter along the sidewall, and settles back
  when the tip leaves. On the left the sigmoid is drawn aside with it and returns with it (above).
- **The bladder** comes down in halves, one with each side, and on each side from lateral to medial (Build 2.0; it
  was from near the midline outward): the first hold is beside the bladder pillar, where the anterior leaf is
  already open, and the last is nearest the midline. A hold counts only once the cup is pushed cephalad and the
  flap's cut edge is lifted in the other hand's grasper, and the page says so if either is missing. An instrument
  that is already resting at the edge when the step begins has to stay twice as long. A press of the bipolar there gives no energy. The bladder's peritoneum and the anterior leaf beside
  it are one sheet: as the bladder goes down the foot of the leaf goes with it, so one cut edge runs from each round
  ligament down the leaf and across the bladder.
- **The cuff.** The first layer closes it, anterior edge then posterior for each stitch. For the second the closed
  cuff is turned end-on to the scope and the same suture is run back between the first stitches, one bite through
  both edges for each.
- **Low pressure.** The ooze is 45 mL a minute, from the cut end of the right uterine pedicle, about 2 cm from the
  ureter. The blood runs back into the cul-de-sac and stands there beside the rectum, as much as has been lost: a
  millilitre or two shows as a small pool under the cuff. The energy stops by itself when the bleeding does. The
  case cannot be ended until less than a millilitre is left, and the suction tip takes blood only where blood is.
  Blood lost earlier in the case collects in the same place.
- **The bipolar** has a blunt, rounded tip: white coated jaws round a grey ridged sealing plate with a blade track.
- **The needle driver** stays closed on a half-circle needle, held two thirds of the way back from its point and
  angled 45 degrees forward. The needle's point is the working tip: the driver rides above the tissue.

**Robot-assisted total laparoscopic hysterectomy** (Build 2.3). The same patient and the same operation, step for
step and rule for rule: what is sealed, cut, held and scored is the laparoscopic hysterectomy's own, and so are its
pelvis, its ports, its hands (forceps in the left, sealer in the right) and its teaching. What differs is the
instruments. Each is the robot's own of one on the hysterectomy's tray. It does what its namesake does, and the page
calls it by its own name in every step, prompt, hint and line of the debrief.

| On the tray | In place of | What is drawn | How it is worked |
|---|---|---|---|
| Cadiere forceps | the grasper | Steel jaws 2 cm long, flat and slim, round at the nose, with a window down each and fine ridges on the face that grips. Both open, 30 degrees between them | As the grasper |
| Vessel sealer, curved jaw | the advanced bipolar | Slate-coloured jaws 2 cm long, carried 2.6 mm to one side in a curve and narrowing to a rounded nose. The lower is fixed and the upper opens 40 degrees. A pale band and a dot on the upper jaw's back, a bare sealing plate on each meeting face, a gunmetal housing with a slot along each side and a black cover along its top, a round hinge, and behind it a short steel wrist | As the bipolar: hold to seal, then right-click, C or a second pinch fires its blade |
| Monopolar curved scissors | the monopolar hook | Curved steel blades 1.3 cm long that open 29 degrees, under a grey tip cover that sleeves the wrist | Hold to burn: **the blades stay open**, and the burn is at the point of the lower blade. A right-click or C closes them: a cold cut, which cuts nothing in this case |
| Needle driver | the needle driver | Stout jaws 1 cm long, closed on the same loaded needle | As the needle driver |
| Suction | | The bedside assistant's: the straight suction-irrigator | As before |

The shafts are 8 mm, where the straight instruments' are 5 mm. Nothing that is drawn carries a maker's name or mark.
The vessel sealer is drawn after two photographs that the surgeon who asked for the case supplied, and the others
after their maker's published jaw lengths and opening angles and published pictures of them. Those were looked at;
nothing of them is in the repository or the page.

**The wrists.** Every one of these but the suction ends in a wrist, and the trainee does not work it. The tip goes
where the mouse or the hand puts it, exactly as a straight instrument's does, and everything the rules see is as it
was: the tip, and the straight line to it from the port. The wrist then turns the end of the instrument by itself, to
suit what the step in hand asks of that hand and the side its port is on:

| When | The end of the instrument |
|---|---|
| Short of the step's next target, a bleeding point, or what the other hand is to take hold of | Turns toward it, and straightens as the tip arrives |
| At a pedicle to be sealed: utero-ovarian ligament, round ligament, uterine vessels, cardinal ligament | Lies across it, the jaws' hinge along it |
| At a bite of peritoneum: the mesosalpinx, the top of the broad ligament, a leaf, the vesicouterine fold | Lies along the line of bites, a jaw to each side of the sheet as the scope sees it |
| At the cup's rim, for the scissors | Comes down onto the vagina, to within 35 degrees of square to it, the blades opening away from it |
| At the cuff, for the needle driver | Turns so that the needle passes square to the cuff and curves down into it |
| Holding tissue | Lies along the pull, jaws toward where the tissue lay |
| Nothing asked of it, or a change of instrument | Lies straight |

- **It keeps inside its range.** The forceps, the scissors and the needle driver have a cable wrist: the jaws swing on
  one pin, and the link that carries that pin pitches on a second, 9 mm behind it and across it. Each joint is turned
  up to 55 degrees for ordinary work and up to 80, all it has, to hold tissue up. The vessel sealer has a jointed
  wrist, 1.3 cm long: four short steel links rolling on hinges set across one another in turn, each pair sharing a
  bend one way, up to 45 degrees for ordinary work and 60 at most. Whatever the wrist does, the tip stays where it was
  put and the shaft comes through its port.
- **It does not hide its own tip.** The end of an instrument stands at least 40 degrees off the scope's line of
  sight (where a straight instrument would itself be more end-on than that, a few degrees more than the straight
  one at most), does not fold back over its own shaft in the picture, and is not laid into the surface its tip is
  on.
- **It keeps clear.** Only as much of a bend is made as leaves the end of the instrument, from its tip back to where
  its shaft begins, passing through nothing that a shaft cannot sweep through: the pelvic wall and the large organs.
- **An arm that is let go holds still.** A hand that is not being driven keeps its wrist as it is. One that holds
  tissue goes on lying along its pull, and one that has let go while it was not being driven straightens.

**Laparoscopic myomectomy.** A 4.5 cm fibroid in the anterior fundal wall of a larger uterus, in a woman who wishes
to conceive.

| Step | What you do | What it teaches |
|---|---|---|
| Survey | Hold a tip beside the fibroid and each cornu | Map the fibroid and the tubes before cutting |
| Vasopressin | Tell anaesthesia (a button), then inject three sites with the injection needle until they blanch | The warning comes first; aspirate before injecting |
| Hysterotomy | Trace a transverse incision across the summit with the hook | Depth: stop at the white, whorled fibroid |
| Enucleation | Lock the tenaculum on the fibroid with one hand; with the other divide the attachments (hook, or bluntly with the suction tip); seal the pedicle at the base with the bipolar, then divide it; carry the fibroid to the marked spot | Traction and counter-traction; the vessels are at the base; do not lose the specimen |
| Haemostasis | Bipolar on the two bleeding edges only | Sparing energy on myometrium |
| Deep layer | Three stitches, near edge then far edge | Close the dead space |
| Serosa | Four stitches, about 5 mm from the edge | Edges together, little raw surface |
| Extraction | Bag the fibroid (a button) | Contained removal |
| Final check | Lower the pressure, control the ooze, aspirate, adhesion barrier | Look again at low pressure |

- **Two more instruments:** a laparoscopic tenaculum, which locks on the fibroid and stays locked until it is
  clicked or pinched again, and an injection needle. An atraumatic grasper slips off the fibroid, and the tenaculum
  does not lock on anything else.
- **Traction is required.** No attachment divides until the fibroid is held. The fibroid gives about a centimetre
  to the pull, comes up out of its bed as it is freed, and follows the tenaculum once the last attachment is cut.
  Pulling it away from an attachment brings that attachment into view.
- **What counts against you:** energy on a tube, an ovary, the bladder or bowel; the cavity entered (the hook held
  on the floor of the bed); the pedicle divided without a seal, which bleeds briskly; vasopressin before anaesthesia
  was told; more than six seconds of bipolar on the uterine wall away from a bleeding point; stitches placed off the
  layer or at the very edge; the fibroid let go away from the marked spot; blood loss above 200 mL.
- **The uterus** swells smoothly over the fibroid, opens along the incision, drapes over the fibroid as it comes
  up, is left with a bed, and sinks back as each layer of the repair goes in. Vasopressin blanches it.

**Laparoscopic salpingectomy for a ruptured tubal ectopic.** A 7-week pregnancy in the ampulla of the right tube
has ruptured. About 500 mL of blood and clot lie in the pelvis and the tube is still bleeding. The uterus, the left
tube and both ovaries are normal, and the uterine manipulator is in place.

| Step | What you do | What it teaches |
|---|---|---|
| Aspirate | Put the suction tip in the blood; hold it on the clot over the right adnexa until the clot clears | Clear the view first; the pelvis will not stay dry while the tube bleeds |
| Find the pregnancy | Hold a tip beside the uterus, the swollen right tube and the left tube | Confirm the diagnosis and look at the other tube before removing anything |
| Lift the tube | Grasp the tube beside the pregnancy, toward its fimbrial end, lift it, and keep hold | Hold the tube, not the pregnancy; lifting stands the mesosalpinx up |
| Mesosalpinx | With the bipolar in the other hand, four bites, each sealed and then cut: the first on the mesosalpinx between the fimbriae and the ovary, the others just under the lifted tube, in order toward the cornu. The tube comes free and lifts further as each is cut | Stay on the tube and off the ovary's supply; the same bites stop the bleeding |
| Isthmus | Seal the tube about 1 cm from the cornu, then cut | A short stump, off the cornu; the tube comes away in the grasper |
| Remove the tube | Bag it (a button) | Contained removal; histology |
| Wash out and check | Lower the pressure, control the ooze from the stump, aspirate the remaining blood and clot | Look again at low pressure |

- **The blood** starts at 500 mL and covers the floor of the pelvis. Suction takes it down. Four clots, one of them
  over the right adnexa, clear only with the suction tip held on them. The estimated blood loss on the screen and in
  the debrief counts the 500 mL that was there on entry.
- **The rupture bleeds until its supply is sealed:** 30 mL a minute, about 16 after the first bite of mesosalpinx,
  about 2 after the second and none after the third, when the bites have passed the pregnancy. Time spent before
  the mesosalpinx is blood lost.
- **The tube has to be held up** for the mesosalpinx and the isthmus (Build 2.0; before, a lifted tube was a line
  on the checklist). Without it the bipolar gives no seal there, and the page says to lift the tube first. The
  mesosalpinx is the shared step: four bites in order, as in the hysterectomies, and since Build 2.1 the first is
  asked for between the fimbriae and the ovary and the tube comes free and lifts further as each is cut. Here the
  tube is grasped where it was, beside the pregnancy.
- **Grasping the pregnancy itself** tears it: the jaws let go, 12 mL is lost at once and the rupture bleeds half as
  fast again.
- **Once the tube is divided** it goes where the grasper that holds it goes. Let go, it falls onto whatever lies
  under it.
- **What counts against you:** energy on the left tube, an ovary, an infundibulopelvic ligament, the bladder, the
  bowel, a ureter or the iliac vessels; mesosalpinx or isthmus cut without a full seal (the stump bleeds briskly);
  the pregnancy grasped; the tube let go before it is bagged; the isthmus divided flush with the cornu, or leaving a
  long stump; a step started without its exposure (uterus deviated to the patient's left, tube lifted); more than
  150 mL lost during the operation.

**Laparoscopic ovarian cystectomy.** A 4 cm dermoid cyst in the right ovary of a woman who wants the ovary kept.
The aim is to take the cyst out whole and leave as much working ovary as possible. The uterus, both tubes and the
left ovary are normal.

| Step | What you do | What it teaches |
|---|---|---|
| Survey | Hold a tip beside the uterus, the cyst and the left ovary | Look before you touch, and check that it looks benign |
| Steady the ovary | Grasp the utero-ovarian ligament and keep hold | Hold the ligament, never the cyst |
| Incise the cortex | Hook along the marked line on the free border, in short bursts; stop when the cortex parts | Depth: the cyst wall is directly under the cortex |
| Enucleate | Let go of the ligament, hold the cut edge of the cortex, and push the cyst off it with the suction tip, place by place, round to its base | Traction and counter-traction; blunt dissection; no energy in the plane |
| Remove the cyst | Bag it (a button) | Contained removal: the cyst is opened only inside the bag |
| Haemostasis of the bed | Touch each of two bleeding vessels with the bipolar | The least energy that stops it, for the sake of the ovary |
| Wash out and check | Lower the pressure, control the ooze, aspirate, and clear anything spilled | A second look at low pressure; washing out a spill |

- **The ovary and its cyst.** The right ovary is drawn stretched over the cyst. The incision parts the cortex. As the
  plane is worked the cortex draws back and the cyst comes through it, then rolls off its bed and, once free, comes
  to rest in the pelvis. The ovary is left as an open cup with a raw bed, and is not sutured.
- **Three ways to rupture the cyst:** energy held on cortex that is already cut (about a second), energy on the cyst
  wall (under half a second), or a grasper closed on the cyst itself. A ruptured cyst lies slack, three lumps of its
  contents land in the pelvis, and the case cannot be ended until suction has cleared them.
- **Counter-traction.** The suction tip opens the plane only while the grasper holds the cut edge of the cortex. The
  jaws go with the edge as it draws back.
- **Energy on this ovary** is not an injury but is counted. The seconds of bipolar on it are in the debrief, and more
  than 8 counts against you. Stopping the case's three bleeding points takes under 4.
- **What counts against you:** the cyst ruptured; more than 8 s of bipolar on the ovary; energy on the other ovary,
  either tube, an infundibulopelvic ligament, the bladder, the bowel, a ureter or the iliac vessels; hook energy on
  the cortex off the marked line; a step started without its exposure (uterus deviated to the patient's left, ovary
  steadied); more than 100 mL lost.

**Laparoscopic supracervical hysterectomy.** A woman with stage III uterovaginal prolapse who is to have a
sacrocolpopexy. The body of the uterus comes out and the cervix stays, as the anchor for the mesh. The case ends with
the specimen out and the stump dry.

It is the total hysterectomy as far as the uterine vessels and uses the same steps for that, in the same order: the
survey and both ureters, then on each side the mesosalpinx, the utero-ovarian ligament, the round ligament, the
posterior leaf, and the anterior leaf with its half of the vesicouterine fold. Those steps are the same code, so
since Build 2.0 they have the tube held up and four bites of mesosalpinx, three burns on the utero-ovarian
ligament, and the round ligament retracted for the leaves, and since Build 2.1 the first bite between the fimbriae
and the ovary and a tube that comes free as it is divided. From the bladder on it differs:

| Step | What you do | What it teaches |
|---|---|---|
| Mobilize the bladder, each side | The flap's cut edge lifted in the other hand's grasper; two holds under it, the lateral one first, where the total hysterectomy takes three | Only as far as the amputation needs |
| Uterine vessels, each side | Three burns at the internal os, the third between the first two, cut through the middle one, before the other side is started | The ascending branch, against the uterus. The cardinal and uterosacral ligaments are left alone |
| Amputate | Hook round the cervix at the internal os: the front first, then the back with the uterus anteverted | The level of the cut; exposing the back of the cervix |
| Remove the specimen | Bag it (a button) | Contained extraction: contained morcellation is recommended |
| Secure the stump | Bipolar on the bleeding vessel, then held on the canal until it is coagulated | Haemostasis of the stump, and why the canal is treated |
| Low-pressure check | Lower the pressure, control the ooze, confirm both ureters | A second look at low pressure |

- **What stays.** When the cut is complete the body of the uterus lifts off and the manipulator is withdrawn. The
  cervix stays on the vagina with its cardinal and uterosacral ligaments, and rests near neutral where a vaginal cuff
  would fall back. There is no cup, no colpotomy and no cuff, and no needle driver on the tray.
- **Shared with the total hysterectomy:** the sealing rules, bleeding from a pedicle cut unsealed, near misses at the
  ureter, the distance from each uterine seal to the ureter, the injuries and the scoring.

**Laparoscopic sacrocolpopexy.** The same patient, straight after the supracervical hysterectomy: the pelvis starts
as that case leaves it. A probe in the vagina takes the manipulator's place and moves the vault, with the same pad
and keys.

| Step | What you do | What it teaches |
|---|---|---|
| Move the sigmoid | Three pushes with the suction tip sweep it to the patient's left | Exposing the promontory. Bowel is swept, not grasped |
| Identify the landmarks | Hold a tip beside the promontory, the right ureter at the brim and the left common iliac vein | What bounds the safe ground, before any incision |
| Open the promontory | Hook down the marked line, then two sweeps to clear the fat | The anterior longitudinal ligament has to be seen bare |
| Incise down the gutter | Hook from the promontory down the right pararectal gutter to the cul-de-sac | Medial to the ureter and the uterosacral ligament, lateral to the rectum |
| Posterior dissection | Vault pushed up and tipped forward; four sweeps on the vaginal side | The rectovaginal space: stay on the vagina |
| Anterior dissection | Vault tipped back; the bipolar or the grasper held at the bladder's edge, three places, and the instrument sweeps it further down | The vesicovaginal space |
| Fix the posterior leaf | Needle driver: a suture at each far corner of the leaf and one on the cervix | Each bite takes the mesh |
| Fix the anterior leaf | The same, with the vault tipped back | The bladder lies just beyond the leaf |
| Fix the mesh to the promontory | Hold the vault at its natural level, then two bites through the mesh into the ligament over S1 | Tension; S1, not the disc; clear of the midline vessels |
| Close the peritoneum | Four bites from the promontory to the cul-de-sac | No mesh is left uncovered |
| Low-pressure check | Lower the pressure, control the ooze, confirm both ureters | A second look. Cystoscopy follows |

- **The promontory.** This case adds a sacral promontory to the posterior wall, the left common iliac vein crossing
  above it and the middle sacral vessels in the midline. The sigmoid starts across it.
- **The incision** opens as a window over the promontory, which shows fat until it is swept and then the white
  ligament, and as a bed down the gutter. The closure draws it shut from the top, and the arm of the mesh goes under.
- **The mesh** comes in at the first fixing step: two leaves over the cervical stump and an arm along the gutter. The
  posterior leaf lies between the uterosacral ligaments. A corner suture is taken by the hand on that side, and the
  guidance changes hands for it.
- **Tension** is read from where the probe holds the vault when the first promontory suture goes in: pushed hard up
  (the last fifth of its travel) fixes the mesh under tension, and low (the first third) leaves it slack. After the
  second suture the probe is out and the vault stays where the mesh holds it.
- **What can go wrong:** the hook on, or a needle into, the left common iliac vein (a major vascular injury); the
  middle sacral vessels opened by energy or by a bite at the medial edge of the mesh (presacral bleeding, controlled
  with bipolar); a bite at the L5 to S1 disc; a needle through the bladder, the bowel or a ureter; and energy on the
  bowel, the bladder, a ureter or the iliac vessels, as in every case.
- **What counts against you:** all of those, mesh fixed tight or slack, a step started without its exposure, energy
  off target, and more than 100 mL lost.
- **Sources** for the figures in this case's teaching text, found through PubMed: the left common iliac vein lies a
  mean 27 mm above the mid-promontory and the middle sacral vessels within a few millimetres of it (Wieslander et al.
  2006, [doi:10.1016/j.ajog.2006.07.045](https://doi.org/10.1016/j.ajog.2006.07.045)); the right ureter, right common
  iliac artery and left common iliac vein are all within 3 cm of it (Good et al. 2013,
  [doi:10.1016/j.ajog.2013.02.039](https://doi.org/10.1016/j.ajog.2013.02.039)); and mesh erosion after
  sacrocolpopexy is less common with a supracervical than with a total hysterectomy (Nassif et al. 2022, a
  meta-analysis, [doi:10.1097/AOG.0000000000004901](https://doi.org/10.1097/AOG.0000000000004901)).

**Pelvic anatomy.** Not an operation: a normal pelvis to learn on sight, with nothing to seal, cut or score but
recognition, to which a tour can add fibroids and benign ovarian cysts. It is this site's alone (the review site
does not carry it).

- **What it holds:** 54 structures in two tiers. *At the surface* (32, seen without opening anything): the fundus,
  cornu, round ligament, tube, fimbriae, ovary, utero-ovarian and infundibulopelvic ligaments and mesosalpinx; the
  bladder, the vesicouterine fold, the anterior leaf of the broad ligament, the median, medial and lateral umbilical
  folds and the deep inguinal ring; the isthmus, the uterosacral ligaments, the posterior cul-de-sac, the rectosigmoid
  and the posterior leaf; the promontory, the common iliac bifurcation, the ureter at the brim, the external iliac
  artery, psoas, the genitofemoral nerve, the pelvic sidewall triangle and the ureter on the sidewall; and, above the
  brim on the right, the cecum, the terminal ileum and the appendix. *Under the
  peritoneum* (22): the left common iliac vein and the superior hypogastric plexus, in front of the sacrum; the
  internal iliac artery, its posterior division and its vein, the external iliac vein, the obliterated umbilical artery
  and the superior vesical artery that leaves it, the uterine artery, the deep uterine vein and the obturator vessels; the obturator and hypogastric nerves; the
  ureter under the uterine artery and in its tunnel; the lateral and medial pararectal spaces, the lateral and medial
  paravesical spaces, the cardinal ligament, and the vesicovaginal and rectovaginal spaces. Each has a name, where it
  is and how to know it, and why it matters to a surgeon. Both sides are there, and two things are shown again on
  the left because they differ: the ureter at the brim (under the sigmoid, crossing the common iliac artery) and the
  hypogastric nerve (nearer the ureter).
- **Where the brim lies** (re-laid in Build 1.2, measured on the running page): the common iliac artery divides
  3.0 cm from the middle of the promontory on the right, and the right ureter crosses it there, 2.8 cm from the
  promontory. The infundibulopelvic ligament crosses the external iliac artery 2.3 cm lateral to the ureter. The
  internal iliac artery gives off its posterior division about 3 cm below the bifurcation. The aorta divides 6.5 cm
  above the promontory, and the left common iliac vein crosses the midline with its nearer edge 2.7 cm above it. The
  superior hypogastric plexus lies a little to the left of the midline and divides 2.2 cm below the promontory into
  the two hypogastric nerves, each a band 3.5 mm wide that ends lying on the lateral side of the uterosacral ligament.
- **Three ways to use it,** chosen on the start sheet with which tier to cover. *Tour* shows each structure in turn,
  marked in the picture, with its text; pointing at anything names it, `L` names everything in the view and `G`
  hides the marks. *Find it* names a structure and you click on it: a miss says what you clicked and gives a hint,
  the same structure on the other side is a miss, and three misses or *Show me* give the answer. *Name it* marks a
  structure and offers four names; it also asks eight questions about how structures lie to one another (what
  crosses over the ureter, what divides the pararectal space, the order at the cornu). The two tests take the
  structures in a fresh order each time, one view after another, and end with results: how many were right first
  time, what to revise and how each of those went, a breakdown by region, and the slowest.
- **The picture:** the scope and the uterus are set for each view (fifteen views, from a survey of the whole pelvis
  to the base of the broad ligament) and can still be moved. For a view of the retroperitoneum the peritoneum of
  that sidewall, or of the front of the sacrum, is opened as a window (`P` puts it back, to compare) and whatever is
  in the way is held aside: the adnexa, the bladder, or the sigmoid on the left. With a sidewall opened, the fold of
  the infundibulopelvic ligament is gone with the rest of the peritoneum and its vessels are left as a thin cord. The vesicovaginal and rectovaginal spaces are shown opened as the
  hysterectomy and the sacrocolpopexy open them. One probe points; it comes in from the side the pointer is on and
  is in the picture only while it points. Under the picture a small map shows the pelvis from the port with a frame
  round what the picture shows now.
- **Behind the uterus** (corrected by a surgeon in Build 1.5). The posterior leaf of the broad ligament leaves the
  uterus along a line down the uterus's side, from the cornu to the leaf's foot beside the cervix, so nothing shows
  between the two: before, the leaf ran straight from the cornu to its foot, the uterus is waisted between them, and
  the uterine vessels showed through the gap. A fold of peritoneum stands over each uterosacral ligament and falls
  away on both sides of it to the floor of the cul-de-sac, with no gap under it; where the foot of the posterior leaf
  stands over the ligament, the leaf comes down onto the fold. The two folds lie either side of the rectosigmoid.
  Each ends on whatever lies under it, the floor, the rectosigmoid or the back of the vagina, and follows the uterus
  when it is anteverted and pushed cephalad, so a fold does not cross the bowel. Between the folds the back of the
  cervix and the top of the vagina are covered by serosa. The ligaments taper into the sacrum, the left one further
  from the midline, since the rectosigmoid lies between it and the midline. The leaf's line on the uterus and the
  ligaments' ends are the shared pelvis's, so the operations have them too; the folds and the serosa behind the
  cervix are drawn by the anatomy case.
- **The fat on the colon** (corrected in Build 1.5) is a lobulated fringe down each side of the sigmoid, the
  rectosigmoid and the cecum, where the appendices epiploicae hang, running on round the mesenteric border
  underneath. On the rectosigmoid it runs all the way down to where the bowel passes behind the cervix. The front of
  the bowel, which faces the scope, is bare from end to end: nothing crosses it.
- **The peritoneum over the ureters, vessels and nerves** (corrected by a surgeon in Build 1.6). What lies on the
  pelvic wall lies under the wall's peritoneum, not on it, and is seen as the peritoneum it raises: a smooth ridge
  that comes down to the wall on either side with no edge, with the peritoneum's own fine vessels running across it,
  less fat over its crest, and a little of the colour of what is under it showing through. So the ureter is a pale
  band that swells as a wave of vermiculation passes, an iliac artery a broad ridge, a vein a blue-grey one, the
  genitofemoral nerve a faint line on psoas. Before, each was a glossy cord lying on top of the peritoneum. Where a
  window is opened in the peritoneum the ridge opens with it, and the ureter, vessel or nerve itself is seen bare,
  as before. A click on a ridge, or an instrument's tip on it, is on what is under it; on the slope beside it, it is
  on the wall.
  Each ridge is a strip of the wall's own peritoneum (the same material, so the same fat and vessels, and the same
  windows), laid along the course of what it covers, raised over it with a margin, and sunk 0.4 mm under the wall
  at its two edges. The shared pelvis has them over both ureters and the external iliac vessels, so every operation
  shows them; the anatomy case over each cord that keeps to the wall and stands out of it anywhere, 27 of its 49 (on
  each side the common, external and internal iliac arteries, the external iliac vein, the ureter, the genitofemoral
  nerve, the ovarian vessels above the brim, the medial umbilical fold, the inferior epigastric vessels and the last
  centimetre of the uterine vessels; in the midline the aorta, the vena cava and the urachus); the sacrocolpopexy
  over the left common iliac vein and the middle sacral vessels, whose peritoneum is let down where its incision
  uncovers them. The anatomy case's other 22 cords lie wholly under the wall, raise no ridge, and do not show until
  a window is opened: since Build 1.7 these include the left common iliac vein and the eight strands of the plexus.
- **The leaves of the broad ligament, the tube's end, a nerve and the plexus** (corrections by a surgeon in
  Build 1.7; a fifth, how a stretched leaf is drawn, was corrected again in Build 1.8, below).
  *Fine vessels on the leaves.* The anterior leaf, the posterior leaf and the roof of each broad ligament carry the
  finer of the peritoneum's two nets of vessels as well as their own few, in every case.
  *The genitofemoral nerve* lies 0.4 mm under the surface of psoas, in the fascia, deeper than the ureter and the
  vessels: its ridge stands about 0.7 mm where it stood 1.1 mm, and less of its colour shows. It is still the
  lowest ridge on the wall and still answers to a click.
  *The superior hypogastric plexus* is an open web: two trunks about 2 mm wide that begin together in the fork of
  the aorta, draw a centimetre apart and go on as the two hypogastric nerves, four finer branches that pass
  obliquely between them, and a twig to each side. It lies on the left common iliac vein, which was lowered 1 mm
  to carry it, and nowhere in it. Before, it was a band 9 mm wide with two strands woven across it, which read as a
  rope and passed through the vein.
  *The tube's end rests on the ovary.* A tube is stiff as far as halfway along, where the uterus carries it on its
  mesosalpinx as before. Beyond that it is limp, a little at first and wholly at the fimbriae: it comes down in a
  curve and its end lies on the ovary over the tubal pole, wherever the uterus is held. Where the ovary carries a
  cyst (the tour's three, and the cystectomy's ovary stretched over its dermoid) the end lies on the cyst or beside
  it, not in it. As the uterus is moved the limp part trails what carries it, the fimbriae furthest, and settles in
  under a second. A grasper that takes the tube lifts it at once on its mesosalpinx; let
  go, it falls back over about a third of a second where it used to snap back. Held aside with the adnexa, the
  ovary takes the tube's end with it. This is in the shared pelvis, so every case has it; the hysterectomy's two
  bites of mesosalpinx are where they were, and the tube freed of its mesosalpinx falls behind the uterus as before.
- **The cardinal ligament, the leaf's attachment, the sigmoid, the height of the tube and a stalk** (five
  corrections by a surgeon in Build 1.8).
  *The cardinal ligament is marked at the cervix.* The literature was read first, through PubMed. According to
  PubMed, in a cadaver study the ligament was about 10 cm long in three parts: a distal, cervical part about 2.1 cm
  long, attached to the side of the cervix and continuous there with the uterosacral ligament; an intermediate part
  about 3.4 cm long, which contains the ureter; and a proximal, pelvic part about 4.6 cm long on the sidewall, whose
  apex is at the first branching of the internal iliac artery. Only the cervical part was free of significant vessels
  and nerves (Samaan et al. 2014, [doi:10.1007/s00192-013-2248-y](https://doi.org/10.1007/s00192-013-2248-y)). A
  review describes it as a mesentery-like sheath round the vessels, from about the origin of the internal iliac
  artery to the cervix and upper vagina, most condensed at the lateral margin of the cervix and vagina, with the
  ureter running in it where it passes under the uterine artery, and best seen once the paravesical and pararectal
  spaces are opened (Ramanah et al. 2012,
  [doi:10.1007/s00192-012-1819-7](https://doi.org/10.1007/s00192-012-1819-7)). Two more place it at the base of
  the broad ligament, joining the cervix and upper vagina to the pelvic wall (Iancu and Doumouchtsis 2014,
  [doi:10.1002/nau.22421](https://doi.org/10.1002/nau.22421)), and as a distinct part of the parametrium once
  those two spaces are developed (Kato et al. 2002,
  [doi:10.1046/j.0022-7722.2002.00023.x](https://doi.org/10.1046/j.0022-7722.2002.00023.x)). So the surgeon was
  right that the label belonged nearer the cervix. The web under the uterine artery now begins at the side of the
  cervix (it began a third of the way out, 3 cm from the uterus) and runs to the artery's origin. Its mark is in its
  cervical part, 1.4 cm from its attachment, between the cervix and the ureter and 2 cm medial to where the ureter
  passes under the artery; before, it was beyond the ureter, a centimetre from the sidewall. Its stop shows the
  ligament whole, from the cervix to the sidewall, and its text says where it is attached and thickest, that the ureter passes through it about 2 cm
  from the cervix, and that at hysterectomy it is divided against the cervix.
  *A broad ligament stays attached to the sidewall.* Lateral to the ovary the roof of the broad ligament is the
  peritoneum of the sidewall triangle. Its lateral fifth lies on the wall over the external iliac vein, and that is
  now its attachment: it is where it lies with the uterus in the middle, and it stays there however the uterus is
  held. Medial to it the leaf is the sheet between the round ligament and the infundibulopelvic ligament, brought
  down to the attachment in a straight line, so a leaf stretched by a uterus held to the other side runs out to the
  wall without a shoulder and without a dome. Before (Build 1.7), the stretched leaf was carried on in its own plane
  until it met the wall, which took it off the external iliac vessels and up the wall, past the brim when the uterus
  was retroverted as well: its lateral fifth stood up to 2.8 cm off the wall and was carried up to 4 cm from its
  place. It now moves by nothing, and stands no more than 7 mm off the wall.
  *The left infundibulopelvic ligament and the sigmoid.* With the uterus in the middle the sigmoid lies over the
  left brim and covers the top of the left infundibulopelvic ligament, as before. When the left ovary is carried
  toward the midline, as it is when the uterus is held to the right, the ligament is drawn across the pelvis, and it
  used to run through the bowel over its upper third to half, up to 1.5 cm deep. Now the sigmoid gives way toward
  the midline: the further the ovary is carried the more, and from a centimetre on by just what leaves it clear of
  the ovary and of the whole ligament, which is then seen lateral to the bowel all the way to the brim. When the
  uterus is brought back the bowel comes back.
  *Less mesosalpinx under the tube.* The proximal and middle parts of the tube are carried lower: the mesosalpinx
  between the utero-ovarian ligament and the tube is 1.1 to 1.6 cm high there with the uterus in the middle, where
  it was 1.3 to 2.35 cm. The fimbriated end lies on the ovary where it lay. What a stiff tube would do with that end
  changed with it: it would hold it 8 mm from where the limp end rests, straight above that place, where before it
  held it beyond the ovary's lateral pole. Left as it was, the lower tube folded back on itself to reach the ovary
  when the uterus was retroverted. This is in the shared pelvis, so every case has it; the hysterectomy takes its
  bites of mesosalpinx (two then, four since Build 2.0) 4 mm under the tube, as it did; since Build 2.1 the first
  of the four is halfway between the tube and the ovary.
  *The pedunculated fibroid's stalk* is 4.5 mm long, from 8 mm, and does not stretch. The fibroid still swings a
  moment behind the uterus, but always at its stalk's length from where the stalk leaves the uterus; before, the
  stalk's length was out by up to 1.7 cm while the fibroid followed.
- **Sources** for the measured figures in its layout and text, found through PubMed. The right ureter, the right
  internal iliac artery and the left common iliac vein lay 2.2 to 3.0 cm from the middle of the promontory, and the
  aortic bifurcation 5.3 to 6.6 cm above it, in cadavers and on CT (Good et al. 2013,
  [doi:10.1016/j.ajog.2013.02.039](https://doi.org/10.1016/j.ajog.2013.02.039)). The trunk of the internal iliac
  artery averaged 27 mm, from none to 52 mm (Bleich et al. 2007,
  [doi:10.1016/j.ajog.2007.08.063](https://doi.org/10.1016/j.ajog.2007.08.063)). The hypogastric nerves formed a
  median 23 mm below the promontory, were 3.5 mm wide, and lay against the middle of the uterosacral ligament; the
  plexus lay left of the midline in more than half (Ripperda et al. 2017,
  [doi:10.1016/j.ajog.2016.12.002](https://doi.org/10.1016/j.ajog.2016.12.002)). The hypogastric nerve lay a mean
  8.6 mm from the ureter on the left and 14.5 mm on the right, in five cadavers and ten laparoscopies (Seracchioli
  et al. 2019, [doi:10.1016/j.jmig.2019.01.010](https://doi.org/10.1016/j.jmig.2019.01.010)). The layout was also
  compared with the female pelvis of the Human Reference Atlas (CC BY 4.0), one body. The rest of the text is
  standard surgical anatomy written for this build, and waits for a surgeon's correction.
- **Pathology in the tour: fibroids, by FIGO type** (Build 1.4). The pelvis is the normal one unless pathology is
  asked for. With *Tour* chosen, the start sheet offers a row, *Pathology*, with two boxes: *Fibroids* and *Ovarian
  cysts*. Either or both can be chosen. Choosing *Fibroids*
  brings a row of the ten FIGO types (0 to 8 and the hybrid 2–5), and any number of them can be chosen at once.
  The choice is kept. Each type chosen puts one fibroid in the uterus and one stop at the head of the tour, in FIGO
  order; the rest of the tour follows, in the same pelvis. *Find it* and *Name it* keep to the normal pelvis.
- **The ten fibroids,** one of each type, placed so that all ten fit one uterus without touching:

  | Type | What FIGO means by it | The one drawn | What the scope sees |
  |---|---|---|---|
  | 0 | Pedunculated, wholly within the cavity | 0.8 cm, hanging from the roof of the cavity | Nothing |
  | 1 | Submucosal, less than half of it in the wall | 1.1 cm, on the left wall of the cavity, 30% of its diameter in the wall | Nothing |
  | 2 | Submucosal, at least half of it in the wall | 1.3 cm, on the right wall of the cavity, 65% in the wall | Nothing |
  | 3 | Wholly in the wall, in contact with the endometrium | 0.8 cm, in the wall of the fundus against the roof of the cavity | Nothing |
  | 4 | Intramural | 0.9 cm, low in the back wall, clear of the endometrium and of the serosa | Nothing: by definition it does not lift the serosa |
  | 5 | Subserosal, at least half of it in the wall | 1.8 cm, on the back of the fundus toward the left, two thirds in the wall | A broad dome |
  | 6 | Subserosal, less than half of it in the wall | 1.8 cm, on the back wall toward the right, one third in the wall | A ball on a broad base |
  | 7 | Subserosal, pedunculated | 1.4 cm, on a stalk 4.5 mm long from the fundus, toward the right | A ball hanging on its stalk |
  | 8 | Other: cervical, in a ligament, parasitic | 1.9 cm, in the back of the cervix | A dome in the cul-de-sac, between the uterosacral ligaments |
  | 2–5 | Hybrid: in contact with the endometrium and the serosa | 2 cm, through the front wall: 8% of its diameter in the cavity and 28% beyond the serosa | A dome on the front wall |

- **What a fibroid's stop shows.** The five that lift the serosa (5, 6, 7, 8 and 2–5) are shown as the scope sees
  them: serosa and a little wall over the fibroid, paler than the uterus and run smoothly into the uterus's own
  surface, with a dashed outline round it. `P`, or the button on the card, makes the uterus translucent, to show the
  fibroid inside its cover, how much of it is in the wall, and the cavity. The five that do not show (0 to 4) begin
  with the uterus seen through, from in front (type 4 from behind), and `P` puts the surface back: the scope then
  sees a normal uterus, and only the outline says where the fibroid lies. Under the picture, in place of the map, the
  uterus is drawn in section, cut along its axis through that fibroid: wall, cavity, the fibroid ringed, and faintly
  any others the cut passes through. Pointing at a fibroid names it, through the wall when the uterus is seen
  through. The card says what the type is, how it looks at laparoscopy and what it distorts or hides, and *Why it
  matters* says what it changes for the surgeon.
- **The pedunculated fibroid hangs.** The patient lies head down, so it leans back and toward her head from where its
  stalk leaves the fundus. It rests on the uterus, keeps off the pelvic wall, and swings when the uterus is moved, a moment behind it and
  always at its stalk's length (Build 1.8).
- **Sources** for the fibroids, found through PubMed. The types and the two-number name of a hybrid are FIGO's
  leiomyoma subclassification (Munro et al. 2011,
  [doi:10.1016/j.ijgo.2010.11.011](https://doi.org/10.1016/j.ijgo.2010.11.011)). Its 2018 revision, read in the
  authors' accepted manuscript, counts type 3 with the submucosal types, calls a fibroid pedunculated (types 0 and 7)
  when its stalk is a tenth of its diameter or less, tells a type 2 from a type 3 at hysteroscopy with the cavity
  distended as little as possible, and a type 4 from a type 5 by distortion of the serosa (Munro et al. 2018,
  [doi:10.1002/ijgo.12666](https://doi.org/10.1002/ijgo.12666)). Four fibroid specialists reading the same MRI all
  agreed on the type of 6 fibroids in 42, and their differences would have changed the operation for 36% (Laughlin-Tommaso
  et al. 2017, [doi:10.1002/ijgo.12266](https://doi.org/10.1002/ijgo.12266)). Types 0 to 3 are approached
  hysteroscopically, some type 2 and 3 fibroids over 3 to 5 cm and all of types 4 to 7 from the abdomen; cervical
  and broad-ligament fibroids lie close to the uterine vessels and the ureters and may alter the ureter's course; and
  an opened cavity raises the risk of adhesions within it (the ESGE good practice recommendations on abdominal
  myomectomy, 2024, [doi:10.52054/FVVO.16.3.041](https://doi.org/10.52054/FVVO.16.3.041)). Fibroids with a submucosal
  part lower implantation and pregnancy rates and removing them appears to help, subserosal ones do not affect
  fertility, and for intramural ones the benefit of removal is unclear (Pritts et al. 2009, a meta-analysis,
  [doi:10.1016/j.fertnstert.2008.01.051](https://doi.org/10.1016/j.fertnstert.2008.01.051)); how to manage a type 3 in
  infertility is unsettled (Favilli et al. 2024, [doi:10.1002/ijgo.15260](https://doi.org/10.1002/ijgo.15260)). Torsion
  of a pedunculated fibroid is rare and an emergency (Chang et al. 2023, a case report,
  [doi:10.1097/MD.0000000000032838](https://doi.org/10.1097/MD.0000000000032838)). All three large cervical fibroids in
  one report of laparoscopic hysterectomy needed ureterolysis (Nakayama et al. 2017,
  [doi:10.3892/mco.2017.1217](https://doi.org/10.3892/mco.2017.1217)). Parasitic fibroids followed 0.12 to 0.95% of
  laparoscopic morcellations (Van der Meulen et al. 2016, a systematic review,
  [doi:10.1111/1471-0528.13541](https://doi.org/10.1111/1471-0528.13541)). Which fibroid stands for each type, where
  each is put, how large it is and how it looks are this build's choices, and wait for a surgeon's correction.
- **Pathology in the tour: benign ovarian cysts** (Build 1.5). Choosing *Ovarian cysts* brings a row of three:
  *Simple cyst*, *Dermoid* and *Endometrioma*. Any number can be chosen, with or without fibroids, and the choice is
  kept. Each puts a cyst in an ovary and a stop at the head of the tour, after any fibroids; the rest of the tour
  follows in the same pelvis. The simple cyst and the dermoid are in the right ovary and the endometrioma in the left.
  An ovary carries one cyst at a time: with both right-sided cysts chosen it has the one whose stop the tour is at,
  and keeps it until the tour comes to the other's. *Find it* and *Name it* keep to the normal pelvis.
- **The three cysts:**

  | Cyst | The one drawn | What the scope sees | Cut open | On ultrasound |
  |---|---|---|---|---|
  | Simple cyst | 3.8 cm, in the right ovary, with most of the ovary still beside it | The ovary stretched smooth and thin over it, blue-grey where the fluid shows through | One chamber of pale, clear fluid in a thin, smooth wall | No echoes within it, a thin wall, and the tissue behind it brighter |
  | Dermoid (mature cystic teratoma) | 4.4 cm, in the right ovary | Smooth and pale, yellow-white where the sebum shows through | Yellow sebum and dark hair, most of the hair growing from a nodule on the wall that holds fat, two teeth (a small molar, and a single-rooted tooth that stands out of the nodule) and a curved plate of bone | The nodule a brighter mound on the near wall; each tooth and the bone a bright, irregular echo with a clean shadow of its own behind it; bright lines and dots from hair |
  | Endometrioma | 3.5 cm, in the left ovary, most of which it has taken up | A thick, pale wall with dark blue-brown showing through most of it, and rust-brown spots | Thick, dark brown fluid with clot in a stained wall, red implants in the wall, strands to the sidewall on one side | One chamber of even, low echoes (ground glass), and the tissue behind it a little brighter |

- **What a cyst's stop shows.** The cyst as the scope sees it, with a dashed outline round it; pointing at it names
  it, and what is left of the ovary beside it is still named as the ovary. What a cyst holds cannot be seen from
  outside. So under the picture, where a fibroid's stop draws the uterus in section, a cyst's stop has two drawings
  side by side, together twice the map's width: the ovary cut through the cyst, and the cyst as a transvaginal scan
  shows it. Both are drawn by the page from the model's cyst, the scan pixel by pixel as a speckled sector; neither
  is an image from a patient. There is nothing to see through, so `P` does nothing at a cyst. The card says what the
  cyst is, how it looks at laparoscopy, and what is inside it and on ultrasound; *Why it matters* says what it changes
  for the surgeon.
- **How a cyst lies.** It goes with its ovary and rests on what is round it: the uterus, a fibroid that stands out of
  the uterus, the pelvic wall, and the rectosigmoid with its fat. It turns its ovary on the ovary's ligaments to lie
  clear of them, and where turning is not enough it lifts the ovary, and the ligaments, the mesosalpinx and the leaf
  of the broad ligament come with it. Through the manipulator's whole range, and at every stop of the tour, it stays
  out of all of them to within half a millimetre (the test measures this). While the adnexa are held aside to show an
  opened sidewall, the cyst on that side is not drawn: at that size it would lie over the sidewall whichever way they
  were held. It shrinks into the ovary as they are taken up and comes back when they are let go.
- **Sources** for the cysts, found through PubMed. *Simple cyst:* of 72,093 women who had a pelvic ultrasound, a
  simple cyst was seen in 23.8% of those under 50 and 13.4% of those 50 or older, and it carried no significantly
  increased risk of ovarian cancer (Smith-Bindman et al. 2019,
  [doi:10.1001/jamainternmed.2018.5113](https://doi.org/10.1001/jamainternmed.2018.5113)); most small simple cysts
  need no follow-up, and one that grows is likely to be a cystadenoma (Levine et al. 2019, a consensus update of the
  Society of Radiologists in Ultrasound, [doi:10.1148/radiol.2019191354](https://doi.org/10.1148/radiol.2019191354)).
  *Dermoid:* its sebaceous contents are liquid at body temperature; a protuberance on the wall holds the bone and
  teeth and bears most of the hair; the mean age is 30 and 12% are bilateral; on ultrasound the echogenic nodule
  with a shadow behind it was reported in 81 to 86% and the bright lines and dots of hair in 61% (Sahin et al. 2017,
  read in full, [doi:10.1007/s13244-016-0539-9](https://doi.org/10.1007/s13244-016-0539-9)); of 454, 72.2% cast an
  acoustic shadow and 81.1% of those assessed showed dots, lines or an echogenic white ball (Heremans et al. 2022,
  for the IOTA group, [doi:10.1002/uog.24904](https://doi.org/10.1002/uog.24904)); of 517 patients 10.8% had one in
  both ovaries, 3.5% had torsion and 0.17% malignant change (Comerci et al. 1994, which has no DOI:
  [PMID 8008317](https://pubmed.ncbi.nlm.nih.gov/8008317/)); the contents spilled from 62% of those removed through a
  port without a bag and from 13.6% of those bagged, and chemical peritonitis followed 0.2% across that and thirteen
  other studies (Nezhat et al. 1999, no DOI: [PMID 10527327](https://pubmed.ncbi.nlm.nih.gov/10527327/)).
  *The dermoid's teeth and bone* (redrawn in Build 1.6 after a surgeon pointed out that what is bright in a dermoid
  is often bone, usually teeth, and so irregular, not a ball): teeth or calcification are listed in 56%, bone and
  teeth lie in the protuberance when they are present, and its calcification is curved or globular, sometimes only
  a tooth (Sahin et al. 2017, as above); the dermoid plug held hair follicles and often fragments of bone or teeth,
  and was an echogenic mass, often with a shadow behind it (Sheth et al. 1988,
  [doi:10.2214/ajr.151.2.331](https://doi.org/10.2214/ajr.151.2.331)); of 15 plugs, more than half had hair or
  calcium with them, and they were round, 1.5 to 4 cm, mostly bright, and met the wall at an acute angle (Quinn et
  al. 1985, [doi:10.1148/radiology.155.2.3885313](https://doi.org/10.1148/radiology.155.2.3885313)); isolated bright
  foci with a shadow were taken to be teeth or fragments of bone (Ekici et al. 1996, no DOI:
  [PMID 8900602](https://pubmed.ncbi.nlm.nih.gov/8900602/)); a shadowing echodensity had a positive predictive
  value of 80%, and two or more of the described signs 100% (Patel et al. 1998,
  [doi:10.2214/ajr.171.4.9762997](https://doi.org/10.2214/ajr.171.4.9762997)); and on CT teeth or calcification were
  seen in 75% of 135 mature teratomas (Kawaguchi et al. 2021,
  [doi:10.1016/j.diii.2021.02.010](https://doi.org/10.1016/j.diii.2021.02.010)). Sahin et al. was read in full and
  the other five as PubMed gives them, by their abstracts. The scan lets more of each tooth show than a real one
  does, where little but the face the sound meets is seen, so that its shape can be made out.
  *Endometrioma:* 51% of 713 were unilocular cysts with ground-glass contents (Van Holsbeke et al. 2010, for the IOTA
  group, [doi:10.1002/uog.7668](https://doi.org/10.1002/uog.7668)); in most cases it is formed by invagination of the
  cortex, with active implants at the site of invagination (Brosens et al. 1994,
  [doi:10.1016/s0015-0282(16)56752-1](https://doi.org/10.1016/s0015-0282(16)56752-1)); it is usually adherent in the
  ovarian fossa, where the ureter runs under the ovary, freeing it from the sidewall usually drains it, its capsule is
  up to 3 mm thick, and surgery on it lowers the ovarian reserve (the working group of ESGE, ESHRE and WES 2017, read
  in full, [doi:10.1186/s10397-017-1029-x](https://doi.org/10.1186/s10397-017-1029-x)); only 1.06% of 1,785 women with
  endometriosis had it in the ovary alone (Redwine 1999,
  [doi:10.1016/s0015-0282(99)00211-3](https://doi.org/10.1016/s0015-0282(99)00211-3)); and of 185 women with an
  endometrioma it was in the left ovary in 90, the right in 59 and both in 36 (Al-Fozan and Tulandi 2003,
  [doi:10.1016/s0029-7844(02)02446-8](https://doi.org/10.1016/s0029-7844(02)02446-8)). The appearances drawn for the
  dermoid and the endometrioma are also the ones the O-RADS ultrasound lexicon calls classic (Andreotti et al. 2020,
  [doi:10.1148/radiol.2019191150](https://doi.org/10.1148/radiol.2019191150), read through the summary by Mohamadian
  et al. 2023, [doi:10.14366/usg.22037](https://doi.org/10.14366/usg.22037)). Not from those papers, and waiting for
  a surgeon's correction: how each cyst looks through the scope, the simple cyst's appearance cut open and on
  ultrasound (no echoes, a thin wall, brighter tissue behind it, which are the standard descriptions), each cyst's
  size and side, how it lies, and both drawings, which are this build's own.

A case is its list of steps (each with its own targets, checks and teaching text), the instruments on its tray, how
its pelvis differs from the model's (a fibroid in the wall, blood and clot, a swollen tube, an ovary with a cyst in
it, a cervix left on its ligaments, a promontory and a mesh), and how it is scored. In the source that is one file
per case (`06a-hysterectomy.js`, `06b-myomectomy.js`, `06c-ectopic.js`, `06d-cystectomy.js`,
`06e-supracervical.js`, `06f-sacrocolpopexy.js`, `06g-anatomy.js`). A case may also build on another: the supracervical hysterectomy
takes most of its steps from the total hysterectomy, and the sacrocolpopexy starts in the state the supracervical
hysterectomy ends in.
`06-steps.js` holds what the cases share, such as the steps that seal and divide a pedicle, and `06z-cases.js`
lists the cases and runs their steps. Pathology that can be added to the pelvis is in `06h-pathology.js`: the
fibroids and the ovarian cysts, which the anatomy case's tour can add.

## Depth

An instrument's tip is a point in space, and it works only where the tip touches tissue: graspers need tissue in
the jaws and energy needs contact. There are three ways to drive it.

| | Depth | How |
|---|---|---|
| Mouse | Free | The instrument pivots about its port and the wheel slides it along its shaft. *Auto depth* (Depth and mouse panel) makes the tip follow the tissue under the pointer instead |
| Hands, two cameras | Free | The tip follows the hand, as on a robot console: right, up, and into the picture when the hand is pushed forward |
| Hands, one camera | Automatic | The hand points at the picture and the tip follows the tissue under it. One camera cannot measure forward movement well enough to drive depth |

- **Contact:** the tip touches the first tissue it meets. Pushed on, the tissue dents about half a centimetre and
  then stops the instrument. The tip is always where the hand or mouse has put it: there is no hidden travel to take
  up, so drawing back answers at once. Pushing on against tissue does not walk the tip sideways.
- **While an instrument is working** (sealing, cutting with the hook), it holds on to the tissue it is on: as the
  tissue shrinks under the heat, or the hand trembles, the tip stays in contact. Drawing the hand clearly away lets go.
- **Depth is never locked while grasping.** A grasper that holds tissue still moves in and out, so the tissue can
  be drawn toward the camera or pushed away. To hold a position, open the hand flat (clutch). The clutch also lets
  you ratchet: push in, open the hand, bring it back, curl it and push in again.
- **The side of the shaft:** only the tip meets tissue. A cord, a fold of peritoneum, the adnexa or the cuff that
  comes to lie across the shaft behind the tip is passed through, and never pulls the tip back to itself. The shaft
  cannot sweep sideways through the pelvic wall, the iliac vessels, the uterus, the bladder or the rectum: the
  sideways part of such a move is refused, and in and out still answer.
- **Working space:** the tip stops at the pelvic wall, stays inside the picture, cannot be drawn back past the lens,
  and cannot go so far to its own side that the instrument is lost in the wall it comes through. A limit only ever
  holds the tip back; it never moves it. Travel that a limit refuses is discarded, so reversing answers at once.
  Corner marks appear round a tip that is at a limit, and a dashed ring shows where a tip is when it has gone behind
  tissue.
- **Seeing depth in a flat picture:** each instrument throws a shadow that closes up as its tip nears the tissue, a
  ring appears at the tip on contact (amber when pressing in), and the tissue dents under pressure. With hand
  control and two cameras, the simplest way onto a target is by eye: put the tip over it in the picture, then push
  into the picture until CONTACT shows.
- **Guidance on:** a ring round the step's target closes in as the tip nears it in space and turns green on arrival.
  If tissue lies between the selected hand's port and the target and the other hand has a clear line, it says so.
- **Ports matter:** a structure can be out of reach from one side. Switch hands and take the instrument you need in
  the other hand.
- **Depth and mouse panel:** *Auto depth* (mouse only) makes the tip follow the tissue under the pointer; the wheel
  then moves the scope. Over a step's working point, or with the bipolar over a bleeding point, the tip goes to that
  point and not to whatever lies behind it. *Fulcrum effect* makes the tip move opposite to the mouse, as with a real laparoscopic
  handle; it is off by default because the goal is robotic control, which has no fulcrum effect. *Reverse wheel*
  swaps which way the wheel pushes in. *Wheel speed* scales the travel.
- **Identifying the ureters:** hold a driven instrument tip within about a centimetre of a ureter for a second and
  it is marked; a ring fills as you hold. No pinch or click is needed, so nothing beside the ureter is grasped by
  mistake. The same applies when confirming the ureters at the end. During the survey a click or pinch never fires
  the bipolar or hook. In the hysterectomies the ovary on that side lifts off the sidewall while the tip is there.

## Picture

- **Light** comes only from the scope: tissue near the lens is bright, deeper tissue is darker, and the light post
  beside the lens throws thin shadows that close up as an instrument nears the tissue.
- **Camera:** automatic exposure, glare around highlights, edge enhancement, sensor noise, lens fall-off, and smoke
  as a grey veil that suction clears.
- **Tissue:** a matte body under a wet film that breaks highlights into specks; translucent broad ligament; fat,
  vessels and surface relief generated in the browser (there are no image files).
- **Energy:** a bipolar seal leaves a tan, dry, slightly shrunken band with scorched margins; cut edges are pale
  and dry with a scorched rim; the hook sparks and smokes; a bleeding point wells and trickles downhill.
- **Quality** (top bar): Auto starts at High and steps down if the frame rate drops. Medium halves the resolution of
  the heavier effects. Low draws straight to the screen with no camera pipeline, translucency or shadows.

## Versions

| Build | Added | Removed | Play it |
|---|---|---|---|
| 2.3 | **A robot-assisted total laparoscopic hysterectomy,** asked for by a surgeon: the hysterectomy with the wristed instruments of a surgical robot in place of the straight ones, and everything else as it was. **The instruments:** Cadiere forceps for the grasper; a curved vessel sealer for the advanced bipolar, drawn after his two photographs; monopolar curved scissors under a tip cover for the hook; a wristed needle driver; the suction is the assistant's straight one. 8 mm shafts. Nothing carries a maker's name or mark. **The wrists work by themselves:** the tip goes where the mouse or the hand puts it, and the wrist turns the end of the instrument toward the step's next target and, at it, across a pedicle, along a line of bites, down onto the cup's rim, square to the cuff or along the pull on what it holds, inside its range, clear of tissue and without hiding its own tip. A hand that is not driven keeps its wrist as it is. **The scissors** burn on a held click with the blades open, at the point of the lower blade; a right-click or C closes them, which cuts nothing yet. The steps, rules, ports, hands, scoring and teaching are the laparoscopic hysterectomy's, and the page names each instrument by its own name in every step, prompt and hint. **In the laparoscopic cases** eight sentences are reworded so that both sets can share them, and nothing else is changed: the colpotomy's text now also says how its instrument is worked, and where a bleeding message, the label on a bleeding point, a hint, the last step and three lines of the help said "bipolar" or "the hook" they say "the advanced bipolar" and "the monopolar hook". **Underneath:** a case can bring its own set of instruments for the same work (their names, looks and way of holding themselves), text names an instrument through the set in hand, and each instrument says for itself how its jaws open and what they do while its energy is on. On the test machine a frame's update with a tip being carried about takes about 11 ms in the laparoscopic hysterectomy with the uterus still and 14 to 15 ms while it is moved, as in Build 2.2 (10 to 11 and 14), and 11 to 12.5 ms and 14.5 to 15.5 ms in the robot-assisted one (four runs of each): the wrists cost a millisecond a frame at most. | The rule in the shared hand code that set each instrument's jaws by the instrument's name. The needle's own build inside the laparoscopic needle driver: both drivers now load it from one place. The colpotomy's sentence that the hook is the one step's own ("this is the one step that uses it"), and three lines of the help that named the hook and the bipolar outright: each now takes the instrument's name, and its own line on how it is worked, from the set in hand. Three hints likewise. | https://phillintheblank.github.io/TLH/ |
| 2.2 | **The peritoneum of the cul-de-sac as one sheet,** asked for by a surgeon after he looked at 2.1. Behind the cervix the dressed pelvis has one sheet of peritoneum from sidewall to sidewall, where it had a fold over each uterosacral ligament: it rises over the right ligament, crosses the midline in the cul-de-sac, rises over the left and comes down to the left wall. In front it is fixed to the back of the cervix and vagina, with the bottom of the cul-de-sac closed between the vagina and the rectum; below it passes into the rectosigmoid, a millimetre under the bowel's surface, so the bowel comes out from under the peritoneum and, with the uterus held to either side, nothing cuts through it. **It stretches and does not slide:** over a ligament it is fixed to the ligament, 3 cm or more from one it is fixed to the floor, the wall or the bowel, and between it goes with the ligament less and less; it carries the wall's pattern from where it lies with the uterus in the middle, so the vessels on a ridge are drawn out as the uterus is moved, as a round ligament's are. The skirt below each posterior leaf carries its pattern the same way. **In the anatomy case** the posterior cul-de-sac is marked on the sheet, and where the tour opens the rectovaginal space the sheet's front edge goes down with the rectum and leaves the back of the vagina bare. A click between the two ligaments belongs to neither side. On the test machine a frame's update in the hysterectomy takes about 7 ms with the uterus still and 10 ms while it is being moved, against 8 and 14 in Build 2.1 (two runs of each): the skirts no longer take their colour, fat and vessels afresh each frame | From the dressed pelvis: the two separate folds; each fold's medial face, which stopped at the flank of the rectosigmoid, and its edge there; the rule that kept that face off the bowel; feet worked out afresh from the ligament for each position of the uterus; colour, fat and vessels taken afresh from the wall under wherever a fold or a skirt then stood, which made the pattern slide; the open cleft between the vagina and the rectum. From the materials: a fold's pattern laid by where it is now. From the anatomy case: the cul-de-sac's mark on the back of the vagina, 2.3 cm below the rim. From the tests: the check that no fold lies across the rectosigmoid, and the questions asked of each fold's medial face and medial foot | https://phillintheblank.github.io/TLH/v2.2/ |
| 2.1 | **Three corrections by a surgeon after he looked at 2.0.** **The first bite of mesosalpinx** is asked for on the mesosalpinx between the fimbriae and the ovary, halfway between the tube and the ovary; its mark lay on the tube. **A tube that comes free as it is divided:** once the first bite is cut the grasper lifts the fimbriated end off the ovary, and each further bite frees more of the tube, which lifts with it, so that what is free can be drawn up and aside and the next bite is in view; the grasper keeps its traction by itself after each cut, and the scope stays on the bites. **The uterosacral folds redrawn** against two operative photographs of the posterior cul-de-sac (looked at; nothing of them is in the page): each is the pelvic wall's own peritoneum on stretch over its ligament, with a narrow crest and hollow faces, where 2.0's read as a loose, pale sheet gathered at the sidewall; the two diverge round the rectosigmoid, running further up and further out before they sink into the wall, and are thinner toward the sacrum; there is a trough between each fold and the sidewall; and **no fold lies across the rectosigmoid** with the uterus anteverted or held to one side. **The suction at the final check** is asked for where an instrument can reach the blood in a straight line from a port, since in free depth the longer folds stand in the way of part of the cul-de-sac. **A 5 mm umbilical scope** in the description of each of the five operations that names one. The mesosalpinx is a shared step, so the supracervical hysterectomy and the salpingectomy have the first two; the ligaments' course and taper are the shared pelvis's, so the plain pelvis of the other five operations draws its cords on them; the anatomy case shows the new folds, draws its deep uterine vein only while that sidewall is open, and marks the uterosacral ligament nearer the cervix (three tenths of the way along its fold, from 0.45), where the longer ligament does not carry the mark under a cyst of the ovary. Checks added to `tlh.mjs` (where the first bite is asked for; the fimbriae off the ovary after it; more tube free with each bite) and to `drape.mjs` (the folds' peritoneum, their course and their ends; no fold over the bowel in three positions of the uterus; nothing that lies under a leaf or the wall seen with the peritoneum whole; in `tlh.mjs` also that the suction's place can be reached from a port). The scripted hand in `flow.mjs` brings its tip back by eye to a mark it has slid past three times. The lab and the review site are as they were. Build 2.0's page kept under `/v2.0/` | From the shared step: the first bite's mark on the tube; a tube tied along its whole length until its last bite, with one fixed limit to how far it could be carried; the cut mesosalpinx lifting with the tube; a view that followed the lifted tube. From the dressed pelvis: the folds drawn in the leaves' translucent peritoneum, with a colour of their own and a line where their feet met the floor; the medial face that lay out over the rectosigmoid; the crease along each ligament's lateral side; folds laid out again every frame (they are laid when the ligament, the bowel or a window moves); the deep uterine vein drawn under peritoneum that is whole. From the shared pelvis: the ligaments' shorter, more nearly parallel course and their thickening toward the sacrum. From the shared steps: a suction prompt put at the deepest blood the scope sees whether or not an instrument could be brought there. From the case descriptions: the 10 mm umbilical scope. From the tests: the drape test's question of a fold's medial face at its foot (it is asked higher on the face, since the foot now passes under the bowel's flank), and its measure of a ridge at the very end of a stretch, which depended on the moment of the ureter's wave; and the two-camera test's second push of the left tip into the pelvis for its both-hands check, which ended against the left utero-ovarian ligament (the left tip now comes out as the right goes in) | https://phillintheblank.github.io/TLH/v2.1/ |
| Review 1.9 | **A second review round on laparoscape.com,** asked for from Build 1.9 while Build 2.0's changes were still to be adjusted: the total hysterectomy and the pelvic anatomy case as they were in that build, with the mouse only. **The pelvic anatomy case on the review site**, with the pathology its tour can add, beside the hysterectomy, and the two offered on the welcome sheet. **Auto depth on to start**, with its switch there to turn it off; a setting saved in the first round does not undo it. **A 5 mm umbilical scope** in the hysterectomy's description. **Copy my results** after an anatomy test. Review 1.0 kept at `laparoscape.com/v1.0/`. Built from its own branch off Build 1.9 (`checkpoint/review-1.9-hysterectomy-and-anatomy`), not from this one: see *The review site*. The simulator's page here is not changed | From the review site: the hysterectomy in the plain pelvis, as Review 1.0 had it; manual depth as the start; the 10 mm umbilical scope; the welcome sheet's wording for one case | https://laparoscape.com/ |
| 2.0 | **A colleague's review of the total hysterectomy.** Build 1.9 was shown to a second surgeon, and this build is her comments. **A positioning guide:** at each step a transparent outline of the uterus shows where the step wants it, the pad and the slider show where to put the manipulator, and the step's prompts wait until the uterus is there; a button (*Position guide*, or `U`) turns it off. It is the step engine's, so every operation with a manipulator has it. **The uterosacral ligaments under their peritoneum:** in the dressed pelvis each raises a ridge of peritoneum that slopes away to the pelvic sidewall on its lateral side and into the cul-de-sac on its medial side, where 1.9 showed the ligament as a cord with a sheet hung from it; in the anatomy tour a ridge opens with its sidewall's window, so the ligament is still seen bare there; blood in the cul-de-sac lies beside the ridges and not under them. **The other hand:** its grasper has to hold the tube up for the mesosalpinx, retract the cut end of the round ligament toward the midline for the leaves of the broad ligament, and lift the cut edge of the bladder flap for the bladder; each is prompted, and the step's work is refused until it is held. **The mesosalpinx in four bites,** the first its most distal part, between the fimbriae and the ovary, and a seal or a cut that is not on the next bite refused. **The utero-ovarian ligament in three burns** (toward the uterus, toward the ovary, between the two), cut through the middle one, as the uterine vessels are. **The bladder from lateral to medial.** **Wording:** *vermiculation* for the ureter's movement; contained morcellation recommended if the uterus cannot be removed intact; venous bleeding that may show itself at low pressure; cystoscopy an individualized decision. The steps are shared, so the supracervical hysterectomy has the same changes in its upper steps and its bladder, and the salpingectomy for an ectopic takes its mesosalpinx in four bites under a tube that must be held. The right uterosacral ridge and the sheet beside it are wound so that their normals point out, as the left ones' do (a strip of tissue can now be wound either way): nearer the scope than about 6 cm the right one stood in its own shadow. Checks added to `tlh.mjs` (the guide, the three holds, four bites and their order, three burns, lateral to medial, the wording, blood beside the folds), `drape.mjs` (the ridge over each ligament, a click on its crest and on each slope, its feet), `ect.mjs` and `lsh.mjs` (the shared steps as they now are); the players in `flow.mjs` position the uterus, take hold and carry. The sacrocolpopexy, the myomectomy and the cystectomy are as they were but for the guide; the lab and the review site are as they were. Build 1.9's page kept under `/v1.9/` | From the hysterectomy: the mesosalpinx in two bites with nothing held; the single seal on the utero-ovarian ligament; the bladder taken from near the midline out to the pillar, at an edge that nothing lifted, and the grasper as the second instrument offered for the sweep (it is in the other hand now, and the suction tip is offered); the word *peristalsis*; the pearl that uncontained morcellation is never done; the statement that venous bleeding shows itself at 8 mmHg; cystoscopy *according to institutional practice*. From the dressed pelvis: the uterosacral ligament seen bare with a sheet of peritoneum hung from it down to the floor, and the pool of blood fitted to a floor without the folds, which let blood lie under them. From the salpingectomy: the lifted tube as a line on the checklist (it is now a hold, which the mesosalpinx and the isthmus wait for), and its two rates of bleeding for two bites. From the code: the uterine vessels' own step and table (one builder and one table now make the three burns for both pedicles), the places, title, text and pearl of the hysterectomy's bladder step inside the shared builder (each case's step sets its own), and the blade's own tolerance for which bite of mesosalpinx it is on (the step's is the only one). From the tests: the checks of two bites, of one seal and of the bladder's old order, replaced by the new ones; the survey's checks of how much ureter shows with the uterus in the midline (they are now made where the step puts the uterus, where more of the right ureter is already in view) | https://phillintheblank.github.io/TLH/v2.0/ |
| 1.9 | **The total hysterectomy in the pelvic anatomy case's pelvis,** asked for by a surgeon after he looked at 1.8: the hysterectomy to look the same as the anatomy case, without the pathology, and the review site left as it is. The pelvis that the anatomy case draws (sidewalls with the iliac vessels, the ureters and the nerves under their peritoneum, the folds of the front wall, the uterosacral folds and the pouch behind the cervix, the sigmoid over the left brim on its mesocolon, the promontory, the bowel above the brim, and the leaves of the broad ligament attached to the sidewall in one place) is now a file every page shares, `04b-retro.js`, and a case asks for it with one word, `dressed`. The anatomy case and the hysterectomy do. In the operation there is one ureter on each side, under the peritoneum, and it is the one that is identified, marked, measured from and injured; energy on the peritoneum over a great vessel is a vascular injury; the lift that shows the left ureter draws the sigmoid aside with the ovary; the sheet below the posterior leaf's foot is opened by the leaf's last bite; and the peritoneum on the back of the vagina stays and closes with the cuff. Leaving the tour at a stop where a sidewall is open no longer leaves it open in the next case. The dressed pelvis has twice as much to point at, so a line of sight is now tried against a large mesh a run of triangles at a time, in every case: the same hits in about a sixth of the time, and the hysterectomy's update is quicker in the dressed pelvis than it was in the plain one. Checks added to `tlh.mjs` (the pelvis at the start, the left ureter under the sigmoid, the posterior leaf's foot, the back of the vagina through the cuff's closure), `drape.mjs` (the hysterectomy's cords and ridges, a click on its ureter), `hazards.mjs` (energy over the external iliac artery) and `anat.mjs` (leaving the tour for either kind of pelvis). The other five operations, the lab and the review site are as they were. Build 1.8's page kept under `/v1.8/` | From the hysterectomy: the plain pelvis (bare sidewalls with one ridge for the iliac vessels and one for the ureter, a rectosigmoid in the midline, no folds behind the cervix), which the other five operations keep. From the anatomy case's file: all that draws the pelvis, moved to the shared file, and with the move what the two had twice: the anatomy case's own formula for the ureter's peristalsis, its own name for a pick on a ureter (`ur`; on either pelvis it is now `ureter`), its own drawing of the lateral roof of the broad ligament laid over the shared one (the shared leaf now asks where it is attached as it is drawn), its own names for nine structures the operations name too, a view option that lifted an ovary, which no view used, and the fibroids' and cysts' meshes on the pelvis's own list of what can be pointed at (they are on a list of their own, which only the anatomy case shows). From the hysterectomy: the places to mark a ureter as fractions of the plain ureter's length (they are now distances along the pelvis, which hold for either course). From the tests: the check that the ovary's lift shows twice as much of the ureter (in this pelvis more of the ureter is seen before the lift; the check is now that the lift uncovers more), the anatomy test's check that choosing the hysterectomy leaves nothing of the anatomy case's pelvis (it now checks that an operation on the plain pelvis does, and that the hysterectomy shows it whole), the sacrocolpopexy test's return to the total hysterectomy to see the sigmoid put back (it now returns to the supracervical hysterectomy, on the same plain pelvis), and the two-camera test's search along a curve of the tube that has not been filled since Build 1.7 | https://phillintheblank.github.io/TLH/v1.9/ |
| 1.8 | **Five corrections by a surgeon after he looked at 1.7.** The **cardinal ligament** is drawn from the side of the cervix to the sidewall and marked in its cervical part, between the cervix and the ureter, after the literature was read (PubMed; the sources are under *Cases*). A **broad ligament stays attached to the sidewall** in one place however the uterus is held: stretched by a uterus held to the other side it runs straight to that attachment, and it no longer comes off the wall toward the brim. The **sigmoid gives way** toward the midline when the left ovary is carried there, so the left infundibulopelvic ligament no longer runs through it; with the uterus in the middle it lies where it did. The **tube is carried lower**, on 1.1 to 1.6 cm of mesosalpinx under its proximal and middle parts where there was up to 2.35 cm, in every case; its fimbriated end lies on the ovary as before. The **pedunculated fibroid's stalk** is 4.5 mm long, from 8, and does not stretch. The mesosalpinx's mark moved nearer the tube. Checks added to `adnexa.mjs` (the leaf's attachment, the height of the mesosalpinx, the sigmoid), to `drape.mjs` (the cardinal ligament) and to `fib.mjs` (the stalk). Build 1.7's page kept under `/v1.7/` | From the pelvis: the stretched leaf carried on in its own plane to the wall, which took it off the external iliac vessels and up past the brim; the cardinal ligament's web beginning a third of the way out from the uterus, and its mark at the sidewall; the left infundibulopelvic ligament running through the sigmoid when the uterus was held to the right; the tube's middle held 2.3 cm above the utero-ovarian ligament, and a stiff end set beyond the ovary's lateral pole; the fibroid's 8 mm stalk, whose length was out by up to 1.7 cm while the fibroid followed the uterus. In the code: the marching of each row of the leaf out to the wall (`axOff`); the fixed 82% of the mesosalpinx's height at which the hysterectomy took its bites (now 4 mm from the tube, whatever the height); the hanging fibroid's own measure of how deep it lies in the uterus (it now uses the cysts') | https://phillintheblank.github.io/TLH/v1.8/ |
| 1.7 | **Five corrections by a surgeon after he looked at 1.6.** The anterior and posterior **leaves of the broad ligament** and its roof carry a net of fine vessels. The **genitofemoral nerve** lies a little deeper than the rest that shows through the peritoneum and raises it less (0.7 mm, from 1.1). The **superior hypogastric plexus** is an open web of eight fine strands (two trunks, four cross-branches, two twigs) that rests on the left common iliac vein. In the anatomy case a **broad ligament stretched** by a uterus held to the other side is a flat sheet that runs straight to the wall. **The tube's end rests on the ovary:** the tube is stiff to halfway and gradually limp beyond, lies on the ovary (or on its cyst) wherever the uterus is held, trails what carries it and settles, is lifted by a grasper, and falls back when let go; this is in every case. The marks of the sidewall triangle and of the left common iliac vein moved clear of the tube's end and of the plexus; the nerve's mark put on the crest of its ridge. A test of the leaves and the tube's end (`adnexa.mjs`), and three more checks of the nerve and the plexus in `drape.mjs`. Build 1.6's page kept under `/v1.6/` | From the pelvis: the plexus's band 9 mm wide and the two strands woven across it, with the ridges two of them raised in the peritoneum, and the faint ridge over the left common iliac vein in the anatomy case; the dome a stretched leaf rose into beside the sidewall; the tube's end held 2 cm clear of the ovary in every position, and a released tube snapping back to its place in one frame. In the code: the anatomy case's rule that drew the lateral roof onto the wall whatever the uterus's position (it now gives way as the leaf is stretched); the second copy of a tube's radius and of an ovary's turn (each is one function or one value in the shared pelvis, which the cyst code reads too); the freed tube's own blend of control points (it now leaves from wherever the tube lies) | https://phillintheblank.github.io/TLH/v1.7/ |
| 1.6 | **The peritoneum drawn over what lies under it,** and the dermoid's teeth: two corrections by a surgeon after he looked at 1.5. The ureters and the iliac vessels no longer lie on top of the peritoneum. Each is seen as the ridge of peritoneum it raises, with the peritoneum's own vessels crossing it, less fat over its crest and a little of its colour showing through; the ureter's peristalsis moves its ridge. This is so in every operation (the shared pelvis: both ureters and the external iliac artery and vein), in the anatomy case (the 30 of its 44 cords that stand out of the wall; the other 14 lie wholly under it and show only through a window) and over the promontory in the sacrocolpopexy (the left common iliac vein, and the middle sacral vessels until the incision uncovers them). A window opened in the peritoneum opens the ridge with it and shows the structure bare, as before. A click or an instrument on a ridge is on the structure under it, and on the slope beside it is on the wall. The **dermoid's nodule** redrawn: on the scan a brighter mound on the near wall with two teeth and a plate of bone in it as bright, irregular echoes, each casting a shadow of its own; in the section a small molar, a single-rooted tooth and a curved plate of bone; its card and caption say so, from six papers found through PubMed. Heat on a ureter now blanches it where the heat was. A test of the peritoneum over the cords (`drape.mjs`). Build 1.5's page kept under `/v1.5/` | From the simulator's page: the iliac vessels as cords lying on the wall, and the sacrocolpopexy's left common iliac vein as one (each is now its peritoneum alone; the lab's page keeps the cords, since its wall lies under the lab's own peritoneum); the paler colour that stood for *seen through peritoneum* on the anatomy case's cords and on the sacrocolpopexy's middle sacral vessels; the urachus as a bare cord on the front wall; the dermoid's bright ball on the scan, and the single tooth and fleck of bone in its section. In the code: the anatomy case's own copy of how far round the wall a point lies, and the wall's colour written out inside its builder (each is now one function in the shared pelvis, which the drapes use too); a ureter's tube registered with no way to say where along it a pick fell | https://phillintheblank.github.io/TLH/v1.6/ |
| 1.5 | **Benign ovarian cysts in the pelvic anatomy tour,** and the pelvis corrected by a surgeon after he looked at 1.4. The start sheet's *Pathology* row has a second box, *Ovarian cysts*, which brings three: a **simple cyst**, a **dermoid** and an **endometrioma**, any number at once, with or without fibroids. Each puts a cyst in an ovary (3.8 and 4.4 cm in the right, 3.5 cm in the left) and a stop at the head of the tour, with the cortex stretched over it coloured as that kind looks through the scope. **Two drawings under the picture** at a cyst's stop, where a fibroid's stop has its section: the cyst **cut open**, and the cyst **on ultrasound**, drawn by the page (no echoes and brighter tissue behind; a bright ball with a shadow, and lines and dots; ground glass). **A cyst that rests on what is round it:** it turns its ovary, and lifts it with its ligaments where it must, and stays out of the uterus, a fibroid, the pelvic wall and the rectosigmoid through the manipulator's whole range. Text for each kind, from thirteen papers. **Corrections to the pelvis:** the posterior leaf of the broad ligament joined to the side of the uterus, so that no gap shows the uterine vessels; a fold of peritoneum over each uterosacral ligament that reaches the floor beside the rectosigmoid with no gap, and does not cross the bowel when the uterus is anteverted and pushed cephalad; serosa over the back of the cervix and vagina between the folds; the fat on the colon kept to its two sides, with the front bare; the mesosalpinx's mark moved off the tube onto the mesosalpinx. A test of the cysts (`ovcyst.mjs`). Build 1.4's page kept under `/v1.4/` | From the pelvis: the single curtain of peritoneum that hung under each uterosacral ligament, the fat pads that crossed the front of the colon, and the gap between the posterior leaf and the uterus. Nothing from the operations, and nothing from the normal tour but those corrections. In the code: one of the two copies of where a place on the posterior leaf lies (its drawing and the hysterectomy's bites now share one); the fibroid cover's own surface-building (one function now makes a fibroid's cover and a cyst's); and the ovary's shape as numbers inside its mesh's builder (now a function, which the cysts read too) | https://phillintheblank.github.io/TLH/v1.5/ |
| 1.4 | **Optional pathology in the pelvic anatomy tour, beginning with fibroids.** With *Tour* chosen the start sheet offers *Pathology*, with one box so far, *Fibroids*; choosing it brings boxes for the ten **FIGO types** (0 to 8 and the hybrid 2–5), any number of which can be chosen at once. Each puts one fibroid in the uterus and one stop at the head of the tour. **What the scope sees:** the five that lift the serosa (types 5, 6 and 7, the cervical type 8 and the hybrid) are domes and balls on the uterus under its own serosa, paler than the wall; the five that do not (types 0 to 4) show nothing. **The uterus seen through** (`P`): its wall turns translucent and shows the fibroids within it and the cavity, which is how the stops for types 0 to 4 begin. **The uterus in section,** drawn under the picture at each fibroid's stop in place of the map. **A pedunculated fibroid that hangs** on its stalk and swings as the uterus is moved. Text for each type (what it is, how it looks, what it changes for the surgeon), from FIGO's two papers and seven others. A test of all of it (`fib.mjs`), which also measures each fibroid against its FIGO definition. Build 1.3's page kept under `/v1.3/` | Nothing from the operations, and nothing from the normal tour, which is as it was unless pathology is chosen. In the code: the anatomy case's fixed pair of start-sheet rows (its rows are now made for what has been chosen), the rule that a row of choices has exactly one of them chosen, and the map's own copy of the set-up for the drawing under the picture (now shared with the section) | https://phillintheblank.github.io/TLH/v1.4/ |
| 1.3 | The look of the tissue corrected by a surgeon against four operative photographs, and the pelvis carried up to the bowel above the brim. **Surface vessels** between 1.1's dense net and 1.2's few trees: on the peritoneum many fine branching vessels that cross one another into a loose net, a few larger ones with a vein beside them, and a second, finer layer laid in where they are thickest (beside the adnexa and in the cul-de-sac); the uterus, the broad ligament and the bowel changed to match. **The sigmoid's fat as part of the bowel:** broad pads raised in the bowel's own wall, under the same serosa and the same vessels, and a mesocolon from the bowel to its root on the back wall. **The utero-ovarian ligament runs into the ovary**, and the infundibulopelvic ligament into its other pole. **More mesosalpinx:** the fimbriae lie about 2 cm from the ovary, so they can be lifted off it. **A picture that holds still:** the scope moves only when it is moved or a step moves it. **Above the brim:** drawn right back, the scope looks more toward the head, and the edge of the small bowel and of the omentum come into the bottom of the picture; the cecum lies in the right iliac fossa with the terminal ileum entering it and the appendix below it, and the three are new structures in the anatomy case, with a view of their own. **The bladder** as a bulge in the same peritoneum as the vesicouterine fold. **The superior vesical artery** in the anatomy case, from the open part of the umbilical artery to the bladder, on both sides (54 structures in all). Build 1.2's page kept under `/v1.2/` | The slow sway and roll of the picture while the scope is held still. The fat tags on the sigmoid, which were separate lumps beside the bowel, and their texture. The bladder's own texture, which showed as tiles. 1.2's sparse vessels (seven large trees to a tile of the wall, each with its vein). The gap between the utero-ovarian ligament and the ovary. A fault the still picture brought out: with the scope exactly on the midline, a click on the midline of the uterus or the bladder could fall through the seam of its surface onto what lay behind | https://phillintheblank.github.io/TLH/v1.3/ |
| 1.2 | The anatomy case's **pelvic brim re-laid** against published measurements and an open reference model. The common iliac artery now divides 3 cm from the middle of the promontory (it was 6 to 7 cm away, out on the lateral wall), with the ureter crossing it there, the internal iliac artery turning down from it, and the infundibulopelvic ligament crossing the external iliac artery 2 to 3 cm lateral to the ureter. **Three more structures** (50 in all): the posterior division of the internal iliac artery, about 3 cm below the bifurcation; and, in front of the sacrum, the left common iliac vein and the superior hypogastric plexus, shown through a second window in the peritoneum, with the aorta, the vena cava, the right common iliac vein and the middle sacral vessels named when pointed at. The **hypogastric nerve** as a band 3.5 mm wide, from where the plexus divides 2 cm below the promontory to the lateral side of the uterosacral ligament. The sidewall triangle as peritoneum lying on the wall. **A new look for the tissue, in every case:** fat showing through the peritoneum of the pelvic wall, more in some regions than others; surface vessels as a few branching trees, each artery with its vein beside it; arteries pale pink, veins dark blue-grey and flatter than their arteries; ovaries with follicles; fat tags and a second band on the sigmoid; small bowel and omentum above the brim. Build 1.1's page kept under `/v1.1/` | The brim as 1.1 laid it: the bifurcation, the ureter's crossing and the end of the infundibulopelvic ligament together on the lateral wall, the common iliac artery sweeping 8 cm across the back wall to reach them, and a hypogastric nerve 2 mm wide that began above the promontory. The dense, even net of fine vessels on the wall, the uterus, the bladder, the broad ligament, the bowel and the fat (the old way of drawing vessels is kept only for the cords and three small textures). The saturated red and purple of the arteries and veins. The chalk-white, smooth ovary. The roof of the broad ligament as a tent beyond the ovary in the anatomy case, and lifting the ovary to show the ureter on the sidewall (the adnexa are held against the sidewall instead). With a sidewall opened, the fold of the infundibulopelvic ligament (its vessels stay as a cord) | https://phillintheblank.github.io/TLH/v1.2/ |
| 1.1 | A seventh case, pelvic anatomy, which is not an operation: 47 structures of the normal pelvis in two tiers (29 at the surface, 18 under the peritoneum of the sidewall) with where each is, how to know it and why it matters; a tour, and two tests of the learner (*Find it*, by a click on the structure, and *Name it*, from four names, with eight questions on how structures lie to one another) that end in results by region. The retroperitoneum of each sidewall, drawn under the peritoneum and shown by opening a window in it: the iliac vessels and their division, the internal iliac vessels, the obliterated umbilical artery, the obturator nerve and vessels, the hypogastric nerve, the ureter's whole pelvic course, the deep uterine vein, the cardinal ligament and the four spaces. The folds of the anterior wall, psoas, the genitofemoral nerve and the promontory. A map of where the scope is looking. A case can now have choices on the start sheet, its own controls list, its own words on the step card and the results, a single pointing instrument, and answers to choose from | Nothing from the six operations. In the code: the step card's and the debrief's fixed wording (*Step*, *Pearl*, *Deductions* and the rest are now each case's to set), the list of steps built inside the case chooser (now its own function), and the assumption that every case has two working instruments and a choice of depth | https://phillintheblank.github.io/TLH/v1.1/ |
| Lab 0.3 | The lab corrected by a surgeon after playing 0.2. **Peritoneum** stretches and does not tear: a shaft pushed against the edge of an opening stretches the edge aside, and the opening is made longer only by cutting, a bite at a time, coagulated first or cold. It resists stretch and not compression, so it gathers where 0.2's buckled. **The adnexa move:** the medial edge of the opening held in the Maryland and drawn medially takes the IP ligament, the ovary and the tube with it and opens the space. **The round ligament** can be coagulated and divided where the trainee chooses; its stumps draw apart and the peritoneum along it hangs free. **Anatomy:** the internal iliac artery divides into a posterior and an anterior division; the umbilical artery is the anterior division's first branch, open as far as two superior vesical arteries and then the obliterated cord, which runs beside the bladder a centimetre off the wall and climbs the anterior wall as the medial umbilical fold to the umbilicus, with the left fold and the median fold; an obturator artery and vein under the nerve. **Spaces:** web laid across the lateral pararectal space and the lateral and medial paravesical spaces, each measured. **Names:** with labels on every structure and space is named, 41 names, grey until uncovered, kept off one another. The web is about a third denser (7,487 threads, 7,904 fibrils). The scope goes in to 2 cm | Tearing: an opening no longer widens when an instrument is pushed through its edge, and blunt widening is no longer counted. The deduction for peritoneum cut without coagulating it, and most of its bleeding. The pin that held the ovary and its ligament still. The rule that named a structure only once it was uncovered. The single internal iliac artery that ended at the uterine artery, and the obliterated umbilical artery that ran along the wall from there | https://phillintheblank.github.io/TLH/lab/ |
| Lab 0.2 | The lab's tissue reworked after it was first played. Under the peritoneum there is loose areolar tissue and nothing else: a web of 5,774 fine threads, with 5,244 finer fibrils drawn between them, from the peritoneum to the wall and over every vessel, every nerve and the ureter. It parts very easily: any instrument moved under the peritoneum parts what is within 5.5 mm of its tip and 3.5 mm of its jaws, and jaws opened in it clear a wider space. 16 of the threads are small vessels, which stand until they are met squarely. The peritoneum is taut: it tents round the jaws that lift it, lies back within a tenth of a second without swinging, and left alone is exactly still. What moves it is an instrument, the pulse of the arteries under it (0.5 mm) and the ureter's peristalsis (0.8 mm), and nothing else. The sidewall's peritoneum has no fat showing through it. The pararectal space's measure is now played by the scripted dissection. A correction: the blade fired with the closed jaws against the ureter divides it, where in Lab 0.1 it could miss by a millimetre | All the fat: about 550 lobules, the rules that kept them under the peritoneum and off the ureter, and the working loose of each. The 346 areolar strands of Lab 0.1. Weight: nothing in the lab's solver has any now, and the sheet no longer sags or drifts at rest. The deduction for strands torn by traction, and its line in the debrief. A lobule of fat that showed outside the peritoneum in Lab 0.1 | https://phillintheblank.github.io/TLH/lab/v0.2/ |
| Lab 0.1 | A physics lab on its own page, beside the simulator and not part of it. One free-play model: a right retroperitoneal ureter dissection. Peritoneum that tents, is coagulated and cut, and gives way at the edge of an opening; areolar strands that part and tear, a few of them carrying a small vessel; fat that is worked loose and pushed aside; a soft ureter with peristalsis and a sheath; the iliac, uterine and obliterated umbilical vessels and two nerves under the peritoneum; blood that wells up where it is lost. A Maryland dissector. An advanced bipolar whose jaws close and open on a click with no energy and coagulate on a held click. No steps and no prompts: two goals, and a debrief of what was done | Nothing: the simulator's page is unchanged, byte for byte. Build 1.0 is now also kept at `docs/v1.0/` | https://phillintheblank.github.io/TLH/lab/v0.1/ |
| 1.0 | The hysterectomy as it goes to colleagues for review. At the low-pressure check the right uterine pedicle oozes and the blood collects in the posterior cul-de-sac until the bleeding is controlled, to be aspirated from there: the pool's height is worked out from the volume and the shape of the pelvic floor, so a few millilitres show. The cuff's second layer is run back in single bites through both edges. In auto depth the bipolar's tip rides a bleeding point it is pointed at, and the energy stops when the bleeding does | The venous ooze at the cuff angle; in the hysterectomy, a pool that showed only past 20 mL and at the near edge of the picture, and a suction step with nothing to aspirate; the second layer's separate anterior and posterior bites; energy that carried on behind a bleeding point once it was controlled | https://phillintheblank.github.io/TLH/v1.0/ |
| 0.10 | The hysterectomy corrected by a surgeon after playing 0.9. At the ureter survey the ovary lifts anteriorly, not toward the midline, and shows more than twice as much of the ureter. Peritoneum is sealed by a short burn and then cut with the blade, like a pedicle, in fewer and larger bites: four to the posterior leaf, three to the anterior, two to each half of the fold. The uterine vessels take three burns side by side, the third between the first two, and are cut through the middle one. The dissected bladder flap is one sheet with the anterior leaf on each side. The cuff is closed in two layers, the same suture run back left to right over the closed cuff. The needle driver holds a half-circle needle two thirds back from its point, angled 45 degrees forward, and the needle's point is its working tip | Peritoneum that cut itself once the bipolar was held on it; the single wide burn on the uterine vessels; the free side edges of the bladder flap; the single-layer cuff; the small needle held square across open jaws; the ovary's lift toward the uterus | https://phillintheblank.github.io/TLH/v0.10/ |
| 0.9 | The total hysterectomy reworked to a surgeon's order and instruments. One side is finished before the other is started: mesosalpinx, utero-ovarian ligament, the incision carried forward to the round ligament, posterior leaf, anterior leaf and its half of the vesicouterine fold, bladder, uterine vessels, cardinal ligament. The advanced bipolar does all of it, peritoneum included, in bites; the hook is for the colpotomy only. The freed tube hangs behind the uterus. At the survey the ovary lifts off the sidewall while an instrument is beside the ureter. The bladder is taken down by holding the bipolar or the grasper at its edge, and the instrument sweeps by itself. The bipolar's jaws are redrawn with a blunt, rounded tip and coated edges. The supracervical hysterectomy follows the same order, and the sacrocolpopexy's anterior dissection is held, not swept by hand. A test of the new order (`tlh.mjs`) | The hook as the instrument for the leaves of the broad ligament and the fold; the vesicouterine fold and the bladder flap as steps of their own between the two sides; the suction tip as the bladder's instrument, with its press for each sweep; the freed tube swinging forward over the uterus; the bipolar's pointed jaws; jaws that opened through each other, on every jawed instrument; the exposure penalty at the bladder (a hold now waits for the exposure instead); four unused helpers; nine source files of the original mouse simulator that the build had not read since 0.1 (they are in the repository's history) | https://phillintheblank.github.io/TLH/v0.9/ |
| 0.8 | Two cases for one patient. A fifth, laparoscopic supracervical hysterectomy: the hysterectomy as far as the uterine vessels, then amputation at the internal os, the specimen out in a bag, and a cervix left on its cardinal and uterosacral ligaments. A sixth, laparoscopic sacrocolpopexy, which starts where the fifth ends: a vaginal probe, a sigmoid to sweep off the promontory, the promontory with the left common iliac vein and the middle sacral vessels, a peritoneal incision that opens and is closed again, rectovaginal and vesicovaginal dissection, a Y-shaped mesh sutured to the vagina, the cervix and the anterior longitudinal ligament, and tension judged from where the vault is held | The bladder flap's fixed six sweeps (the step is now a builder that each case sets); the rectosigmoid as a fixed shape (a case may now lay it elsewhere); the rule that the cardinal ligament's inner half always leaves with the specimen; the cuff's fall-back applied to whatever is left on the vagina (a cervix on its ligaments rests near neutral); the limit of nine suture threads | https://phillintheblank.github.io/TLH/v0.8/ |
| 0.7 | A fourth case: laparoscopic ovarian cystectomy for a dermoid. An ovary stretched over a cyst that opens along an incision, gives up its cyst and is left as an open cup; three ways to rupture the cyst, and spilled contents to wash out; counter-traction on the cut edge of the cortex; the seconds of bipolar on the ovary counted | The ectopic's own builder for clot shapes (now shared, and used for spilled contents too); the fibroid's line inside the grasper's code (now the myomectomy's own); an ovary snapping to its ligament when grasped (it is now held where the jaws close); the flow test waiting without end on a bleeding point its player cannot reach | https://phillintheblank.github.io/TLH/v0.7/ |
| 0.6 | A third case: laparoscopic salpingectomy for a ruptured right tubal ectopic. Haemoperitoneum to aspirate, clots, a rupture that bleeds until the mesosalpinx is sealed, a swollen tube, a tube divided at the isthmus and carried out in the grasper | The myomectomy's own specimen bag and its own search for a place where the blood pool is in view (both now shared by the cases); the rule inside the cut blade that swung the tube free (now the hysterectomy step's own); a bagged specimen travelling into the lens (it now leaves by the top of the picture) | https://phillintheblank.github.io/TLH/v0.6/ |
| 0.5 | A second case, laparoscopic myomectomy, and a case chooser on the start screen. Laparoscopic tenaculum and injection needle. A fibroid uterus that opens, gives up its fibroid and is repaired in two layers. Each case in its own file | The single-case wiring: the fixed tray and number keys, the hysterectomy's own debrief and suture code inside the interface, and the name *TLH Simulator* on the page | https://phillintheblank.github.io/TLH/v0.5/ |
| 0.4 | Second camera for hand control of depth; camera choosers; one calibration watched by both cameras, with a check of where the second camera sits; grip read from the camera with the clearer view; a hand lost by one camera keeps moving as the other sees it. Tissue contact with no hidden travel; structures across the shaft no longer pull the tip back | Depth from palm size, with its smoothing, dead band and the *Depth speed* and *Depth steadiness* sliders; depth assist; target lock; grip hold; the forward calibration step with one camera | https://phillintheblank.github.io/TLH/v0.4/ |
| 0.3c | Depth assist, target lock, working-space limits, hold-near ureter identification, grip hold, pose pictures in calibration | Pinch to identify a ureter | https://phillintheblank.github.io/TLH/v0.3c/ |
| 0.3b | Depth from the hands, read from palm size: push forward to go in | | https://phillintheblank.github.io/TLH/v0.3b/ |
| 0.3a | Free-moving instrument tips with the mouse: wheel depth, contact, tissue give, fulcrum option | | https://phillintheblank.github.io/TLH/v0.3a/ |
| 0.2 | Realism update: lighting, camera, tissue, energy effects, instruments | | https://phillintheblank.github.io/TLH/v0.2/ |
| 0.1 | Hand control added to the mouse simulator | | https://phillintheblank.github.io/TLH/v0.1/ |

Each build's source is kept on a `checkpoint/…` branch (`checkpoint/v0.1-hands`, `checkpoint/v0.2-realism`,
`checkpoint/v0.3a-depth`, `checkpoint/v0.3b-handdepth`, `checkpoint/v0.3c-assist`, `checkpoint/v0.4-twocam`,
`checkpoint/v0.5-myomectomy`, `checkpoint/v0.6-ectopic`, `checkpoint/v0.7-cystectomy`,
`checkpoint/v0.8-sacrocolpopexy`, `checkpoint/v0.9-tlh-order`, `checkpoint/v0.10-tlh-corrections`, `checkpoint/v1.0-tlh-review`,
`checkpoint/v1.1-pelvic-anatomy`, `checkpoint/v1.2-brim-and-tissue`, `checkpoint/v1.3-surface-and-bowel`, `checkpoint/v1.4-fibroids`, `checkpoint/v1.5-ovarian-cysts`, `checkpoint/v1.6-draped-peritoneum`, `checkpoint/v1.7-leaves-and-tube`, `checkpoint/v1.8-attachments-and-sigmoid`, `checkpoint/v1.9-hysterectomy-in-the-anatomy-pelvis`, `checkpoint/v2.0-colleague-review`, `checkpoint/v2.1-mesosalpinx-and-uterosacral-folds`, `checkpoint/v2.2-cul-de-sac-sheet`, `checkpoint/v2.3-robot-assisted-hysterectomy`, `checkpoint/review-1.9-hysterectomy-and-anatomy`, `checkpoint/lab-0.1-ureter`, `checkpoint/lab-0.2-web`, `checkpoint/lab-0.3-anatomy`), and the built page of each earlier build stays in `docs/` under its version number
(the lab's under `docs/lab/`).

Each build removes what it replaces. Size is tracked, with no target. Builds 0.5 to 0.7 each grew by a whole case
and its tests (the salpingectomy is 251 lines and the cystectomy 321, against 492 for the myomectomy: the first
reuses the steps that seal and divide a pedicle, and the second draws its ovary from two simple shapes). Build 0.8
added two cases: the supracervical hysterectomy is 152 lines, because most of its steps are the total
hysterectomy's, and the sacrocolpopexy 402. Build 0.9 added no case: it reworked the hysterectomy's steps, which
left the source 47 lines longer, and added a test of the new order. Build 0.10 corrected it, with 119 more lines of source and 37 more of tests, and build 1.0 added 54 and 27.
Build 1.1 added the anatomy case, the largest yet at 687 lines: it draws a retroperitoneum the operations do not
have, and carries the text for 47 structures. The rest of its growth is the window in the peritoneum and what the
interface needed for a case that is not an operation. Build 1.2 added 168 lines and no case: 65 in the anatomy
case (752 lines now: the brim's new layout, three structures and the window in front of the sacrum), 49 in the
materials (branching vessels, the fat under the peritoneum) and 53 in the shared pelvis (the ovaries' follicles, the
sigmoid's fat tags, small bowel and omentum). Build 1.3 added 76 lines and no case: 26 in the shared pelvis (the
cecum, ileum and appendix, the mesocolon, the fat pads in the sigmoid's wall, less the fat tags), 23 in the anatomy
case (775 lines now: four structures, a view, and what the mesocolon rides over), 15 in the materials (the finer
layer of vessels, fat in the bowel's wall, less two textures), 9 in the tube that can swell, and 3 in the scope and
in how a click is aimed. Build 1.4 added 216 lines and no case: 195 in a new file for pathology (the ten fibroids'
places and text, the cover that runs each into the uterus, the stalk that hangs, the section drawing) and 21 in the
anatomy case (796 lines now: start-sheet rows that can hold several choices, a place under the picture for a drawing
other than the map, and the uterus seen through). Build 1.5 added 265 lines and no case: 189 in the pathology
file (384 lines now: the three cysts' places and text, the cover that fibroids and cysts now share, the rule by which
a cyst rests on its neighbours, and the two drawings), 63 in the anatomy case (859 lines now: the folds of
peritoneum behind the uterus and what they come down onto) and 13 in the shared pelvis (the posterior leaf's line
on the uterus, the ovary's shape as a function, the fat's fringes). Build 1.6 added 151 lines and no case: 84 in
the shared pelvis (819 lines now: the drape, which finds the wall under a cord, stands the peritoneum over it and
lets its colour through), 40 in the pathology file (424 lines now: the dermoid's nodule, teeth and bone as outlines
that its section and its scan both draw from, and the scan's shadows found beam by beam), 13 in the sacrocolpopexy
(the peritoneum over its vessels, opened by its incision), 11 in the instruments' picking (a touch on the slope
beside a ridge is a touch on the wall) and 3 in the anatomy case;
its tests grew by 163 lines, 140 of them the new test of the drapes. The anatomy case's update takes about 0.7 ms a
frame longer than in 1.5 (4.2 ms against 3.5 on the test machine), for raising 30 drapes each frame. Build 1.7
added 64 lines and no case: 34 in the shared pelvis (853 lines now: the tube's limp half, what it lies on, how it
trails and is held; the leaves' share of the vessel net), 21 in the anatomy case (883 lines now: the plexus as
eight strands, the stretched leaf carried on to the wall), 6 in the materials (the finer net on a tissue laid by
its own coordinates), 2 in the cystectomy and 1 in the pathology file (the balls the tube's end lies on); its tests
grew by 167 lines, 137 of them the new test of the leaves and the tube's end. The anatomy case's update takes
about 0.1 ms a frame longer than in 1.6. Build 1.8 added 13 lines and no case: 11 in the anatomy case (894 lines now:
the leaf's fixed attachment in place of the sheet carried on to the wall, the sigmoid's course as one function
and its giving way, the cardinal ligament's web and text) and 2 in the pathology file (427 lines now: one routine
that puts a ball off the uterus, which the cysts and the hanging fibroid share); the shared pelvis is the same
length, the tube's stiff end being found from where its limp end rests in the lines that set it before. Its tests
grew by 59 lines: 32 in the test of the leaves and the tube (the attachment, the mesosalpinx, the sigmoid), 16 for
the cardinal ligament, 5 for the stalk, 2 for the frozen build, and 4 in two older tests that the lower tube and a
different run of the scripted hands had upset (see *Working on it*). The anatomy case's update takes about 0.2 ms a frame
longer than in 1.7 on the test machine, which is about what one run differs from the next. Build 1.9 added
86 lines and no case. The anatomy case's pelvis moved into a shared file of its own (`04b-retro.js`, 389 lines),
which left the anatomy case at 550 lines, from 894. The two together are 45 lines longer than the anatomy case was,
for what an operation asks of that pelvis and the tour did not: the peritoneum behind the cervix in two parts, of
which the lower stays and closes with the cuff; the sheet below the posterior leaf's foot, which opens with the leaf;
the sigmoid drawn aside with the ovary; and a pelvis that any case can put on and take off. 33 lines are the sight
lines taken a run of triangles at a time (next paragraph), 8 are in the shared pelvis (the ureter's peristalsis, its
colour and its place along the pelvis as functions, and its course handed over), 4 in the names, 3 in the
instruments, the pathology and what the tests are given, and the hysterectomy and the sacrocolpopexy are 7 lines
shorter between them. Its tests grew by 44
lines: 10 in the hysterectomy's test, 16 in the test of the drapes, 7 for the vessel injury, 6 for leaving the tour,
3 in the two-camera test and 2 for the frozen build. (The review site, added between builds 1.0 and 1.1, is
111 of the source lines and 55 of the test lines.)

The dressed pelvis has twice the plain one's things to point at (193 meshes against 96, some 140,000 triangles), and
in free depth each instrument's shaft is tried against all of them every frame. With three.js's own test, which
tries every triangle, the hysterectomy's update took a little over twice as long in the dressed pelvis as it had in
the plain one. So since Build 1.9 a line is tried against a large mesh a run of 48 triangles at a time, and a run is
passed over when the line misses the ball round it (`00-util.js`). What is hit is the same: 12,000 lines through
five cases, each at six stages, gave the same hits in the same order as three.js's test, in about a sixth of the
time. On the test machine the hysterectomy's update now takes 8.3 ms a frame, against 11.3 in Build 1.8; an
operation on the plain pelvis takes 3.2 ms, against 11.4; and the anatomy case, which has no instruments, takes 4.0
as before.

Build 2.0 added 177 lines and no case. 59 are in the dressed pelvis, for the uterosacral ridges: their
shape and their feet, a click that knows the crest from each slope, the sheet beside them, the ridge that opens with
a sidewall, and the floor that the pool of blood lies on. 38 are in the step engine, for the positioning
guide and the hold; 32 in the shared steps, for what the other hand holds and the mesosalpinx's four bites;
26 in the hysterectomy, for the round ligament's and the bladder flap's holds and the new texts, less a step
and a table that only the uterine vessels had (one builder now makes the three burns for both pedicles); 10
in the instruments, 6 in the shared pelvis, 6 in the interface, 3 for a strip that can be wound
either way, and 1 in what the tests are given. The salpingectomy is 4 lines shorter: its lifted tube is
now the shared hold. Its tests grew by 140 lines: 70 in the hysterectomy's test, 37 in the test of
the drapes, 12 in the players, 10 in the supracervical hysterectomy's test, 6 in the
salpingectomy's, and 5 between the scripted hands, the tests that switch the guide off and the frozen build.

Build 2.1 added 65 lines and no case. 40 are in the dressed pelvis: folds that take their colour, fat and vessels
from the wall where they stand, a medial face that stops at the bowel's flank, the trough beside each fold, and
folds laid out only when what they lie on has moved. 10 are in the shared pelvis, for a tube that comes free as its
mesosalpinx is divided and for the ligaments' course; 13 in the shared steps, for the first bite's place, a hold
that carries further with each bite and a suction prompt that an instrument can reach; and one each in the
materials and the instruments. Its tests grew by 55 lines: 34 in the test of the drapes, 11 in the hysterectomy's,
5 in the players, 3 in the two-camera test and 2 for the frozen build. On the test machine the hysterectomy's
update takes 9.0 ms a frame, as it did in Build 2.0 (with the new folds laid out every frame it took 11.3), and
the anatomy case's takes 3.1 ms, against 4.7.

Build 2.2 added 101 lines and no case. 97 are in the dressed pelvis: one sheet behind the cervix where there were
two folds, laid out once with the uterus in the middle, with what each part of it is fixed to settled there, the
ground it comes down onto, its front edge on the vagina, and how far each part of it goes with a ligament; less
the two folds, the rule that kept a fold's medial face off the bowel, and the colouring of a fold from the wall
under wherever it stood. 4 are in the materials, for a pattern laid by where a sheet lies at rest. The shared
pelvis, the instruments and the anatomy case each changed a line or three and are no longer. Its tests grew by 27
lines: 25 in the test of the drapes and 2 for the frozen build. On the test machine a frame's update in the
hysterectomy takes about 7 ms with the uterus still and 10 ms while it is being moved, against 8 and 14 in Build
2.1 (two runs of each): the skirts no longer take their colour, fat and vessels afresh each frame.

Build 2.3 added 378 lines and a case that is not a new operation. 353 are a new file for the robotic instruments
(`06i-robotic.js`): 79 draw the four instruments, 54 their two kinds of wrist, 181 work the wrists (what a step asks
of a hand, where that lays the end of the instrument, how much of the bend there is room for, and the joints that hold
it there), and 39 are its materials, the set's names and the case itself, which is the hysterectomy with another set
of instruments. 24 are in the instruments, for a case's own set, text that names an instrument through the set in
hand, and each instrument's own word for its jaws and for how it is held; and 1 is in the interface. Its tests grew by
160 lines: 158 in the robot-assisted case's own test (`robot.mjs`, 30 checks) and 2 for the frozen build. Nine other
tests changed a number or two and are no longer: they chose a case by its place on the start sheet, where the new case
is second, or counted the cases.

| Build | Source (`src/`) | Tests (`test/`) | Built page |
|---|---|---|---|
| 0.3c | 3,832 lines | 1,044 lines | 269 KB |
| 0.4 | 3,901 lines | 1,047 lines | 274 KB |
| 0.5 | 4,493 lines | 1,157 lines | 327 KB |
| 0.6 | 4,773 lines | 1,276 lines | 354 KB |
| 0.7 | 5,102 lines | 1,399 lines | 388 KB |
| 0.8 | 5,664 lines | 1,662 lines | 445 KB |
| 0.9 | 5,711 lines | 1,787 lines | 453 KB |
| 0.10 | 5,830 lines | 1,824 lines | 466 KB |
| 1.0 | 5,884 lines | 1,851 lines | 471 KB |
| 1.1 | 6,762 lines | 2,145 lines | 557 KB |
| 1.2 | 6,930 lines | 2,147 lines | 579 KB |
| 1.3 | 7,006 lines | 2,151 lines | 590 KB |
| 1.4 | 7,222 lines | 2,292 lines | 616 KB |
| 1.5 | 7,487 lines | 2,509 lines | 648 KB |
| 1.6 | 7,638 lines | 2,672 lines | 667 KB |
| 1.7 | 7,702 lines | 2,839 lines | 674 KB |
| 1.8 | 7,715 lines | 2,898 lines | 677 KB |
| 1.9 | 7,801 lines | 2,942 lines | 686 KB |
| 2.0 | 7,978 lines | 3,082 lines | 709 KB |
| 2.1 | 8,043 lines | 3,137 lines | 717 KB |
| 2.2 | 8,144 lines | 3,164 lines | 730 KB |
| 2.3 | 8,522 lines | 3,324 lines | 762 KB |

The lab is counted apart, since it adds a page and takes nothing from the simulator's. Lab 0.2 took out the fat and
put in the web, and is the longer for it; Lab 0.3 added anatomy, spaces and names:

| Lab | Source (`src/lab/`) | Tests | Built page |
|---|---|---|---|
| 0.1 | 861 lines | 264 lines | 345 KB |
| 0.2 | 955 lines | 300 lines | 352 KB |
| 0.3 | 1,159 lines (the solver 71, the sidewall model 510, the instruments, findings and score 485, its page hooks and names 93) | 347 lines | 375 KB |

Its start sheet and styles are another 47 lines of the template. Its page is the simulator's shared code less the
other six cases and hand control, plus the lab.

## The review site

laparoscape.com is a second site built from the same source, for one purpose: to put the total hysterectomy and,
since its second round, the pelvic anatomy case in front of colleagues and collect what they would change. It lives in its own repository
(`laparoscape/laparoscape.github.io`), so work here does not change what reviewers see until a new round is
published.

| | This site | The review site |
|---|---|---|
| Name on the page | MIGS Simulator, with its build | laparoscape, Review 1.9 |
| Cases | All eight | The total hysterectomy and the pelvic anatomy case, with the pathology its tour can add, as they were in Build 1.9 |
| Control | Mouse or hand control | Mouse or trackpad. No hand control: no camera code, runtime or model in the site |
| Start screen | Case list, the patient, both sets of controls | A welcome sheet: the two cases to choose between, what it is, the patient or the case's own description, the controls, seven questions for the reviewer, where to send feedback |
| Depth to start | Manual (the last setting is remembered) | Auto depth, with its switch there to turn it off (the reviewer's own setting is then remembered). Review 1.0 started in manual depth, and a setting saved in that round does not carry over |
| Debrief | Score and record | The same, with **Copy my results** and the seven questions |
| Search engines | Listed | Asked not to list it |

- **Copy my results** puts plain text on the reviewer's clipboard: the seven questions with room to answer, then the
  score, the time played in each depth mode, the deductions, the safety and technique figures, the time on each
  step, the event log, and the browser. After an anatomy test it gives that test's results in place of an operation's
  record: the summary, what to revise, the regions and the slowest. Nothing is sent: the reviewer pastes it into an
  email.
- **The questions** are on the welcome sheet, on the debrief and at the head of the copied text. They, the review's
  label, the feedback address and the name on the sheet are set in one place, at the top of `build.mjs`.
- **A phone or a tablet** with no mouse or trackpad gets a notice that it needs a computer.
- **What the page asks for:** its own two files and its typefaces from Google Fonts. It sets no cookies. Settings
  are kept in the browser's own storage.

To publish a round: `npm run build`, copy everything in `dist/laparoscape/` into the review site's repository, commit
and push. `dist/` is not kept in this repository. The round before is kept in the review site's repository under its
number (`v1.0/`), as this site keeps its builds.

**Review 1.9** (December 2026) is the round now on laparoscape.com. It was not built from this branch. It was asked
for from Build 1.9 while Build 2.0's changes to the hysterectomy were still to be adjusted, and its source is the
branch `checkpoint/review-1.9-hysterectomy-and-anatomy`: Build 1.9 with what the round asked for.
It carries the hysterectomy and the pelvic anatomy case as they were in Build 1.9, with the mouse only and Auto depth
on to start, and the hysterectomy's description gives a 5 mm umbilical scope where it gave a 10 mm one (the anatomy
case's description names no size). Review 1.0, the hysterectomy alone in the plain pelvis, is kept as it was published
at laparoscape.com/v1.0/. What the round changed in Build 1.9's source: in `build.mjs`, which files the review page is
made of, its label, and two things it now tells the page (that it carries the anatomy case, and that Auto depth starts
on); a marker in the template, `<!--@anat-->`, for the two pieces of the page that the anatomy case needs (its styles
and its map), which were marked as the simulator's alone; the welcome sheet's wording for two cases and for Auto
depth; a line in `06z-cases.js` (which cases a site carries), two in `05-instruments.js` (how depth starts, and where
that setting is kept), the lines of `09-main.js` that say what the tests are given, and the scope's size in
`06a-hysterectomy.js`;
**Copy my results** for a case that is not an operation, in `src/review/08-review.js`; and the tests (`review.mjs` for
the round, and the four anatomy tests, which now find their case by its name and pass over the one check that needs an
operation on the plain pelvis where the page has none). The review page also has the supracervical hysterectomy's and
the sacrocolpopexy's files in it, unoffered and with everything of theirs hidden, because the anatomy case draws the
vaginal wall and the rectovaginal space with the second, which is built on the first.
None of that is on this branch yet. The review page that this branch builds (`dist/laparoscape/`) is still the
hysterectomy alone, now from Build 2.2's source, starting in manual depth, and has not been published: before the next
round is built from here, that branch's changes are to be brought over. Since Build 2.1 the simulator's own case
descriptions on this site give a 5 mm umbilical scope too.

The review site's page was 273 KB at Review 1.0, against this site's 472 KB then. Adding it took 90 lines of source
(43 of them its own two files, the rest its welcome sheet in the template) and a test of 44 lines. Review 1.9's page
is 543 KB: it has the anatomy case, the pathology its tour can add, and the two files that case draws with.

## The lab

https://phillintheblank.github.io/TLH/lab/ is a page of its own for tissue simulated as tissue, where the simulator's
guided cases draw theirs by rule. It reuses the simulator's pelvis, scope, picture, instruments, ports and mouse
control. It is mouse only, is not linked from the simulator's start screen, and asks search engines not to list it.
Its label is Lab 0.3. Earlier labs are kept at https://phillintheblank.github.io/TLH/lab/v0.1/ and
https://phillintheblank.github.io/TLH/lab/v0.2/.

**The model: a right retroperitoneal ureter dissection, free play.** Normal anatomy. The uterus is held to the
patient's left and stays there. Nothing is asked for in any order and nothing prompts: the trainee opens the
peritoneum where they choose and dissects as they choose. The dissection ends when they end it.

| | With the mouse |
|---|---|
| Maryland dissector (left hand to start) | A click closes the jaws, a second click opens them. Closed on tissue it holds, and the other hand can be taken up while it holds. Opened inside the areolar tissue it spreads |
| Advanced bipolar (right hand to start) | A quick click closes or opens the jaws with no energy, so it dissects bluntly. A click held 0.28 s or longer coagulates what is in the jaws, and letting go leaves them closed. Right-click or `C` fires the blade through closed jaws |
| Suction | Hold to aspirate. Its tip also dissects bluntly |
| Any of the three, under the peritoneum | Moved through the areolar tissue, it sweeps it away |
| `+` and `-` | The scope goes in to 2 cm from what it looks at, where the simulator stops at about 8 cm |
| `L` | Names every structure and space: grey while it is still under peritoneum or web, white once uncovered, a space in teal |

Moving, depth, switching hands, the number keys, the scope and labels are as in the simulator. Auto depth, guidance
and the uterine manipulator are not in the lab.

**What is under the instruments**

- **Peritoneum:** one sheet of 1,665 particles from the round ligament over the infundibulopelvic (IP) ligament and
  down the medial leaf, and laterally over the external iliac vessels to the psoas and the brim. It is taut. Every
  place on it is tethered where it lies, as the tissue under it holds it to the wall, and motion is damped as it is
  in wet tissue. Lifted 1.2 cm in the Maryland it tents: 3 cm away it has lifted 1 mm. Let go, it lies back flat
  within a tenth of a second and does not swing past. It resists stretch and not compression: pressed together along
  its own surface it gathers, where a sheet that could not shorten buckles into ripples. Round the jaws that hold it
  and along the edge of an opening the tether is six times weaker, so a fold lifts and an edge can be drawn aside.
  It pulls out of the jaws when it is stretched to 2.6 times its length. Coagulated it turns tan and dry. The blade
  cuts out what the closed jaws hold: coagulated first it parts dry; cut cold its edge oozes a little (6 mL a
  minute for up to 20 s), which is counted and not penalized. Closing jaws gather a strip of it under their line, so
  a bite is about a centimetre and a half.
- **It stretches and does not tear.** An instrument does not pass through unopened peritoneum, tip or shaft: it goes
  in through the opening. Within two triangles of an opening the edge gives: a shaft pushed against it there
  stretches it aside, about a centimetre, and it lies back when the shaft is taken out. Further than that from the
  opening the peritoneum stops the instrument. An opening is made longer by cutting it longer.
- **The adnexa move.** The ridge of the sheet from the ovary to the brim carries the ovary and the IP ligament, and
  is held no more firmly than the rest. While the Maryland holds peritoneum within 4 cm of it, the ridge goes the way
  the jaws go: fully where it is nearest the fold, less over about 3 cm to either side, up to 2.4 cm at the ovary's
  lateral pole and nothing at the uterus or the brim, and no further than the peritoneum still attached lets it. The
  medial edge of a short opening drawn 2 cm medially takes the IP ligament 12 mm with it. The simulator's ovary,
  tube, utero-ovarian ligament and mesosalpinx follow the ridge.
- **The round ligament** is the lab's own from 45% of its length to the internal ring, where the sheet's first row
  is pinned along it. Held in the bipolar for about a second it is coagulated; the blade through closed jaws divides
  it there. Its stumps draw apart, the peritoneum along it hangs free from them, and the opening in the peritoneum
  runs through the cut. Divided without coagulating it bleeds 40 mL a minute for up to 30 s.
- **What moves it.** Left alone, the peritoneum does not move. Three things move it: an instrument; each beat of
  the external iliac, internal iliac and uterine arteries, which lifts the peritoneum lying over them by up to
  0.5 mm; and each wave of peristalsis, which lifts the leaf over the ureter by up to 0.8 mm as it passes. Between
  beats, with no wave on the ureter, every place on it is exactly where it rests. Nothing in the lab has weight.
- **Areolar tissue** is all there is between the peritoneum and the wall: there is no fat. It is a web of 7,487 fine
  threads: a light node a few millimetres under every other place on the peritoneum, which goes where that place
  goes; a second, deeper, where there is room; a thread on to the wall; threads from each node to those beside it;
  a net over each vessel, each nerve and the ureter; and threads across each of the spaces below. Between the threads
  7,904 finer fibrils are drawn. It is
  seen through an opening, not through the peritoneum. It parts very easily:
  - any instrument's tip moved under the peritoneum parts every thread within 5.5 mm of it, and every thread within
    3.5 mm of the line of the jaws behind it;
  - jaws opened in it clear a space about 2.2 cm by 1.6 cm, and closing jaws part what is between them;
  - the bipolar's heat shrivels what is against the jaws;
  - a thread stretched a centimetre or more beyond its length parts by itself, as when a flap is drawn back.

  None of that is penalized. 16 of the threads are small vessels, drawn as fine red tubes. A sweep leaves them
  standing unless the tip meets one within 1.4 mm; jaws opened squarely across one tear it; held in the bipolar and
  coagulated it turns tan and parts dry. Parted uncoagulated it bleeds 14 mL a minute for up to 40 s.
- **Ureter:** a soft tube of 60 particles with peristalsis, tied to the inner face of the medial leaf from the brim
  down, then across the floor and under the uterine artery. It shows faintly through the peritoneum at the brim only. It is
  left on its leaf, which brings its blood supply: the dissection is on its other side.
- **Vessels and nerves on the wall,** on a bed of psoas and obturator internus:
  - the external iliac artery and vein (the simulator's own), the vein behind and below the artery, and the
    genitofemoral nerve on the psoas beside the artery;
  - the internal iliac artery from the brim, which divides after about 5 cm into a posterior division that turns
    back toward the greater sciatic foramen and an anterior division that goes on down the wall, with the internal
    iliac vein behind it;
  - from the anterior division, in order: the umbilical artery, the obturator artery, the uterine artery; it leaves
    the pelvis below them;
  - the umbilical artery, forward and down along the wall, open as far as two superior vesical arteries that cross
    to the bladder; just beyond them the obliterated umbilical artery (medial umbilical ligament), a pale cord with
    no pulse that runs on beside the bladder a centimetre off the wall and climbs the anterior wall as the medial
    umbilical fold to the umbilicus, where the left fold and the median fold (urachus) meet it;
  - the obturator nerve on the wall under the external iliac vein, with the obturator artery and then the vein
    under it, to the obturator canal;
  - the uterine artery from the anterior division, over the ureter. The ovarian vessels are in the IP ligament.
- **Spaces.** The web is laid across three of them and how much of each has been swept open is measured: the
  lateral pararectal space (Latzko) between the ureter and the internal iliac artery; the lateral paravesical space
  between the obliterated umbilical artery and the wall, where the obturator nerve and vessels lie; and the medial
  paravesical space between that cord and the bladder. The uterine artery lies between the pararectal and the
  paravesical. The medial pararectal space (Okabayashi), between the ureter and its leaf, is named and not opened:
  here the ureter is left on its leaf.
- **Blood** lost under the peritoneum wells up where it is lost and hides what it covers until it is aspirated.
- **Heat:** seconds of energy with the jaws within 5 mm of the ureter are counted. Within 2 mm, for about a third of
  a second, is a thermal injury.

**What is asked, and how it is judged**

1. *The retroperitoneum entered in the right place with nothing injured.* The first opening is lateral to the IP
   ligament and at least 1.25 cm from the external iliac vessels, or is made at the round ligament, and the ureter, the IP ligament and the iliac
   vessels are uninjured up to 20 s after it. The debrief also says whether the first bite was tented (the
   peritoneum lifted at least 4.5 mm where it was cut) and coagulated.
2. *The ureter followed to the uterine artery, and the artery uncovered.* A place on a structure is uncovered when
   an instrument has worked within about a centimetre of it under the peritoneum, no more than two fifths of the
   web that lay on it are left, and no blood stands over it. The web counted is what lay within about 4 mm of its
   surface on the side being dissected: the ureter's side away from its leaf, a vessel's or a nerve's side toward the
   pelvis. One sweep of closed jaws 6 mm off the ureter uncovers it as it goes. The goal needs an unbroken 6 cm of
   ureter ending at the artery (a tag of web under a centimetre does not break it) and three of the first seven
   places on the artery out from the crossing.
3. *The spaces* are measured and reported, not required: for the lateral pararectal space, the length of ureter
   along which three quarters of the web between it and the internal iliac artery has been parted; for each
   paravesical space, the same along the obliterated umbilical artery.

The debrief gives the goals, what was uncovered, a score and its deductions:

| Deduction | Points |
|---|---|
| Retroperitoneum not opened | 30 |
| Opened elsewhere (on or medial to the IP ligament, over the iliac vessels, on the round ligament, beside the adnexa) | 12 |
| First bite not tented | 6 |
| Round ligament divided without coagulating it | 3 |
| Ureter divided / burned / crushed in the jaws / pulled off its leaf | 40 / 30 / 12 / 12 |
| Ureteric sheath stripped over 1 cm / over 2.5 cm | 5 / 10 |
| Energy within 5 mm of the ureter for 2 s or more, without a burn | 4 |
| IP ligament divided / coagulated | 20 / 15 |
| External or internal iliac artery or vein injured | 35 each |
| Uterine artery divided / coagulated | 15 / 8 |
| Umbilical artery / obturator artery / obturator vein injured | 12 each |
| Superior vesical artery injured | 5 |
| Obturator nerve / genitofemoral nerve / obliterated umbilical artery | 12 / 6 / 5 |
| Blood loss over 50 mL / over 150 mL | 5 / 10 |
| Peritoneum pulled out of the jaws twice or more | 2 |
| Opened, but goal 2 not reached | 15 |

A major vessel injury does not end the dissection: it bleeds briskly for 8 s and is recorded.

**How it is built.** `src/lab/05z-xpbd.js` is a small position-based dynamics solver written for the lab (XPBD):
particles, distance constraints with a compliance and a breaking length, and a tether from each particle to where it
rests that pulls no harder beyond 4 mm than at 4 mm, as loose attachments do. It is stepped 400 times a second, with
heavy damping and no gravity: left alone, the tissue is at rest exactly. `06y-lab-model.js` lays the sidewall out on the simulator's own round ligament,
ovary and wall and draws it. `06zz-lab.js` is the instruments, what is found and injured, and the score: the lab is
one more case to the simulator's step engine, with a single step that never completes and that takes the mouse
button, the blade and the suction for itself. `08-lab.js` is its read-outs. The tissue physics takes about 3 ms a
frame at 60 frames a second in the test machine's browser (4,370 particles, 14,096 constraints). The lab keeps its
settings under its own names in the browser's storage, so it and the simulator do not change each other's.

### Limits of Lab 0.3

- It has been played by script only. How it feels in the hand, and its frame rate on a real graphics card, are not
  yet known.
- **How the web looks** has been seen only in the test machine's software renderer. Its threads are lines one pixel
  wide, so how fine and how bright they are depends on the screen. It is threads only: there are no films between
  them and no gas bubbles in it.
- **The adnexa are carried by rule.** The ridge follows the jaws that hold peritoneum beside it; it is not pushed by
  the fold itself. The ovary moves less than the ligament: 2 mm where the ligament moves 12.
- **The round ligament's division does not open the anterior leaf of the broad ligament,** which is the simulator's
  and is not part of the lab's sheet. The roof comes free along the ligament; the paravesical space is reached under it
  from behind. In the scripted dissection the right hand reaches 28 of its 33 places.
- **The pelvis is the simulator's, and is deeper than a real one,** so lengths along it run long: the internal iliac
  trunk is about 5 cm here. The gap between the bladder and the wall is 1.5 to 2.5 cm, so each paravesical space is
  under a centimetre and a half wide.
- **Names** are placed at one fixed place on each structure and are shown through the peritoneum and through the
  other structures under it, so a name can point at something that another lies in front of.
- **Seeing the ureter.** It lies on the face of the medial leaf that is turned away from the scope. With labels on,
  its name is put on the leaf over it once it is uncovered, and the debrief and the panel report how much of it is
  uncovered, but the picture does not yet show it plainly from the scope's place: it is seen through the peritoneum,
  or by drawing the IP ligament medially.
- **Where the right hand can work.** The right port lies almost over the right sidewall. The lab lets the right
  hand's instrument show 2 cm from the wall where the simulator asks for 4.5 cm. Even so its shaft reaches the
  ureter only through an opening in the lateral part of the triangle, about 1.5 cm from the external iliac artery,
  and it does not reach the brim. The left hand reaches the brim and the medial leaf from outside.
- The uterus does not move: there is no manipulator in the lab, and the sheet is laid on the ligaments as they lie
  with the uterus to the left.
- The peritoneum is cut by triangles about 4 mm across, so an edge is stepped, most of all where the round ligament
  is divided. It has no thickness and does not wrinkle finely. Its tautness is a tether to where it lies, not tension
  in the sheet: an opening gapes only when an edge is drawn on, and the sheet holds as firmly where the web under it
  has been swept away as where it has not. It never tears, however far it is stretched.
- **Sweeping is by rule, not by force.** Every thread within reach of a moving tip parts, however slowly the tip
  moves. A thread that parts is gone: it does not hang, draw back or cling to the instrument. Web under a fold of
  peritoneum that is held in the jaws, or that peritoneum has been drawn across, is not drawn while that is so.
- Only instrument tips and jaws push tissue. A shaft does not, and tissue does not collide with tissue.
- The vessels and nerves on the wall do not move. A vessel is injured by energy on it, the blade through it, or
  being held in the Maryland and pulled more than 8 mm. The internal iliac vein is not in the floor of a space that
  has to be developed: it lies on the wall.
- Bleeding from a small vessel stops by itself. Blood does not run: it stands as a rounded pool where it was lost.
  None reaches the cul-de-sac.
- Sheath stripping is all or nothing at each place: jaws opened while they lie against the ureter strip it there.
- The peritoneum elsewhere in the pelvis is the simulator's, and keeps the flecks of fat in its texture.
- There is no hydrodissection: the suction-irrigator only aspirates.
- The measures and thresholds above, the anatomy's proportions, and the scoring are the builder's and have not been
  reviewed by a surgeon.

## Hand control

- **Cameras.** The setup screen has a chooser for the camera in front of you and one for a second camera. With one
  camera the tip follows the tissue; with two, your hands drive depth. Put the second camera in front of you too,
  higher than your hands and tilted down at them, so that it sees a hand's forward travel as movement across its
  picture. Both cameras must see both hands over the whole space you work in. Switch off auto-framing and
  auto-zoom in the second camera's own app, then quit that app, so the picture holds still and the browser can
  open the camera. The choice is remembered.
- **Calibration** takes about half a minute and runs before the case. You show both hands in your working grip (as
  if loosely holding a small ball: a clear gap between the thumb and the first two fingertips, ring and little
  fingers curled), move your right hand right, then up, then (with two cameras) forward, pinch, relax into the grip,
  and open the hand flat. Each step shows a small picture of the pose it wants and a preview from each camera.
  Directions are learned from your own movements, so the cameras need no measuring or levelling. Calibrate with
  your hands where you will work. A saved calibration is offered again while the same cameras are chosen; if a
  camera has been moved, calibrate again. *Skip: standard webcam* (one camera) assumes an upright lid facing you.
- **Where the second camera sits is checked.** If it sees forward travel too nearly end-on (too low, or too level),
  the forward step says so and asks you to raise or tilt it. After calibration the panel rates its view of depth as
  good, fair or poor; fair and poor still work, with a shakier tip in depth.
- **A hand that one camera loses** keeps moving in the directions the other camera can see, and a line at the top
  of the picture says which hand and which camera. When the camera finds the hand again it carries on with no jump.
  With both cameras lost, that instrument holds still.
- **The grip is read from whichever camera sees it better:** the one that looks across the gap between thumb and
  fingertips, not along it. That is what a second view is for when the fingers hide the thumb from the first.
- **Relative control.** Taking an instrument never makes it jump. Clutch (open hand), move your hand somewhere
  comfortable, curl it again and carry on from where the instrument was.
- **A grasper keeps hold through a clutch.** Come back still pinched to keep holding; relax to let go.
- **Energy stops** the moment a hand opens or leaves the cameras' view.
- **Edges of view:** each preview marks the thumb tip and the two fingertips it is reading, and a bar marks the
  side of that camera's view a hand is about to leave by.
- **Tuning** (right-hand panel): sensitivity, smoothing, pinch threshold and clutch threshold.
- **Privacy.** Video frames are analysed inside the browser and discarded. Nothing is recorded or uploaded.

### Limits of this build

- Build 2.3 is one request as this build read it, and he has not seen it. No video was watched: this build cannot
  watch one. The instruments' looks come from his two photographs of the vessel sealer, from the maker's published
  jaw lengths and opening angles, and from published pictures of the instruments at rest and in use; how a robotic
  hysterectomy is done comes from published descriptions of the technique. Nothing was measured from an instrument.
  Where his words left something open the choice is this build's: that the ports are the laparoscopic case's; that
  the forceps are in the left hand and the sealer in the right, as the grasper and bipolar are; that the needle
  driver is wristed too; that the suction is the assistant's straight one, though the trainee still drives it; that
  the scissors stand open 20 degrees at rest, stay open while they burn and burn at the point of the lower blade;
  what the wrist does at each kind of target (the table under [Cases](#cases)); that a wrist is turned no further
  than 55 degrees a joint for ordinary work (45 for the sealer's); that it never hides its own tip; and that an
  instrument which is not being driven keeps its wrist where it was.
- The robot-assisted hysterectomy changes the instruments and nothing else. There is no docking, no third arm, no
  clutch and no change to how the scope is driven, and the page makes no claim about how a robot is set up.
- Its wrists are drawn, not simulated. The rules still see a tip and a straight line to it from the port: what an
  instrument can reach, touch and press on is what a straight instrument could, and a wristed instrument is never
  let reach round anything. The end of an instrument is kept out of the pelvic wall and the large organs, but not
  out of cords, folds of peritoneum, the adnexa or the other instrument. The trainee cannot turn a wrist: where the
  wrist's own choice is not the one a surgeon would make, there is no way to overrule it.
- The scissors' cold cut is drawn and heard, and cuts nothing.
- Build 2.2 is one correction as this build read it, and he has not seen it. Where his words left something open
  the choice is this build's: that the sheet is fixed 1.3 cm further down the back of the vagina in the midline
  than at the ligaments; that it covers the rectosigmoid only close behind the cervix, where the two ligaments are
  near each other, and further out passes into the bowel's flank; that where it lies on the bowel it is the bowel's
  own surface that is seen, so that peritoneum meets bowel along a line and does not shade into it; and that the
  pattern is the one the sheet has with the uterus in the middle, so that in an anteverted view it is already drawn
  out a little. The sheet is not fixed everywhere. Within 3 cm of a ligament it goes with the ligament in part, so
  beside a ligament its foot does shift over what it lies on, and its pattern with it: on the lateral side, where
  the foot lies within about a centimetre of the ligament, by 56 to 90% of the ligament's own movement. Close
  behind the cervix, where the two ligaments are less than 3 cm apart, all of the sheet between them goes with
  them, and so moves over the rectum under it. With the uterus held hard to one side the sheet is gathered into a
  sharp crease between the ligament that has been drawn across and the bowel; it is a fold in a surface, not
  loose tissue. The plain pelvis of the other five operations has no peritoneum over these ligaments at all, and
  the sacrocolpopexy's copy in its own repository is as it was.
- Build 2.1 is three corrections as this build read them, and he has not seen it. The two photographs were looked
  at; nothing was measured from them. Where a correction left something open the choice is this build's: that the
  first bite's mark is halfway between the tube and the ovary's side of the web; that after each bite the tube may
  be carried further by the length that the bites have freed; that the grasper takes up the traction by itself after each cut,
  anteriorly and back toward its own port, where his words were that pulling the fimbriae anteriorly should lift
  them; that the tube is grasped a little nearer its end; that the scope stays on the bites; how far up and out the
  uterosacral ligaments now run and how thin they are toward the sacrum; and how sharp, how hollow and how pale
  their folds are.
- The freed tube is a line of points and not a body. It hangs straight between the jaws and the last part still
  attached, with the fimbriae below the jaws, and neither sags nor twists; nothing stops it passing through the
  ovary or an instrument on its way. With the mouse the traction after each cut is the grasper's own; by hand the
  tube is wherever the hand holds it, within the same limit.
- The rectosigmoid was not moved to make room for the folds. A fold's medial face stops at the bowel's near flank,
  so where the bowel lies close under a ligament (on the left with the uterus in the midline, and on the side the
  cervix is carried over the bowel) that face is a flat sheet straight down onto the bowel, with no gutter of
  cul-de-sac between the two on that side.
- In free depth the folds are more in the way of a straight instrument than they were. At the final check about
  a third of the places where blood stands in the cul-de-sac (74 of 220) cannot be reached in a straight line from
  either port, where in Build 2.0 it was 63 of 216. The suction's prompt keeps to the places that can; an
  instrument aimed at the others stops on a fold.
- The ligaments' new course and taper are the shared pelvis's, so the plain pelvis of the supracervical
  hysterectomy, the sacrocolpopexy, the myomectomy, the salpingectomy and the cystectomy draws its bare cords on
  them: longer, further apart at the sacrum and thinner there. They were looked at in the supracervical
  hysterectomy. Nothing else of those five was changed for it, and they still have cords with no fold.
- In the anatomy case the deep uterine vein is drawn only while its sidewall is open, as the ovarian vessels in
  their ligament are. It lies between the posterior leaf's foot and the wall, and the trough beside the new fold
  left a few millimetres of it in view below the leaf's edge with the peritoneum whole. The check that found it
  (`drape.mjs`) also finds one point of the left vein in view in Build 2.0, and two of the right uterine artery in
  Build 2.0's hysterectomy with the uterus held to one side; neither shows in this build.
- Build 2.0 is a colleague's comments as this build read them. Neither she nor he has seen it. Where a comment left
  something open the choice is this build's: that the guide holds back every prompt until the uterus is in place,
  and asks once a step; how near is near enough (a centimetre at the fundus, 4 mm at the cervix); where each thing
  is grasped and how far it is carried; that a step's work is refused until its hold is in place, where the
  comments said that the other hand should hold, or should be prompted to; that the grasper lets go by itself when
  a hold is over; that the round ligament stays retracted for the anterior leaf as well as the posterior; three
  holds a side for the bladder, the first beside the pillar; how wide and how pale the uterosacral ridges are; and
  the exact words of the reworded passages. The same comments were applied to the supracervical hysterectomy's
  shared steps and to the salpingectomy's mesosalpinx, which she was not shown. The sacrocolpopexy's anterior
  dissection still goes from the midline to each side with nothing lifted: it is another plane in another
  operation, and was not commented on.
- The hysterectomy in this build has been played by script only: start to finish with the mouse in both
  depth modes and with simulated hands. Its order, its instruments and its corrections are a surgeon's. The
  details that fill them in are not yet reviewed: four bites to the posterior leaf, three to the anterior and two to
  each half of the fold; the first burn on the uterine vessels against the uterus and the second on its pelvic side;
  that peritoneum cut unsealed bleeds; where the second layer's stitches go; the cardinal ligament straight after
  the uterine vessels on each side; the bladder taken down in halves; and that the low-pressure ooze is venous, from
  the right pedicle, at 45 mL a minute.
- The hysterectomy's mechanics are simplified. The ovary lifts because a tip is near the ureter, not because an
  instrument pushes it: it lifts the same way whichever instrument is there, and nothing has to hold it up. A bite of
  peritoneum is on a fixed line and is sealed in a fifth of a second. A burn on the uterine vessels within half a
  burn's width of one of the three places is put on that place. The bladder comes down in three holds a side at
  fixed places: the sweep is drawn, takes a second, cannot be done badly, and the plane never bleeds. A hold is a
  grasp at a marked place carried about a centimetre: what is held does not slip from the jaws or tear, counts as
  held once it has been carried half a centimetre whichever way, and may be held by either hand whatever the
  ports' geometry. The guide's outline is the uterus's own shape at the step's position, drawn over everything, so
  it shows through whatever stands in front of it. The leaf beside
  the bladder follows it by rule: the flap does not wrinkle or tent, and where the bladder has been taken down on one
  side only, the uncut fold on the other side stretches. For the cuff's second layer the closed cuff turns end-on by
  itself, and the second layer does not bury the first or change the cuff's shape. The needle is always held the
  same way: it is not reloaded, its bite is drawn as a roll about the driver's shaft, and tissue does not resist
  it. The driver is drawn 1.4 cm off the line through its port, so that the needle's point is where the tip is
  steered. The freed tube hangs in one fixed place behind the uterus. The bipolar's jaws and the needle are drawn
  from pictures, at the scale of the other instruments, and are not measured from devices.
- Pooled blood in the hysterectomy is one flat sheet, tilted so that it stands deepest in the cul-de-sac whatever the
  patient's position, and the pelvis hides it wherever the floor is higher. It does not flow: it is in the
  cul-de-sac the moment it is lost, and the trickle from the bleeding point is drawn separately. Its height allows
  for the floor and the rectum, not for the uterus, the cup or the cuff, so with a great deal of blood the sheet can
  be seen inside an open vagina. The low-pressure ooze is always the same pedicle at the same rate. A second-layer
  stitch is one click wherever on the closed cuff it lands: the needle is not seen to pass through both walls.
- The anatomy case is new and has been played by script only. Its list of structures was agreed with a surgeon; its
  text (where each structure is, how to know it, why it matters), the eight questions and their wrong answers, the
  views, and where each mark sits have not been reviewed by one.
- The anatomy case shows one normal pelvis. There are no variants (no accessory obturator vessel over the pubic bone,
  no duplex ureter, no high bifurcation) and, but for the fibroids and ovarian cysts a tour can add, no disease. Both sides are drawn from one description, with two
  differences on the left: the ureter crosses the common iliac artery a little above the bifurcation, and the
  hypogastric nerve lies nearer the ureter.
- The fibroids are new in Build 1.4 and have been played by script only. Which fibroid stands for each FIGO type,
  where each is put, its size, its text and its view are this build's choices: none has been seen by a surgeon. There
  is one example of each type. They are small, 0.8 to 2 cm, so that all ten fit a uterus of normal size without
  touching, and each is a ball: none is lobulated, degenerated or calcified. Type 8 is a posterior cervical fibroid;
  there is no broad-ligament or parasitic one. The stalks are as thin as FIGO's 2018 wording allows, a tenth of the
  fibroid's diameter, which is thinner than most stalks met at operation.
- The fibroids change nothing but the uterus's surface over them. The uterus is not enlarged, the cavity is drawn
  only when the uterus is seen through and is neither distended nor indented by the fibroids in it, and nothing else
  in the pelvis is displaced: the cervical fibroid does not move the uterine vessels or the ureter, which is what a
  cervical fibroid is feared for. The pedunculated fibroid swings by a rule (it leans the way gravity pulls, rests on
  the uterus and keeps off the pelvic wall), not by physics: it can pass through the adnexa, the bowel and the other
  fibroids, and its stalk does not twist. Seeing through the uterus is a teaching device, not something a scope
  does; while it is on, the wall throws no shadow and the manipulator's cup is not drawn. The section under the
  picture is a diagram of this model's uterus, not an image from a patient.
- Fibroids are in the tour only. *Find it* and *Name it* keep to the normal pelvis, and the operations do not have
  them: the myomectomy keeps its own fibroid, drawn its own way.
- The ovarian cysts are new in Build 1.5 and have been played by script only. Which cyst stands for each kind, its
  size, its side, its colour through the scope, its text and its two drawings are this build's choices: none has been
  seen by a surgeon. There is one example of each kind. There is no haemorrhagic cyst, cystadenoma, fibroma or
  borderline tumour, no septate or multilocular cyst, nothing with a solid part, and no disease in both ovaries. Each
  is a ball on its ovary, and the simple cyst and the dermoid share the right ovary, which shows one of them at a time.
- A cyst changes its ovary and nothing else. The endometrioma is drawn free. Its adhesions to the sidewall, the tube,
  the uterus and the bowel, an obliterated cul-de-sac and the peritoneal implants that go with it are in its text and
  its section drawing, not in the pelvis; so it moves with the uterus as a free cyst does, which a real one does not,
  and the ureter under it is where it always is. A cyst rests on its neighbours by a rule, not by physics. It is a
  rigid ball: it does not flatten against what it lies on, weigh the adnexa down or twist them. The rule knows the
  uterus, a fibroid that stands out of it, the pelvic wall and the rectosigmoid; a cyst can pass through the tube, the
  ligaments, the small bowel and the other ovary's cyst, and the pedunculated fibroid does not give way to it. While
  the adnexa are held aside to show a sidewall the cyst on that side is not drawn at all.
- The two drawings under a cyst's picture are diagrams. The section has the same layout for all three and is not to
  scale with the pelvis. The scan is made by the page: speckle, a wall that is bright where the beam meets it square,
  brighter tissue behind fluid, and a shadow behind each tooth and the bone in the dermoid's nodule. It has no depth
  scale, no Doppler and none of a machine's own artefacts, and it shows one textbook appearance of each cyst: a real
  dermoid or endometrioma often looks otherwise. The dermoid always has two teeth and a plate of bone in its nodule,
  where about half of real ones have neither; the teeth are small and simple, a real one may be a single tooth or a
  jaw's worth, and the scan shows more of each tooth's shape than a real scan does (redrawn in Build 1.6 to a
  surgeon's correction, and not yet seen by him).
- Cysts are in the tour only, like the fibroids. The cystectomy keeps its own dermoid, drawn its own way.
- The peritoneum over a ureter, vessel or nerve (Build 1.6) is a strip laid along each one, not one sheet over all
  of them. Where two cross, the ureter over the common iliac artery or the ovarian vessels over the external iliac,
  each has its own strip and the upper passes through the lower. It does not slide over what it covers or tent when
  an instrument pushes on it, and it is opened only where a case opens the wall. How much of a structure's colour
  shows through (about two thirds over an artery or a ureter, a little more over a vein, less over a nerve and
  where the fat is thick) and how high and wide each ridge stands are this build's choices, set by eye against the
  surgeon's description and not yet seen by him. A cord that lies wholly under the wall raises no ridge and shows
  nothing until a window is opened: in the anatomy case that is the internal iliac vein and the posterior division,
  the obturator nerve and vessels, the right common iliac vein, the middle sacral vessels and the trunk of the
  plexus, and the
  external iliac vein shows along only part of its length. In an operation the distal ureter, from where it leaves
  the wall to the bladder, is still a bare cord, since no tissue is drawn round it there.
- Build 1.7's corrections have been seen by the surgeon: he passed the fimbriated ends lying on the ovary, corrected
  the stretched leaf and the height of the tube again (Build 1.8), and did not remark on the leaves' vessels, the
  nerve or the plexus. How many fine vessels a leaf carries, how low the nerve's ridge is and the plexus's pattern
  are still that build's choices. The plexus is one pattern of eight strands: a real one varies from a single nerve
  to a wide mesh, and often lies more to the left. It no longer raises the peritoneum at all, so with the peritoneum
  whole there is nothing of it to see.
- Build 1.9 was shown to a colleague, whose comments are Build 2.0. What 1.9 chose for the operation, which the tour
  never needed, has not been gone through by either of them: how far the sigmoid is drawn aside with the left ovary
  (six tenths of the tour's sweep), that the sheet below the posterior leaf's foot goes with the leaf's last bite,
  that the deep uterine vein and the superior vesical artery are not shown in the operation, and how the peritoneum
  on the back of the vagina is left when the uterus is out.
- Only the total hysterectomy has the anatomy case's pelvis. The supracervical hysterectomy, the sacrocolpopexy, the
  myomectomy, the salpingectomy and the cystectomy are still done in the plain one, so the two hysterectomies no
  longer look alike. The hysterectomy has no pathology: the fibroids and the cysts are still the tour's alone.
- The review site carries Review 1.9: the hysterectomy in the dressed pelvis and the anatomy case, as they were in
  Build 1.9, built from that round's own branch (see [The review site](#the-review-site)). Nothing of Build 2.0 is on
  it. The reviewers' seven questions are the first round's and were written for the hysterectomy: two of them (the
  order of steps, the instruments) fit the anatomy case only loosely.
- With the uterus held to one side, that side's tube and round ligament lie against the sidewall, and from that
  side's port the ridge of the external iliac artery stands in front of them: by hand, in depth, the instrument on
  that side meets the ridge first. On the plain pelvis the round ligament could be taken there. The operation does
  not ask for it: each side is worked on with the uterus held away from it.
- With the uterus out and the cuff fallen back, the two uterosacral folds are seen from above. They no longer read
  as pale triangles: each is a ridge of the wall's own peritoneum from the cuff toward the sacrum. Beside the cuff
  each fold's medial face is a flat sheet with a straight edge where it meets the back of the vagina, and the
  rectosigmoid comes up between the two; that junction has not been shaped further. Blood in the cul-de-sac lies
  beside and between the folds. The pool is still one level sheet hidden by whatever stands above it, fitted to the
  floor, the bowel and the folds as they lie when the blood first runs, and fitted again when the vagina moves, the
  sheet below a posterior leaf's foot opens or the sigmoid is moved.
- A sheet of peritoneum laid out as the mirror image of its twin on the other side has its normals pointing in, and
  nearer the scope than about 6 cm the light's shadows then put it in its own shadow. Build 2.0 met this on the new
  right-hand ridge, and wound that ridge and the sheet beside it the other way. The right broad ligament's posterior
  leaf, seen from behind and close to, is still drawn darker than the left one for the same reason, as it was in
  Build 1.9: putting it right changes how the right side looks in every case, so it was left for him to decide.
- A ridge opens only with its own sidewall's window. The window in front of the sacrum and the view of the
  rectovaginal space leave both ridges whole.
- The anatomy case shows the same folds, so its tour is drawn as it was only where no uterosacral ligament is in
  the picture. Of the 110 stops of its tour on the two sides, compared with Build 2.0: 4 are the same in every pixel
  (the left common iliac vein and the plexus). 14, which look at the front of the pelvis (the bladder, the
  vesicouterine fold, the anterior leaf, the folds of the front wall and the internal ring), differ faintly, by no
  more than 10 levels of 255 in at most 1,404 pixels of 740,000, low in the picture behind the broad ligament. In
  43 a part of a fold or the far end of a ligament shows at the edge of the picture or behind the uterus, and 1 to
  3,793 pixels differ by more than that. In 49, which look into the cul-de-sac or across an opened sidewall, the
  ligaments are in the middle of the picture and are drawn the new way (4,221 to 207,405 pixels): as folds where
  the peritoneum is whole and, where the tour has opened that side's wall, bare on their new course, with the
  cul-de-sac's peritoneum still coming up to the ligament's medial side.
- The lateral remnant of each posterior leaf still ends in the air where the uterus was, as it did on the plain
  pelvis: it is not laid back on the sidewall after the specimen is out.
- Where none of the seven places at which a ureter is marked is in view, the mark is put at the first of them,
  whichever pelvis it is; before Build 1.9 it was put at the second, 2 cm further up. On the dressed left side that
  is where the ureter first shows when the ovary is lifted, so the mark does not move as the lift uncovers it.
- Build 1.8's five corrections have been seen by the surgeon: he found the anatomy case's pelvis excellent as it
  stood, and asked that the hysterectomy look the same (Build 1.9). He did not go through them one by one, so where
  in its cervical part the cardinal ligament is marked, where a leaf's attachment is, how readily and how far the
  sigmoid gives way, how high the mesosalpinx is and how long the stalk is are still that build's choices.
- A leaf's attachment to the sidewall is its lateral fifth, where that lies with the uterus in the middle, and it is
  fixed: however hard the leaf is pulled it does not slide or peel, and the wall's peritoneum is not lifted with it
  as a real one is, so a stretched leaf leaves the wall at a crease. That crease is a curved line, because this
  model's sidewall is the inside of a bowl: in a real pelvis the base of the triangle is the straight line of the
  external iliac vessels on psoas. Toward the round ligament in front and the infundibulopelvic ligament behind, the
  leaf leaves its attachment by degrees and goes with the ligament, so beside them it still stands up to 7 mm off
  the wall. Only the anatomy case lays a leaf on the wall; in the operations the leaf is the plain sheet between its
  two ligaments in every position, with a straight lateral edge that stands up to 3 cm off the wall.
- The sigmoid gives way by rule, not by contact, and only in the anatomy case. It answers to the left ovary and its
  infundibulopelvic ligament and to nothing else: the uterus, a tube, a fibroid or an instrument can still pass into
  it, and a cyst is put off the bowel, not the bowel off the cyst. It moves as a whole toward the midline, by 1.4
  to 2 cm with the uterus held to the right, and by 5 to 6 cm, across the midline, when the uterus is retroverted
  and pushed up as well, because the ovary is then carried to where the bowel lies. With the uterus in the middle
  or to the left it has not moved, and the top of the left infundibulopelvic ligament passes into it under its
  lateral side, as before. In the operations the sigmoid does not give way and did not need to: their left
  infundibulopelvic ligament reaches the brim 2.5 cm lateral to the sigmoid, clear of it in every position tried.
- The tube's limp end follows rules, not physics. It lies on the ovary, on a ball a case has put there, and on
  nothing else: it can pass through the uterus, the bowel, the round ligament and an instrument's shaft, and an
  instrument lifts it only by grasping it, not by pushing under it. It always comes to rest over the ovary's tubal
  pole on the side that faces the scope; it does not fall behind the ovary or into the cul-de-sac. The tube does
  not keep its length: it is 4.5 to 7 cm long as the uterus moves, short for a real tube. A cyst's ball is a little
  larger or smaller than the lobulated cyst that is drawn, by up to half a millimetre.
- The brim was moved toward the promontory in the anatomy case only. The pelvis itself is shared by every case and
  by the lab, and it is wider and longer than a real one. So below the brim the sidewall is still about twice too
  long (the ureter runs 15 cm from the brim to the uterine artery, against about 8 cm measured); the external iliac
  artery runs obliquely across the back wall for its first 5 cm to reach the sidewall, and is 18 cm long; and the
  deep inguinal rings are still too close together. The other cases keep their own iliac vessels and ureters on the
  lateral wall, as before. In the anatomy case the sigmoid is laid a little nearer the midline than in the others,
  so that it lies over the left brim.
- In front of the sacrum there is one layout of the left common iliac vein, the vena cava and the plexus. The middle sacral vessels are named but not asked for. The sympathetic trunks
  and the presacral veins are not drawn.
- The fat under the peritoneum is colour only: it is laid by region with a slow noise, has no thickness, and cannot
  be dissected. The opened sidewall is still clean, with no areolar strands and no fat: they were left out on purpose,
  so that its structures stay easy to tell apart. The fat of the sigmoid and the cecum is a swelling of the bowel's
  own wall with a change of colour: it cannot be lifted or divided, and there are no separate epiploic appendages.
  The sigmoid's mesocolon is one flat sheet of fat from the bowel to a fixed root on the back wall; in the anatomy
  case it rides over the left ureter and common iliac artery and goes with the sigmoid when that is swept aside. The
  follicles on each ovary are placed at random and do not change.
- The bowel above the brim is scenery: the small bowel, the omentum, the cecum, the terminal ileum and the appendix
  are named when pointed at (the last three are structures of the anatomy case) and energy on bowel counts as a bowel
  injury, but none of it can be moved. It is part of the shared pelvis, so it is there in every case. The cecum's pole lies
  about 4 cm above the level of the promontory, clear of where the right ureter crosses the brim in the other cases.
  The appendix is drawn in one position, below the cecum on psoas with its tip toward the brim, and not hanging over
  the brim into the pelvis, where it would have covered the ureter's crossing. There is no ileocecal fold and no mesoappendix.
- The scope pivots at the umbilical port with a fixed angle of view. Drawn right back it cannot show the whole
  pelvis and the bowel together, so it looks more toward the head: the uterus stays in the picture, the edge of the
  small bowel and of the omentum come into the bottom of it, and the bladder leaves the top. Looking further down
  (the arrow keys) shows more of the bowel.
- The look of the tissue was corrected once by a surgeon, on Build 1.2, with four operative photographs. How 1.3
  answers that (how dense the surface vessels are and where, the fat of the sigmoid, the bladder) was judged by its
  author against those photographs and has not yet been seen by him. The finer layer of vessels is laid by region
  with a slow noise, not along real vascular territories.
- Its retroperitoneum is shown, not dissected: a window opens in the peritoneum of the sidewall and what is under it
  is already clean. The floor under the window is a shallow bed with three hollows, so the spaces are flatter than
  they are in a patient, and each is drawn as an outlined region on that floor between the cords that bound it. The
  cardinal ligament is a web between the uterine artery and the deep uterine vein, from the cervix to the sidewall:
  one thin sheet, the same from end to end, without the thickening at the cervix or the three parts that are
  described in it. The pelvic splanchnic nerves, the
  inferior hypogastric plexus, the sacral roots, the middle rectal vessels and the nodes are not drawn.
- At the surface the external iliac vein is mostly under the roof of the broad ligament in this model, so it is
  taught with the retroperitoneum. The deep inguinal ring is marked where the round ligament leaves the abdomen but
  has no dimple of its own. The medial paravesical space is seen at a slant from the umbilicus, past the round
  ligament. In the views of an opened sidewall the adnexa, the bladder or the sigmoid are held aside without an
  instrument being drawn to hold them.
- The anatomy case is played by pointing: there is no hand control in it, no depth to judge, and it has not been
  tried on a touch screen. Its results count what was right first time; they are not a validated test of anatomy.
- The supracervical hysterectomy and the sacrocolpopexy have also been played by script only, and their clinical
  content (the patient, the order of steps, the teaching text, where the sutures go, what counts as tension, what is
  scored) has not been reviewed by a surgeon. Nor has the cystectomy's.
- The supracervical hysterectomy is simplified. The amputation is twelve places on a fixed line: it cannot be made
  too high or too low, and the cone toward the canal is drawn, not cut. The manipulator stays in until the cut is
  complete, where in theatre its tip is drawn back before the cut reaches the canal. The body of the uterus does not
  blanch when its vessels are sealed. Bagging is a button and tissue extraction is not shown. The ovaries are kept,
  as in the total hysterectomy.
- The sacrocolpopexy is simplified. The promontory is a rise on the posterior wall. The aortic bifurcation and the
  right common iliac vessels are not drawn, and the vessels on each side wall carry the name of the external iliacs
  all the way up. The sigmoid takes three pushes and then stays where it is put. The peritoneum is not lifted before
  it is cut, and both incisions follow fixed lines. Each dissection is a few sweeps in a fixed order and never
  bleeds. The mesh arrives in place: it is not introduced, trimmed or laid out, and it does not move. Three sutures
  stand for six or more on each leaf, two for the promontory, and four bites for a running peritoneal closure. A
  suture is one bite and ties itself, and how deep a bite goes into the vaginal wall is not judged. Tension is read
  only from how far the probe is pushed when the first promontory suture goes in. The peritoneum is closed along
  the gutter but not over the mesh on the vagina. The posterior leaf is narrower than in theatre, to lie between
  this model's uterosacral ligaments. Cystoscopy and the vaginal examination are a line of text.
- The cystectomy is simplified. The cyst is a ball and the cortex an even shell over it: there is no thick and thin
  side, and no island of normal ovary to find and keep. The plane is eight places worked in a fixed order, all on
  the working hand's side of the cyst; it never bleeds and cannot be lost into the ovary. Irrigation is not an
  action, so there is no hydrodissection. The ovary is drawn already facing the scope: the grasper steadies it but
  does not turn it. A rupture is all or nothing, and always spills the same three lumps. Bagging is a button, and
  the cyst is not decompressed. The cyst is large for this pelvis, so the tube and ligaments run into the ovary's
  surface where they meet it. Only a dermoid is modelled.
- The salpingectomy is simplified. Blood is a level pool that the suction lowers, with no irrigation, and clot is
  four separate lumps. The rupture bleeds at a fixed rate that the bites of mesosalpinx turn down and off. The
  tube does not tear when pulled, only when the pregnancy itself is grasped. The mesosalpinx is always four bites.
  Bagging is a button. The patient's pulse and pressure do not change. The other tube and the ovaries are always
  normal, so the choice between salpingectomy and salpingotomy never arises.
- A tube that is lifted is a thin target for the other hand in free depth, about 3 mm across at the isthmus and
  standing clear of everything else: the bipolar has to meet it in depth as well as on the screen.
- With two cameras and tracker jitter the scripted hands do not finish every run cleanly, and the cuff is where they
  stop. On Build 1.0 the total hysterectomy finished 3 of 4 whole runs, at full marks; the fourth stopped at the
  cuff's second layer, with neither needle coming to rest on the next mark. Of three more runs of the cuff and the
  final check alone, two finished and one stopped at a posterior bite of the first layer, at the left angle. A
  needle steered straight at any of these marks reaches it, so this is the scripted hands' aim under jitter and not
  a mark that cannot be reached. The supracervical hysterectomy and the sacrocolpopexy finished 2 of 2 each, and
  the myomectomy, the salpingectomy and the cystectomy once each, all at full marks. On build 0.10 the hysterectomy
  finished 4 of 4, and on 0.9 one run stopped at the front of the cup rim during the colpotomy. With the mouse, and
  with hands and one camera, every case plays through every time. On Build 2.0 the scripted hands have played the
  hysterectomy once with two cameras and no jitter, start to finish at full marks (787 simulated seconds,
  against 713 on Build 1.9, for the holds and the extra bites); the jittered runs have not been repeated on it.
  On Build 2.1 the same run first stopped at the front of the cup rim, twice running: the hook slid past the rim
  ten times. In Build 2.0 a tip that slid past was stopped a little way on by the loose uterosacral fold behind,
  and the next try began from there; the new folds are not there to stop it. The scripted hand was changed (below)
  and then finished, in 918 simulated seconds with 98 points: the cuff took it 347 seconds, against 231, with more
  tries that slid past an edge and one bite marked shallow. The cuff's edges are where they were; what a needle
  that passes an edge meets behind it has changed. Build 2.0's page with the changed hand plays as it did (787
  seconds, full marks). By hand, then, the colpotomy's front and the cuff forgive an overshoot less than they did.
  On Build 2.2 the same run, played once, finished in 911 simulated seconds at full marks, the cuff in 339 seconds
  and eight stitches (the mouse places nine): behind the cuff a needle that passes an edge now meets the one sheet.
- The myomectomy is simplified. One fibroid, modelled as a ball. Its attachments are eight separate strands, the
  last a single pedicle. A stitch is two bites and ties itself. Aspiration before injecting, bagging and tissue
  extraction are a line of text or a button. The cavity is entered only by energy on the floor of the bed. The
  fibroid passes through the wall and the instruments once it is free.
- Two-camera hand control has been tested with simulated hands and simulated cameras only. Not yet tried: two real
  cameras running together in the browser (and the frame rate of two trackers at once), a real second camera's
  angle, real tracker jitter in depth, and how well the clearer-view rule picks the camera for the grip.
- Sensitivity changes with a hand's distance from each camera, by up to about a third across 14 cm. Calibrate where
  you work, and clutch back to that spot when a hand has wandered.
- A push into the picture gains a little as the tip goes deeper, because travel is scaled by the tip's distance from
  the lens. It gives the same back on the way out.
- Only the tip meets tissue. The side of the shaft passes through cords, folds and the adnexa, and a tip can end up
  behind them (the dashed ring shows where). The shaft does not push or lift tissue yet.
- A thin target (a cord, the edge of the cuff) has to be met by the tip itself, in depth as well as on the screen.
  Earlier builds pulled a tip back onto whatever its shaft crossed, which made thin targets easier to find and made
  the instrument jump.
- Each camera sees a limited space. The clutch lets you bring a hand back to the middle without moving its instrument.
- Keep your hands side by side. If one hand passes over the other in a camera's view, the tracker can swap them.
- Wrist angle is not used yet.
- Outside the robot-assisted hysterectomy the instruments are the laparoscopic set. In it the wrists turn by
  themselves: the hand's own wrist does not drive them.
- The scope, the uterine manipulator and instrument exchanges still use the keyboard or mouse.
- Tissue movement is still simplified: a grasped ligament is pulled, but sheets of tissue do not tent or stretch.
- The picture has been checked in still frames on software rendering. Frame rate on a real graphics card is untested.
- A hand hovering over the keyboard inside a camera's view can take its instrument after about a third of a second
  of holding still. Open the hand flat before reaching for keys.

## Roadmap

1. Hand control, left-right and up-down, two hands (done)
2. Realism: lighting, camera, tissue, energy effects, instruments (done)
3. Free-moving tips and depth with the mouse (done)
4. Depth from the hands, from palm size in one camera (tried in 0.3b and 0.3c; too coarse; removed in 0.4)
5. Assists for one-camera depth: depth assist, target lock, grip hold (tried in 0.3c; removed in 0.4)
6. A second camera for hand control of depth (done)
7. A second case on the same pelvis, laparoscopic myomectomy, and a case chooser (done)
8. A third case, salpingectomy for a ruptured tubal ectopic with haemoperitoneum (done)
9. A fourth case, ovarian cystectomy for a dermoid (done)
10. A fifth and a sixth case for one patient: supracervical hysterectomy, and the sacrocolpopexy that carries on
    from it (done)
11. The total hysterectomy reworked to a surgeon's order: a side at a time, the bipolar throughout, the bladder
    taken down by holding an instrument at its edge, corrected after he played it, and made ready for colleagues to
    review as 1.0 (done)
12. Pelvic anatomy as a case of its own: the surface and the retroperitoneum of the sidewall, to tour, find and
    name (1.1; its brim re-laid against measurements and the look of the tissue changed in 1.2; the surface
    corrected against photographs, the bowel above the brim and the superior vesical artery in 1.3; optional
    pathology in its tour, beginning with fibroids by FIGO type, in 1.4; benign ovarian cysts, and the peritoneum
    behind the uterus and the fat on the colon corrected, in 1.5, this build). Still to come in it: the other
    findings (adenomyosis, ovarian malignancy, hydrosalpinx, an endometrioma with its adhesions and other common pathology), findings
    in *Find it* and *Name it* and then in the operations, fibroids that displace what lies round them (a cervical or
    broad-ligament fibroid and the ureter), the other branches of the anterior division held back from 1.3 (the vaginal artery, the middle rectal
    artery, and the stem that ends as the internal pudendal and inferior gluteal arteries), the shared pelvis brought to measured size (the length of the sidewall, the distance between the
    deep rings), areolar tissue and fat in the opened sidewall, a round scope field with darker edges, the third tier of the structure list (the nerves and deeper spaces of
    nerve-sparing and oncologic dissection), anatomic variants, and opening the retroperitoneum by dissection
    instead of a window
13. Scope control with both hands: two open palms moved together pan, tilt and advance the view
14. Contact along the instrument shaft, lifting tissue with the side of an instrument, and instruments that cannot
    pass through each other
15. Side-by-side stereo for XR glasses and 3D displays
16. Wrist orientation driving a wristed instrument tip (the robot-assisted hysterectomy's wrists turn by themselves,
    Build 2.3)
17. A robotic case flow: the robot's own ports, a third arm, the clutch, and the scissors' cold cut put to use (the
    instrument set is done, Build 2.3)
18. Voice commands for the uterine manipulator and instrument exchanges
19. Wristed suturing

20. A physics lab: free dissection on tissue that moves, starting with a right retroperitoneal ureter dissection
    (Lab 0.1 to 0.3, done). What works there moves into the guided cases later, one structure at a time.

If two webcams do not give steady enough depth with real hands, the fallback is a sensor made for hand tracking.

## Working on it

```
npm install            # three.js, the MediaPipe runtime and esbuild (dev dependencies)
npm run fetch-model    # Google's hand landmark model, into models/
npm run build          # writes docs/ (the published site), docs/lab/ (the lab) and dist/laparoscape/ (the review site); bundles and minifies three.js
```

Serve `docs/` with any static web server and open it on `localhost`. Source is in `src/` (`template.html` plus the
numbered files in `src/js/`, concatenated in order; each case is one `06…` file, beside `06-steps.js` for what they
share). `docs/` is what GitHub Pages serves.

The review site's page is built from the same files, less the other cases, the pathology and the robotic
instruments (`06b` to `06i`) and hand control (`08-hands.js`), plus the two files in `src/review/`. In
`template.html`, what is between `<!--@main-->` markers is only in this site's page and what is between
`<!--@review-->` markers only in the review site's.
The lab's page (`docs/lab/`) is built the same way: the same files less the other cases, the pathology, the
robotic instruments and hand control, plus the files in `src/lab/`, with what is between `<!--@lab-->` markers in
the template. An earlier lab is kept as its
built page under `docs/lab/` (`docs/lab/v0.1/`, `docs/lab/v0.2/`), which the build does not touch.
`test/check.mjs` checks all three pages' scripts, that the review page and the lab page have every element their
scripts look up and no hand-control code, that the simulator's page and the review site's page come out of the
build exactly as they did at Build 2.3 (so that work on the lab, or on one of them, is seen to leave the other
alone), and that Builds 1.0, 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8, 1.9, 2.0, 2.1 and 2.2 and Labs 0.1 and 0.2 are kept as they were published.

Builds 1.1 to 2.3 changed files that all three pages share (1.1: the wall's material, picking, the step card and
the results; 1.2: the tissue's textures and colours, the ovaries, the sigmoid, and small bowel and omentum above the brim;
1.3: the surface vessels, the bladder's and the sigmoid's materials, the ovary's seat on its ligaments, the bowel above the
brim, a scope that holds still, and how a click is aimed; 1.4: one line of the start sheet and its comment, so that a row of choices
can have several of them chosen at once; 1.5: the posterior leaf's line on the uterus and the one place on that leaf
that its drawing and the hysterectomy's bites now share, where the uterosacral ligaments reach the sacrum and how they
end, the fat on the colon, and the ovary's shape as a function. The fibroids and the cysts themselves are in a file
that only the simulator's page has; 1.6: the peritoneum over the ureters and the iliac vessels of the shared pelvis
(`Drape`, in `04-anatomy.js`), a pick on the skirt of a drape that counts as the wall under it (`firstShown`, in
`05-instruments.js`), the wall's colour and how far round the wall a point lies as functions, and the ureter's tube
registered so that a pick knows where along it it fell. On the lab's page the wall lies under the lab's own sheet of
peritoneum, so there the shared pelvis leaves the ureters and the iliac vessels as bare cords, as they were
(`WALL_BARE`): the lab's left sidewall, which the lab does not cover, therefore still shows them lying on the
peritoneum, and the next lab build may want the drapes there; 1.7: in `04-anatomy.js` the tube (`SideGeom`: its
limp half and what it lies on, `trail`, `clear`, `ovOut`, one `tubeRad`, and `SIDEK`'s `ovary` and `lumps` for a
ball a case puts in an ovary's place or on it), an ovary's turn kept as `ovQ`, and the leaves' `ves` attribute; in
`03-materials.js` the finer vessel net on a tissue laid by its own coordinates (`UV_VES`); 1.8: in `04-anatomy.js`
the tube's lower course and its stiff end, which is now found from where the limp end rests (`onOv`), in
`06-steps.js` the place of the hysterectomy's two bites of mesosalpinx, 4 mm from the tube, and in `09-main.js`
the bowel's radius given to the tests; 1.9: a new shared file, `04b-retro.js`, which holds the pelvis under its
peritoneum and is in all three pages, because the shared pelvis asks it where a leaf is attached, whose course a
ureter follows and which vessels are great vessels (a page none of whose cases is `dressed` builds and draws none
of it); in `00-util.js` the sight line taken a run of triangles at a time, which every pick on every page now goes
through; in `04-anatomy.js` the ureter's peristalsis, colour and place along the pelvis as functions (`ureterR`,
`ureterCol`, `ureterAt`), the plain cords switched off and the ureter's course handed over when a pelvis is dressed
(`wallCords`), the lateral stumps' geometry as one function (`latG`) and the place where the lateral roof asks for
its attachment; in `05-instruments.js` the great vessels' rule and an injury's text given what was hit; in
`07-ui.js` thirteen names and the dressing of the pelvis when a case is chosen; in `09-main.js` what the tests are
given; 2.0: in `00-util.js` a strip of tissue that can be wound either way (`Strip`'s sixth argument); in
`04-anatomy.js` the positioning guide's setting in a case's state (`posGuide`, `posOK`), a pull on a ligament that
stops at the ligament's cut, the bladder flap's edge kept as it lies unlifted (`VUF.q0`) and tented where a grasper
holds it, the uterosacral ligament's radius as a function (`uslR`), and the pool of blood fitted on a grid of
columns into which the dressed pelvis lays its folds (`PF`, `axOver`); in `04b-retro.js` the uterosacral ridges; in
`05-instruments.js` the number of bites a mesosalpinx is divided in and their order (`MESO_N`, `mesoInOrder`), the
utero-ovarian ligament's burn a jaw wide, a grasp of the bladder flap's cut edge, and a pick that asks the mesh
which structure a face of it is (`entAt`); in `06-steps.js` what the other hand holds (`hold`, `holdNext`,
`tubeHold`) and the mesosalpinx's step; in `06z-cases.js` the guide and the hold in the step engine (`poseGuide`,
`stepNext`); in `07-ui.js` and the template the guide's button, the pad's ring and the slider's mark; in
`09-main.js` its key and what the tests are given; 2.1: in `04-anatomy.js` the line a tube's mesosalpinx is
attached along while it rests (`rest`), a pull on a tube that knows how much of its mesosalpinx has been divided, and
the uterosacral ligaments' course and radius; in `03-materials.js` the folds' material (`MAT.fold`); in
`04b-retro.js` the folds, the sheet beside them and when the deep uterine vein is drawn; in `05-instruments.js`
traction that a holding hand keeps while it is not driven (`keep`); in `06-steps.js` the mesosalpinx's step (the
first bite's place, `MESO_WEB`, and the hold that carries further with each bite) and where the suction is asked
for in the cul-de-sac (`poolSpot`, which now asks `reachFrom` whether an instrument gets there); and the scope's size in five
cases' descriptions, of which the review page has the hysterectomy's; 2.2: in `04b-retro.js` the one sheet behind the
cervix in place of the two folds (`AX.cds`, `axSheet`, `axLayBehind`), and the skirts' pattern; in `03-materials.js`
a pattern laid by where a sheet lies at rest (`tri.rest`, which `MAT.fold` has); in `04-anatomy.js` a uterosacral
ligament's course as a function of where the vagina is (`uslCourse`); and in `05-instruments.js` a pick that asks
the mesh which side a face of it is on (`sideAt`); 2.3: in `05-instruments.js` a case's own set of instruments
(`CASE.kit`, `instOf`, each hand's `std`), text that names an instrument through the set in hand (`say`, with
`{grasper}` and `{hook.use}` in the steps' text and three hints), an instrument's own word for how its jaws open and
what they do while its energy is on (`gape`, `fire`) and for how it is held (`pose`) in place of rules that went by
its name, the needle as a helper (`loadNeedle`), and a cut key that closes an instrument's own blades (`snip`,
`bladed`); in `07-ui.js` the same names and text in the tray, the picture's read-out, the step card, the prompts,
the debrief and three lines of the help; and in `06-steps.js` and `06a-hysterectomy.js` the marks in the text.
The robotic instruments themselves and their case are in `06i-robotic.js`, which only the simulator's page has.
The review site's page and the lab's get the tube's end on the
ovary, the leaves' vessels and the lower tube with their next builds; the review site's page gets the dressed
pelvis, the guide and the two-handed steps with its next build, and the lab's carries the pelvis's file without
using it. None of the lab's steps asks for a position, so neither the guide nor its button ever shows there).
So the review site's page as it comes out of this branch's build is not what laparoscape.com carries. The site
carries Review 1.9, built from that round's own branch off Build 1.9 (see [The review site](#the-review-site)); the
page this branch builds for it, the hysterectomy alone from Build 2.3's source, passes the hysterectomy's tests and
has not been published. The lab's page in `docs/lab/` is likewise Lab 0.3 as it was published, built before those
changes, and the next lab build will carry them. On a lab page built with the changes up to 2.3 the lab's
play-through scores 100 and all 57 of its checks pass. With the changes of 1.5 and 1.6 one failed, the traction
check (`lab.mjs`, *peritoneum pulled too far comes out of the jaws*): the tube's end was then held 2 cm off the
ovary, and the right tube crossed the line from the left port to the spot on the sidewall that the check grasps
(node 33, 12), so the Maryland met the tube first. With the tube's end lying on the ovary it no longer does.

Tests drive a headless Chrome through Playwright (`test/shot.mjs <screenshot> <script>`):

- `test/steps/free.mjs` checks free depth through real mouse events: swing, fulcrum inversion, wheel travel, contact
  and the stop, working only in contact, traction, complications. Since Build 1.8 the wheel checks begin with the tip drawn back a
  centimetre, because the right tube now lies under the middle of the opening picture and a tip that meets it is stopped.
- `test/steps/flow.mjs` plays a whole case (`QUERY=case=myo` for the myomectomy, and likewise `rtlh`, `ect`, `cyst`,
  `lsh` and `scp`): in free depth (`MODE=free`), with real mouse events in auto depth
  (`MODE=mouse`), or with scripted hands pushed through the full hand-control pipeline, seen by two simulated cameras
  (`MODE=hands`, free depth) or by one (`MODE=handsauto`, auto depth). `RIG` picks the cameras (`one`, `tilted`,
  `two`, `shallow`) and `NOISE=0.004` adds tracker jitter. Jitter is random, so a jittered run differs each time;
  a line of script in `EVAL` that replaces `Math.random` with a seeded generator makes one repeatable. The
  scripted hands use whichever hand has the clear line to a target, and since Build 1.8, for a bite on the cuff, take
  the other hand after five tries with one have come to nothing. Since Build 2.0 every player does what the new
  prompts ask: it brings the uterus to the outline when the guide asks, takes hold where a prompt says and carries
  what it holds to the second mark, and works with the other hand. Pointing at the screen it holds with the hand on
  the other side from the side worked on. In free depth and by hand, where an instrument has to reach its work in
  a straight line from its port, it holds with whichever hand has the poorer line to that work, and in free depth
  it changes hands when its own line passes a target by with nothing there to touch while the other hand's line
  lands on it (the thin edge of the cuff, seen from the wrong side).
- `test/steps/twocam.mjs` checks two-camera hand control: calibration under jitter, the mapping from hand travel to
  tip travel in each direction and for each hand, both hands at once, that a pinch or a change in how large a hand
  looks does not move the tip, no creep at rest, the clutch, each camera losing a hand and finding it again, the
  grip read from the clearer view, hold-near identification, pressing on tissue (the stop, no walking, no slack on
  the way back), sealing and cutting, traction in depth, and an organ across the shaft behind the tip. Since
  Build 2.1 the both-hands check moves the left tip out as the right goes in, in free space; before, it pushed
  the left tip in a second time, which ends against the left utero-ovarian ligament, and with the tracker's random
  jitter it once stopped a millimetre short of the check's limit (it passed when repeated, on Build 2.0 too). With
  `RIG=shallow` it checks that a second camera placed too low is flagged. Since Build 1.9 the traction check is made
  with the uterus brought back to the middle, looks for its spot along the tube as it is drawn (it had looked along a
  curve that has not been filled since Build 1.7, and so only ever took the round ligament), and passes over a spot
  the hand cannot be brought to. With the uterus held to the left, as that test has it for the right round ligament,
  the left tube and round ligament lie against the left sidewall, and in the dressed pelvis the ridge of the
  external iliac artery stands between them and the left port.
- `test/steps/limits.mjs` checks the working space: each instrument pushed out in every direction and drawn back to
  the lens stays in the cavity and in view, and reversing answers at once; also with the real mouse and wheel.
- `test/steps/handdriver.mjs` is the scripted pair of hands and the simulated cameras those tests use. It steers the
  way a person does: it lines the tip up with the target, slides in until the tip touches, comes at a thin target by
  eye when it misses, checks what it is resting on before pinching, and clutches when a hand runs out of room. Its
  two hands cannot cross: the idle one goes back to its own side first, and one that is holding clutches back still
  pinched. When tremor breaks a contact it has just made, it closes the last few millimetres again. A tip that is
  already resting on what a step is after stays where it is only if it is near the mark: within a centimetre, or
  within 6 mm for a bite of mesosalpinx, now that a bite is one of four (Build 2.0). `flow.mjs`
  pinches for the cut blade only once the jaws sit steady on the sealed zone, and opens a grasper that closed on
  nothing. By hand it gives a spot nine tries before it calls the play-through stuck (five with the mouse): at the
  front of the cup rim the scripted hand slides past the rim several times running, six on Build 1.2's page, and with
  the picture now still, sometimes seven. Since Build 2.1, where a mark is a place and not a structure and three
  tries have slid past it with nothing touched, the scripted hand brings its tip back to the mark in space, by eye,
  as a person would; a tip within 6 mm of such a mark counts as on it, as it always has.
- `test/steps/bimanual.mjs` checks two-handed behaviour with one camera: simultaneous motion, traction with one hand
  while the other seals, the clutch, a lost hand and tracking jitter.
- `test/steps/tlh.mjs` checks the total hysterectomy's order and mechanics: a side at a time, the ovary lifting
  anteriorly and settling at the survey, the tube hanging behind the uterus, every bite of peritoneum sealed and
  then cut with the blade (and bleeding if it is cut unsealed), the hook opening nothing before the colpotomy, the
  bladder taken down by holding the bipolar or the grasper at its edge and staying one sheet with the leaves, the
  three burns on the uterine vessels and the cut through the middle one, the colpotomy as the hook's one step, the
  cuff in two layers with the second in single bites, how the needle is held, and the low-pressure check: the
  pedicle's ooze, blood collecting in the cul-de-sac while it bleeds and no longer, and suction clearing it only
  from there. Since Build 1.9, of the pelvis it is done in: that the anatomy case's pelvis is drawn and the plain
  one's ureters and iliac vessels are not, with nothing of what lies under the leaves that is the tour's to show;
  that on the left, where the sigmoid and the ovary hide nearly all of the ureter, an instrument lifts the ovary,
  the sigmoid is drawn aside and the ureter shows as on the right; that the sheet below the posterior leaf's foot is
  gone on the side whose leaf has been opened and whole on the other; and that with the uterus out the peritoneum of
  the back of the cervix has gone, that of the back of the vagina stands open at the cuff's edge and is closed by
  the first layer. The measure of how much of a ureter the scope sees is now taken at 29 places half a centimetre
  apart down the pelvis, from the brim to the base of the broad ligament, so that it means the same on either pelvis.
  Since Build 2.0 (80 checks): the positioning guide (the outline where the step wants the uterus, the prompt
  that waits for it, the pad's ring and the slider's mark, a match that also meets the step's checklist, the
  button and the key, and that it asks once a step and not at all once it is off); the tube held up before the
  mesosalpinx will seal, its four bites and their order, with a seal or a cut off the next bite refused; three
  burns on the utero-ovarian ligament and the cut through the middle one; the cut end of the round ligament
  retracted before a leaf will open, and let go when that side is free; the bladder flap's cut edge lifted before
  the bladder will come down, the three holds from lateral to medial, and the flap let go when the side is done;
  the reworded passages; and, at the final check, that the place marked for the suction is in view, beside the
  uterosacral ridges and not under them. Since Build 2.1 (82 checks): that the first bite's mark is on the
  mesosalpinx between the fimbriae and the ovary, 3 mm or more from the middle of the tube; that after the first
  cut the grasper, which has kept its traction, has carried the fimbriated end further and off the ovary, with the
  next bite's mark in view; that after three cuts the freed tube has risen with the grasper and could be
  carried more than 4.5 cm; and, at the final check, that the place marked for the suction is one that a straight
  line from a port reaches to within 8 mm. The survey's checks are made where the step puts the uterus: there the
  right ureter is already seen at 16 of the 29 places before the ovary is lifted, so on the right the check is that
  the lift hides none of it, and on the left that it uncovers it. The myomectomy's, the cystectomy's and the
  salpingectomy's tests switch the guide off as they begin: they test those cases' rules, and each puts the uterus
  where it needs it.
- `test/steps/hazards.mjs` checks the hysterectomy's complication paths: traction on the tube, bleeding from a round
  ligament cut unsealed and its control, the hook on the bladder, the bipolar on a ureter, and (Build 1.9) the
  bipolar on the peritoneum over the right external iliac artery, which is a major vascular injury by name.
- `test/steps/robot.mjs` checks the robot-assisted hysterectomy: its place among the cases, its tray, its brief, and
  that nothing in the page carries a maker's name; each instrument's measures (how long its jaws are and how far
  each opens, the 8 mm shaft, the suction left straight); that with nothing asked of it an instrument lies straight;
  over 70 poses, that the working tip is where the hand's tip is, the shaft comes through its port, the joints stay
  inside the wrist's working range and the end is never turned to hide its own tip; what the wrist does short of a
  pedicle, at it, down a line of bites, holding the tube up, while the other hand works, when it lets go, when the
  step moves on and for a change of instrument; the scissors at the colpotomy (a held click burns with the blades
  open, at the point of the lower blade; a right-click or C closes them and cuts nothing; the Cut button); the
  wording of every step, the debrief and the help in both hysterectomies; and that the laparoscopic one has its
  straight instruments back.
- `test/steps/myo.mjs` checks the case chooser and the myomectomy's rules: energy held off during the survey,
  vasopressin before the warning, what the grasper and tenaculum will hold, no dissection without traction, blunt
  dissection, the pedicle (not divided bluntly; bleeding when divided unsealed, and its control), a fibroid let go
  in the wrong place, the cavity entered, bipolar on the wall, the order and matching of bites, energy on a tube,
  the score, and each case played to its debrief after the other.
- `test/steps/ect.mjs` checks the salpingectomy's rules: the blood and clot on entry and what suction does to them,
  the rupture's bleeding and how each of the four bites of mesosalpinx turns it down, energy held off while
  identifying, the pregnancy grasped, the exposure checks, the tube that has to be held up before the mesosalpinx
  or the isthmus will seal (Build 2.0), the isthmus (where it may be divided; bleeding from the stump when it is
  divided unsealed, and its control), the tube carried, let go and bagged, the ooze at low pressure, energy on the
  other tube, the score, and each case played to its debrief after another.
- `test/steps/cyst.mjs` checks the cystectomy's rules: the ovary that stands in for the model's, energy held off
  while surveying, the ligament and then the cut edge held, the incision, the three ways the cyst ruptures and what
  a rupture leaves to clear, the plane that opens only against counter-traction, the cyst coming out whole and
  being bagged, the bed's bleeding points, bipolar on the operated ovary counted and on the other ovary an injury,
  the score, the debrief, and each case played to its debrief after another.
- `test/steps/lsh.mjs` checks the supracervical hysterectomy: its place among the cases, the steps it shares
  and the ones it drops, the shorter bladder mobilization (since Build 2.0 under a flap that the other hand lifts,
  the lateral hold first), the amputation (the groove, the back of the cervix out of
  reach from in front, the body coming off and the cervix staying on its ligaments), the bag, the stump's bleeding
  vessel and its canal, the low-pressure check, the debrief, energy on the bladder, and the uterus and cup put back
  on leaving the case.
- `test/steps/scp.mjs` checks the sacrocolpopexy: the pelvis it starts in, the probe, the sigmoid grasped and then
  swept, energy held off while the landmarks are found, the vein and the middle sacral vessels under the hook, the
  window over the promontory and its clearing, the gutter, the exposure check and both dissections, the mesh
  arriving, bites that fix nothing, a needle into the rectum or the bladder, each leaf fixed, tension, a second
  suture on top of the first, a bite at the medial edge of the mesh, a bite at the disc, the peritoneal closure and
  what it covers, the low-pressure check, the debrief, and the pelvis put back on leaving the case.
- `test/steps/anat.mjs` checks the anatomy case's table of 54 structures, its start sheet, and the tour on both
  sides: for every structure, in the tour's view and again in the view it is asked for in, that its mark is in the
  picture, that the scope sees it there, that a click on the mark falls on the structure itself, and that it stands
  clear of the other marks in the view. Then the window in the peritoneum (and that what lies under it cannot be
  pointed at when it is shut), the umbilical artery hidden until the sidewall is opened, names under the pointer,
  the probe changing sides, the map, getting about the tour, and leaving the case. Since Build 1.9 that is two
  checks: that an operation on the plain pelvis (the supracervical hysterectomy) is left with nothing of the anatomy
  case's pelvis, and that the total hysterectomy, chosen straight from a stop of the tour where a sidewall is open,
  has that pelvis whole, with no window open, as when the page opened.
- `test/steps/anatquiz.mjs` plays *Find it* through with real clicks (a miss, the wrong side, three misses, *Show
  me*, and every other structure found first time) and *Name it* through by click and by number key (every item
  with four different names and one right one, a wrong name, the eight questions), and checks the results of each.
- `test/steps/fib.mjs` checks the fibroids of the anatomy tour: the start sheet's rows (offered for a tour only, the
  ten type boxes, several chosen at once, the choice kept); each of the ten measured against its FIGO definition
  along its own axis (how much of its diameter lies in the cavity, in the wall and beyond the serosa; how thin its
  stalk is; that no fibroid lies in another); the stops they add and their order; at every stop, that the outline is
  in the picture and a click names the fibroid, on its cover for the five that show and through the wall for the five
  that do not, and what `P` changes; the section drawn under the picture and the map coming back; the pedunculated
  fibroid keeping its stalk's length and staying out of the uterus as the uterus is moved, and (Build 1.8) its stalk
  being 4.5 mm long and in true at every frame of a swing; that with all ten in the
  pelvis every structure of the normal tour, on both sides, is still marked and still under a click on its mark; and
  that leaving the case leaves nothing of them behind.
- `test/steps/ovcyst.mjs` checks the ovarian cysts of the anatomy tour: the start sheet's rows (the three boxes,
  several chosen at once, the choice kept, cysts and fibroids together and the order of their stops); each cyst
  measured (which ovary, its size, how much of the ovary still shows beside it, the colour of the cortex over it); at
  every stop, that the outline is in the picture on the cover as it is drawn, that a click names the cyst and a click
  beside it the ovary, and that `P` changes nothing; that an ovary carries one cyst at a time; the two drawings under
  the picture, measured pixel by pixel against what each kind is known to show (no echoes and brighter tissue behind;
  even, low echoes; for the dermoid a nodule brighter than its sebum with three separate bright patches in it and
  none of them a ball, a dark shadow behind each with lit tissue between, bright lines and dots, and in its section
  the white crowns of two teeth; and what each holds when cut open); that
  through the manipulator's whole range each cyst stays on its ovary and out of the uterus, the wall and the
  rectosigmoid, lifting its ovary where it must and letting it down again; that a cyst is not drawn while the adnexa
  are held aside; that with all three in the pelvis every structure of the normal tour, on both sides, is still
  marked and still under a click on its mark, with every cyst clear of its neighbours at every stop; that a cyst
  rests on fibroids too; and that leaving the case leaves nothing of them behind.
- `test/steps/drape.mjs` checks the peritoneum over what lies under it. In the anatomy case: that each cord which
  keeps to the wall and stands out of it has a drape of the wall's own peritoneum and the rest have none; that along
  every stretch of every drape the cord's middle lies straight under the ridge, no point of the cord stands out of
  it, and both its edges are under the wall; that in eleven views of the surface on each side no bare ureter, vessel
  or nerve shows anywhere in the picture (a grid of sight lines), and the ureter, the iliac arteries, the nerve and
  the folds of the front wall are each seen as a ridge; that a click on the ureter's ridge is the ureter at that
  place along it and a click on the ridge's skirt is the wall; that a window opens the drape with the peritoneum;
  and that the ureter's vermiculation moves the ridge. In the total hysterectomy (Build 1.9): that the same cords lie on its wall
  with the same peritoneum over each as in the anatomy case, drawn and able to be picked, and the plain pelvis's
  ureters and iliac vessels are not drawn; that each drape stands over its cord there too and no bare cord shows in
  the opening view; and that a click on the right ureter's ridge is the right ureter at that place along it. Of the
  uterosacral ligaments there (Build 2.0): that all along each the crest of its ridge stands between half a
  millimetre and 3 mm clear of the ligament and no part of the ridge comes nearer, and that looking into the
  cul-de-sac no bare ligament is seen; that a click on the crest is the ligament and falls on peritoneum, which is
  paler there than on the slopes; and that the medial slope is the pelvic wall's peritoneum, the lateral slope the
  posterior leaf's, and neither foot ends in the open. Since Build 2.1 (28 checks): that the fold and the sheet
  beside it are the wall's own peritoneum; that the ligaments diverge, 2 cm apart at the cervix and more than 7 cm
  apart at their far ends, where each fold's end is within half a millimetre of the wall; that with the uterus
  anteverted in the midline and held to each side no point of a fold's medial face lies out over the top of the
  rectosigmoid (in Build 2.0, 42, 33 and 26 points did), and nothing that lies under a leaf or the wall is seen; and,
  in the anatomy case, that at five stops that look behind the uterus none of the cords without a ridge of its own,
  and neither uterine vessel, is seen with the peritoneum whole. That last is asked at every other point of each
  one's own surface, which the grid of sight lines is too coarse for. Two measures changed with the folds: a fold's
  medial face is asked what it is high on the face, since its foot now passes under the bowel's flank; and a ridge
  is measured against its cord along each stretch that stands whole but not at the stretch's very ends, where the
  ridge runs out and, as the ureter's wave passes, a row stands whole for a moment before its edges are down (by up
  to 0.8 mm, in Build 2.0 as now), so that the answer depended on the moment it was asked at. Since Build 2.2
  (30 checks) the checks of the two folds are checks of the one sheet: that it is one mesh from the right wall
  to the left with no separate fold, and that between the two crests a line straight down passes through it
  everywhere, with the uterus anteverted in the midline and held to each side; that it has no edge in the open
  (its front edge under the surface of the vagina, its feet under the floor, the wall or a leaf, and where it
  lies on the rectosigmoid just under the bowel's surface, no point of it more than 2.5 mm inside the bowel); and
  that it stretches and does not slide (in those three positions each crest is still half a millimetre to 3 mm
  clear of its ligament and no bare ligament is seen, every place on the sheet has the place in the wall's
  pattern that it has at rest, and what lies between the ligaments and more than 3.6 cm from both has not moved
  while each crest has been carried more than a centimetre). A click on a crest is asked for its side as well.
  The check that no fold lies across the rectosigmoid is gone with the folds: close behind the cervix the sheet
  now does lie over the bowel, as he asked. On the
  plain pelvis, in the supracervical hysterectomy: that the iliac vessels are drapes alone and each ureter
  a cord under one, that no bare ureter shows on the wall, that a click on the ridge is that side's ureter, and
  that the uterosacral ligaments there are still cords with no ridge over them. In
  the sacrocolpopexy: that the left common iliac vein is a drape alone and that the peritoneum over the middle sacral
  vessels opens with the incision and closes with it. Since Build 1.7, of what lies deeper in the anatomy case: that
  the genitofemoral nerve's ridge is the lowest of all that show, between 0.4 and 0.9 mm; that the plexus is eight
  strands, two trunks and six finer branches, each branch beginning on a trunk; and that of the points of its
  strands over the left common iliac vein none is inside the vein and the lowest is within a millimetre of it.
  Since Build 1.8, of the cardinal ligament on each side: that its web begins at the uterine artery's end on the
  uterus and runs to the artery's origin, and that its mark is within 2.1 cm of its attachment to the cervix, medial
  to the ureter's crossing and over a centimetre from it, in the picture and on the ligament under a click.
- `test/steps/adnexa.mjs` checks the leaves of the broad ligament, the tube, and the sigmoid beside the left adnexa.
  That the six strips of each broad ligament's leaves carry the vessel net and the mesosalpinx does not, and that
  taking the net off changes the picture where the leaves are (two renderings compared pixel by pixel). In the
  anatomy case, with the uterus held to either side in six of the manipulator's extreme positions: that the far
  leaf's attachment, the middle of its lateral fifth, has not moved, stands no more than 8 mm off the wall and
  reaches no further toward the head than at rest; that between the uterus and the attachment the leaf turns
  nowhere by more than 25 degrees; and that a slack leaf lies on the sidewall with its attachment in the same place.
  For the tube, on both sides in seven positions of the uterus: that its end lies on the ovary at the fimbriae's own
  half-thickness, that nothing of it is in the ovary, that its first half is exactly where a stiff tube would be and
  each sample beyond has come down further than the last, the end by 8 mm, without a kink; and that the mesosalpinx
  under its proximal and middle parts is 1.1 to 1.6 cm high. In motion: that the end trails a swing of the uterus and
  settles, that the stiff half does not, that a pull near the end lifts it at once without overshooting, and that
  let go it falls back over several frames and never passes into the ovary. That the ovary held aside takes the end
  with it. For the sigmoid: that with the uterus in the middle or to the left it has not moved; that with the uterus
  to the right in four positions the left infundibulopelvic ligament is 3 mm or more from the bowel along its whole
  length and the ovary clear of it; and that it comes back when the uterus does. That with each of the three cysts,
  and on the cystectomy's stretched ovary, the tube stays out of cyst and ovary and is not folded; and that in the
  hysterectomy the tube freed of its mesosalpinx leaves from rest and ends where it did.
- `test/steps/realcam.mjs` loads the real camera and model pipeline against Chrome's fake camera (`LIVE=1 QUERY=q=low`).
- `test/steps/review.mjs` checks the review site's page (run it, and any hysterectomy test, with
  `ROOT=dist/laparoscape`): its name, the one case, no hand control, manual depth to start, the welcome sheet's
  questions and address, what Copy my results puts on the clipboard, and that the page asks for nothing but its own
  files and its typefaces.
- `test/steps/lab.mjs` checks the lab (run the lab's tests with `PAGE=lab/`): its page; that with the pulse and
  peristalsis stopped nothing moves at all, how far each of them moves the peritoneum and that it moves nowhere
  else, and the time the physics takes; the web at rest, with no node of it outside the peritoneum; how far a tent
  spreads, how soon it lies back and that it does not swing; the anatomy (the two divisions, the order of the
  anterior division's branches, the superior vesical arteries and the cord, the fold to the umbilicus, nerve over
  artery over vein at the obturator canal, the three spaces); that every structure and space has a name, which names
  show with the peritoneum unopened, and that none lies on another; how far the scope goes in; a shaft against the
  edge of an opening, which stretches and loses no triangle; the medial edge drawn medially and what comes with it;
  the round ligament divided coagulated and divided cold; the bipolar's click, second click and held click
  through real mouse events; an instrument stopped by unopened peritoneum; the first opening tented, coagulated and
  cut, cut cold, taken without tenting, and made medial to the IP ligament; energy over the ureter and on the IP
  ligament; through an opening, energy on the external iliac vessels and on the ureter, the Maryland closed on the
  ureter, jaws opened on it, and the blade through it; that an instrument over unopened peritoneum parts none of the
  web, what one sweep beside the ureter parts and uncovers, and what opened jaws part; a small vessel torn by the
  tip, and one coagulated first; a small vessel bleeding under the peritoneum, the blood hiding what is beside it,
  bipolar and suction; peritoneum pulled out of the jaws; the debrief, and the sidewall put back on starting again.
- `test/steps/labflow.mjs` plays the whole dissection as it is meant to go and reads the debrief: tent, coagulate
  and cut lateral to the IP ligament, the medial edge drawn medially, the opening carried down a bite at a time (one
  of them cold), the round ligament coagulated and divided, the closed bipolar in through the opening and swept down
  the side of the ureter to the uterine artery, the jaws opened once, a sweep along the artery and through the
  paravesical space, suction. It fails unless both goals are reached with a score of 85 or more. `SHOTS=1` writes pictures.
- `test/steps/labdriver.mjs` is the scripted pair of hands those two use. It hands travel across the picture and
  along the shaft to the simulator's own free-depth drive, so the working-space limits, tissue contact and the rule
  about unopened peritoneum apply to it as to a person. It aims an instrument at its target, then slides it in.
- `test/steps/handviews.mjs` takes screenshots of the setup screen and of hand control at work (`RIG=two|one`);
  `look.mjs` and `views.mjs` take screenshots of chosen steps for judging the picture.

The tests run on software rendering, with simulated hands and cameras. Frame rate on a real graphics card, and hand
tracking with real hands and real cameras, need a person and a real machine.

## Third-party software

See [NOTICE.md](NOTICE.md).
