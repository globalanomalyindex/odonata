# Evidence levels

Tag every factual claim with one level. Higher numbers are weaker; prose states the level's strength honestly ("we hypothesise", "in simulation").

| Level | Meaning | What must be recorded |
| --- | --- | --- |
| E1 | Peer-reviewed primary source, opened and read here | DOI or stable URL, and the figure/table/page the number comes from |
| E2 | Secondary source: review, textbook, standard, vendor spec, official API doc | URL and access date |
| E3 | Our measurement | Path to raw data and the script that turns it into the number |
| E4 | Our simulation | Model, parameters, seed, and script path |
| E5 | Inference or hypothesis | The reasoning chain, and which E1–E4 claims it rests on |

A passage read verbatim from an opened full text, in the context of its section and with a locator, is E1 for what that passage states, even if the rest of the paper was not read; the claim may not reach beyond the passage.

A preprint counts as E1 only when a peer-reviewed version of the same work exists; its locator carries "(preprint)". A preprint with no peer-reviewed version is E2.

A claim's level is the level of its weakest link. A number from a source that was only seen in a search snippet is E5 until the source is opened.

A vendor document fetched from a mirror counts as the vendor's (E2) when its part number, revision and date are recorded.

A number read off a published figure is our own measurement: E3 when the extraction script and the extracted points are committed, otherwise E5.

Browser or OS source code at a recorded commit, and a statement by the vendor's own engineer in the vendor's official tracker, are E2 for what they state. A version or date they do not state is an inference (E5).

A passage-read E1 needs the quoted words from the raw text. A fetch tool that returns a summary does not count as reading the passage verbatim.
