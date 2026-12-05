import { Language, PageKey } from './routes.config';

export interface PageSeoMeta {
  title: string;
  description: string;
}

export interface ExtraTranslations {
  navLinks: {
    home: string;
    about: string;
    academics: string;
    facilities: string;
    gallery: string;
    achievements: string;
    contact: string;
  };
  seo: Record<PageKey, PageSeoMeta> & {
    notFound: PageSeoMeta;
  };
  breadcrumbHome: string;
  pageHeaders: {
    about: { kicker: string; title: string; subtitle: string };
    academics: { kicker: string; title: string; subtitle: string };
    facilities: { kicker: string; title: string; subtitle: string };
    gallery: { kicker: string; title: string; subtitle: string };
    achievements: { kicker: string; title: string; subtitle: string };
    contact: { kicker: string; title: string; subtitle: string };
  };
  academicsExtra: {
    subtitle: string;
    streamsTag: string;
    streamsTitle: string;
    streams: { code: string; name: string; grades: string; desc: string }[];
  };
  facilitiesExtra: {
    tag: string;
    title: string;
    subtitle: string;
    items: { num: string; title: string; desc: string; image: string; badge: string }[];
    activitiesSubtitle: string;
  };
  galleryExtra: {
    subtitle: string;
    archiveLabel: string;
    closeLabel: string;
    items: {
      id: number;
      title: string;
      subtitle: string;
      alt: string;
    }[];
  };
  contactExtra: {
    officeHoursLabel: string;
    officeHoursVal: string;
    modalTag: string;
    modalSubtitle: string;
    successTitle: string;
    referenceLabel: string;
    validation: {
      nameRequired: string;
      phoneRequired: string;
      phoneInvalid: string;
      emailInvalid: string;
      networkError: string;
    };
  };
  notFound: {
    code: string;
    tag: string;
    title: string;
    desc: string;
    homeBtn: string;
    contactBtn: string;
  };
  homePreviews: {
    readMoreAbout: string;
    exploreAcademics: string;
    exploreFacilities: string;
    viewFullGallery: string;
    viewAchievements: string;
    openContactPage: string;
    highlightsTag: string;
    highlightsTitle: string;
    highlightsDesc: string;
    facilitiesPreviewDesc: string;
    galleryPreviewDesc: string;
    contactPreviewTitle: string;
    contactPreviewDesc: string;
    enquireModalBtn: string;
  };
}

