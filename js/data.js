
(function (global) {
  "use strict";

  function offsetDateISO(daysFromToday) {
    const date = new Date();
    date.setHours(12, 0, 0, 0);
    date.setDate(date.getDate() + daysFromToday);
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  const CITIES = [
    "Sousse (Campus Polytechnique)",
    "Sousse (Centre-Ville)",
    "Tunis (Centre-Ville)",
    "Tunis (Ariana / Ennasr)",
    "Monastir",
    "Mahdia",
    "Kairouan",
    "Hammamet",
    "Nabeul",
    "Sfax",
    "Enfidha",
    "Msaken",
    "Bizerte",
    "Kantaoui"
  ];

  // Distances indicatives (en km) utilisées pour l'estimation pédagogique du CO2 évité
  const ROUTE_DISTANCES_KM = {
    "Sousse|Tunis": 145,
    "Sousse|Monastir": 24,
    "Sousse|Mahdia": 62,
    "Sousse|Kairouan": 58,
    "Sousse|Hammamet": 85,
    "Sousse|Nabeul": 96,
    "Sousse|Sfax": 132,
    "Sousse|Enfidha": 46,
    "Sousse|Msaken": 16,
    "Sousse|Bizerte": 205,
    "Sousse|Kantaoui": 12,
    "Monastir|Tunis": 165,
    "Mahdia|Tunis": 202,
    "Hammamet|Tunis": 68,
    "Nabeul|Tunis": 74,
    "Kairouan|Tunis": 158
  };

  function normalizeCityKey(cityName) {
    const lower = String(cityName || "").toLowerCase();
    if (lower.includes("sousse") || lower.includes("polytechnique")) return "Sousse";
    if (lower.includes("tunis") || lower.includes("ariana")) return "Tunis";
    if (lower.includes("monastir")) return "Monastir";
    if (lower.includes("mahdia")) return "Mahdia";
    if (lower.includes("kairouan")) return "Kairouan";
    if (lower.includes("hammamet")) return "Hammamet";
    if (lower.includes("nabeul")) return "Nabeul";
    if (lower.includes("sfax")) return "Sfax";
    if (lower.includes("enfidha")) return "Enfidha";
    if (lower.includes("msaken")) return "Msaken";
    if (lower.includes("bizerte")) return "Bizerte";
    if (lower.includes("kantaoui")) return "Kantaoui";
    return cityName;
  }

  function estimateDistanceKm(departure, destination) {
    const a = normalizeCityKey(departure);
    const b = normalizeCityKey(destination);
    if (a === b) return 15;
    return ROUTE_DISTANCES_KM[`${a}|${b}`] || ROUTE_DISTANCES_KM[`${b}|${a}`] || 75;
  }

  // Au moins 12 trajets fictifs (14 trajets variés + 1 trajet passé pour l'historique)
  const INITIAL_RIDES = [
    {
      id: "trj-101",
      reference: "GM-TRJ-101",
      departure: "Sousse (Campus Polytechnique)",
      destination: "Tunis (Centre-Ville)",
      date: offsetDateISO(1),
      time: "07:30",
      priceTnd: 12,
      driverName: "Yasmine Ben Salah",
      driverEmail: "yasmine.bensalah@polytecsousse.tn",
      totalSeats: 3,
      remainingSeats: 2,
      meetingPoint: "Entrée principale du campus Polytechnique Sousse",
      duration: "1h 45min",
      distanceKm: 145,
      vehicle: "Peugeot 208 (Grise)",
      conditions: "Bagage cabine accepté, véhicule non-fumeur, départ ponctuel.",
      featured: true,
      isUserOffer: false
    },
    {
      id: "trj-102",
      reference: "GM-TRJ-102",
      departure: "Monastir",
      destination: "Sousse (Campus Polytechnique)",
      date: offsetDateISO(1),
      time: "07:45",
      priceTnd: 4,
      driverName: "Mehdi Gharbi",
      driverEmail: "mehdi.gharbi@polytecsousse.tn",
      totalSeats: 4,
      remainingSeats: 3,
      meetingPoint: "Devant la Faculté des Sciences de Monastir",
      duration: "35min",
      distanceKm: 24,
      vehicle: "Renault Clio 4 (Blanche)",
      conditions: "Trajet matinal direct vers Polytechnique, sac à dos uniquement.",
      featured: true,
      isUserOffer: false
    },
    {
      id: "trj-103",
      reference: "GM-TRJ-103",
      departure: "Sousse (Campus Polytechnique)",
      destination: "Mahdia",
      date: offsetDateISO(2),
      time: "17:15",
      priceTnd: 7,
      driverName: "Sarra Trabelsi",
      driverEmail: "sarra.trabelsi@polytecsousse.tn",
      totalSeats: 3,
      remainingSeats: 1,
      meetingPoint: "Parking étudiants — Bloc B",
      duration: "1h 05min",
      distanceKm: 62,
      vehicle: "Volkswagen Polo (Bleue)",
      conditions: "Dernière place disponible, arrêt possible à Bekalta.",
      featured: true,
      isUserOffer: false
    },
    {
      id: "trj-104",
      reference: "GM-TRJ-104",
      departure: "Tunis (Ariana / Ennasr)",
      destination: "Sousse (Campus Polytechnique)",
      date: offsetDateISO(2),
      time: "06:45",
      priceTnd: 13,
      driverName: "Amine Jaziri",
      driverEmail: "amine.jaziri@polytecsousse.tn",
      totalSeats: 4,
      remainingSeats: 2,
      meetingPoint: "Rond-point Ennasr 2 (devant la pharmacie)",
      duration: "1h 50min",
      distanceKm: 148,
      vehicle: "Hyundai i20 (Noire)",
      conditions: "Passage par l'autoroute A1, climatisation, musique douce.",
      featured: true,
      isUserOffer: false
    },
    {
      id: "trj-105",
      reference: "GM-TRJ-105",
      departure: "Sousse (Campus Polytechnique)",
      destination: "Hammamet",
      date: offsetDateISO(3),
      time: "14:30",
      priceTnd: 8,
      driverName: "Nour El Houda Mansouri",
      driverEmail: "nour.mansouri@polytecsousse.tn",
      totalSeats: 3,
      remainingSeats: 3,
      meetingPoint: "Arrêt bus face au campus Polytechnique",
      duration: "1h 10min",
      distanceKm: 85,
      vehicle: "Kia Picanto (Rouge)",
      conditions: "Non-fumeur, bagage moyen toléré, ponctualité appréciée.",
      featured: false,
      isUserOffer: false
    },
    {
      id: "trj-106",
      reference: "GM-TRJ-106",
      departure: "Kairouan",
      destination: "Sousse (Campus Polytechnique)",
      date: offsetDateISO(3),
      time: "07:15",
      priceTnd: 6,
      driverName: "Houssem Ayari",
      driverEmail: "houssem.ayari@polytecsousse.tn",
      totalSeats: 4,
      remainingSeats: 4,
      meetingPoint: "Place des Martyrs — Kairouan",
      duration: "55min",
      distanceKm: 58,
      vehicle: "Dacia Sandero (Blanche)",
      conditions: "Trajet régulier les jours de cours, climatisation disponible.",
      featured: false,
      isUserOffer: false
    },
    {
      id: "trj-107",
      reference: "GM-TRJ-107",
      departure: "Sousse (Campus Polytechnique)",
      destination: "Sfax",
      date: offsetDateISO(4),
      time: "16:00",
      priceTnd: 11,
      driverName: "Bilel Kallel",
      driverEmail: "bilel.kallel@polytecsousse.tn",
      totalSeats: 3,
      remainingSeats: 2,
      meetingPoint: "Entrée principale du campus Polytechnique Sousse",
      duration: "1h 40min",
      distanceKm: 132,
      vehicle: "Seat Ibiza (Grise)",
      conditions: "Dépose possible au centre-ville de Sfax, une valise cabine max.",
      featured: true,
      isUserOffer: false
    },
    {
      id: "trj-108",
      reference: "GM-TRJ-108",
      departure: "Nabeul",
      destination: "Sousse (Campus Polytechnique)",
      date: offsetDateISO(4),
      time: "07:00",
      priceTnd: 9,
      driverName: "Ines Chaabane",
      driverEmail: "ines.chaabane@polytecsousse.tn",
      totalSeats: 3,
      remainingSeats: 2,
      meetingPoint: "Gare routière de Nabeul",
      duration: "1h 20min",
      distanceKm: 96,
      vehicle: "Suzuki Swift (Blanche)",
      conditions: "Arrêt rapide possible à Hammamet Barraket Essahel.",
      featured: false,
      isUserOffer: false
    },
    {
      id: "trj-109",
      reference: "GM-TRJ-109",
      departure: "Sousse (Centre-Ville)",
      destination: "Enfidha",
      date: offsetDateISO(5),
      time: "13:00",
      priceTnd: 5,
      driverName: "Oussama Bouazizi",
      driverEmail: "oussama.bouazizi@polytecsousse.tn",
      totalSeats: 4,
      remainingSeats: 3,
      meetingPoint: "Station Bab Jedid — Sousse",
      duration: "45min",
      distanceKm: 46,
      vehicle: "Fiat Panda (Bleue)",
      conditions: "Trajet rapide, étudiants uniquement, non-fumeur.",
      featured: false,
      isUserOffer: false
    },
    {
      id: "trj-110",
      reference: "GM-TRJ-110",
      departure: "Msaken",
      destination: "Sousse (Campus Polytechnique)",
      date: offsetDateISO(5),
      time: "08:00",
      priceTnd: 3,
      driverName: "Rania Ben Amor",
      driverEmail: "rania.benamor@polytecsousse.tn",
      totalSeats: 3,
      remainingSeats: 1,
      meetingPoint: "Avenue Habib Bourguiba — Msaken",
      duration: "25min",
      distanceKm: 16,
      vehicle: "Toyota Yaris (Argent)",
      conditions: "Idéal pour le cours de 8h30, 5 min de tolérance max.",
      featured: false,
      isUserOffer: false
    },
    {
      id: "trj-111",
      reference: "GM-TRJ-111",
      departure: "Sousse (Campus Polytechnique)",
      destination: "Bizerte",
      date: offsetDateISO(6),
      time: "15:30",
      priceTnd: 16,
      driverName: "Skander Mejri",
      driverEmail: "skander.mejri@polytecsousse.tn",
      totalSeats: 3,
      remainingSeats: 3,
      meetingPoint: "Parking enseignants — Polytechnique Sousse",
      duration: "2h 30min",
      distanceKm: 205,
      vehicle: "Peugeot 308 (Noire)",
      conditions: "Pause café 10 min à l'aire de Grombalia, grand coffre.",
      featured: false,
      isUserOffer: false
    },
    {
      id: "trj-112",
      reference: "GM-TRJ-112",
      departure: "Kantaoui",
      destination: "Monastir",
      date: offsetDateISO(6),
      time: "18:00",
      priceTnd: 5,
      driverName: "Lina Khemiri",
      driverEmail: "lina.khemiri@polytecsousse.tn",
      totalSeats: 4,
      remainingSeats: 0,
      meetingPoint: "Rond-point Port El Kantaoui",
      duration: "40min",
      distanceKm: 34,
      vehicle: "Citroën C3 (Blanche)",
      conditions: "Trajet complet pour cette date.",
      featured: false,
      isUserOffer: false
    },
    {
      id: "trj-113",
      reference: "GM-TRJ-113",
      departure: "Sousse (Campus Polytechnique)",
      destination: "Tunis (Ariana / Ennasr)",
      date: offsetDateISO(7),
      time: "17:45",
      priceTnd: 13,
      driverName: "Wael Houidi",
      driverEmail: "wael.houidi@polytecsousse.tn",
      totalSeats: 3,
      remainingSeats: 2,
      meetingPoint: "Entrée principale — Polytechnique Sousse",
      duration: "1h 50min",
      distanceKm: 148,
      vehicle: "Renault Megane (Grise)",
      conditions: "Offre étudiante hebdomadaire, paiement en espèces sur place.",
      featured: true,
      isUserOffer: true
    },
    {
      id: "trj-114",
      reference: "GM-TRJ-114",
      departure: "Sfax",
      destination: "Sousse (Campus Polytechnique)",
      date: offsetDateISO(8),
      time: "06:30",
      priceTnd: 11,
      driverName: "Marwen Sellami",
      driverEmail: "marwen.sellami@polytecsousse.tn",
      totalSeats: 4,
      remainingSeats: 3,
      meetingPoint: "Route de Tunis km 2 — Sfax",
      duration: "1h 40min",
      distanceKm: 132,
      vehicle: "Volkswagen Golf 7 (Blanche)",
      conditions: "Départ très matinal pour arriver avant 8h30 à Polytechnique.",
      featured: false,
      isUserOffer: false
    },
    {
      id: "trj-099",
      reference: "GM-TRJ-099",
      departure: "Monastir",
      destination: "Sousse (Campus Polytechnique)",
      date: offsetDateISO(-5),
      time: "08:00",
      priceTnd: 4,
      driverName: "Wael Houidi",
      driverEmail: "wael.houidi@polytecsousse.tn",
      totalSeats: 3,
      remainingSeats: 0,
      meetingPoint: "Corniche de Monastir",
      duration: "35min",
      distanceKm: 24,
      vehicle: "Renault Megane (Grise)",
      conditions: "Trajet effectué avec succès (exemple historique).",
      featured: false,
      isUserOffer: true
    }
  ];

  // Réservations simulées initiales pour alimenter « Mes trajets et statistiques » dès la première visite
  const INITIAL_RESERVATIONS = [
    {
      id: "res-201",
      reference: "GM-RES-4821",
      rideId: "trj-101",
      departure: "Sousse (Campus Polytechnique)",
      destination: "Tunis (Centre-Ville)",
      date: offsetDateISO(1),
      time: "07:30",
      driverName: "Yasmine Ben Salah",
      seats: 1,
      unitPriceTnd: 12,
      totalTnd: 12,
      distanceKm: 145,
      passengerFirstName: "Wael",
      passengerLastName: "Houidi",
      passengerEmail: "wael.houidi@polytecsousse.tn",
      passengerPhone: "55123456",
      status: "Confirmée",
      createdAt: offsetDateISO(-1)
    },
    {
      id: "res-200",
      reference: "GM-RES-3190",
      rideId: "trj-099",
      departure: "Sousse (Campus Polytechnique)",
      destination: "Kairouan",
      date: offsetDateISO(-7),
      time: "16:30",
      driverName: "Houssem Ayari",
      seats: 1,
      unitPriceTnd: 6,
      totalTnd: 6,
      distanceKm: 58,
      passengerFirstName: "Wael",
      passengerLastName: "Houidi",
      passengerEmail: "wael.houidi@polytecsousse.tn",
      passengerPhone: "55123456",
      status: "Terminée",
      createdAt: offsetDateISO(-8)
    },
     {
      id: "res-201",
      reference: "GM-RES-3191",
      rideId: "trj-199",
      departure: "Sousse  sahlmol",
      destination: "nassralh",
      date: offsetDateISO(7),
      time: "16:30",
      driverName: " wael houidi",
      seats: 8,
      unitPriceTnd: 10,
      totalTnd: 10,
      distanceKm: 58,
      passengerFirstName: "Wael",
      passengerLastName: "Houidi",
      passengerEmail: "wael.houidi@polytecsousse.tn",
      passengerPhone: "55123456",
      status: "Terminée",
      createdAt: offsetDateISO(-8)
    }
  ];

  global.GreenMobilityData = {
    CITIES,
    INITIAL_RIDES,
    INITIAL_RESERVATIONS,
    estimateDistanceKm,
    offsetDateISO
  };
})(window);
