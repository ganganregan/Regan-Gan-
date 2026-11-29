/**
 * Data portofolio milik Regan (Gan).
 * Edit file ini di VS Code dan simpan untuk mengubah isi website.
 */
window.PORTFOLIO_DATA = {
  profile: {
    name: "Regan (Gan)",
    role: "Student",
    location: "",
    status: "Student",
    headline: "Gan suka Tahu.",
    subtitle:
      "Portofolio pribadi Regan (Gan) — pelajar, pembuat proyek Smart Waste Bin (Selesai) & Hydrological Smart Rain Simulator (Dalam Pengembangan), serta juara 1 STEAM.",
    email: "",
    about: [
      "Halo! Aku Regan, biasa dipanggil Gan. Saat ini aku seorang Student yang senang mengeksplorasi ide baru dan membangun proyek STEAM yang bermanfaat.",
      "Gan suka Tahu, sudah menyelesaikan proyek Smart Waste Bin, sedang mengembangkan Hydrological Smart Rain Simulator, serta meraih 1st Place in STEAM."
    ],
    stats: [
      { value: "Student", label: "Status Saat Ini" },
      { value: "1st Place", label: "STEAM Achievement" },
      { value: "2", label: "Proyek Utama" },
      { value: "Tahu", label: "Favorite Fuel" }
    ],
    socials: []
  },

  projects: [
    {
      id: "smart-waste-bin",
      title: "Smart Waste Bin",
      category: "Smart System",
      year: "2026",
      status: "Selesai",
      statusKey: "done",
      summary:
        "Proyek tempat sampah pintar karya Regan (Gan) yang sudah selesai dibangun untuk pengelolaan sampah yang lebih rapi.",
      description:
        "Smart Waste Bin adalah proyek karya Regan (Gan) yang telah selesai dibuat, menghadirkan konsep tempat sampah pintar untuk membantu pengelolaan limbah sehari-hari dengan lebih efektif.",
      highlights: [
        "Status: Sudah selesai dibangun",
        "Karya Regan (Gan) untuk solusi lingkungan berbasis teknologi"
      ],
      tags: ["Smart System", "Environment", "STEAM", "Selesai"],
      accent: "#34d399",
      liveUrl: "",
      repoUrl: ""
    },
    {
      id: "hydrological-smart-rain-simulator",
      title: "Hydrological Smart Rain Simulator",
      category: "Simulation",
      year: "2026",
      status: "Dalam Tahap Pengembangan",
      statusKey: "wip",
      summary:
        "Proyek simulasi hujan pintar berbasis hidrologi karya Regan (Gan) yang saat ini sedang dalam tahap pengembangan.",
      description:
        "Hydrological Smart Rain Simulator adalah proyek buatan Regan (Gan) yang sedang dikembangkan, berfokus pada simulasi curah hujan dan perilaku hidrologi secara cerdas dan terukur.",
      highlights: [
        "Status: Sedang dalam tahap pengembangan",
        "Dirancang untuk memodelkan dan mensimulasikan skenario hujan secara hidrologis"
      ],
      tags: ["Hydrology", "Simulation", "STEAM", "In Progress"],
      accent: "#d4af37",
      liveUrl: "",
      repoUrl: ""
    }
  ],

  skillGroups: [],

  experience: [
    {
      period: "Achievement",
      role: "1st Place in STEAM",
      company: "STEAM Competition",
      summary:
        "Meraih juara 1 di bidang STEAM (Science, Technology, Engineering, Arts, and Mathematics)."
    },
    {
      period: "Saat Ini",
      role: "Student",
      company: "Pelajar",
      summary:
        "Telah menyelesaikan Smart Waste Bin dan sedang mengembangkan proyek Hydrological Smart Rain Simulator."
    }
  ]
};
