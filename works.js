/* =====================================================================
   BASLEL'S WORK LIST  —  this is the ONLY file you need to edit
   =====================================================================

   HOW TO ADD A NEW VIDEO (takes 1 minute):
   1. Upload the video to YouTube (normal video or Short — both work).
   2. Copy one of the blocks below that starts with {  and ends with },
   3. Paste it at the TOP of the "works" list (newest work shows first).
   4. Change the title, link, category and description. Save.
   That's it — the thumbnail, play button, filter tabs and video
   player are all created automatically.

   RULES (so nothing breaks):
   - Keep the quotes "like this" around every text.
   - Keep the comma , after every block  },
   - If your text has a quote mark in it, use ’ instead of '

   size options:  "normal"  |  "wide"  (2x wider)  |  "featured"  (big, with a Featured badge)
                  "vertical" (for YouTube Shorts — chosen automatically for Shorts links)
   ===================================================================== */

window.PORTFOLIO = {

  /* ---- OPTIONAL: add works from a Google Sheet on your phone -------------
     Paste the "Publish to web → CSV" link of your sheet between the quotes.
     Leave it empty "" if you don't use it. See HOW-TO-ADD-WORK.md        */
  googleSheetCSV: "https://docs.google.com/spreadsheets/d/1zI00bJsVFYQUeya95aiwxcf6vSUwUtbM4irWWQHjIcc/gviz/tq?tqx=out:csv&sheet=Works",

  /* ---- OPTIONAL: make the contact form send you emails ------------------
     Create a free form at formspree.io and paste its ID (looks like "xyzabcd").
     If empty, the form opens the visitor's email app with the message ready. */
  formspreeId: "",
  email: "baslelshimels@gmail.com",

  /* ---- NEW PROMOTIONAL VIDEOS (shown in the big "Latest Promos" section) -- */
  promos: [
    {
      title: "Promotional Video",
      link: "https://youtu.be/gKGOEW-bxqw",
      description: "A full promotional piece — punchy pacing, clean motion graphics and a cinematic grade built to sell the story in seconds.",
      tags: ["Promo", "Premiere Pro", "Color Grading"]
    },
    {
      title: "Promo Short",
      link: "https://youtube.com/shorts/VvRsJCBJQaQ",
      description: "Vertical promo cut for Reels, TikTok and Shorts — hook in the first second, made for the scroll.",
      tags: ["Shorts", "Vertical", "Social"]
    }
  ],

  /* ---- PORTFOLIO PROJECTS ------------------------------------------------ */
  works: [
    {
      title: "Gym Promotion",
      link: "https://youtu.be/-J_hjVsqkxY",
      category: "Commercial",
      size: "wide",
      description: "High-energy commercial for a fitness brand — explosive cuts, dynamic motion graphics, and a driving pace that pumps up the audience.",
      tags: ["Premiere Pro", "Motion Graphics", "Color Grading"]
    },
    {
      title: "Brand Film",
      link: "https://youtu.be/EhThg0JgT9M",
      category: "Brand Film",
      description: "Cinematic brand story — narrative, b-roll, and emotion-driven editing to connect a brand with its audience.",
      tags: ["DaVinci Resolve", "Storytelling", "Color Grade"]
    },
    {
      title: "Brand Film II",
      link: "https://youtu.be/9qBdSUXxHCo",
      category: "Brand Film",
      description: "A second cinematic brand piece with bold visual identity, seamless transitions, and compelling audio design.",
      tags: ["Premiere Pro", "VFX", "Sound Design"]
    },
    {
      title: "New Year Promotion",
      link: "https://youtu.be/jYCiOZvOUtk",
      category: "Commercial",
      size: "wide",
      description: "Festive promotional video blending celebratory energy with sharp editorial rhythm — optimized for maximum shareability and reach.",
      tags: ["After Effects", "Transitions", "Motion Graphics"]
    },
    {
      title: "Short Film",
      link: "https://youtu.be/V2fiBog9YJM",
      category: "Short Film",
      size: "featured",
      description: "A narrative-driven short film — demonstrating full storytelling mastery through direction of editing, emotional pacing, cinematic color work, and immersive sound design that pulls viewers into the world of the story.",
      tags: ["Premiere Pro", "DaVinci Resolve", "Narrative", "Cinematic"]
    },
    {
      /* A photo gallery instead of a video: list the image files instead of a link */
      title: "Film Timelines",
      category: "Film Timelines",
      images: ["photo_3_2026-10-22_00-03-16.jpg", "timeline2 (1).jpg", "timeline2 (2).jpg"],
      description: "Behind-the-scenes look at the editing process — complex multi-track timeline layouts showcasing professional workflow organisation.",
      tags: ["Premiere Pro", "Multi-track", "Workflow"]
    }
  ],

  /* ---- BANNERS & GRAPHICS ------------------------------------------------
     Upload the image file next to index.html, then add its name here.
     wide: true makes it twice as wide.                                    */
  graphics: [
    { image: "photo_1_2026-10-22_00-03-15.jpg", wide: true },
    { image: "photo_2_2026-10-22_00-03-16.jpg" },
    { image: "photo_4_2026-10-22_00-03-16.jpg" },
    { image: "photo_5_2026-10-22_00-03-16.jpg" },
    { image: "photo_6_2026-10-22_00-03-16.jpg", wide: true },
    { image: "photo_7_2026-10-22_00-03-16.jpg" },
    { image: "photo_8_2026-10-22_00-03-16.jpg" }
  ]
};
