# BOLT LEARNS A TOWEL — an EgvoX episode

Sci-Fi Sitcom Toon · 1920×1080 · 24 fps · English · 4:52 · 47 voice lines (DARA, BOLT) with lip-sync

A panicking house robot opens a portal to learn one chore, and his deadpan human roommate (a Video Contributor with a head
camera and a chest camera) drags him through five worlds: why robots need real human data, what Data Annotators do,
independent QA and consent, the EgvoX marketplace (catalogs, Recruit Freelancer, private offers, funds reserved, enterprise
managed production, private upload), and why a normal Tuesday is the most valuable data. Ends with the call to join EgvoX
and earn per accepted hour: www.egvox.com · Instagram @egvox.robotics.

| File | |
|---|---|
| `bolt-learns-a-towel.mp4` | the film |
| `SCRIPT_VO.md` | VO script, one line per file (`L01_BOLT.mp3` … `L47_BOLT.mp3`) |
| `TREATMENT.md` | structure, design, shot list, cues, sound |
| `storyboard/storyboard.jpg` | storyboard (key frames rendered from the film code) |
| `subtitles_en.srt` | captions (also burned in) |
| `build.sh` | one-command rebuild |

Voice-over: put the files in `assets/vo/` named by line ID and run `build.sh`. `tools/vo.py` trims them, writes their
lengths and mouth envelopes to `vo.js`; every shot re-times to the real lines and the mouths lip-sync.
