import type { TranslationSchema } from './types';

export const en: TranslationSchema = {
  common: {
    brandName: 'TAX SAHAY',
    projectSubtitle: 'House Tax Collection Through Digital Media',
    officialPortalLabel: 'bbmptax.karnataka.gov.in',
    skipToContent: 'Skip to main content',
    loading: 'Loading...',
    close: 'Close',
    backToHome: 'Back to Homepage',
    optional: 'Optional',
    required: 'Required',
    openMenu: 'Open navigation menu',
    closeMenu: 'Close navigation menu',
    firebaseMissingNoticeTitle: 'Database Not Connected',
    firebaseMissingNoticeBody:
      'Firebase configuration is currently missing. You can browse all educational guides, but survey and feedback submissions require a live Firebase connection.',
    languageLabel: 'Language',
    wardLabel: 'Ward or Locality',
    wardPlaceholder: 'e.g., Soladevanahalli, Malleshwaram, Yelahanka',
    submitting: 'Submitting...',
    errorGeneric: 'Unable to submit right now. Please check your connection and try again.',
    errorNotConfigured:
      'Database is not configured yet. Your response was not saved. Please try again later.',
    errorPermission:
      'Submission could not be accepted due to database security rules. Please contact the project team.',
    errorOffline:
      'You appear to be offline or the server is unreachable. Your response was not saved. Please retry once connected.',
  },
  nav: {
    home: 'Home',
    guide: 'Tax Guide',
    beforeSurvey: 'Before Survey',
    afterSurvey: 'After Survey',
    feedback: 'Feedback',
    poster: 'QR & Poster',
    admin: 'Admin',
  },
  disclaimer: {
    bannerShort: 'Independent Academic Awareness Platform — Not an Official Government Website',
    bannerDetail:
      'TAX SAHAY does not collect tax payments, store financial details, or represent BBMP. Always verify current rates and pay only on the official portal: bbmptax.karnataka.gov.in.',
    officialSiteBadge: 'Official Government Portal',
  },
  footer: {
    description:
      'A student-led community awareness platform helping Bengaluru residents understand house property tax and navigate safely to the official BBMP portal.',
    institution: 'Acharya Institute of Technology',
    department: 'Department of Electronics and Communication Engineering (ECE)',
    academicYear: 'Academic Year 2026–2027',
    course: 'Community Project – Phase 1',
    guideLabel: 'Project Guide',
    guideName: 'Dr. Jayalaxmi H',
    teamLabel: 'Project Team',
    teamValue: '4-Member Student Team',
    quickLinksHeading: 'Resident Resources',
    officialHeading: 'Official Portal Only',
    officialNote:
      'TAX SAHAY never processes payments. Always verify official rates, rebates, and deadlines directly on the Government of Karnataka BBMP portal.',
    openOfficialBtn: 'Visit Official BBMP Portal',
    disclaimerLine:
      'Disclaimer: Independent educational initiative. Not affiliated with or endorsed by BBMP or the Government of Karnataka.',
    adminLoginLink: 'Administrator Login',
    copyright: '© 2026 TAX SAHAY · Acharya Institute of Technology (ECE)',
  },
  home: {
    kicker: 'Bengaluru Community Awareness Initiative',
    heroTitle: 'Understand house tax clearly. Pay safely on the official portal.',
    heroSubtitle:
      'A simple, free guide in English, Hindi, and Kannada to help homeowners understand property tax basics, prepare the right details, and reach the official BBMP website without confusion or login barriers.',
    heroPrimaryCta: 'Start House-Tax Guide',
    heroSecondaryCta: 'Take Before-Awareness Survey',
    heroImageAlt: 'Sunlit tree-lined residential neighborhood in Bengaluru with modern homes',
    journeyHeading: 'How this awareness journey works',
    journeySubtitle: 'Follow four simple steps designed for every smartphone or computer user.',
    steps: {
      step1Title: '1. Choose Language',
      step1Desc: 'Read comfortably in English, Hindi, or Kannada at any time.',
      step2Title: '2. Before Survey',
      step2Desc: 'Share what you currently know about house tax in under two minutes.',
      step3Title: '3. Guide & BBMP Link',
      step3Desc: 'Learn the process and safely open bbmptax.karnataka.gov.in directly.',
      step4Title: '4. After Survey & Feedback',
      step4Desc: 'Help us measure awareness improvement and share your suggestions.',
    },
    actionsHeading: 'Resident tools & surveys',
    actionsSubtitle: 'Every resource is free to use and requires no resident login or registration.',
    cards: {
      guideTitle: 'House-Tax Guide',
      guideDesc: 'Plain-language guide on property tax, document readiness, safety tips, and FAQs.',
      guideCta: 'Read Guide',
      beforeTitle: 'Before-Awareness Survey',
      beforeDesc: 'Record baseline awareness before reading the educational guide.',
      beforeCta: 'Start Before Survey',
      afterTitle: 'After-Awareness Survey',
      afterDesc: 'Share how clearly you understand the process after reading the guide.',
      afterCta: 'Start After Survey',
      portalTitle: 'Official BBMP Portal',
      portalDesc: 'Navigate safely outside TAX SAHAY to bbmptax.karnataka.gov.in in a new tab.',
      portalCta: 'Open Official Portal',
      feedbackTitle: 'Share Feedback',
      feedbackDesc: 'Rate clarity, ease of use, and local-language quality to help us improve.',
      feedbackCta: 'Give Feedback',
      posterTitle: 'QR Code & Poster Studio',
      posterDesc: 'Generate live scannable QR codes and printable trilingual awareness posters.',
      posterCta: 'Open Poster Studio',
    },
    trustStrip: {
      noLoginTitle: 'Zero Resident Login',
      noLoginDesc: 'No account, phone OTP, or email required to read guides or submit surveys.',
      noPaymentTitle: 'No Payments Collected',
      noPaymentDesc: 'We never ask for UPI, cards, net banking, or personal bank details.',
      threeLangTitle: 'Three Local Languages',
      threeLangDesc: 'Every guide, survey question, modal, and poster works in EN, हिंदी, and ಕನ್ನಡ.',
    },
  },
  guide: {
    kicker: 'Resident Educational Guide',
    pageTitle: 'Bengaluru House-Tax Guide',
    pageSubtitle:
      'Learn the general process of checking and paying property tax online, what details to keep handy, and how to stay safe from unofficial websites.',
    imageAlt: 'Organized wooden desk with a smartphone, notebook, key, and home plan',
    module1: {
      title: '1. What is house / property tax and why it matters',
      intro:
        'House or property tax is an annual municipal contribution paid by property owners to their local civic body. In Bengaluru, property tax supports essential everyday neighborhood services.',
      points: [
        'Maintenance of local roads, footpaths, and streetlights.',
        'Regular garbage collection, sanitation, and stormwater drainage.',
        'Civic parks, community facilities, and public infrastructure upkeep.',
        'Maintaining up-to-date property records in your own name.',
      ],
    },
    module2: {
      title: '2. What to keep ready before visiting the official portal',
      intro:
        'Having your basic property details written down saves time when you open the official BBMP website:',
      items: [
        'Your Property Identification Number (PID) or SAS Application Number from an earlier record.',
        'Registered owner name as shown on your property document.',
        'A previous property tax receipt or acknowledgment (if you have paid before).',
        'A mobile phone or email handy in case the official portal asks for confirmation.',
      ],
      note: 'Important: Exact required fields, documents, applicable tax rates, rebates, and deadlines may change by government circular. Always verify current details directly on the official BBMP portal.',
    },
    module3: {
      title: '3. General steps to use the official BBMP portal',
      intro:
        'TAX SAHAY guides you through the typical flow so you know what to expect once you leave this site:',
      steps: [
        {
          title: 'Open the official government address',
          detail: 'Always check that your browser shows https://bbmptax.karnataka.gov.in before entering any property detail.',
        },
        {
          title: 'Enter your property identifier',
          detail: 'Follow the on-screen prompt to look up your property using your SAS Application Number, PID, or other accepted identifier.',
        },
        {
          title: 'Verify owner and property details',
          detail: 'Carefully read the owner name, address, and usage details displayed on the official portal before proceeding.',
        },
        {
          title: 'Review official calculation and pay only there',
          detail: 'Check the current tax figures, any eligible rebate, and payment options shown by the official portal itself. Complete payment strictly on the government website.',
        },
        {
          title: 'Save your official receipt',
          detail: 'Download or print the payment receipt and acknowledgment number for your personal records.',
        },
      ],
    },
    module4: {
      title: '4. Safety and scam-awareness tips',
      intro: 'Protect yourself and your family whenever dealing with online civic services:',
      tips: [
        'Always verify the website ends in .gov.in before entering details or making a payment.',
        'Never pay house tax through awareness websites, social-media links, or unknown QR codes.',
        'Do not share OTPs, ATM PINs, UPI PINs, or banking passwords with anyone offering help.',
        'Check official BBMP announcements or the portal directly for current deadlines and rebate rules.',
      ],
    },
    faq: {
      title: 'Frequently Asked Questions',
      subtitle: 'Quick answers to common doubts raised by Bengaluru homeowners.',
      items: [
        {
          question: 'Can I pay my house tax on TAX SAHAY?',
          answer:
            'No. TAX SAHAY is strictly an educational awareness project created by students at Acharya Institute of Technology (ECE). It does not collect money or store banking details. Use only bbmptax.karnataka.gov.in for payments.',
        },
        {
          question: 'Does this guide show official tax rates or rebate percentages?',
          answer:
            'No. Tax rates, rebate eligibility, penalty rules, and due dates can change based on official government notifications. Please check the official BBMP portal for the latest confirmed figures.',
        },
        {
          question: 'Do I need to create an account or log in to use TAX SAHAY?',
          answer:
            'No. Residents can read all guides, take surveys, give feedback, and download posters without signing up or logging in.',
        },
        {
          question: 'What if I cannot find my old PID or SAS Application Number?',
          answer:
            'Check previous paper tax receipts, property papers, or visit your nearest local ward office or official BBMP helpdesk for assistance in retrieving your identifier.',
        },
        {
          question: 'Why are there two separate surveys — Before and After?',
          answer:
            'As part of our community project study, the Before-Awareness Survey captures baseline understanding and the After-Awareness Survey measures how clearly the guide helped residents.',
        },
        {
          question: 'Can I share this guide with family members in Hindi or Kannada?',
          answer:
            'Yes. Use the language selector at the top of the screen anytime to switch the entire app and printable awareness posters between English, Hindi, and Kannada.',
        },
      ],
    },
    portalCard: {
      badge: 'External Government Website',
      title: 'Ready to visit the Official BBMP Property Tax Portal?',
      description:
        'You will be shown a quick confirmation notice before opening the official Government of Karnataka portal in a new tab.',
      urlLabel: 'Official address',
      button: 'Open Official BBMP Portal',
      verifyNote: 'Always verify current rates, rebates, and deadlines directly on the official portal.',
    },
    nextCta: {
      title: 'Finished reading the guide?',
      subtitle: 'Help our community awareness study by completing the short After-Awareness Survey.',
      button: 'Take After-Awareness Survey',
    },
  },
  modal: {
    title: 'Leaving TAX SAHAY for Official Portal',
    notice: 'External Navigation Notice',
    body1:
      'You are about to open the official Government of Karnataka BBMP Property Tax Portal in a new browser tab.',
    body2:
      'TAX SAHAY is an independent educational website. It does not process payments, verify personal tax dues, or receive any payment details from the official portal.',
    destinationLabel: 'Destination URL',
    stayBtn: 'Stay on TAX SAHAY',
    proceedBtn: 'Open Official BBMP Portal',
  },
  surveyCommon: {
    progressLabel: 'Progress',
    answeredCount: 'answered',
    requiredError: 'Please select an answer for this question.',
    validationSummary: 'Please answer all required questions highlighted below.',
    alreadySubmittedTitle: 'Response already recorded in this session',
    alreadySubmittedBody:
      'Thank you for participating. If you are helping another resident on this shared device during a community visit, you can start a fresh response below.',
    submitAnotherBtn: 'Submit another resident response',
    scaleLabels: {
      low: '1 · Not confident',
      high: '5 · Very confident',
    },
  },
  beforeSurvey: {
    kicker: 'Part 1 · Baseline Assessment',
    title: 'Before-Awareness Survey',
    subtitle:
      'Please answer honestly based on what you know right now, before reading the TAX SAHAY guide. This takes about 2 minutes and requires no login.',
    submitBtn: 'Submit Before-Awareness Survey',
    successTitle: 'Before-Awareness Survey Saved',
    successBody:
      'Thank you! Your baseline response has been securely recorded. Next, please read our plain-language House-Tax Guide.',
    nextStepBtn: 'Continue to House-Tax Guide',
    questions: {
      knowsHouseTax: {
        prompt: '1. Do you know what house / property tax is used for in Bengaluru?',
        options: {
          yes: 'Yes, clearly',
          somewhat: 'Somewhat',
          no: 'No, not really',
        },
      },
      knowsOfficialPortal: {
        prompt: '2. Before today, did you know the official BBMP property tax portal (bbmptax.karnataka.gov.in)?',
        options: {
          yes: 'Yes',
          no: 'No',
        },
      },
      paidOnlineBefore: {
        prompt: '3. Have you ever paid house tax online through an official government portal?',
        options: {
          yes: 'Yes',
          no: 'No',
          not_applicable: 'Not applicable / Managed by family',
        },
      },
      confidenceLevel: {
        prompt: '4. How confident do you feel right now about using the online property tax portal on your own?',
      },
      knowsRequiredDocuments: {
        prompt: '5. Do you know what basic property details (such as PID or SAS number) to keep ready?',
        options: {
          yes: 'Yes',
          somewhat: 'Somewhat',
          no: 'No',
        },
      },
      primaryChallenge: {
        prompt: '6. What is your biggest challenge with digital property tax awareness or online payment?',
        options: {
          lack_of_awareness: 'Lack of clear information about the process',
          language_barrier: 'Language difficulty (need Hindi or Kannada)',
          portal_complexity: 'Finding the portal steps confusing',
          trust_concerns: 'Worry about scams or unofficial links',
          none: 'No major challenge',
        },
      },
    },
  },
  afterSurvey: {
    kicker: 'Part 2 · Post-Guidance Assessment',
    title: 'After-Awareness Survey',
    subtitle:
      'Please share your understanding after reading the House-Tax Guide or exploring the official BBMP link. Responses are stored separately from the Before Survey.',
    submitBtn: 'Submit After-Awareness Survey',
    successTitle: 'After-Awareness Survey Saved',
    successBody:
      'Thank you! Your post-guidance response has been recorded separately. We would love to hear your brief feedback next.',
    nextStepBtn: 'Continue to Feedback Form',
    questions: {
      understandsHouseTaxNow: {
        prompt: '1. After reading the guide, do you now understand the purpose and basics of house tax?',
        options: {
          yes: 'Yes, clearly',
          somewhat: 'Somewhat',
          no: 'No, still unclear',
        },
      },
      knowsOfficialPortalNow: {
        prompt: '2. Do you now know the correct official BBMP property tax website address?',
        options: {
          yes: 'Yes',
          no: 'No',
        },
      },
      willUseOfficialPortal: {
        prompt: '3. Will you use the official BBMP portal (bbmptax.karnataka.gov.in) to check or pay property tax?',
        options: {
          yes: 'Yes, definitely',
          maybe: 'Maybe / With family help',
          no: 'No, I prefer offline help',
        },
      },
      confidenceLevelAfter: {
        prompt: '4. How confident do you feel NOW about safely locating and navigating the official portal?',
      },
      knowsRequiredDocumentsNow: {
        prompt: '5. Do you now know what property details to keep ready before opening the portal?',
        options: {
          yes: 'Yes',
          somewhat: 'Somewhat',
          no: 'No',
        },
      },
      mostHelpfulFeature: {
        prompt: '6. Which part of TAX SAHAY was most helpful to you?',
        options: {
          tax_guide: 'Step-by-step House-Tax Guide & FAQs',
          local_language: 'Simple English, Hindi, and Kannada options',
          bbmp_redirect: 'Safe verified link to the official BBMP portal',
          qr_poster: 'QR code and printable awareness poster',
        },
      },
    },
  },
  feedback: {
    kicker: 'Community Input',
    title: 'Share Your Feedback',
    subtitle: 'Tell us how easy TAX SAHAY was to understand and how we can make it even clearer for Bengaluru residents.',
    nameLabel: 'Your Name',
    namePlaceholder: 'Optional — leave blank if you prefer',
    overallRatingLabel: 'Overall Experience Rating',
    easeLabel: 'How easy was it to understand the information?',
    easeOptions: {
      very_easy: 'Very easy',
      easy: 'Easy',
      neutral: 'Neutral',
      difficult: 'Difficult',
    },
    languageClarityLabel: 'Clarity of Language & Translations',
    suggestionsLabel: 'Suggestions or Comments',
    suggestionsPlaceholder: 'Share what you liked or what we should explain better...',
    suggestionsError: 'Please enter at least 5 characters (up to 1000 characters).',
    ratingRequiredError: 'Please select a star rating from 1 to 5.',
    easeRequiredError: 'Please choose an ease-of-understanding option.',
    charCountSuffix: 'characters',
    submitBtn: 'Submit Feedback',
    successTitle: 'Feedback Received',
    successBody: 'Thank you for helping our student team improve TAX SAHAY for the community.',
    backToGuideBtn: 'Return to House-Tax Guide',
  },
  tools: {
    kicker: 'Community Outreach Materials',
    title: 'QR Code & Awareness Poster Studio',
    subtitle:
      'Generate a scannable QR code and a print-ready awareness poster in your selected language to share on notice boards, apartments, and community drives.',
    tabQr: 'Live QR Generator',
    tabPoster: 'Printable Poster Studio',
    urlLabel: 'Website URL encoded in QR code',
    urlHint: 'Paste your final published HTTPS URL before printing posters for public distribution.',
    urlInvalid: 'Please enter a valid http:// or https:// website URL.',
    resetUrlBtn: 'Reset to Current Site URL',
    localPreviewWarningTitle: 'Temporary / Local URL Detected',
    localPreviewWarningBody:
      'This URL may only work inside this preview or on your computer. Before printing posters for residents, replace it with your final deployed public HTTPS link.',
    qrCardTitle: 'Scannable QR Code',
    qrCardDesc: 'High error-correction QR code (Level H) suitable for print flyers and smartphone camera scans.',
    downloadQrBtn: 'Download QR Code (PNG)',
    qrAlt: 'QR code linking to TAX SAHAY website',
    posterCardTitle: 'Awareness Poster Preview',
    posterCardDesc: 'Print-ready 3:4 vertical poster (1200 × 1600 px) rendered in the active website language.',
    posterLanguageHint: 'Switch the language selector in the top bar (EN / हिंदी / ಕನ್ನಡ) to regenerate this poster.',
    downloadPosterBtn: 'Download Poster (PNG)',
    printPosterBtn: 'Print Poster',
    poster: {
      badge: 'COMMUNITY AWARENESS · NOT AN OFFICIAL GOVT SITE',
      headline: 'Know Your House Tax. Pay Only On The Official Portal.',
      subheadline: 'Free step-by-step property tax guidance in English, Hindi & Kannada',
      step1: '1. Scan the QR code to read the simple guide',
      step2: '2. Complete the short Before & After awareness surveys',
      step3: '3. Visit bbmptax.karnataka.gov.in directly for payments',
      scanLabel: 'Scan with your phone camera',
      disclaimer:
        'TAX SAHAY does NOT collect payments. Always verify official tax rates, rebates, and deadlines on bbmptax.karnataka.gov.in.',
      attribution: 'Acharya Institute of Technology · Dept. of ECE · 2026–2027',
    },
  },
  admin: {
    loginTitle: 'Administrator Login',
    loginSubtitle:
      'Restricted strictly to the project owner account. Sign in with Google to view live analytics and export survey records.',
    ownerOnlyBadge: 'Owner Access Only',
    googleSignInBtn: 'Sign in with Google',
    signingIn: 'Opening Google Sign-In...',
    verifyingAccess: 'Verifying owner access...',
    noSignupNotice:
      'Access is enforced by Firebase server-side security rules. Public sign-up and unauthorized accounts are permanently blocked.',
    ownerProtectionNote:
      'Only the verified project owner account can unlock this portal or read Cloud Firestore records.',
    errors: {
      notConfigured:
        'Firebase is not configured yet. Connect Firebase to enable administrator sign-in.',
      notAuthorized:
        'Access denied. Only the authorized project owner account is allowed to access the administrator portal. You have been signed out automatically.',
      popupClosed: 'Sign-in window was closed before completing. Please try again.',
      popupBlocked:
        'Sign-in popup was blocked by your browser. Please allow popups for this site and try again.',
      unauthorizedDomain:
        'This domain is not yet authorized in Firebase Console → Authentication → Settings → Authorized domains.',
      networkError: 'Network error. Please check your internet connection and retry.',
      operationNotAllowed:
        'Google Sign-In is not enabled in Firebase Console. Enable it under Authentication → Sign-in method → Google.',
      tooManyRequests: 'Too many sign-in attempts. Please wait a moment and try again.',
      generic: 'Unable to complete sign-in right now. Please try again.',
    },
    dashboardTitle: 'TAX SAHAY Admin Dashboard',
    dashboardSubtitle: 'Live analytics computed strictly from Cloud Firestore collections.',
    refreshBtn: 'Refresh Live Data',
    refreshing: 'Refreshing...',
    logoutBtn: 'Logout',
    lastRefreshed: 'Last refreshed',
    loadErrorTitle: 'Could not load live Firestore records',
    kpis: {
      beforeCount: 'Before Surveys',
      afterCount: 'After Surveys',
      feedbackCount: 'Feedback Entries',
      awarenessGain: 'Awareness Score Change',
      avgRating: 'Average Rating',
      noDataYet: 'No submissions yet',
      beforeToAfter: 'Before → After',
    },
    charts: {
      comparisonTitle: 'Before vs. After Awareness',
      comparisonSubtitle: 'Grouped averages on a 0–100 scale computed from live records.',
      beforeSeries: 'Before Survey',
      afterSeries: 'After Survey',
      awarenessMetric: 'Awareness Score',
      portalMetric: 'Knows Official Portal',
      confidenceMetric: 'Confidence (×20)',
      languageTitle: 'Submissions by Language',
      languageSubtitle: 'Distribution across English, Hindi, and Kannada.',
      ratingTitle: 'Feedback Rating Distribution',
      ratingSubtitle: 'Resident overall ratings (1 to 5 stars).',
      challengesTitle: 'Reported Challenges (Before)',
      challengesSubtitle: 'Top barriers mentioned before reading the guide.',
      helpfulTitle: 'Most Helpful Features (After)',
      helpfulSubtitle: 'Features residents valued most after reading.',
      emptyTitle: 'Waiting for real submissions',
      emptyBody: 'No records exist in this collection yet. Charts populate automatically once residents submit responses.',
    },
    exports: {
      heading: 'Separated CSV Exports (UTF-8 Excel-Ready)',
      beforeCsv: 'Export Before Surveys (CSV)',
      afterCsv: 'Export After Surveys (CSV)',
      feedbackCsv: 'Export Feedback (CSV)',
      emptyTooltip: 'No submissions available to export yet',
    },
    tabs: {
      before: 'Before-Awareness Surveys',
      after: 'After-Awareness Surveys',
      feedback: 'Feedback',
    },
    filters: {
      allLanguages: 'All Languages',
      searchPlaceholder: 'Search area, name, or comment...',
    },
    table: {
      submittedAt: 'Submitted At',
      language: 'Lang',
      area: 'Ward / Area',
      score: 'Score',
      rating: 'Rating',
      details: 'Responses',
      name: 'Name',
      ease: 'Ease',
      clarity: 'Clarity',
      suggestions: 'Suggestions',
      noMatches: 'No submissions match your current filter.',
      emptyCollection: 'No submissions recorded in this collection yet.',
      notProvided: '—',
    },
  },
  chatbot: {
    launcherLabel: 'Ask Sahay',
    title: 'TAX SAHAY Assistant',
    subtitle: 'English · हिंदी · ಕನ್ನಡ · Voice Chat',
    disclaimer: 'Educational guidance only — not an official BBMP site. Never share OTP, card, or UPI details.',
    welcomeMessage:
      'Hello! I can answer Bengaluru house-tax awareness questions in English, Hindi, or Kannada. Type below or tap the mic to talk.',
    inputPlaceholder: 'Ask in EN, हिंदी, or ಕನ್ನಡ...',
    sendLabel: 'Send message',
    thinkingLabel: 'Thinking...',
    clearChatLabel: 'Clear chat',
    closeLabel: 'Close assistant',
    openPortalInline: 'Open Official BBMP Portal',
    voiceModeLabel: 'Voice replies',
    voiceModeOn: 'Auto-speak ON',
    voiceModeOff: 'Auto-speak OFF',
    startVoiceLabel: 'Start voice input',
    stopVoiceLabel: 'Stop recording and send',
    recordingStatus: 'Listening... tap stop when done',
    transcribingStatus: 'Transcribing voice...',
    speakingLabel: 'Playing voice reply...',
    listenLabel: 'Listen',
    stopAudioLabel: 'Stop audio',
    generatingAudioLabel: 'Preparing voice...',
    quickPromptsHeading: 'Try asking:',
    quickPrompts: [
      'What documents should I keep ready?',
      'Is TAX SAHAY an official government website?',
      'How do I safely open the BBMP tax portal?',
      'What is house tax used for?',
    ],
    errors: {
      micDenied: 'Microphone permission was denied. Please allow mic access in your browser settings.',
      micUnsupported: 'Voice recording is not supported on this browser.',
      transcribeFailed: 'Could not transcribe your voice message. Please try again or type your question.',
      chatFailed: 'Could not get a reply right now. Please try again.',
      ttsFailed: 'Could not play voice audio for this reply.',
      notConfigured: 'The AI assistant is not configured on the server yet (missing GEMINI_API_KEY).',
    },
  },
  notFound: {
    code: '404',
    title: 'Page not found',
    body: 'The page you are looking for may have moved or does not exist. Return to the homepage to explore the house-tax guide and surveys.',
    homeBtn: 'Go to Homepage',
  },
};
