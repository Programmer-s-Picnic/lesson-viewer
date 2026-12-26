# Classroom Studio V0.1
A browser-only classroom lesson player for Learn With Champak. No audience or students are rendered. The viewer is the student.
## Run
Open index.html via GitHub Pages (HTTPS) or a local HTTP server. English and Hindi demonstrations load from samples/. Choose a voice and click Play lesson. Edit the JSON, validate/apply, save or open projects. The JSON editor is the initial authoring interface.
## Actions
Sequential actions and parallel groups; camera (wide/board/desk/screen), enter/walk (center/whiteboard/computer/screen), speak (text or segments), write, underline, erase (index or all), type (append optional), click, run (scripted output), point, gesture (wave/point), face, wait and showText. Classroom state is retained. Project speechProfile is inherited; named voiceProfiles, scene speechProfile, action and segment settings can override it. Speech is browser TTS; installed voices vary. Captions are phrase-level and mouth motion is approximate. 
## Export
Landscape or portrait, 30 FPS WebM via Canvas capture + user-shared system/tab audio. The browser must actually expose its TTS in the shared audio source. Audio-track presence does not prove speech is audible; verify the resulting video. No MP4, real code execution, phoneme lip sync or automated visual lesson generation yet. Portrait camera is a crop of the classroom. No external dependencies.
## Acceptance
Check English/Hindi playback, voice inheritance, cancellation, board writing, typing, output appearing only after run, camera movement and WebM audio manually. Runtime browser validation remains required.

## Champuter outfit and Namashkar
Black T-shirt with red CHAMPUTER lettering and stylized computer-user print based on the supplied shirt. Use `{ "action": "namashkar", "duration": 2.5 }` or a gesture named `namashkar`. Both addition demos greet and close with the pose.

## V0.1.3 character
Male Champuter with a slight moustache, automatic front/side/back turns, explicit face/turn targets (camera, left, right, back, whiteboard, computer, screen), and speech-boundary-driven approximate mouth shapes. Browser speech events are not phoneme timestamps.

## V0.1.4 motion
Distance-driven gait, alternating stance/swing, knee bend, foot lift, coordinated arm swing, eased turning and movement test. Still a 2D approximation, not a motion-capture rig.

## V0.1.5 rig
Two-bone planar IK with fixed segment lengths and bend constraints for knees and elbows, continuous travel easing, distance-based stance/swing and clamped reach. Board interaction follows marker horizontally; high targets can remain out of reach. This is not full 3D or a sitting animation.

## V0.1.7 Classic Champuter
Restored original blue-shirt character renderer and original front-facing limb proportions from the first classroom commit. Namashkar remains supported. The lesson player retains its current action compatibility; character orientation is no longer rendered by the classic character.

## V0.1.8 Classic lip sync
The original blue-shirt renderer calls an independent viseme engine only for mouth drawing. Word boundary events re-anchor estimated mouth shapes; speech rate, pauses, stop and end are respected. Test voice & lip sync animates the canvas during the voice test. This is approximate text-driven synchronization, not phoneme-level audio analysis.

## V0.1.9 illustrated lessons
`showMaterial` displays image assets (embedded data URLs), progressive SQL code, or multi-line text on a large canvas panel; `clearMaterial` hides it. Original blue-shirt teacher unchanged. Large projects may exceed browser localStorage; save JSON manually. Images and code panels are included in canvas export.

## V0.1.10 physical teaching surfaces
Material is rendered inside the classroom display, not as a foreground panel. `showMaterial` with `target: "whiteboard"` renders on the board; image diagrams progressively reveal left to right with marker motion (not reconstructed vector strokes). ClearMaterial clears both surfaces. Existing projects default to the video screen.

## V0.1.11 teaching director
Vector board commands (box, line, arrow, text), normalized highlights and pointers, opt-in adaptive camera (`auto:true`), speech gestures and code paging. Load teaching test opens samples/reel.json. SQL results are still scripted; raster diagrams remain progressive reveals. Classic appearance retained.

## V0.1.12 staging and close-ups
Classic teacher stays beside teaching surfaces, instead of sliding with the marker. Arms are reach-limited. Unreachable board strokes are rendered as instructional cutaways without pretending the teacher's hand reaches them. A handheld laser pointer indicates exact targets. boardClose and screenClose frame material; portrait close-ups letterbox to preserve proportions. Speech gestures use boundary timing instead of a repeating oscillation. Existing JSON still loads; actual handwriting, audio-level phonemes and browser playback verification remain outstanding.

## Intelligent Director Phase 1
Opt in with `"director": {"enabled": true}` at project level, or `"director": true` on a scene. Use `"director": false` on a scene to override. Scenes containing explicit choreography or parallel groups are preserved as authored. The director selects camera and facing from content and narration intent (`introduce`, `ask`, `summarize`), and alternates repeated explanatory gestures with rest. Existing projects remain unchanged by default. Teacher rotation still requires `teacher.renderRotation`. This is a local rules-based director, not an external AI service.

