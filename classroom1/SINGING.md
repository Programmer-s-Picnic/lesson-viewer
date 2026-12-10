# Champuter Singing Studio V1.0

Open classroom1/singing.html on HTTPS. Episode 1 loads automatically; it contains ten chapters and 480 seconds of cues. Click Play to allow audio. The existing dance renderer is reused for Champuter, cropped to the instructor, with approximate mouth animation during demonstrations.

Video mode: spoken Hindi captions and synthesized original exercises, no mic. On desktop use Record lesson WebM, select this tab and enable tab audio. Browser speech capture varies; check the saved recording.

Interactive mode: enable microphone, choose a comfortable Sa, play a reference tone, wait until it ends, then hum. The YIN-style detector scores voiced samples within 35 cents of target. Silence or low confidence is excluded. Feedback is intentionally suspended during speech, instrument tones, continuous drone or rhythm. Scores are practice feedback only. Audio stays local. Record my voice saves a local audio take.

Manual harmonium: eight shuddha sargam keys, ascending/descending scale, original practice phrase. Synthesized vowel is additive formant-weighted audio, not actual sung words. Tanpura is a simplified harmonic drone, rhythm is a synthesized metronome, not realistic instrument recordings. Sa is MIDI 45–72 in equal temperament; find Sa snaps the detected pitch to the nearest semitone. Tempo controls manual practice. Lesson events use a fixed timeline.

JSON format: lwc-singing-project, version 1. Scene durations sum to project.duration. Event types: say, prompt, target, tone, listen, phrase. Each event has an offset at; tones/listen have note (semitones relative to Sa) and seconds; phrase has notes and seconds per note. The player validates the file. Narration can be interrupted at the next timed demo to preserve the timeline.

No third-party audio or API keys. Browser microphone, voices, recording and graphical playback must be tested on target devices.