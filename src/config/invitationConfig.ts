export interface ProgramItem {
  date: string;
  shortDate: string;
  time?: string;
  venue?: string;
  title: string;
  note: string;
}

export interface VenueItem {
  id: string;
  eyebrow: string;
  dateLabel: string;
  name: string;
  mapUrl: string;
}

export interface CouplePhoto {
  src: string;
  alt: string;
}

export interface InvitationConfig {
  site: {
    title: string;
    description: string;
  };
  couple: {
    groomInitial: string;
    brideInitial: string;
    groom: {
      name: string;
      relation: string;
      parents: string;
      grandparentsRelation: string;
      grandparents: string;
    };
    bride: {
      name: string;
      relation: string;
      parents: string;
      grandparentsRelation: string;
      grandparents: string;
    };
  };
  copy: {
    ganeshInvocation: string;
    welcomeLine: string;
    heroClosing: string;
    welcomeTitle: string;
    welcomeHindiBlessing: string;
    welcomeBody: string;
    closing: string;
    closingHindi: string;
    closingComplimentsLabel: string;
    closingComplimentsFrom: string;
    closingComplimentsNote: string;
  };
  wedding: {
    isoDate: string;
    date: string;
    day: string;
    venue: string;
    receptionDate: string;
    receptionDay: string;
    receptionVenue: string;
    timezone: string;
  };
  media: {
    introVideo: string;
    introPoster: string;
    introFallback: string;
    music: string;
    coupleGallery: CouplePhoto[];
  };
  program: ProgramItem[];
  venues: VenueItem[];
  dressCode: {
    title: string;
    description: string;
    swatches: string[];
  };
  theme: {
    ivory: string;
    plum: string;
    lavender: string;
    mauve: string;
    lilac: string;
    champagne: string;
  };
}

export const INVITATION_CONFIG: InvitationConfig = {
  site: {
    title: "Dheeraj & Gitanjali — Wedding Invitation",
    description:
      "Wedding of Dheeraj and Gitanjali · 2 February 2027 (Kondli Barat Ghar) & Reception on 3 February 2027 (Yadhuvanshi Farm House).",
  },

  couple: {
    groomInitial: "D",
    brideInitial: "G",
    groom: {
      name: "Dheeraj",
      relation: "S/o",
      parents: "Naresh Kumar & Kiran Devi",
      grandparentsRelation: "Grandson of",
      grandparents: "Shri Lt. Gulzari Lal and Premwati",
    },
    bride: {
      name: "Gitanjali",
      relation: "D/o",
      parents: "Sanjiv Kumar & Manju Azad",
      grandparentsRelation: "Granddaughter of",
      grandparents: "Smt. Shakuntala Devi & Lt. Sh. Kanwar Singh",
    },
  },

  copy: {
    ganeshInvocation: "श्री गणेशाय नमः",
    welcomeLine: "Wedding of Dheeraj and Gitanjali",
    heroClosing: "2 February 2027",
    welcomeTitle: "Shubh Vivah",
    welcomeHindiBlessing: "आपकी उपस्थिति एवं आशीर्वाद हमारे लिए अमूल्य होंगे।",
    welcomeBody:
      "With the divine blessings of Shri Ganesh Ji and our elders, our families joyfully invite you to celebrate the wedding of Dheeraj and Gitanjali.",
    closing: "आपकी उपस्थिति एवं आशीर्वाद हमारे लिए अमूल्य होंगे।",
    closingHindi: "श्री गणेशाय नमः",
    closingComplimentsLabel: "Best Compliments From",
    closingComplimentsFrom: "Advait (Ladoo)",
    closingComplimentsNote: "Mera chachu ki shaadi m jallul jallul ana",
  },

  wedding: {
    isoDate: "2027-02-02T16:00:00+05:30",
    date: "2 February 2027",
    day: "Tuesday",
    venue: "Kondli Barat Ghar",
    receptionDate: "3 February 2027",
    receptionDay: "Wednesday",
    receptionVenue: "Yadhuvanshi Farm House",
    timezone: "IST",
  },

  media: {
    introVideo: "/media/realplaceholder1-web.mp4",
    introPoster: "/media/realplaceholderimage.png",
    introFallback: "/media/realplaceholder-end.jpg",
    music: "/media/newsong.mp3",
    coupleGallery: [
      {
        src: "/media/Couple/87AE88CE-DBE5-41AE-9C98-999A7A900265.PNG",
        alt: "Dheeraj and Gitanjali walking hand in hand",
      },
      {
        src: "/media/Couple/BC63157F-8407-44D7-9643-8F90DD979AA2.PNG",
        alt: "Dheeraj and Gitanjali dancing together",
      },
      {
        src: "/media/Couple/054CF86B-86C3-440F-BE24-89E084604F67.PNG",
        alt: "Dheeraj lifting Gitanjali at sunset",
      },
      {
        src: "/media/Couple/C553C64C-D4D5-4D7E-BF06-2BD1C1BC0B8A.PNG",
        alt: "Dheeraj and Gitanjali walking into the golden light",
      },
      {
        src: "/media/Couple/C91A80E5-3BC4-45EC-A740-82A9CE14B238.PNG",
        alt: "Dheeraj and Gitanjali sitting together",
      },
    ],
  },

  program: [
    {
      date: "2 February 2027",
      shortDate: "2 Feb 2027",
      time: "4:00 PM",
      title: "Ghudchadi",
      note: "2 February 2027 · 4:00 PM",
    },
    {
      date: "2 February 2027",
      shortDate: "2 Feb 2027",
      time: "5:00 PM",
      title: "Baraat",
      note: "2 February 2027 · 5:00 PM",
    },
    {
      date: "2 February 2027",
      shortDate: "2 Feb 2027",
      venue: "Kondli Barat Ghar",
      title: "Wedding Ceremony",
      note: "2 February 2027 · Kondli Barat Ghar",
    },
    {
      date: "3 February 2027",
      shortDate: "3 Feb 2027",
      time: "7:00 PM",
      venue: "Yadhuvanshi Farm House",
      title: "Reception Ceremony",
      note: "3 February 2027 · 7:00 PM · Yadhuvanshi Farm House",
    },
  ],

  venues: [
    {
      id: "wedding-venue",
      eyebrow: "Wedding Venue",
      dateLabel: "Wedding Ceremony · 2 February 2027",
      name: "Kondli Barat Ghar",
      mapUrl: "https://share.google/plbSBPhqG98ZsHfhy",
    },
    {
      id: "reception-venue",
      eyebrow: "Reception Venue",
      dateLabel: "Reception Ceremony · 3 February 2027 · 7:00 PM",
      name: "Yadhuvanshi Farm House",
      mapUrl: "https://share.google/U0WTsMKNoWEekqAdX",
    },
  ],

  dressCode: {
    title: "Festive Formal",
    description:
      "Traditional or formal attire is encouraged. Sarees, lehengas, anarkalis, sherwanis, kurtas, suits, and formal dresses are all welcome. We kindly ask guests to avoid overly casual attire and white or ivory.",
    swatches: ["#5D4C3E", "#8F917D", "#AE845E", "#8C6254", "#D8C7B5"],
  },

  theme: {
    ivory: "#F3F0E9",
    plum: "#5D4C3E",
    lavender: "#D8C7B5",
    mauve: "#8C6254",
    lilac: "#8F917D",
    champagne: "#AE845E",
  },
};