## V0.1.16 — Reachable whiteboard writing
Lowered board, fixed 62/60-unit two-bone arms, and segmented marker paths with repositioning. Latin letters and digits use a simple single-line vector alphabet (lowercase is small-cap); unsupported scripts retain progressive text rendering. Three text rows fit the board; the next write clears it. Existing action names are unchanged.

## V0.1.17 — Multi-view character
Visible front/profile/back views driven by turn angle (rotation defaults on; explicit false remains supported). Fixed-length arm IK, adjusted marker grip, relaxed arms, lowercase vector glyphs and step-aside after writing. Existing board geometry retained to keep writing within reach; visual verification remains necessary.

## V0.1.18
Three-quarter writing orientation, consistent screen-left writing hand, batched reachable strokes, shorter movement and writing duration, dedicated landscape board framing. Set `teacher.writingCamera: false` to retain explicit camera framing. Portrait retains its existing framing. Board proportions unchanged pending visual validation.

## V0.1.19
Depth movement scales the teacher near the board; consecutive board actions keep the teacher in the writing zone. Duster passes animate erase, with full clearing at completion. Tighter landscape framing and smaller profile hair. Board dimensions retained to avoid new reach regressions; visual and timing tests pending.

## V0.1.20 — Character rig and safe framing
Two-bone leg IK with distance-driven alternating stance/swing, knee joints and lifted swing foot. Landscape camera expands to include teacher bounds except intentional content close-ups. Writing reveal returns to wide view. Profile hair silhouette refined. Camera safety can be disabled with teacher.cameraSafety=false. Exact no-slip gait, obstruction elimination and board redesign remain future work.

## V0.1.21 — Classroom redesign
Code and output render in separate regions, with multiline result/error text and a result hold after run. Enlarged board includes a live duplicate of the reachable writing area above Champuter to improve readability. Computer actions use a seated pose, keyboard/mouse targets and desk foreground layering. Physical writing coordinates and legacy actions remain compatible. The upper board is a mirrored view, not a second physical writing surface; exact foot planting and full character redesign remain pending. Program execution is simulated.

## V0.1.22 — Knees and legs only
Independent outward neutral knee bends, wider neutral stance, 47/47-unit leg segments, thigh-aligned separate shorts hems, tapered leg strokes, shaped shoes and longer alternating gait. Seated geometry retained with the new leg styling. Classroom, face, writing and screen behavior unchanged. Exact foot planting during acceleration and perspective movement remains approximate.

## V0.1.23 — Anatomical writing rig
Writing-specific elbow selection prefers the lower elbow; fixed segment lengths and attached marker grip, gaze tracking, and pen-up transitions between disconnected strokes. V0.1.22 legs unchanged. The physical board and existing camera retained. Pen lift is a 2D visual cue, not true depth; visual testing still required.

## V0.1.24 — Profile and shirt branding
Mirrored vector side profile with shaped forehead, nose, lips, chin, ear, hairline and spectacle arm; profile blink, gaze and mouth animation. Champuter label remains readable on front, profile and rear of shirt. No changes to arm/leg rig or lesson actions. Browser visual checks pending.

## V0.1.25 — Forward arm poses
Speaking gestures use a dedicated projected forward-arm pose model (rest, explain, support, question, emphasis), keeping elbows near shoulders and projecting hands toward the viewer. Typing and clicking use desk-level wrist targets and compact elbow poses; pointing prefers a lower elbow. Writing IK, legs and profile remain unchanged. Forward poses are stylized 2.5D projections, not a full articulated 3D skeleton. Browser playback still requires visual verification.

## V0.1.26 — Board wiping
Alternating continuous horizontal duster passes, reach-planned repositioning, wider felt pad and progressive contact trail on both board views. Indexed erase keeps the existing final removal semantics; fallback content is masked during wiping. Visual playback pending.

## V0.1.27 — Signature intro and outro
Automatic 4.5-second intro and 7-second outro for existing and new lessons, rendered into the recording canvas. Animated code emblem, original vector motion graphics, lesson title, Champuter namashkar, staggered Like/Share/Subscribe/Comment and website. Hindi/English labels and portrait layout. `branding: {enabled:false}` disables automatic branding; `intro:false` or `outro:false` disables either. Override `introDuration`, `outroDuration`, `title`, `challenge`. Explicit `intro` and `outro` actions prevent automatic duplicates. Test intro / outro toolbar previews only branding. No external assets or audio dependencies.

## V0.1.31 — Full-frame lesson presentations
Set `fullScreen:true` on screen `showMaterial` actions and use camera `screenClose` (or `desk`). Images use the available exported canvas at their original aspect ratio, code uses a larger line-numbered viewport with optional `fontSize` (maximum 48 at reference width 1280), and output has a dedicated panel. Captions reserve their own strip. Wide shots and normal lessons are unchanged; clearMaterial restores the classroom. Browser playback verification pending.

