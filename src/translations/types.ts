export interface FaqItem {
  question: string;
  answer: string;
}

export interface TranslationSchema {
  common: {
    brandName: string;
    projectSubtitle: string;
    officialPortalLabel: string;
    skipToContent: string;
    loading: string;
    close: string;
    backToHome: string;
    optional: string;
    required: string;
    openMenu: string;
    closeMenu: string;
    firebaseMissingNoticeTitle: string;
    firebaseMissingNoticeBody: string;
    languageLabel: string;
    wardLabel: string;
    wardPlaceholder: string;
    submitting: string;
    errorGeneric: string;
    errorNotConfigured: string;
    errorPermission: string;
    errorOffline: string;
  };
  nav: {
    home: string;
    guide: string;
    beforeSurvey: string;
    afterSurvey: string;
    feedback: string;
    poster: string;
    admin: string;
  };
  disclaimer: {
    bannerShort: string;
    bannerDetail: string;
    officialSiteBadge: string;
  };
  footer: {
    description: string;
    institution: string;
    department: string;
    academicYear: string;
    course: string;
    guideLabel: string;
    guideName: string;
    teamLabel: string;
    teamValue: string;
    quickLinksHeading: string;
    officialHeading: string;
    officialNote: string;
    openOfficialBtn: string;
    disclaimerLine: string;
    adminLoginLink: string;
    copyright: string;
  };
  home: {
    kicker: string;
    heroTitle: string;
    heroSubtitle: string;
    heroPrimaryCta: string;
    heroSecondaryCta: string;
    heroImageAlt: string;
    journeyHeading: string;
    journeySubtitle: string;
    steps: {
      step1Title: string;
      step1Desc: string;
      step2Title: string;
      step2Desc: string;
      step3Title: string;
      step3Desc: string;
      step4Title: string;
      step4Desc: string;
    };
    actionsHeading: string;
    actionsSubtitle: string;
    cards: {
      guideTitle: string;
      guideDesc: string;
      guideCta: string;
      beforeTitle: string;
      beforeDesc: string;
      beforeCta: string;
      afterTitle: string;
      afterDesc: string;
      afterCta: string;
      portalTitle: string;
      portalDesc: string;
      portalCta: string;
      feedbackTitle: string;
      feedbackDesc: string;
      feedbackCta: string;
      posterTitle: string;
      posterDesc: string;
      posterCta: string;
    };
    trustStrip: {
      noLoginTitle: string;
      noLoginDesc: string;
      noPaymentTitle: string;
      noPaymentDesc: string;
      threeLangTitle: string;
      threeLangDesc: string;
    };
  };
  guide: {
    kicker: string;
    pageTitle: string;
    pageSubtitle: string;
    imageAlt: string;
    module1: {
      title: string;
      intro: string;
      points: string[];
    };
    module2: {
      title: string;
      intro: string;
      items: string[];
      note: string;
    };
    module3: {
      title: string;
      intro: string;
      steps: Array<{ title: string; detail: string }>;
    };
    module4: {
      title: string;
      intro: string;
      tips: string[];
    };
    faq: {
      title: string;
      subtitle: string;
      items: FaqItem[];
    };
    portalCard: {
      badge: string;
      title: string;
      description: string;
      urlLabel: string;
      button: string;
      verifyNote: string;
    };
    nextCta: {
      title: string;
      subtitle: string;
      button: string;
    };
  };
  modal: {
    title: string;
    notice: string;
    body1: string;
    body2: string;
    destinationLabel: string;
    stayBtn: string;
    proceedBtn: string;
  };
  surveyCommon: {
    progressLabel: string;
    answeredCount: string;
    requiredError: string;
    validationSummary: string;
    alreadySubmittedTitle: string;
    alreadySubmittedBody: string;
    submitAnotherBtn: string;
    scaleLabels: {
      low: string;
      high: string;
    };
  };
  beforeSurvey: {
    kicker: string;
    title: string;
    subtitle: string;
    submitBtn: string;
    successTitle: string;
    successBody: string;
    nextStepBtn: string;
    questions: {
      knowsHouseTax: {
        prompt: string;
        options: { yes: string; somewhat: string; no: string };
      };
      knowsOfficialPortal: {
        prompt: string;
        options: { yes: string; no: string };
      };
      paidOnlineBefore: {
        prompt: string;
        options: { yes: string; no: string; not_applicable: string };
      };
      confidenceLevel: {
        prompt: string;
      };
      knowsRequiredDocuments: {
        prompt: string;
        options: { yes: string; somewhat: string; no: string };
      };
      primaryChallenge: {
        prompt: string;
        options: {
          lack_of_awareness: string;
          language_barrier: string;
          portal_complexity: string;
          trust_concerns: string;
          none: string;
        };
      };
    };
  };
  afterSurvey: {
    kicker: string;
    title: string;
    subtitle: string;
    submitBtn: string;
    successTitle: string;
    successBody: string;
    nextStepBtn: string;
    questions: {
      understandsHouseTaxNow: {
        prompt: string;
        options: { yes: string; somewhat: string; no: string };
      };
      knowsOfficialPortalNow: {
        prompt: string;
        options: { yes: string; no: string };
      };
      willUseOfficialPortal: {
        prompt: string;
        options: { yes: string; maybe: string; no: string };
      };
      confidenceLevelAfter: {
        prompt: string;
      };
      knowsRequiredDocumentsNow: {
        prompt: string;
        options: { yes: string; somewhat: string; no: string };
      };
      mostHelpfulFeature: {
        prompt: string;
        options: {
          tax_guide: string;
          local_language: string;
          bbmp_redirect: string;
          qr_poster: string;
        };
      };
    };
  };
  feedback: {
    kicker: string;
    title: string;
    subtitle: string;
    nameLabel: string;
    namePlaceholder: string;
    overallRatingLabel: string;
    easeLabel: string;
    easeOptions: {
      very_easy: string;
      easy: string;
      neutral: string;
      difficult: string;
    };
    languageClarityLabel: string;
    suggestionsLabel: string;
    suggestionsPlaceholder: string;
    suggestionsError: string;
    ratingRequiredError: string;
    easeRequiredError: string;
    charCountSuffix: string;
    submitBtn: string;
    successTitle: string;
    successBody: string;
    backToGuideBtn: string;
  };
  tools: {
    kicker: string;
    title: string;
    subtitle: string;
    tabQr: string;
    tabPoster: string;
    urlLabel: string;
    urlHint: string;
    urlInvalid: string;
    resetUrlBtn: string;
    localPreviewWarningTitle: string;
    localPreviewWarningBody: string;
    qrCardTitle: string;
    qrCardDesc: string;
    downloadQrBtn: string;
    qrAlt: string;
    posterCardTitle: string;
    posterCardDesc: string;
    posterLanguageHint: string;
    downloadPosterBtn: string;
    printPosterBtn: string;
    poster: {
      badge: string;
      headline: string;
      subheadline: string;
      step1: string;
      step2: string;
      step3: string;
      scanLabel: string;
      disclaimer: string;
      attribution: string;
    };
  };
  admin: {
    loginTitle: string;
    loginSubtitle: string;
    ownerOnlyBadge: string;
    googleSignInBtn: string;
    signingIn: string;
    verifyingAccess: string;
    noSignupNotice: string;
    ownerProtectionNote: string;
    errors: {
      notConfigured: string;
      notAuthorized: string;
      popupClosed: string;
      popupBlocked: string;
      unauthorizedDomain: string;
      networkError: string;
      operationNotAllowed: string;
      tooManyRequests: string;
      generic: string;
    };
    dashboardTitle: string;
    dashboardSubtitle: string;
    refreshBtn: string;
    refreshing: string;
    logoutBtn: string;
    lastRefreshed: string;
    loadErrorTitle: string;
    kpis: {
      beforeCount: string;
      afterCount: string;
      feedbackCount: string;
      awarenessGain: string;
      avgRating: string;
      noDataYet: string;
      beforeToAfter: string;
    };
    charts: {
      comparisonTitle: string;
      comparisonSubtitle: string;
      beforeSeries: string;
      afterSeries: string;
      awarenessMetric: string;
      portalMetric: string;
      confidenceMetric: string;
      languageTitle: string;
      languageSubtitle: string;
      ratingTitle: string;
      ratingSubtitle: string;
      challengesTitle: string;
      challengesSubtitle: string;
      helpfulTitle: string;
      helpfulSubtitle: string;
      emptyTitle: string;
      emptyBody: string;
    };
    exports: {
      heading: string;
      beforeCsv: string;
      afterCsv: string;
      feedbackCsv: string;
      emptyTooltip: string;
    };
    tabs: {
      before: string;
      after: string;
      feedback: string;
    };
    filters: {
      allLanguages: string;
      searchPlaceholder: string;
    };
    table: {
      submittedAt: string;
      language: string;
      area: string;
      score: string;
      rating: string;
      details: string;
      name: string;
      ease: string;
      clarity: string;
      suggestions: string;
      noMatches: string;
      emptyCollection: string;
      notProvided: string;
    };
  };
  chatbot: {
    launcherLabel: string;
    title: string;
    subtitle: string;
    disclaimer: string;
    welcomeMessage: string;
    inputPlaceholder: string;
    sendLabel: string;
    thinkingLabel: string;
    clearChatLabel: string;
    closeLabel: string;
    openPortalInline: string;
    voiceModeLabel: string;
    voiceModeOn: string;
    voiceModeOff: string;
    startVoiceLabel: string;
    stopVoiceLabel: string;
    recordingStatus: string;
    transcribingStatus: string;
    speakingLabel: string;
    listenLabel: string;
    stopAudioLabel: string;
    generatingAudioLabel: string;
    quickPromptsHeading: string;
    quickPrompts: string[];
    errors: {
      micDenied: string;
      micUnsupported: string;
      transcribeFailed: string;
      chatFailed: string;
      ttsFailed: string;
      notConfigured: string;
    };
  };
  notFound: {
    code: string;
    title: string;
    body: string;
    homeBtn: string;
  };
}