export const extraTranslations: Record<Language, ExtraTranslations> = {
  en: {
    navLinks: {
      home: 'HOME',
      about: 'ABOUT',
      academics: 'ACADEMICS',
      facilities: 'FACILITIES',
      gallery: 'GALLERY',
      achievements: 'ACHIEVEMENTS',
      contact: 'CONTACT',
    },
    seo: {
      home: {
        title: 'Shree Dhaneshkumar Jasvantlal Maheta High School | Bhavnagar (Est. 1959)',
        description:
          'Official website of Shree Dhaneshkumar Jasvantlal Maheta High School (DJMHS), Bhavnagar, Gujarat. Managed under Bhavnagar Kelavani Mandal since 1959.',
      },
      about: {
        title: 'About Us | Shree Dhaneshkumar Jasvantlal Maheta High School',
        description:
          'Discover the 65+ year legacy, story, vision, mission, and core educational values of DJMHS High School, Bhavnagar (Est. 1959).',
      },
      academics: {
        title: 'Academics & GSEB Curriculum | DJMHS High School, Bhavnagar',
        description:
          'Explore Secondary and Higher Secondary (Standards 9 to 12) GSEB General and Commerce streams, subjects, and student mentorship at DJMHS.',
      },
      facilities: {
        title: 'Campus & Facilities | DJMHS High School, Bhavnagar',
        description:
          'Explore classrooms, library, science and computer laboratories, sports grounds, and co-curricular facilities at DJMHS High School.',
      },
      gallery: {
        title: 'Photo Gallery | DJMHS High School, Bhavnagar',
        description:
          'Browse photographs from campus life, classrooms, science labs, yoga sessions, sports, and cultural celebrations at DJMHS High School.',
      },
      achievements: {
        title: 'Achievements & Legacy | DJMHS High School, Bhavnagar',
        description:
          '65+ years of educational legacy, 100% board examination success, 25+ state and district awards, and 15,000+ alumni from DJMHS Bhavnagar.',
      },
      contact: {
        title: 'Contact & Admissions Enquiry | DJMHS High School, Bhavnagar',
        description:
          'Contact Shree Dhaneshkumar Jasvantlal Maheta High School at Plot no. 50, Near Subhashnagar, Bhavnagar, or submit an online admission enquiry.',
      },
      notFound: {
        title: '404 — Page Not Found | DJMHS High School',
        description: 'The requested page could not be found on the DJMHS High School website.',
      },
    },
    breadcrumbHome: 'Home',
    pageHeaders: {
      about: {
        kicker: '— HERITAGE & PURPOSE',
        title: 'About Our School',
        subtitle:
          'Established in 1959 under Bhavnagar Kelavani Mandal, shaping scholars and responsible citizens in Bhavnagar for over six decades.',
      },
      academics: {
        kicker: '— GSEB ACADEMIC EXCELLENCE',
        title: 'Academics & Curriculum',
        subtitle:
          'Structured Secondary and Higher Secondary education (Standards 9 to 12) combining board rigor with practical learning.',
      },
      facilities: {
        kicker: '— CAMPUS INFRASTRUCTURE',
        title: 'Facilities & Student Life',
        subtitle:
          'Thoughtfully designed classrooms, laboratories, library hub, and sports spaces supporting holistic daily growth.',
      },
      gallery: {
        kicker: '— VISUAL ARCHIVE',
        title: 'School Photo Gallery',
        subtitle:
          'Authentic glimpses of campus architecture, classrooms, cultural festivals, and sports at DJMHS.',
      },
      achievements: {
        kicker: '— MILESTONES & HONORS',
        title: 'Achievements & Legacy',
        subtitle:
          'Celebrating decades of board examination excellence, sports accolades, and alumni contributions.',
      },
      contact: {
        kicker: '— ADMISSIONS & OFFICE',
        title: 'Contact the School',
        subtitle:
          'Reach our administration office in Bhavnagar or submit an admission and general enquiry online.',
      },
    },
    academicsExtra: {
      subtitle:
        'Our curriculum blends GSEB state board excellence with rigorous academic coaching, practical science laboratory training, and commerce foundational skills.',
      streamsTag: '— ACADEMIC STRUCTURE',
      streamsTitle: 'Standards & Streams Offered',
      streams: [
        {
          code: 'STD 09 – 10',
          name: 'Secondary Section (GSEB)',
          grades: 'Standards 9 & 10',
          desc: 'Core foundation in Mathematics, Science & Technology, Social Science, English, Gujarati, Hindi, and Computer Studies.',
        },
        {
          code: 'STD 11 – 12',
          name: 'Higher Secondary — Commerce & General',
          grades: 'Standards 11 & 12',
          desc: 'Focused instruction in Elements of Accounts, Statistics, Economics, Business Administration, and Languages.',
        },
      ],
    },
    facilitiesExtra: {
      tag: '— KEY FACILITIES',
      title: 'Spaces built for purposeful learning.',
      subtitle:
        'Every wing of the campus supports daily academic instruction, scientific curiosity, and physical well-being.',
      activitiesSubtitle:
        'Co-curricular activities, team athletics, and cultural arts form an integral pillar of our student life, building teamwork, resilience, and creative expression.',
      items: [
        {
          num: '01',
          title: 'Campus & Architectural Wings',
          desc: 'Clean, accessible campus grounds in Bhavnagar with spacious corridors and dedicated academic wings.',
          image: '/images/campus-1.jpg',
          badge: 'CAMPUS GROUNDS',
        },
        {
          num: '02',
          title: 'Ventilated Classrooms',
          desc: 'Well-ventilated, bright classrooms equipped for interactive secondary and higher secondary instruction.',
          image: '/images/DJMS-Class_room.jpeg',
          badge: 'CLASSROOMS',
        },
        {
          num: '03',
          title: 'Science & Computer Laboratories',
          desc: 'Dedicated practical science stations and computer studies facilities supporting hands-on GSEB curriculum.',
          image: '/images/DJMS-Parents-2.jpeg',
          badge: 'LABORATORIES',
        },
        {
          num: '04',
          title: 'Sports & Play Area',
          desc: 'Outdoor play area and wellness grounds for athletics, cricket, volleyball, kabaddi, and morning yoga.',
          image: '/images/playarea.jpg',
          badge: 'SPORTS & YOGA',
        },
      ],
    },
    galleryExtra: {
      subtitle: 'Click any photograph to open the full-resolution archive view.',
      archiveLabel: 'DJMHS PHOTO ARCHIVE',
      closeLabel: 'Close photo lightbox',
      items: [
        {
          id: 1,
          title: 'School Campus Exterior',
          subtitle: 'Modern architectural wings surrounded by lush green foliage',
          alt: 'DJMHS school campus building exterior',
        },
        {
          id: 2,
          title: 'Interactive Classroom Learning',
          subtitle: 'Attentive secondary students during morning assembly and class',
          alt: 'Students seated inside a DJMHS classroom',
        },
        {
          id: 3,
          title: 'Traditional Folk Dance & Garba Celebration',
          subtitle: 'Vibrant cultural heritage and traditional attire',
          alt: 'Students performing traditional Garba dance at school function',
        },
        {
          id: 4,
          title: 'Outdoor Sports & Athletics',
          subtitle: 'Dynamic outdoor sports and field tournament',
          alt: 'Students participating in outdoor sports tournament',
        },
        {
          id: 5,
          title: 'Parent & Academic Community Meet',
          subtitle: 'Collaborative parent-teacher engagement and academic review',
          alt: 'Parents and teachers interacting at DJMHS',
        },
        {
          id: 6,
          title: 'International Yoga Day Session',
          subtitle: 'Students participating in morning yoga and wellness sessions',
          alt: 'Students practicing yoga on campus',
        },
        {
          id: 7,
          title: 'Campus Recreation & Play Area',
          subtitle: 'Outdoor recreation and campus play area',
          alt: 'DJMHS campus outdoor play area',
        },
        {
          id: 8,
          title: 'Annual Cultural Function',
          subtitle: 'Student performances on the auditorium stage',
          alt: 'Students performing on stage during annual function',
        },
        {
          id: 9,
          title: 'School Courtyard & Grounds',
          subtitle: 'Physical education and athletic coaching session',
          alt: 'DJMHS school courtyard and open grounds',
        },
      ],
    },
    contactExtra: {
      officeHoursLabel: 'OFFICE HOURS',
      officeHoursVal: 'Monday – Saturday, 7:30 AM – 1:30 PM',
      modalTag: '— ADMISSION & GENERAL ENQUIRY',
      modalSubtitle:
        'Submit your contact details and our administration office will reach out to you shortly.',
      successTitle: 'Enquiry Submitted Successfully!',
      referenceLabel: 'Reference No:',
      validation: {
        nameRequired: 'Please enter your full name (at least 2 characters).',
        phoneRequired: 'Please enter your contact phone number.',
        phoneInvalid: 'Please enter a valid 10 to 15 digit phone number.',
        emailInvalid: 'Please enter a valid email address.',
        networkError: 'Unable to reach the school server right now. Please try again or call our office.',
      },
    },
    notFound: {
      code: '404',
      tag: '— PAGE NOT FOUND',
      title: 'We could not find that page.',
      desc: 'The link you followed may be outdated or the address may have been typed incorrectly. Return to the school home page or contact our office.',
      homeBtn: 'RETURN TO HOME',
      contactBtn: 'CONTACT SCHOOL',
    },
    homePreviews: {
      readMoreAbout: 'READ FULL STORY & MISSION',
      exploreAcademics: 'EXPLORE ACADEMICS',
      exploreFacilities: 'VIEW ALL FACILITIES',
      viewFullGallery: 'VIEW FULL GALLERY',
      viewAchievements: 'VIEW ALL ACHIEVEMENTS',
      openContactPage: 'VISIT CONTACT PAGE',
      highlightsTag: '— WHY DJMHS',
      highlightsTitle: 'Rooted in values, structured for today.',
      highlightsDesc: 'Over six decades of disciplined GSEB education, dedicated faculty mentorship, and community trust under Bhavnagar Kelavani Mandal.',
      facilitiesPreviewDesc: 'Spacious classrooms, science & computer labs, and open grounds supporting balanced daily growth.',
      galleryPreviewDesc: 'Selected moments from our campus, classrooms, and annual celebrations.',
      contactPreviewTitle: 'Admissions & Office Enquiry',
      contactPreviewDesc: 'Have questions about Standards 9–12 admissions or campus visits? Submit an enquiry or visit our contact page.',
      enquireModalBtn: 'QUICK ADMISSION ENQUIRY',
    },
  },

  hi: {
    navLinks: {
      home: 'मुख्य पृष्ठ',
      about: 'हमारे बारे में',
      academics: 'शैक्षणिक',
      facilities: 'सुविधाएं',
      gallery: 'गैलरी',
      achievements: 'उपलब्धियां',
      contact: 'संपर्क करें',
    },
    seo: {
      home: {
        title: 'श्री धनेशकुमार जसवंतलाल महेता हाई स्कूल | भावनगर (स्था. 1959)',
        description:
          'श्री धनेशकुमार जसवंतलाल महेता हाई स्कूल (DJMHS), भावनगर, गुजरात की आधिकारिक वेबसाइट। 1959 से भावनगर केलवणी मंडल द्वारा संचालित।',
      },
      about: {
        title: 'हमारे बारे में | श्री धनेशकुमार जसवंतलाल महेता हाई स्कूल',
        description:
          'भावनगर स्थित DJMHS हाई स्कूल (स्थापना 1959) की 65+ वर्षों की विरासत, इतिहास, दृष्टिकोण, मिशन और मूल्यों के बारे में जानें।',
      },
      academics: {
        title: 'शैक्षणिक एवं GSEB पाठ्यक्रम | DJMHS हाई स्कूल, भावनगर',
        description:
          'DJMHS में कक्षा 9 से 12 तक GSEB सामान्य एवं वाणिज्य संकाय, विषयों और छात्र मार्गदर्शन की जानकारी प्राप्त करें।',
      },
      facilities: {
        title: 'परिसर एवं सुविधाएं | DJMHS हाई स्कूल, भावनगर',
        description:
          'DJMHS हाई स्कूल के कक्षाकक्ष, पुस्तकालय, विज्ञान और कंप्यूटर प्रयोगशालाएं, खेल मैदान और सह-पाठयक्रम सुविधाएं देखें।',
      },
      gallery: {
        title: 'फोटो गैलरी | DJMHS हाई स्कूल, भावनगर',
        description:
          'DJMHS हाई स्कूल के परिसर जीवन, कक्षाओं, योग दिवस, खेल और सांस्कृतिक उत्सवों की तस्वीरें देखें।',
      },
      achievements: {
        title: 'उपलब्धियां एवं विरासत | DJMHS हाई स्कूल, भावनगर',
        description:
          '65+ वर्षों की शैक्षणिक विरासत, 100% बोर्ड परीक्षा परिणाम, 25+ राज्य और जिला पुरस्कार तथा 15,000+ पूर्व छात्र।',
      },
      contact: {
        title: 'संपर्क एवं प्रवेश पूछताछ | DJMHS हाई स्कूल, भावनगर',
        description:
          'प्लॉट नं. 50, सुभाषनगर के पास, भावनगर स्थित श्री धनेशकुमार जसवंतलाल महेता हाई स्कूल से संपर्क करें या ऑनलाइन प्रवेश पूछताछ भेजें।',
      },
      notFound: {
        title: '404 — पृष्ठ नहीं मिला | DJMHS हाई स्कूल',
        description: 'अनुरोधित पृष्ठ DJMHS हाई स्कूल की वेबसाइट पर उपलब्ध नहीं है।',
      },
    },
    breadcrumbHome: 'मुख्य पृष्ठ',
    pageHeaders: {
      about: {
        kicker: '— विरासत और उद्देश्य',
        title: 'हमारे विद्यालय के बारे में',
        subtitle:
          '1959 में भावनगर केलवणी मंडल के अंतर्गत स्थापित, छह दशकों से अधिक समय से भावनगर में जिम्मेदार नागरिकों का निर्माण।',
      },
      academics: {
        kicker: '— GSEB शैक्षणिक उत्कृष्टता',
        title: 'शैक्षणिक एवं पाठ्यक्रम',
        subtitle:
          'कक्षा 9 से 12 तक माध्यमिक एवं उच्चतर माध्यमिक शिक्षा, बोर्ड मानकों और व्यावहारिक ज्ञान का संगम।',
      },
      facilities: {
        kicker: '— परिसर अवसंरचना',
        title: 'सुविधाएं एवं छात्र जीवन',
        subtitle:
          'समग्र विकास के लिए हवादार कक्षाकक्ष, प्रयोगशालाएं, पुस्तकालय केंद्र और खेल परिसर।',
      },
      gallery: {
        kicker: '— दृश्य संग्रह',
        title: 'विद्यालय फोटो गैलरी',
        subtitle:
          'DJMHS में परिसर, कक्षाओं, सांस्कृतिक उत्सवों और खेल आयोजनों की वास्तविक झलकियां।',
      },
      achievements: {
        kicker: '— कीर्तिमान और सम्मान',
        title: 'उपलब्धियां एवं विरासत',
        subtitle:
          'बोर्ड परीक्षा में उत्कृष्ट प्रदर्शन, खेल सम्मान और पूर्व छात्रों की उपलब्धियों का गौरवशाली इतिहास।',
      },
      contact: {
        kicker: '— प्रवेश एवं कार्यालय',
        title: 'विद्यालय से संपर्क करें',
        subtitle:
          'भावनगर स्थित हमारे प्रशासनिक कार्यालय से जुड़ें या ऑनलाइन प्रवेश पूछताछ सबमिट करें।',
      },
    },
    academicsExtra: {
      subtitle:
        'हमारा पाठ्यक्रम GSEB राज्य बोर्ड की उत्कृष्टता को व्यवस्थित शैक्षणिक मार्गदर्शन, व्यावहारिक विज्ञान प्रयोगशाला प्रशिक्षण और वाणिज्य कौशल के साथ जोड़ता है।',
      streamsTag: '— शैक्षणिक संरचना',
      streamsTitle: 'उपलब्ध कक्षाएं और संकाय',
      streams: [
        {
          code: 'कक्षा 9 – 10',
          name: 'माध्यमिक विभाग (GSEB)',
          grades: 'कक्षा 9 एवं 10',
          desc: 'गणित, विज्ञान एवं प्रौद्योगिकी, सामाजिक विज्ञान, अंग्रेजी, गुजराती, हिंदी और कंप्यूटर अध्ययन की मजबूत नींव।',
        },
        {
          code: 'कक्षा 11 – 12',
          name: 'उच्चतर माध्यमिक — वाणिज्य एवं सामान्य',
          grades: 'कक्षा 11 एवं 12',
          desc: 'बहीखाता, सांख्यिकी, अर्थशास्त्र, व्यवसाय प्रशासन और भाषाओं में गहन शिक्षण।',
        },
      ],
    },
    facilitiesExtra: {
      tag: '— प्रमुख सुविधाएं',
      title: 'सार्थक शिक्षा के लिए निर्मित स्थान।',
      subtitle:
        'परिसर का प्रत्येक भाग दैनिक शिक्षण, वैज्ञानिक जिज्ञासा और शारीरिक स्वास्थ्य का समर्थन करता है।',
      activitiesSubtitle:
        'सह-पाठयक्रम गतिविधियां, टीम खेल और सांस्कृतिक कलाएं हमारे छात्र जीवन का अभिन्न अंग हैं।',
      items: [
        {
          num: '01',
          title: 'परिसर एवं शैक्षणिक भवन',
          desc: 'भावनगर में स्वच्छ, सुगम परिसर और व्यवस्थित शैक्षणिक कक्ष।',
          image: '/images/campus-1.jpg',
          badge: 'परिसर',
        },
        {
          num: '02',
          title: 'हवादार कक्षाकक्ष',
          desc: 'माध्यमिक और उच्चतर माध्यमिक शिक्षण के लिए उज्ज्वल और हवादार कक्षाएं।',
          image: '/images/DJMS-Class_room.jpeg',
          badge: 'कक्षाकक्ष',
        },
        {
          num: '03',
          title: 'विज्ञान एवं कंप्यूटर प्रयोगशालाएं',
          desc: 'GSEB पाठ्यक्रम के व्यावहारिक प्रयोगों के लिए समर्पित प्रयोगशाला सुविधाएं।',
          image: '/images/DJMS-Parents-2.jpeg',
          badge: 'प्रयोगशालाएं',
        },
        {
          num: '04',
          title: 'खेल मैदान एवं योग परिसर',
          desc: 'एथलेटिक्स, क्रिकेट, वॉलीबॉल, कबड्डी और प्रातःकालीन योग के लिए खुला मैदान।',
          image: '/images/playarea.jpg',
          badge: 'खेल और योग',
        },
      ],
    },
    galleryExtra: {
      subtitle: 'पूर्ण आकार में देखने के लिए किसी भी फोटो पर क्लिक करें।',
      archiveLabel: 'DJMHS फोटो संग्रह',
      closeLabel: 'फोटो व्यूअर बंद करें',
      items: [
        {
          id: 1,
          title: 'विद्यालय परिसर का बाहरी दृश्य',
          subtitle: 'हरे-भरे वातावरण से घिरा आधुनिक शैक्षणिक परिसर',
          alt: 'DJMHS विद्यालय परिसर भवन',
        },
        {
          id: 2,
          title: 'कक्षा में सक्रिय अध्ययन',
          subtitle: 'कक्षा और प्रातःकालीन सत्र में एकाग्र विद्यार्थी',
          alt: 'DJMHS कक्षाकक्ष में विद्यार्थी',
        },
        {
          id: 3,
          title: 'पारंपरिक लोक नृत्य एवं गरबा उत्सव',
          subtitle: 'जीवंत सांस्कृतिक विरासत और पारंपरिक वेशभूषा',
          alt: 'विद्यालय कार्यक्रम में गरबा नृत्य करते विद्यार्थी',
        },
        {
          id: 4,
          title: 'खेलकूद एवं एथलेटिक्स प्रतियोगिता',
          subtitle: 'मैदानी खेल और विद्यालयीन टूर्नामेंट',
          alt: 'खेल प्रतियोगिता में भाग लेते विद्यार्थी',
        },
        {
          id: 5,
          title: 'अभिभावक एवं शैक्षणिक संवाद',
          subtitle: 'अभिभावक-शिक्षक सहभागिता और शैक्षणिक समीक्षा',
          alt: 'अभिभावक और शिक्षक संवाद',
        },
        {
          id: 6,
          title: 'अंतर्राष्ट्रीय योग दिवस सत्र',
          subtitle: 'प्रातःकालीन योग और स्वास्थ्य अभ्यास में विद्यार्थी',
          alt: 'परिसर में योग करते विद्यार्थी',
        },
        {
          id: 7,
          title: 'परिसर क्रीड़ांगण',
          subtitle: 'बाहरी खेल और मनोरंजन क्षेत्र',
          alt: 'DJMHS खेल का मैदान',
        },
        {
          id: 8,
          title: 'वार्षिक सांस्कृतिक समारोह',
          subtitle: 'सभागार मंच पर विद्यार्थियों की प्रस्तुतियां',
          alt: 'वार्षिक समारोह में मंच प्रस्तुति',
        },
        {
          id: 9,
          title: 'विद्यालय प्रांगण',
          subtitle: 'शारीरिक शिक्षा और खेल प्रशिक्षण सत्र',
          alt: 'DJMHS विद्यालय प्रांगण',
        },
      ],
    },
    contactExtra: {
      officeHoursLabel: 'कार्यालय समय',
      officeHoursVal: 'सोमवार – शनिवार, सुबह 7:30 – दोपहर 1:30',
      modalTag: '— प्रवेश एवं सामान्य पूछताछ',
      modalSubtitle:
        'अपना विवरण दर्ज करें, हमारा प्रशासनिक कार्यालय शीघ्र ही आपसे संपर्क करेगा।',
      successTitle: 'पूछताछ सफलतापूर्वक दर्ज हो गई!',
      referenceLabel: 'संदर्भ क्रमांक:',
      validation: {
        nameRequired: 'कृपया अपना पूरा नाम दर्ज करें (कम से कम 2 अक्षर)।',
        phoneRequired: 'कृपया अपना संपर्क फ़ोन नंबर दर्ज करें।',
        phoneInvalid: 'कृपया 10 से 15 अंकों का वैध फ़ोन नंबर दर्ज करें।',
        emailInvalid: 'कृपया एक वैध ईमेल पता दर्ज करें।',
        networkError: 'अभी विद्यालय सर्वर से संपर्क नहीं हो सका। कृपया पुनः प्रयास करें या कार्यालय में कॉल करें।',
      },
    },
    notFound: {
      code: '404',
      tag: '— पृष्ठ नहीं मिला',
      title: 'यह पृष्ठ उपलब्ध नहीं है।',
      desc: 'संभवतः यह लिंक पुराना हो गया है या पता गलत टाइप हुआ है। मुख्य पृष्ठ पर लौटें या विद्यालय कार्यालय से संपर्क करें।',
      homeBtn: 'मुख्य पृष्ठ पर जाएं',
      contactBtn: 'संपर्क करें',
    },
    homePreviews: {
      readMoreAbout: 'पूरा परिचय और मिशन पढ़ें',
      exploreAcademics: 'शैक्षणिक विवरण देखें',
      exploreFacilities: 'सभी सुविधाएं देखें',
      viewFullGallery: 'पूरी गैलरी देखें',
      viewAchievements: 'सभी उपलब्धियां देखें',
      openContactPage: 'संपर्क पृष्ठ पर जाएं',
      highlightsTag: '— DJMHS की विशेषताएं',
      highlightsTitle: 'मूल्यों में निहित, वर्तमान के लिए सुदृढ़।',
      highlightsDesc: 'भावनगर केलवणी मंडल के अंतर्गत छह दशकों से अधिक का अनुशासित GSEB शिक्षण, समर्पित शिक्षक मार्गदर्शन और अभिभावक विश्वास।',
      facilitiesPreviewDesc: 'हवादार कक्षाकक्ष, विज्ञान एवं कंप्यूटर प्रयोगशालाएं, और समग्र विकास के लिए खुला परिसर।',
      galleryPreviewDesc: 'हमारे परिसर, कक्षाओं और वार्षिक उत्सवों की चुनिंदा झलकियां।',
      contactPreviewTitle: 'प्रवेश एवं कार्यालय पूछताछ',
      contactPreviewDesc: 'कक्षा 9–12 में प्रवेश या विद्यालय भ्रमण से जुड़े प्रश्नों के लिए त्वरित पूछताछ भेजें या संपर्क पृष्ठ देखें।',
      enquireModalBtn: 'त्वरित प्रवेश पूछताछ',
    },
  },

  gu: {
    navLinks: {
      home: 'મુખ્ય પૃષ્ઠ',
      about: 'અમારા વિશે',
      academics: 'શૈક્ષણિક',
      facilities: 'સુવિધાઓ',
      gallery: 'ગેલેરી',
      achievements: 'સિદ્ધિઓ',
      contact: 'સંપર્ક',
    },
    seo: {
      home: {
        title: 'શ્રી ધનેશકુમાર જસવંતલાલ મહેતા હાઇસ્કૂલ | ભાવનગર (સ્થા. ૧૯૫૯)',
        description:
          'શ્રી ધનેશકુમાર જસવંતલાલ મહેતા હાઇસ્કૂલ (DJMHS), ભાવનગર, ગુજરાતની સત્તાવાર વેબસાઇટ. ૧૯૫૯ થી ભાવનગર કેળવણી મંડળ દ્વારા સંચાલિત.',
      },
      about: {
        title: 'અમારા વિશે | શ્રી ધનેશકુમાર જસવંતલાલ મહેતા હાઇસ્કૂલ',
        description:
          'ભાવનગર સ્થિત DJMHS હાઇસ્કૂલ (સ્થાપના ૧૯૫૯) ની ૬૫+ વર્ષની વિરાસત, ઇતિહાસ, દ્રષ્ટિ, મિશન અને મૂલ્યો વિશે જાણો.',
      },
      academics: {
        title: 'શૈક્ષણિક અને GSEB અભ્યાસક્રમ | DJMHS હાઇસ્કૂલ, ભાવનગર',
        description:
          'DJMHS ખાતે ધોરણ ૯ થી ૧૨ GSEB સામાન્ય અને કોમર્સ પ્રવાહ, વિષયો અને વિદ્યાર્થી માર્ગદર્શનની માહિતી મેળવો.',
      },
      facilities: {
        title: 'કેમ્પસ અને સુવિધાઓ | DJMHS હાઇસ્કૂલ, ભાવનગર',
        description:
          'DJMHS હાઇસ્કૂલના વર્ગખંડો, પુસ્તકાલય, વિજ્ઞાન અને કમ્પ્યુટર પ્રયોગશાળાઓ, રમતગમત મેદાન અને પ્રવૃત્તિઓ જુઓ.',
      },
      gallery: {
        title: 'ફોટો ગેલેરી | DJMHS હાઇસ્કૂલ, ભાવનગર',
        description:
          'DJMHS હાઇસ્કૂલના કેમ્પસ જીવન, વર્ગખંડો, યોગ દિવસ, રમતગમત અને સાંસ્કૃતિક ઉત્સવોની તસવીરો જુઓ.',
      },
      achievements: {
        title: 'સિદ્ધિઓ અને વિરાસત | DJMHS હાઇસ્કૂલ, ભાવનગર',
        description:
          '૬૫+ વર્ષની શૈક્ષણિક વિરાસત, ૧૦૦% બોર્ડ પરીક્ષા પરિણામ, ૨૫+ રાજ્ય અને જિલ્લા પુરસ્કારો તથા ૧૫,૦૦૦+ ભૂતપૂર્વ વિદ્યાર્થીઓ.',
      },
      contact: {
        title: 'સંપર્ક અને પ્રવેશ પૂછપરછ | DJMHS હાઇસ્કૂલ, ભાવનગર',
        description:
          'પ્લોટ નં. ૫૦, સુભાષનગર પાસે, ભાવનગર સ્થિત શ્રી ધનેશકુમાર જસવંતલાલ મહેતા હાઇસ્કૂલનો સંપર્ક કરો અથવા ઓનલાઇન પ્રવેશ પૂછપરછ મોકલો.',
      },
      notFound: {
        title: '૪૦૪ — પૃષ્ઠ મળ્યું નથી | DJMHS હાઇસ્કૂલ',
        description: 'તમે શોધી રહેલું પૃષ્ઠ DJMHS હાઇસ્કૂલની વેબસાઇટ પર ઉપલબ્ધ નથી.',
      },
    },
    breadcrumbHome: 'મુખ્ય પૃષ્ઠ',
    pageHeaders: {
      about: {
        kicker: '— વારસો અને ઉદ્દેશ્ય',
        title: 'અમારી શાળા વિશે',
        subtitle:
          '૧૯૫૯ માં ભાવનગર કેળવણી મંડળ હેઠળ સ્થાપિત, છ દાયકાથી વધુ સમયથી ભાવનગરમાં જવાબદાર નાગરિકોનું ઘડતર.',
      },
      academics: {
        kicker: '— GSEB શૈક્ષણિક શ્રેષ્ઠતા',
        title: 'શૈક્ષણિક અને અભ્યાસક્રમ',
        subtitle:
          'ધોરણ ૯ થી ૧૨ માં માધ્યમિક અને ઉચ્ચતર માધ્યમિક શિક્ષણ, બોર્ડ ધોરણો અને વ્યવહારુ જ્ઞાનનો સમન્વય.',
      },
      facilities: {
        kicker: '— કેમ્પસ માળખું',
        title: 'સુવિધાઓ અને વિદ્યાર્થી જીવન',
        subtitle:
          'સર્વાંગી વિકાસ માટે હવા-ઉજાસવાળા વર્ગખંડો, પ્રયોગશાળાઓ, પુસ્તકાલય અને રમતગમતનું મેદાન.',
      },
      gallery: {
        kicker: '— દ્રશ્ય સંગ્રહ',
        title: 'શાળા ફોટો ગેલેરી',
        subtitle:
          'DJMHS ના કેમ્પસ, વર્ગખંડો, સાંસ્કૃતિક ઉત્સવો અને રમતગમતની વાસ્તવિક ઝલક.',
      },
      achievements: {
        kicker: '— સિદ્ધિઓ અને સન્માન',
        title: 'સિદ્ધિઓ અને વિરાસત',
        subtitle:
          'બોર્ડ પરીક્ષામાં ઉત્કૃષ્ટ પરિણામ, રમતગમત સન્માન અને ભૂતપૂર્વ વિદ્યાર્થીઓની ગૌરવપૂર્ણ પરંપરા.',
      },
      contact: {
        kicker: '— પ્રવેશ અને કાર્યાલય',
        title: 'શાળાનો સંપર્ક કરો',
        subtitle:
          'ભાવનગર સ્થિત અમારી વહીવટી કચેરીનો સંપર્ક કરો અથવા ઓનલાઇન પ્રવેશ પૂછપરછ મોકલો.',
      },
    },
    academicsExtra: {
      subtitle:
        'અમારો અભ્યાસક્રમ GSEB રાજ્ય બોર્ડની શ્રેષ્ઠતાને સુવ્યવસ્થિત શૈક્ષણિક માર્ગદર્શન, વિજ્ઞાન પ્રયોગશાળા તાલીમ અને કોમર્સ કૌશલ્યો સાથે જોડે છે.',
      streamsTag: '— શૈક્ષણિક માળખું',
      streamsTitle: 'ઉપલબ્ધ ધોરણ અને પ્રવાહ',
      streams: [
        {
          code: 'ધોરણ ૯ – ૧૦',
          name: 'માધ્યમિક વિભાગ (GSEB)',
          grades: 'ધોરણ ૯ અને ૧૦',
          desc: 'ગણિત, વિજ્ઞાન અને ટેકનોલોજી, સામાજિક વિજ્ઞાન, અંગ્રેજી, ગુજરાતી, હિન્દી અને કમ્પ્યુટરનો મજબૂત પાયો.',
        },
        {
          code: 'ધોરણ ૧૧ – ૧૨',
          name: 'ઉચ્ચતર માધ્યમિક — કોમર્સ અને સામાન્ય',
          grades: 'ધોરણ ૧૧ અને ૧૨',
          desc: 'નામાનાં મૂળતત્ત્વો, આંકડાશાસ્ત્ર, અર્થશાસ્ત્ર, વાણિજ્ય વ્યવસ્થા અને ભાષાઓનું સઘન શિક્ષણ.',
        },
      ],
    },
    facilitiesExtra: {
      tag: '— મુખ્ય સુવિધાઓ',
      title: 'સાર્થક શિક્ષણ માટે નિર્મિત સ્થળો.',
      subtitle:
        'કેમ્પસનો દરેક વિભાગ દૈનિક શિક્ષણ, વૈજ્ઞાનિક જિજ્ઞાસા અને શારીરિક સુખાકારીને સમર્થન આપે છે.',
      activitiesSubtitle:
        'સહ-અભ્યાસિક પ્રવૃત્તિઓ, રમતગમત અને સાંસ્કૃતિક કલાઓ અમારા વિદ્યાર્થી જીવનનો અભિન્ન ભાગ છે.',
      items: [
        {
          num: '૦૧',
          title: 'કેમ્પસ અને શૈક્ષણિક વિભાગો',
          desc: 'ભાવનગરમાં સ્વચ્છ, સુલભ કેમ્પસ અને વિશાળ શૈક્ષણિક વિભાગો.',
          image: '/images/campus-1.jpg',
          badge: 'કેમ્પસ',
        },
        {
          num: '૦૨',
          title: 'હવા-ઉજાસવાળા વર્ગખંડો',
          desc: 'માધ્યમિક અને ઉચ્ચતર માધ્યમિક શિક્ષણ માટે સુસજ્જ વર્ગખંડો.',
          image: '/images/DJMS-Class_room.jpeg',
          badge: 'વર્ગખંડો',
        },
        {
          num: '૦૩',
          title: 'વિજ્ઞાન અને કમ્પ્યુટર પ્રયોગશાળાઓ',
          desc: 'GSEB અભ્યાસક્રમના પ્રાયોગિક શિક્ષણ માટે સમર્પિત પ્રયોગશાળાઓ.',
          image: '/images/DJMS-Parents-2.jpeg',
          badge: 'પ્રયોગશાળાઓ',
        },
        {
          num: '૦૪',
          title: 'રમતગમતનું મેદાન અને યોગ',
          desc: 'એથ્લેટિક્સ, ક્રિકેટ, વોલીબોલ, કબડ્ડી અને સવારના યોગ માટે વિશાળ મેદાન.',
          image: '/images/playarea.jpg',
          badge: 'રમતગમત અને યોગ',
        },
      ],
    },
    galleryExtra: {
      subtitle: 'પૂર્ણ કદમાં જોવા માટે કોઈપણ ફોટો પર ક્લિક કરો.',
      archiveLabel: 'DJMHS ફોટો સંગ્રહ',
      closeLabel: 'ફોટો વ્યૂઅર બંધ કરો',
      items: [
        {
          id: 1,
          title: 'શાળા કેમ્પસનું બાહ્ય દ્રશ્ય',
          subtitle: 'લીલાછમ વાતાવરણથી ઘેરાયેલ આધુનિક શૈક્ષણિક સંકુલ',
          alt: 'DJMHS શાળા કેમ્પસ ભવન',
        },
        {
          id: 2,
          title: 'વર્ગખંડમાં સક્રિય શિક્ષણ',
          subtitle: 'વર્ગખંડમાં ધ્યાનપૂર્વક અભ્યાસ કરતા વિદ્યાર્થીઓ',
          alt: 'DJMHS વર્ગખંડમાં વિદ્યાર્થીઓ',
        },
        {
          id: 3,
          title: 'પરંપરાગત લોકનૃત્ય અને ગરબા મહોત્સવ',
          subtitle: 'જીવંત સાંસ્કૃતિક વારસો અને પરંપરાગત પોશાક',
          alt: 'શાળા ઉત્સવમાં ગરબા રમતા વિદ્યાર્થીઓ',
        },
        {
          id: 4,
          title: 'રમતગમત અને એથ્લેટિક્સ સ્પર્ધા',
          subtitle: 'મેદાની રમતો અને શાળાકીય ટુર્નામેન્ટ',
          alt: 'રમતગમત સ્પર્ધામાં ભાગ લેતા વિદ્યાર્થીઓ',
        },
        {
          id: 5,
          title: 'વાલી અને શૈક્ષણિક સંવાદ',
          subtitle: 'વાલી-શિક્ષક સહભાગિતા અને શૈક્ષણિક સમીક્ષા',
          alt: 'વાલીઓ અને શિક્ષકોનો સંવાદ',
        },
        {
          id: 6,
          title: 'આંતરરાષ્ટ્રીય યોગ દિવસ સત્ર',
          subtitle: 'સવારના યોગ અને સ્વાસ્થ્ય સત્રમાં વિદ્યાર્થીઓ',
          alt: 'કેમ્પસમાં યોગ કરતા વિદ્યાર્થીઓ',
        },
        {
          id: 7,
          title: 'કેમ્પસ રમતગમત વિસ્તાર',
          subtitle: 'આઉટડોર રમતગમત અને મનોરંજન વિસ્તાર',
          alt: 'DJMHS રમતગમત વિસ્તાર',
        },
        {
          id: 8,
          title: 'વાર્ષિક સાંસ્કૃતિક સમારોહ',
          subtitle: 'સભાગૃહના મંચ પર વિદ્યાર્થીઓની રજૂઆતો',
          alt: 'વાર્ષિક સમારોહમાં મંચ રજૂઆત',
        },
        {
          id: 9,
          title: 'શાળા પ્રાંગણ',
          subtitle: 'શારીરિક શિક્ષણ અને રમત તાલીમ સત્ર',
          alt: 'DJMHS શાળા પ્રાંગણ',
        },
      ],
    },
    contactExtra: {
      officeHoursLabel: 'કાર્યાલય સમય',
      officeHoursVal: 'સોમવાર – શનિવાર, સવારે ૭:૩૦ – બપોરે ૧:૩૦',
      modalTag: '— પ્રવેશ અને સામાન્ય પૂછપરછ',
      modalSubtitle:
        'તમારી વિગતો સબમિટ કરો, અમારી વહીવટી કચેરી ટૂંક સમયમાં તમારો સંપર્ક કરશે.',
      successTitle: 'પૂછપરછ સફળતાપૂર્વક મોકલાઈ ગઈ!',
      referenceLabel: 'સંદર્ભ નંબર:',
      validation: {
        nameRequired: 'કૃપા કરીને તમારું પૂરું નામ દાખલ કરો (ઓછામાં ઓછા ૨ અક્ષર).',
        phoneRequired: 'કૃપા કરીને તમારો સંપર્ક ફોન નંબર દાખલ કરો.',
        phoneInvalid: 'કૃપા કરીને ૧૦ થી ૧૫ અંકનો માન્ય ફોન નંબર દાખલ કરો.',
        emailInvalid: 'કૃપા કરીને માન્ય ઇમેઇલ સરનામું દાખલ કરો.',
        networkError: 'અત્યારે શાળાના સર્વર સાથે સંપર્ક થઈ શક્યો નથી. કૃપા કરીને ફરી પ્રયાસ કરો અથવા કચેરીમાં ફોન કરો.',
      },
    },
    notFound: {
      code: '૪૦૪',
      tag: '— પૃષ્ઠ મળ્યું નથી',
      title: 'આ પૃષ્ઠ ઉપલબ્ધ નથી.',
      desc: 'તમે ખોલેલી લિંક જૂની હોઈ શકે છે અથવા સરનામું ખોટું લખાયેલું હોઈ શકે છે. મુખ્ય પૃષ્ઠ પર પાછા જાઓ અથવા શાળાનો સંપર્ક કરો.',
      homeBtn: 'મુખ્ય પૃષ્ઠ પર જાઓ',
      contactBtn: 'સંપર્ક કરો',
    },
    homePreviews: {
      readMoreAbout: 'સંપૂર્ણ ઇતિહાસ અને મિશન વાંચો',
      exploreAcademics: 'શૈક્ષણિક વિગતો જુઓ',
      exploreFacilities: 'બધી સુવિધાઓ જુઓ',
      viewFullGallery: 'સંપૂર્ણ ગેલેરી જુઓ',
      viewAchievements: 'બધી સિદ્ધિઓ જુઓ',
      openContactPage: 'સંપર્ક પૃષ્ઠ પર જાઓ',
      highlightsTag: '— DJMHS ની વિશેષતાઓ',
      highlightsTitle: 'મૂલ્યોમાં મૂળ, આજના સમય માટે સજ્જ.',
      highlightsDesc: 'ભાવનગર કેળવણી મંડળ હેઠળ છ દાયકાથી વધુનું શિસ્તબદ્ધ GSEB શિક્ષણ, સમર્પિત શિક્ષક માર્ગદર્શન અને સમાજનો વિશ્વાસ.',
      facilitiesPreviewDesc: 'હવા-ઉજાસવાળા વર્ગખંડો, વિજ્ઞાન અને કમ્પ્યુટર પ્રયોગશાળાઓ તેમજ સર્વાંગી વિકાસ માટે વિશાળ કેમ્પસ.',
      galleryPreviewDesc: 'અમારા કેમ્પસ, વર્ગખંડો અને વાર્ષિક ઉત્સવોની પસંદગીની તસવીરો.',
      contactPreviewTitle: 'પ્રવેશ અને કાર્યાલય પૂછપરછ',
      contactPreviewDesc: 'ધોરણ ૯–૧૨ પ્રવેશ અથવા શાળા મુલાકાત અંગે પ્રશ્નો માટે પૂછપરછ મોકલો અથવા સંપર્ક પૃષ્ઠની મુલાકાત લો.',
      enquireModalBtn: 'ત્વરિત પ્રવેશ પૂછપરછ',
    },
  },
};