## V0.1.32 — Semantic algorithm visualizer
New `algorithmStep` action: `code` (array of lines), `line` (1-based), `arrays` (1–3 rows with id, label, values, optional tags), `focus` (array/index/role), optional `change` (array/index/before), `move` (from/to array/index/value), `expressions`, `exp`, `digits`, `title`, `phase`, `duration`. Canvas-native full-frame display; code window follows active statement, counters animate, values move between cells, expression substitutions reveal in sequence, and captions have a reserved strip. Use parallel speak and algorithmStep for narration. `camera`, `showMaterial` and other non-speech/non-wait actions exit the visualizer. This is a semantic trace, not a live Python interpreter. Older JSONs stay supported.

## V0.1.33 — Preferred Madhur narration
Microsoft Madhur is the preferred default voice for new and existing lessons with absent or empty voice settings. Match browser-exposed name variants, preserve explicit voice overrides, and fall back to the lesson language if Madhur is unavailable. The dropdown offers an explicit Automatic language voice option. Browser voice availability varies by device; no external TTS service is bundled.

## V0.1.34 — Exact Microsoft मधुर Natural voice
Default is `Microsoft मधुर Online (Natural) - Hindi (India)` with `hi-IN`. Recognizes legacy `Microsoft Madhur` and browser variants in Latin/Devanagari, prioritizes the exact natural online voice, synchronizes the language control, preserves explicit alternative voices and automatic language selection, and falls back to a Hindi voice if Madhur is not available. Existing empty/legacy default voice settings migrate at playback without rewriting lesson dialogues.

## V0.1.35 — Resilient narration during recording
Short sentence-aware TTS chunks, retry of the chosen voice, language-compatible fallback (local voices first), speech-start and completion timeouts, cancellation-aware recovery and visible fallback reporting. Failed voices are bypassed for the rest of a playback; Madhur remains preferred on the next playback. If all attempts fail, export stops instead of silently omitting narration. Browser online TTS and shared audio availability remain external dependencies.

## V0.1.36 — Scene preview
Select a scene in the Scenes dropdown to play that scene immediately, or press Preview selected scene to replay it. The expandable scene list is also clickable. Scene preview resets the classroom and executes only the selected scene, omitting automatic lesson branding; explicit intro/outro actions still play. Scenes depending on earlier classroom state are previewed from a fresh state. Stop before selecting another while playback is active. Full Play lesson and Record WebM still process the complete project. No changes to Yoga Studio or Yoga Nidra.

## V0.1.37 — Voice Studio
New projects and imported older lessons default to Auto voice preset (language metadata first, then script). Hindi/Hinglish: Madhur and Swara, male guest Hemant. English India: Ravi and Neerja, male guest Prabhat. Pick installed alternatives such as Heera. Separate role controls adjust speed multiplier, pitch offset and volume multiplier, preserving the lesson's per-line expressions. Role derives from speaker labels or legacy voice assignments. Original JSON mode preserves legacy explicit voices. Each language preset is saved in the project under voiceStudio; no script translation. Test each role, refresh available voices, reset current preset or require exact selection. Named voice variants are matched only in the chosen language; fallback is limited to known role-compatible Microsoft alternatives and reported. If none is available, playback stops with an actionable error. The browser must expose the voices; no external TTS service included. Existing yoga and other studios without voiceStudio retain their previous playback settings.

Voice preset preferences are also remembered in browser storage for subsequently imported projects without a voiceStudio configuration. Embedded project settings take precedence. Stop cancels the combined voice test before the next voice starts.

## V0.1.38 — Embedded live footage
`playClip` accepts an embedded `data:video/mp4;base64,...` or WebM asset, duration (seconds), optional volume (default muted), and optional `narration` containing a standard speak action. The video is drawn directly into the recording canvas with captions; narration uses Voice Studio. The clip holds its last frame until the next visual action if narration runs long. Stop releases media. Clips are pretrimmed; no timeline editor or background music mixer yet. Embedded media increases JSON size; save manually instead of relying on localStorage. Use desktop Edge and share system audio during recording. Browser video decoding and online speech must be tested on the target device.

## V2.4 — Auto Shorts
Open [Auto Shorts Studio](auto-shorts.html) from Classroom2 with the active applied lesson, or upload existing version 1 JSONs. It creates validated portrait projects, extracts self-contained scenes, supports source-grounded reimagining and authored code/output challenges, and exports publishing ZIPs and individual/batch WebMs. See [Auto Shorts guide](auto-shorts-guide.html) for limitations and the bilingual workflow. Run tests with `node --test classroom2/tests/auto-shorts.test.mjs` from repo root.
