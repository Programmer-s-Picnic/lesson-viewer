# Common video branding

The approved channel avatar, Champak Roy / Learn With Champak watermark, **+91 93358 74326**, call QR (`tel:+919335874326`) and WhatsApp QR (`https://wa.me/919335874326`) are supplied by `assets/video-branding.js`. The Classroom Local folder also includes a self-contained copy for offline use.

The shared compositor runs after the original scene and captions are rendered, preserving the full source frame inside the branded header/footer instead of covering teaching material. Both landscape and vertical resolutions use the same contact data. It defaults to continuous QR display; the video hub also offers periodic or number-only modes. The QR preference is stored locally in the browser. The portrait render leaves space on the right and bottom for social-video chrome. The rendered canvas is the same canvas used for normal recording/export; separate DOM previews obtain a contact footer with QR links. Existing videos and JSON projects are not changed.

Integrated: Classroom1, Classroom2, Classroom Local, Shorts Factory, EduShorts, the two enhanced EduShorts variants (including narrated exports), Reel Maker (video/music/GIF/cover/snapshot exports), Classroom1 & Classroom2 wellness studios (Yoga, Nidra, Computer Use), Dance and Singing. Python Super Editor's teaching presentation includes a DOM contact footer for screen capture, not a separate video exporter.

To maintain the logo and contact destinations, update the common branding source and its offline copy together. The photo asset uses only the supplied circular YouTube channel avatar, not the surrounding screenshot. QR matrices are generated offline and stored in the same file.
