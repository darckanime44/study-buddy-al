import { Language, PaperType, StreamId, SubjectId } from './types';

export const STREAM_LABELS: Record<StreamId, { en: string; si: string }> = {
  physical: {
    en: 'Physical Science',
    si: 'භෞතික විද්‍යා අංශය',
  },
  biological: {
    en: 'Biological Science',
    si: 'ජීව විද්‍යා අංශය',
  },
};

export const SUBJECT_LABELS: Record<SubjectId, { en: string; si: string; shortEn: string }> = {
  combined_maths: {
    en: 'Combined Mathematics',
    si: 'සංයුක්ත ගණිතය',
    shortEn: 'Combined Maths',
  },
  physics: {
    en: 'Physics',
    si: 'භෞතික විද්‍යාව',
    shortEn: 'Physics',
  },
  chemistry: {
    en: 'Chemistry',
    si: 'රසායන විද්‍යාව',
    shortEn: 'Chemistry',
  },
  ict: {
    en: 'ICT',
    si: 'තොරතුරු හා සන්නිවේදන තාක්ෂණය',
    shortEn: 'ICT',
  },
  biology: {
    en: 'Biology',
    si: 'ජීව විද්‍යාව',
    shortEn: 'Biology',
  },
  agri_science: {
    en: 'Agricultural Science',
    si: 'කෘෂි විද්‍යාව',
    shortEn: 'Agri Science',
  },
};

export const PAPER_TYPE_LABELS: Record<PaperType, { en: string; si: string }> = {
  past_paper: {
    en: 'Past Paper',
    si: 'පසුගිය විභාග ප්‍රශ්න පත්‍ර',
  },
  term_test: {
    en: 'Term Test',
    si: 'වාර විභාග ප්‍රශ්න පත්‍ර',
  },
  marking_scheme: {
    en: 'Marking Scheme',
    si: 'ලකුණු දීමේ පටිපාටිය',
  },
};

export const STREAM_SUBJECTS: Record<StreamId, { core: SubjectId[]; electiveOptions: SubjectId[] }> = {
  physical: {
    core: ['combined_maths', 'physics'],
    electiveOptions: ['chemistry', 'ict'],
  },
  biological: {
    core: ['biology', 'physics'],
    electiveOptions: ['chemistry', 'agri_science'],
  },
};

export const TRANSLATIONS: Record<
  Language,
  {
    brandName: string;
    nav: {
      overview: string;
      papers: string;
      practice: string;
      vault: string;
      errorLog: string;
      zscore: string;
      admin: string;
    };
    header: {
      darkMode: string;
      lightMode: string;
      langToggle: string;
      backupBtn: string;
      signInBtn: string;
      guestLabel: string;
    };
    pwa: {
      installBtn: string;
      installBtnShort: string;
      iosModalTitle: string;
      iosModalSubtitle: string;
      iosStep1: string;
      iosStep2: string;
      iosStep3: string;
      iosGotIt: string;
      offlineBanner: string;
    };
    overview: {
      eyebrow: string;
      heroTitle: string;
      heroSubtitle: string;
      examDateLabel: string;
      daysLeftUnit: string;
      examPassed: string;
      kpiDays: string;
      kpiSyllabus: string;
      kpiFocus: string;
      kpiAverage: string;
      kpiNoScores: string;
      minutesUnit: string;
      lessonsCount: string;
      streamTitle: string;
      thirdSubjectLabel: string;
      syllabusTitle: string;
      syllabusSubtitle: string;
      addLessonPlaceholder: string;
      addLessonBtn: string;
      completedLabel: string;
      resetSubjectBtn: string;
      deleteCustom: string;
      streakTitle: string;
      streakSubtitle: string;
      streakDaySingular: string;
      streakDaysPlural: string;
      streakActiveToday: string;
      streakExtendToday: string;
      streakStartPrompt: string;
      streakBestLabel: string;
      streakLast7Days: string;
      streakLoggedLabel: string;
      streakNoLogLabel: string;
      weeklyChartTitle: string;
      weeklyChartSubtitle: string;
      weeklyTotalLabel: string;
      weeklyPeakLabel: string;
      weeklyNoPeak: string;
      hoursUnit: string;
      dreamCourseLabel: string;
      dreamTargetZ: string;
      dreamCurrentZ: string;
      dreamGapLabel: string;
      dreamStartTimer: string;
      dreamReviewErrors: string;
      dreamEditTarget: string;
      shareProgressBtn: string;
    };
    challenge: {
      title: string;
      subtitle: string;
      goalTypeLabel: string;
      typeTargetScore: string;
      typePapersCompleted: string;
      typeFocusHours: string;
      targetValueLabel: string;
      ctaLabel: string;
      ctaPlaceholder: string;
      resetCtaBtn: string;
      yourProgressTitle: string;
      thisWeekLabel: string;
      goalMetBadge: string;
      weekNoPapersHint: string;
      copyInviteBtn: string;
      inviteCopiedBtn: string;
      shareChallengeCardBtn: string;
      buddyCardTitle: string;
      buddyCardSubtitle: string;
      logBuddyBtn: string;
      editBuddyBtn: string;
      clearBuddyBtn: string;
      buddyNameLabel: string;
      buddyNamePlaceholder: string;
      buddyTargetLabel: string;
      buddyTargetPlaceholder: string;
      buddyProgressLabel: string;
      buddyProgressPlaceholder: string;
      saveBuddyBtn: string;
      cancelBtn: string;
      youLabel: string;
      targetShort: string;
      progressShort: string;
      buddyEncouragement: string;
      buddyEmptyHint: string;
      inviteTemplateHeading: string;
      inviteTemplateJoin: string;
      marksUnit: string;
      papersUnit: string;
      hoursUnit: string;
    };
    papers: {
      title: string;
      subtitle: string;
      submitCta: string;
      searchPlaceholder: string;
      allStreams: string;
      allSubjects: string;
      allYears: string;
      allTypes: string;
      clearFilters: string;
      noResults: string;
      viewDownload: string;
      openLink: string;
      closeModal: string;
      sourceLabel: string;
      notesLabel: string;
      submitModalTitle: string;
      submitModalSubtitle: string;
      paperTitleLabel: string;
      paperTitlePlaceholder: string;
      streamLabel: string;
      bothStreams: string;
      subjectLabel: string;
      yearLabel: string;
      typeLabel: string;
      linkLabel: string;
      linkPlaceholder: string;
      submitterLabel: string;
      submitterPlaceholder: string;
      notesPlaceholder: string;
      submitPaperBtn: string;
      submittedSuccess: string;
      cancel: string;
      previewNote: string;
      copySummary: string;
      copied: string;
      featuredBadge: string;
      newBadge: string;
    };
    practice: {
      title: string;
      subtitle: string;
      paperTimerTitle: string;
      paperTimerSubtitle: string;
      mcqPreset: string;
      essayPreset: string;
      customMinutes: string;
      start: string;
      pause: string;
      resume: string;
      reset: string;
      useTimeForScore: string;
      focusTitle: string;
      focusSubtitle: string;
      pomodoro25: string;
      deep50: string;
      sprint90: string;
      focusPhase: string;
      breakPhase: string;
      switchToBreak: string;
      switchToFocus: string;
      logFocusNow: string;
      focusLoggedToast: string;
      scoreTrackerTitle: string;
      scoreTrackerSubtitle: string;
      paperNameLabel: string;
      paperNamePlaceholder: string;
      marksLabel: string;
      timeTakenLabel: string;
      logScoreBtn: string;
      chartTitle: string;
      chartEmpty: string;
      historyTitle: string;
      noScoresYet: string;
      deleteEntry: string;
      minsShort: string;
    };
    vault: {
      title: string;
      subtitle: string;
      equationsMode: string;
      conceptsMode: string;
      searchPlaceholder: string;
      allSubjects: string;
      addCardBtn: string;
      addCardTitle: string;
      categoryLabel: string;
      titleLabel: string;
      formulaLabel: string;
      explanationLabel: string;
      topicLabel: string;
      saveCard: string;
      noMatches: string;
      deleteCard: string;
    };
    admin: {
      lockTitle: string;
      lockSubtitle: string;
      pinPlaceholder: string;
      unlockBtn: string;
      invalidPin: string;
      defaultPinHint: string;
      dashboardTitle: string;
      dashboardSubtitle: string;
      lockBtn: string;
      statApproved: string;
      statPending: string;
      statVaultCards: string;
      statActiveAnnouncements: string;
      statSessions: string;
      statFocusMins: string;
      tabModeration: string;
      tabAnnouncements: string;
      tabVault: string;
      tabSyllabus: string;
      tabSecurity: string;
      pendingTitle: string;
      pendingEmpty: string;
      approveBtn: string;
      editBtn: string;
      rejectBtn: string;
      selectAll: string;
      selectedCount: string;
      bulkApproveBtn: string;
      bulkDeleteBtn: string;
      bulkFeatureBtn: string;
      bulkNewBtn: string;
      clearSelection: string;
      featuredBadge: string;
      newBadge: string;
      toggleFeaturedAria: string;
      toggleNewAria: string;
      markFeaturedLabel: string;
      markNewLabel: string;
      addDirectTitle: string;
      addDirectBtn: string;
      manageTitle: string;
      pinSettingsTitle: string;
      newPinLabel: string;
      updatePinBtn: string;
      pinUpdated: string;
      editModalTitle: string;
      saveChanges: string;
      submittedBy: string;
      announcementsTitle: string;
      announcementsSubtitle: string;
      addAnnouncementBtn: string;
      editAnnouncementTitle: string;
      createAnnouncementTitle: string;
      annCategoryLabel: string;
      catUpdate: string;
      catExamTip: string;
      catAlert: string;
      annTitleEnLabel: string;
      annTitleSiLabel: string;
      annMessageEnLabel: string;
      annMessageSiLabel: string;
      annExpiryLabel: string;
      annNoExpiry: string;
      annActiveLabel: string;
      annActiveStatus: string;
      annInactiveStatus: string;
      annExpiredStatus: string;
      annEmpty: string;
      dismissBanner: string;
      vaultTitle: string;
      vaultSubtitle: string;
      addVaultBtn: string;
      editVaultTitle: string;
      createVaultTitle: string;
      vaultCategoryLabel: string;
      vaultSubjectLabel: string;
      vaultTopicLabel: string;
      vaultTitleEnLabel: string;
      vaultTitleSiLabel: string;
      vaultFormulaLabel: string;
      vaultExplanationEnLabel: string;
      vaultExplanationSiLabel: string;
      vaultEmpty: string;
      syllabusTitle: string;
      syllabusSubtitle: string;
      syllabusStreamLabel: string;
      syllabusSubjectLabel: string;
      syllabusUnitNumLabel: string;
      syllabusTitleEnLabel: string;
      syllabusTitleSiLabel: string;
      syllabusAddUnitBtn: string;
      syllabusResetSubjectBtn: string;
      syllabusResetAllBtn: string;
      syllabusCoreBadge: string;
      syllabusAdminBadge: string;
      syllabusUnitsCount: string;
    };
    errorLog: {
      title: string;
      subtitle: string;
      addEntryBtn: string;
      modalTitleAdd: string;
      modalTitleEdit: string;
      totalCount: string;
      needsReviewCount: string;
      masteredCount: string;
      filterAllStatus: string;
      filterNeedsReview: string;
      filterMastered: string;
      searchPlaceholder: string;
      subjectLabel: string;
      topicLabel: string;
      topicPlaceholder: string;
      sourceLabel: string;
      sourcePlaceholder: string;
      mistakeLabel: string;
      mistakePlaceholder: string;
      solutionLabel: string;
      solutionPlaceholder: string;
      masteredCheckbox: string;
      statusNeedsReview: string;
      statusMastered: string;
      saveBtn: string;
      editBtn: string;
      deleteBtn: string;
      emptyState: string;
    };
    backup: {
      title: string;
      subtitle: string;
      exportTitle: string;
      exportDesc: string;
      exportBtn: string;
      importTitle: string;
      importDesc: string;
      chooseFileBtn: string;
      confirmTitle: string;
      confirmSubtitle: string;
      exportedOnLabel: string;
      summaryLessons: string;
      summaryPapers: string;
      summaryScores: string;
      summaryErrors: string;
      summaryFocus: string;
      summaryVault: string;
      confirmRestoreBtn: string;
      cancelBtn: string;
      invalidFileError: string;
      exportSuccessToast: string;
      restoreSuccessToast: string;
    };
    zscore: {
      title: string;
      subtitle: string;
      disclaimerTitle: string;
      disclaimerBody: string;
      profileTitle: string;
      streamLabel: string;
      districtLabel: string;
      quotaModeLabel: string;
      districtQuota: string;
      meritQuota: string;
      targetZLabel: string;
      marksSuggestLabel: string;
      marksSuggestPlaceholder: string;
      useLoggedAvgBtn: string;
      applySuggestedBtn: string;
      suggestedBandLabel: string;
      coursesTitle: string;
      coursesSubtitle: string;
      resetDefaultsBtn: string;
      colCourse: string;
      colReferenceZ: string;
      colYourZ: string;
      colGap: string;
      colStatus: string;
      colPin: string;
      statusOnTrack: string;
      statusClose: string;
      statusStretch: string;
      pinnedBadge: string;
      pinBtn: string;
      editableHint: string;
      meritNote: string;
    };
    shareCard: {
      modalTitle: string;
      modalSubtitle: string;
      closeBtn: string;
      formatLabel: string;
      formatStory: string;
      formatSquare: string;
      themeLabel: string;
      themeDarkNeon: string;
      themeSlateMinimal: string;
      themeWarmStudy: string;
      badgeLabel: string;
      badgeNone: string;
      badgeWeekly: string;
      badgeMilestone: string;
      badgeChallenge: string;
      includeChallengeLabel: string;
      challengeCtaFieldLabel: string;
      mottoLabel: string;
      mottoPlaceholder: string;
      downloadBtn: string;
      copyTextBtn: string;
      copiedBtn: string;
      shareBtn: string;
      cardEyebrow: string;
      cardSyllabus: string;
      cardUnits: string;
      cardAvgScore: string;
      cardRecentScore: string;
      cardStreak: string;
      cardFocus: string;
      cardDreamTarget: string;
      cardDaysLeft: string;
      cardFooter: string;
      cardNoScore: string;
      cardDaysUnit: string;
      cardMinsUnit: string;
      cardWeeklyTag: string;
      cardMilestoneTag: string;
      cardChallengeTag: string;
      cardChallengeGoal: string;
      cardChallengeProgress: string;
      cardChallengeGoalMet: string;
    };
    auth: {
      welcomeTitle: string;
      welcomeSubtitle: string;
      tabLogin: string;
      tabSignup: string;
      tabReset: string;
      fullNameLabel: string;
      fullNamePlaceholder: string;
      identifierLabel: string;
      identifierPlaceholder: string;
      streamLabel: string;
      districtLabel: string;
      pinLabel: string;
      pinOptionalHint: string;
      pinPlaceholder: string;
      confirmPinLabel: string;
      newPinLabel: string;
      removePinHint: string;
      oneClickBadge: string;
      pinProtectedBadge: string;
      noProfilesYet: string;
      selectProfilePrompt: string;
      enterPinFor: string;
      loginSubmitBtn: string;
      signupSubmitBtn: string;
      resetSubmitBtn: string;
      forgotPinLink: string;
      backToLoginLink: string;
      continueAsGuestBtn: string;
      guestFootnote: string;
      localIsolationHint: string;
      errRequiredName: string;
      errPinFormat: string;
      errPinRequired: string;
      errDuplicateAccount: string;
      errAccountNotFound: string;
      errWrongPin: string;
      resetSuccessMsg: string;
      signupSuccessToast: string;
      loginSuccessToast: string;
      logoutToast: string;
      profileSavedToast: string;
      menuEditProfile: string;
      menuSwitchAccount: string;
      menuLogout: string;
      menuSavedAccounts: string;
      guestBannerTitle: string;
      guestBannerDesc: string;
      guestBannerCta: string;
      editProfileTitle: string;
      editProfileSubtitle: string;
      targetZLabel: string;
      pinnedCourseLabel: string;
      saveProfileBtn: string;
      cancelBtn: string;
      closeBtn: string;
    };
  }
> = {
  en: {
    brandName: 'LankaAL Hub',
    nav: {
      overview: 'Overview',
      papers: 'Past Papers',
      practice: 'Practice',
      vault: 'Formula Vault',
      errorLog: 'Error Log',
      zscore: 'Z-Score',
      admin: 'Admin',
    },
    header: {
      darkMode: 'Dark',
      lightMode: 'Light',
      langToggle: 'සිංහල',
      backupBtn: 'Backup',
      signInBtn: 'Sign In',
      guestLabel: 'Guest',
    },
    pwa: {
      installBtn: 'Install App',
      installBtnShort: 'Install',
      iosModalTitle: 'Install LankaAL on iPhone / iPad',
      iosModalSubtitle: 'Add LankaAL Study Hub to your home screen for quick offline access.',
      iosStep1: 'Tap the Share button in Safari’s bottom or top toolbar.',
      iosStep2: 'Scroll down and tap "Add to Home Screen".',
      iosStep3: 'Tap "Add" in the top corner to finish installing.',
      iosGotIt: 'Got it',
      offlineBanner: 'Offline Mode — Saved study data & cached resources active',
    },
    overview: {
      eyebrow: 'G.C.E. Advanced Level Science Workspace',
      heroTitle: 'Structured preparation for Physical & Biological Science.',
      heroSubtitle:
        'Track your syllabus unit by unit, practice timed past papers, and keep formulas and focus sessions saved automatically in your browser.',
      examDateLabel: 'Target A/L Exam Date',
      daysLeftUnit: 'days remaining',
      examPassed: 'Exam date reached',
      kpiDays: 'Days to A/L Exam',
      kpiSyllabus: 'Syllabus Mastery',
      kpiFocus: 'Total Focus Time',
      kpiAverage: 'Avg Paper Score',
      kpiNoScores: 'No logs yet',
      minutesUnit: 'mins',
      lessonsCount: 'units',
      streamTitle: 'Academic Stream & Subjects',
      thirdSubjectLabel: '3rd Subject',
      syllabusTitle: 'Subject Syllabus Checklist',
      syllabusSubtitle: 'Check off completed units or add your own custom revision topics.',
      addLessonPlaceholder: 'Add custom unit or revision topic...',
      addLessonBtn: 'Add Topic',
      completedLabel: 'completed',
      resetSubjectBtn: 'Reset checks',
      deleteCustom: 'Remove custom topic',
      streakTitle: 'Study Streak',
      streakSubtitle: 'Consecutive days with at least one logged focus session.',
      streakDaySingular: 'day',
      streakDaysPlural: 'days',
      streakActiveToday: 'Today logged — streak active',
      streakExtendToday: 'Log a focus session today to extend your streak',
      streakStartPrompt: 'Complete a focus session in Practice to start your streak',
      streakBestLabel: 'Best streak',
      streakLast7Days: 'Last 7 days',
      streakLoggedLabel: 'Focus logged',
      streakNoLogLabel: 'No session',
      weeklyChartTitle: 'Weekly Study Hours',
      weeklyChartSubtitle: 'Total focus hours logged per day for the current week (Mon – Sun).',
      weeklyTotalLabel: 'Week total',
      weeklyPeakLabel: 'Most productive',
      weeklyNoPeak: 'No sessions this week',
      hoursUnit: 'hrs',
      dreamCourseLabel: 'Pinned Dream Course',
      dreamTargetZ: 'Target Z-Score',
      dreamCurrentZ: 'Your Est. Z-Score',
      dreamGapLabel: 'Gap',
      dreamStartTimer: 'Start Study Timer',
      dreamReviewErrors: 'Review Error Logs',
      dreamEditTarget: 'Adjust Z-Score & Target',
      shareProgressBtn: 'Share Progress',
    },
    challenge: {
      title: 'Study Buddy Challenge',
      subtitle:
        'Set a positive weekly goal tracked from your logs, share an invite, and cheer a friend on side-by-side.',
      goalTypeLabel: 'Weekly Goal Type',
      typeTargetScore: 'Target Paper Score',
      typePapersCompleted: 'Weekly Papers',
      typeFocusHours: 'Weekly Focus Hours',
      targetValueLabel: 'Weekly Target',
      ctaLabel: 'Friendly Call-to-Action (Shown on Card & Invite)',
      ctaPlaceholder: "e.g. Let's hit 75+ this week!",
      resetCtaBtn: 'Auto-fill',
      yourProgressTitle: 'Your Weekly Progress',
      thisWeekLabel: 'Mon – Sun',
      goalMetBadge: 'Weekly Goal Reached',
      weekNoPapersHint: 'No papers logged this week yet',
      copyInviteBtn: 'Copy Challenge Invite',
      inviteCopiedBtn: 'Invite Copied!',
      shareChallengeCardBtn: 'Share Challenge Card',
      buddyCardTitle: 'Side-by-Side Buddy Check-In',
      buddyCardSubtitle: 'Zero-pressure accountability with a study friend.',
      logBuddyBtn: "Log Buddy's Target",
      editBuddyBtn: 'Update Buddy',
      clearBuddyBtn: 'Clear',
      buddyNameLabel: "Friend's Name",
      buddyNamePlaceholder: 'e.g. Kasun / Nethmi',
      buddyTargetLabel: "Buddy's Target",
      buddyTargetPlaceholder: 'e.g. 75+ marks / 12 hrs',
      buddyProgressLabel: "Buddy's Current Score / Progress",
      buddyProgressPlaceholder: 'e.g. 72 marks / 8.5 hrs',
      saveBuddyBtn: 'Save Buddy',
      cancelBtn: 'Cancel',
      youLabel: 'You',
      targetShort: 'Target',
      progressShort: 'Progress',
      buddyEncouragement: 'Growing together step by step — steady consistency wins the A/L race.',
      buddyEmptyHint:
        'Add a friend’s target to keep a calm, encouraging side-by-side check-in on your dashboard.',
      inviteTemplateHeading: 'LankaAL Study Buddy Challenge',
      inviteTemplateJoin: 'Join me and track your weekly target here:',
      marksUnit: 'marks',
      papersUnit: 'papers',
      hoursUnit: 'hrs',
    },
    papers: {
      title: 'Past Papers & Marking Schemes',
      subtitle:
        'Browse G.C.E. A/L national past papers, provincial & leading school term tests, and official marking schemes.',
      submitCta: 'Submit a Paper',
      searchPlaceholder: 'Search by title, school, year, or topic...',
      allStreams: 'All Streams',
      allSubjects: 'All Subjects',
      allYears: 'All Years',
      allTypes: 'All Types',
      clearFilters: 'Clear filters',
      noResults: 'No papers match your current filters.',
      viewDownload: 'View / Details',
      openLink: 'Open Resource Link',
      closeModal: 'Close',
      sourceLabel: 'Source',
      notesLabel: 'Notes & Coverage',
      submitModalTitle: 'Submit a Past Paper or Resource',
      submitModalSubtitle:
        'Student submissions are placed in the pending queue for admin verification before appearing publicly.',
      paperTitleLabel: 'Paper Title',
      paperTitlePlaceholder: 'e.g. 2024 Physics II - Western Province Term 3',
      streamLabel: 'Stream',
      bothStreams: 'Both Streams (Physics / Chemistry)',
      subjectLabel: 'Subject',
      yearLabel: 'Year',
      typeLabel: 'Paper Type',
      linkLabel: 'Resource URL / Drive Link',
      linkPlaceholder: 'https://drive.google.com/... or resource URL',
      submitterLabel: 'Your Name or School (Optional)',
      submitterPlaceholder: 'e.g. Kasun P. — Galle',
      notesPlaceholder: 'Paper medium, part (MCQ / Essay), or helpful notes...',
      submitPaperBtn: 'Submit for Review',
      submittedSuccess: 'Submitted! Your paper is now awaiting admin approval.',
      cancel: 'Cancel',
      previewNote:
        'Inspect the paper metadata below or launch the attached external archive link.',
      copySummary: 'Copy Citation',
      copied: 'Copied',
      featuredBadge: 'Featured',
      newBadge: 'New',
    },
    practice: {
      title: 'Exam Timer, Focus & Score Tracker',
      subtitle:
        'Simulate A/L MCQ and Essay conditions, run Pomodoro deep-study blocks, and chart your score progression.',
      paperTimerTitle: 'Past Paper Practice Timer',
      paperTimerSubtitle: 'Timed simulation for Part I (MCQ) and Part II (Structured & Essay).',
      mcqPreset: 'MCQ Paper (2h)',
      essayPreset: 'Essay / Part II (3h)',
      customMinutes: 'Custom (mins)',
      start: 'Start',
      pause: 'Pause',
      resume: 'Resume',
      reset: 'Reset',
      useTimeForScore: 'Log Elapsed to Score Form',
      focusTitle: 'Study Focus Timer',
      focusSubtitle: 'Structured Pomodoro & deep-work intervals saved to your total study time.',
      pomodoro25: '25 / 5 Pomodoro',
      deep50: '50 / 10 Deep Study',
      sprint90: '90 / 15 Exam Sprint',
      focusPhase: 'Focus Session',
      breakPhase: 'Break Interval',
      switchToBreak: 'Switch to Break',
      switchToFocus: 'Switch to Focus',
      logFocusNow: 'Save Elapsed Focus',
      focusLoggedToast: 'Study session saved to progress.',
      scoreTrackerTitle: 'Past Paper Score Tracker',
      scoreTrackerSubtitle: 'Record your marks (0–100) to track accuracy and speed over time.',
      paperNameLabel: 'Paper Name / Year',
      paperNamePlaceholder: 'e.g. 2023 A/L Physics MCQ',
      marksLabel: 'Marks (0–100)',
      timeTakenLabel: 'Time Taken (mins)',
      logScoreBtn: 'Save Score Entry',
      chartTitle: 'Score Progression',
      chartEmpty: 'Log at least two paper scores to visualize your progression curve.',
      historyTitle: 'Logged Paper Attempts',
      noScoresYet: 'No paper scores logged yet. Record your first attempt above.',
      deleteEntry: 'Delete entry',
      minsShort: 'm',
    },
    vault: {
      title: 'Formula & Concept Vault',
      subtitle:
        'High-yield equations, physical laws, chemical principles, and biological definitions for quick revision.',
      equationsMode: 'Equations & Laws',
      conceptsMode: 'Definitions & Key Concepts',
      searchPlaceholder: 'Search formulas, laws, or definitions...',
      allSubjects: 'All Subjects',
      addCardBtn: 'Add Custom Note',
      addCardTitle: 'Add Custom Formula or Concept',
      categoryLabel: 'Vault Mode',
      titleLabel: 'Title / Law Name',
      formulaLabel: 'Equation / Core Statement',
      explanationLabel: 'Explanation & Exam Tip',
      topicLabel: 'Unit / Topic',
      saveCard: 'Save to Vault',
      noMatches: 'No formulas or concepts match your search.',
      deleteCard: 'Delete custom note',
    },
    admin: {
      lockTitle: 'Admin Moderation Console',
      lockSubtitle:
        'Enter the administrator PIN to manage papers, announcements, formula vault, and syllabus units.',
      pinPlaceholder: 'Enter PIN',
      unlockBtn: 'Unlock Console',
      invalidPin: 'Incorrect PIN. Please try again.',
      defaultPinHint: 'Default prototype PIN: 1234',
      dashboardTitle: 'Admin Dashboard',
      dashboardSubtitle:
        'Curate past papers, publish student notices, maintain formula cards, and update syllabus units.',
      lockBtn: 'Lock Console',
      statApproved: 'Approved Papers',
      statPending: 'Pending Submissions',
      statVaultCards: 'Formula & Concept Cards',
      statActiveAnnouncements: 'Active Announcements',
      statSessions: 'Study Sessions',
      statFocusMins: 'Total Focus Mins',
      tabModeration: 'Papers & Moderation',
      tabAnnouncements: 'Announcements',
      tabVault: 'Formula & Concept Vault',
      tabSyllabus: 'Syllabus Editor',
      tabSecurity: 'PIN Security',
      pendingTitle: 'Pending Student Submissions',
      pendingEmpty: 'All caught up — no pending paper submissions right now.',
      approveBtn: 'Approve',
      editBtn: 'Edit',
      rejectBtn: 'Reject',
      selectAll: 'Select all',
      selectedCount: 'selected',
      bulkApproveBtn: 'Approve Selected',
      bulkDeleteBtn: 'Delete Selected',
      bulkFeatureBtn: 'Toggle Featured',
      bulkNewBtn: 'Toggle New',
      clearSelection: 'Clear',
      featuredBadge: 'Featured',
      newBadge: 'New',
      toggleFeaturedAria: 'Toggle Featured badge',
      toggleNewAria: 'Toggle New badge',
      markFeaturedLabel: 'Featured / Pinned',
      markNewLabel: 'Mark as New',
      addDirectTitle: 'Add Approved Paper Directly',
      addDirectBtn: 'Publish Paper',
      manageTitle: 'Manage Approved Papers',
      pinSettingsTitle: 'Security PIN Settings',
      newPinLabel: 'New 4–8 Digit PIN',
      updatePinBtn: 'Update PIN',
      pinUpdated: 'Admin PIN updated.',
      editModalTitle: 'Edit Paper Details',
      saveChanges: 'Save Changes',
      submittedBy: 'Submitted by',
      announcementsTitle: 'Announcements & Notice Banner Manager',
      announcementsSubtitle:
        'Create campus updates, exam tips, or urgent alerts displayed as a dismissible student banner.',
      addAnnouncementBtn: 'New Announcement',
      editAnnouncementTitle: 'Edit Announcement',
      createAnnouncementTitle: 'Create Announcement',
      annCategoryLabel: 'Category',
      catUpdate: 'Update',
      catExamTip: 'Exam Tip',
      catAlert: 'Alert',
      annTitleEnLabel: 'Headline (English)',
      annTitleSiLabel: 'Headline (Sinhala - Optional)',
      annMessageEnLabel: 'Notice Message (English)',
      annMessageSiLabel: 'Notice Message (Sinhala - Optional)',
      annExpiryLabel: 'Expiry Date (Optional)',
      annNoExpiry: 'No expiry',
      annActiveLabel: 'Active (visible to students)',
      annActiveStatus: 'Active',
      annInactiveStatus: 'Inactive',
      annExpiredStatus: 'Expired',
      annEmpty: 'No announcements created yet.',
      dismissBanner: 'Dismiss notice',
      vaultTitle: 'Formula & Concept Vault Manager',
      vaultSubtitle:
        'Add, edit, or remove official ready-made Equations & Laws and Definitions & Key Concepts.',
      addVaultBtn: 'Add Vault Entry',
      editVaultTitle: 'Edit Vault Entry',
      createVaultTitle: 'Add Ready-Made Vault Entry',
      vaultCategoryLabel: 'Vault Section',
      vaultSubjectLabel: 'Subject',
      vaultTopicLabel: 'Unit / Topic Tag',
      vaultTitleEnLabel: 'Title (English)',
      vaultTitleSiLabel: 'Title (Sinhala - Optional)',
      vaultFormulaLabel: 'Equation / Core Statement',
      vaultExplanationEnLabel: 'Explanation & Exam Tip (English)',
      vaultExplanationSiLabel: 'Explanation & Exam Tip (Sinhala - Optional)',
      vaultEmpty: 'No entries match this filter.',
      syllabusTitle: 'Syllabus Unit Editor',
      syllabusSubtitle:
        'Add extra units or topics to any stream & subject checklist, or reset to built-in syllabus defaults.',
      syllabusStreamLabel: 'Target Stream',
      syllabusSubjectLabel: 'Subject',
      syllabusUnitNumLabel: 'Unit #',
      syllabusTitleEnLabel: 'Unit Title (English)',
      syllabusTitleSiLabel: 'Unit Title (Sinhala - Optional)',
      syllabusAddUnitBtn: 'Add Unit to Checklist',
      syllabusResetSubjectBtn: 'Reset Subject Defaults',
      syllabusResetAllBtn: 'Reset All Custom Units',
      syllabusCoreBadge: 'Default',
      syllabusAdminBadge: 'Admin Added',
      syllabusUnitsCount: 'units',
    },
    errorLog: {
      title: 'Mistake & Error Log Notebook',
      subtitle:
        'Record tricky questions from past papers and term tests so you never repeat the same mistake in the exam.',
      addEntryBtn: 'Log Mistake',
      modalTitleAdd: 'Log a Mistake / Tricky Question',
      modalTitleEdit: 'Edit Error Log Entry',
      totalCount: 'Total logged',
      needsReviewCount: 'Needs review',
      masteredCount: 'Mastered',
      filterAllStatus: 'All Status',
      filterNeedsReview: 'Needs Review',
      filterMastered: 'Mastered',
      searchPlaceholder: 'Search by topic, paper, mistake, or concept...',
      subjectLabel: 'Subject',
      topicLabel: 'Unit / Topic',
      topicPlaceholder: 'e.g. Rotational Mechanics / Organic Synthesis',
      sourceLabel: 'Paper / Source',
      sourcePlaceholder: 'e.g. 2022 Past Paper Q14',
      mistakeLabel: 'What I Did Wrong',
      mistakePlaceholder: 'Describe the trap, wrong formula, or calculation slip...',
      solutionLabel: 'Correct Concept / Solution',
      solutionPlaceholder: 'Write the exact method, formula, or resource-book rule...',
      masteredCheckbox: 'Mastered / Reviewed',
      statusNeedsReview: 'Needs Review',
      statusMastered: 'Mastered',
      saveBtn: 'Save to Notebook',
      editBtn: 'Edit',
      deleteBtn: 'Delete entry',
      emptyState: 'No error log entries match your current filters.',
    },
    backup: {
      title: 'Backup & Restore Data',
      subtitle:
        'Export all your local study progress as a portable JSON file or restore from a previous backup.',
      exportTitle: 'Export Backup (.json)',
      exportDesc:
        'Downloads a timestamped file containing syllabus checklists, past paper scores, error logs, focus history, custom vault notes, and settings.',
      exportBtn: 'Download Backup File',
      importTitle: 'Import / Restore Backup',
      importDesc:
        'Upload a previously exported LankaAL .json backup file. You will review a summary before replacing current data.',
      chooseFileBtn: 'Select .json Backup File',
      confirmTitle: 'Confirm Data Restore',
      confirmSubtitle:
        'Restoring will replace your current browser progress with the data in this backup file:',
      exportedOnLabel: 'Exported on',
      summaryLessons: 'Syllabus units',
      summaryPapers: 'Papers & submissions',
      summaryScores: 'Score entries',
      summaryErrors: 'Error log entries',
      summaryFocus: 'Focus sessions',
      summaryVault: 'Vault formulas & notes',
      confirmRestoreBtn: 'Confirm & Restore',
      cancelBtn: 'Cancel',
      invalidFileError:
        'Invalid backup file. Please select a valid LankaAL Study Hub JSON backup.',
      exportSuccessToast: 'Backup file downloaded successfully.',
      restoreSuccessToast: 'All progress restored from backup successfully.',
    },
    zscore: {
      title: 'University Target & Z-Score Estimator',
      subtitle:
        'Benchmark your estimated A/L Z-score against Sri Lankan state university degree targets and track your gap.',
      disclaimerTitle: 'Indicative Study Target Only',
      disclaimerBody:
        'Official UGC cut-off Z-scores vary every year based on national exam difficulty, district performance, and UGC handbook rules. Reference values below are indicative study benchmarks and not an official UGC guarantee.',
      profileTitle: 'Student Profile & Target Z-Score',
      streamLabel: 'Academic Stream',
      districtLabel: 'District (25 Districts)',
      quotaModeLabel: 'Selection Basis',
      districtQuota: 'District Quota',
      meritQuota: 'All-Island Merit',
      targetZLabel: 'Estimated / Target Z-Score',
      marksSuggestLabel: 'Avg Past Paper Marks (%) → Suggest Z-Score',
      marksSuggestPlaceholder: 'e.g. 74',
      useLoggedAvgBtn: 'Use Tracked Avg',
      applySuggestedBtn: 'Apply Est.',
      suggestedBandLabel: 'Indicative Z-score band',
      coursesTitle: 'Degree Course Match & Gap Tracker',
      coursesSubtitle:
        'Edit any reference cutoff Z-score directly to match the latest UGC handbook, and pin 1 dream course to your Overview.',
      resetDefaultsBtn: 'Reset Cutoffs',
      colCourse: 'Degree Program & University',
      colReferenceZ: 'Target Z',
      colYourZ: 'Your Z',
      colGap: 'Gap',
      colStatus: 'Status',
      colPin: 'Dream Goal',
      statusOnTrack: 'On Track / Target Met',
      statusClose: 'Close (Push Harder)',
      statusStretch: 'Stretch Goal',
      pinnedBadge: 'Pinned',
      pinBtn: 'Pin Goal',
      editableHint: 'Click any Target Z input to customize with latest UGC handbook values.',
      meritNote: 'All-Island Merit mode applies a merit adjustment (+0.05 to +0.14) over baseline district cutoffs.',
    },
    shareCard: {
      modalTitle: 'Share Progress Card',
      modalSubtitle: 'Generate a crisp PNG snapshot of your A/L prep for WhatsApp Status or Stories.',
      closeBtn: 'Close',
      formatLabel: 'Card Format',
      formatStory: '9:16 Story / Status',
      formatSquare: '1:1 Square',
      themeLabel: 'Visual Theme',
      themeDarkNeon: 'Dark Neon',
      themeSlateMinimal: 'Slate Minimal',
      themeWarmStudy: 'Warm Study',
      badgeLabel: 'Highlight Badge',
      badgeNone: 'Standard',
      badgeWeekly: 'Weekly Recap',
      badgeMilestone: 'Milestone',
      badgeChallenge: 'Buddy Challenge',
      includeChallengeLabel: 'Show Weekly Buddy Challenge on Card',
      challengeCtaFieldLabel: 'Challenge Call-to-Action',
      mottoLabel: 'Personal Motto / Status Note (Optional)',
      mottoPlaceholder: 'e.g. Staying consistent — 1 unit closer every day.',
      downloadBtn: 'Download PNG',
      copyTextBtn: 'Copy Share Text',
      copiedBtn: 'Copied!',
      shareBtn: 'Share',
      cardEyebrow: 'G.C.E. A/L PROGRESS SNAPSHOT',
      cardSyllabus: 'Syllabus Mastery',
      cardUnits: 'units completed',
      cardAvgScore: 'Avg Paper Score',
      cardRecentScore: 'Latest Score',
      cardStreak: 'Study Streak',
      cardFocus: 'Total Focus Time',
      cardDreamTarget: 'Target Degree & Z-Score',
      cardDaysLeft: 'Days to Exam',
      cardFooter: 'LankaAL Study Hub',
      cardNoScore: 'No logs yet',
      cardDaysUnit: 'days',
      cardMinsUnit: 'mins',
      cardWeeklyTag: 'WEEKLY RECAP',
      cardMilestoneTag: 'MILESTONE',
      cardChallengeTag: 'BUDDY CHALLENGE',
      cardChallengeGoal: 'Weekly Challenge',
      cardChallengeProgress: 'Progress',
      cardChallengeGoalMet: 'Goal Met',
    },
    auth: {
      welcomeTitle: 'Student Profile & Local Account',
      welcomeSubtitle:
        'Pick a saved profile or create one with just a nickname, stream, and district — no email or password needed.',
      tabLogin: 'Switch / Log In',
      tabSignup: 'Create Profile',
      tabReset: 'Reset Profile PIN',
      fullNameLabel: 'Nickname / Display Name',
      fullNamePlaceholder: 'e.g. Kavindu P.',
      identifierLabel: 'Nickname / Display Name',
      identifierPlaceholder: 'e.g. Kavindu P.',
      streamLabel: 'A/L Stream',
      districtLabel: 'District',
      pinLabel: '4-Digit Profile PIN (Optional)',
      pinOptionalHint:
        'Leave blank for one-click switching on this device, or set 4 digits (hashed with SHA-256).',
      pinPlaceholder: '4 digits (optional)',
      confirmPinLabel: 'Confirm PIN',
      newPinLabel: 'New 4-Digit PIN (Optional)',
      removePinHint: 'Leave blank to remove the PIN and allow one-click switching.',
      oneClickBadge: 'One-click',
      pinProtectedBadge: 'PIN',
      noProfilesYet: 'No saved student profiles on this browser yet. Create one to get started!',
      selectProfilePrompt: 'Saved Student Profiles',
      enterPinFor: 'Enter PIN for',
      loginSubmitBtn: 'Open Profile',
      signupSubmitBtn: 'Create Student Profile',
      resetSubmitBtn: 'Save Profile PIN',
      forgotPinLink: 'Forgot / Reset PIN?',
      backToLoginLink: 'Back to Profiles',
      continueAsGuestBtn: 'Continue as Guest',
      guestFootnote: 'No profile needed — you can create or switch anytime from the header.',
      localIsolationHint:
        'Optional PINs are hashed with SHA-256 locally. Student profiles stay strictly separate from the Admin Dashboard.',
      errRequiredName: 'Please enter a Nickname / Display Name.',
      errPinFormat: 'Profile PIN must be exactly 4 digits (or left blank).',
      errPinRequired: 'Please enter your Profile PIN to unlock this profile.',
      errDuplicateAccount: 'A profile with this nickname already exists on this browser.',
      errAccountNotFound: 'No local student profile found with that name.',
      errWrongPin: 'Incorrect PIN. Try again or use "Forgot / Reset PIN?".',
      resetSuccessMsg: 'Profile PIN updated! You can now open your profile.',
      signupSuccessToast: 'Student profile created! Welcome to LankaAL Study Hub.',
      loginSuccessToast: 'Welcome back!',
      logoutToast: 'Switched to Guest mode.',
      profileSavedToast: 'Student profile updated.',
      menuEditProfile: 'Edit Profile',
      menuSwitchAccount: 'Switch Profile',
      menuLogout: 'Log Out (Guest Mode)',
      menuSavedAccounts: 'Saved Local Profiles',
      guestBannerTitle: 'Exploring in Guest Mode',
      guestBannerDesc:
        'Create a quick local profile (no email or password required) to keep separate syllabus progress, scores, and goals.',
      guestBannerCta: 'Create / Switch Profile',
      editProfileTitle: 'Edit Student Profile',
      editProfileSubtitle:
        'Update your nickname, A/L stream, district, and primary university goal.',
      targetZLabel: 'Target / Est. Z-Score',
      pinnedCourseLabel: 'Pinned Dream Course',
      saveProfileBtn: 'Save Profile',
      cancelBtn: 'Cancel',
      closeBtn: 'Close',
    },
  },
  si: {
    brandName: 'LankaAL Hub',
    nav: {
      overview: 'දළ විශ්ලේෂණය',
      papers: 'ප්‍රශ්න පත්‍ර',
      practice: 'පුහුණුවීම්',
      vault: 'සූත්‍ර එකතුව',
      errorLog: 'වැරදුණු ප්‍රශ්න',
      zscore: 'Z-ලකුණු',
      admin: 'පරිපාලක',
    },
    header: {
      darkMode: 'අඳුරු',
      lightMode: 'ආලෝක',
      langToggle: 'EN',
      backupBtn: 'උපස්ථය',
      signInBtn: 'පිවිසෙන්න',
      guestLabel: 'ආගන්තුක',
    },
    pwa: {
      installBtn: 'ඇප් එක ස්ථාපනය කරන්න',
      installBtnShort: 'ස්ථාපනය',
      iosModalTitle: 'iPhone / iPad හි LankaAL ස්ථාපනය කරන්න',
      iosModalSubtitle: 'අන්තර්ජාලය නොමැතිව වුවද ඉක්මනින් භාවිතා කිරීමට ඔබේ Home Screen එකට එක් කරන්න.',
      iosStep1: 'Safari toolbar හි ඇති Share බොත්තම ඔබන්න.',
      iosStep2: 'පහළට scroll කර "Add to Home Screen" තෝරන්න.',
      iosStep3: 'ස්ථාපනය අවසන් කිරීමට ඉහළින් ඇති "Add" ඔබන්න.',
      iosGotIt: 'හරි, තේරුණා',
      offlineBanner: 'නොබැඳි ප්‍රකාරය — සුරැකි අධ්‍යයන දත්ත ක්‍රියාත්මකයි',
    },
    overview: {
      eyebrow: 'අ.පො.ස. උසස් පෙළ විද්‍යා අධ්‍යයන මධ්‍යස්ථානය',
      heroTitle: 'භෞතික හා ජීව විද්‍යා සිසුන් සඳහා ක්‍රමවත් විභාග සූදානම.',
      heroSubtitle:
        'විෂය නිර්දේශ ඒකක වෙන් වෙන්ව සම්පූර්ණ කරන්න, කාල සීමාවකට අනුව පසුගිය ප්‍රශ්න පත්‍ර පුහුණු වන්න, සහ ඔබගේ සියලු දත්ත ස්වයංක්‍රීයව සුරකින්න.',
      examDateLabel: 'උසස් පෙළ විභාග දිනය',
      daysLeftUnit: 'දින ඉතිරිව ඇත',
      examPassed: 'විභාග දිනය එළඹ ඇත',
      kpiDays: 'විභාගයට ඉතිරි දින',
      kpiSyllabus: 'විෂය නිර්දේශ ප්‍රගතිය',
      kpiFocus: 'මුළු අධ්‍යයන කාලය',
      kpiAverage: 'සාමාන්‍ය ලකුණු',
      kpiNoScores: 'තවම ලකුණු නැත',
      minutesUnit: 'මිනි.',
      lessonsCount: 'ඒකක',
      streamTitle: 'විෂය ධාරාව සහ විෂයයන්',
      thirdSubjectLabel: '3වන විෂය',
      syllabusTitle: 'විෂය නිර්දේශ පිරික්සුම් ලැයිස්තුව',
      syllabusSubtitle: 'අවසන් කළ ඒකක සලකුණු කරන්න හෝ ඔබේම අමතර මාතෘකා එක් කරන්න.',
      addLessonPlaceholder: 'නව පාඩම් ඒකකයක් හෝ මාතෘකාවක් එක් කරන්න...',
      addLessonBtn: 'එක් කරන්න',
      completedLabel: 'සම්පූර්ණයි',
      resetSubjectBtn: 'සලකුණු ඉවත් කරන්න',
      deleteCustom: 'ඉවත් කරන්න',
      streakTitle: 'අධ්‍යයන අඛණ්ඩතාව (Study Streak)',
      streakSubtitle: 'අවම වශයෙන් එක් අධ්‍යයන වාරයක් හෝ සටහන් කළ අඛණ්ඩ දින ගණන.',
      streakDaySingular: 'දිනයයි',
      streakDaysPlural: 'දින',
      streakActiveToday: 'අද දිනය සටහන් වී ඇත — අඛණ්ඩතාව සක්‍රීයයි',
      streakExtendToday: 'ඔබේ අඛණ්ඩතාව ඉදිරියට ගෙන යාමට අද අධ්‍යයන වාරයක් සටහන් කරන්න',
      streakStartPrompt: 'අඛණ්ඩතාව ආරම්භ කිරීමට පුහුණුවීම් තුළින් අධ්‍යයන වාරයක් සම්පූර්ණ කරන්න',
      streakBestLabel: 'හොඳම අඛණ්ඩතාව',
      streakLast7Days: 'පසුගිය දින 7',
      streakLoggedLabel: 'අධ්‍යයන වාර සටහන් විය',
      streakNoLogLabel: 'සටහන් නැත',
      weeklyChartTitle: 'සතිපතා අධ්‍යයන පැය',
      weeklyChartSubtitle: 'මෙම සතියේ (සඳුදා – ඉරිදා) එක් එක් දිනය සඳහා සටහන් කළ මුළු අධ්‍යයන පැය ගණන.',
      weeklyTotalLabel: 'සතියේ මුළු කාලය',
      weeklyPeakLabel: 'වඩාත් ඵලදායී දිනය',
      weeklyNoPeak: 'මෙම සතියේ සටහන් නැත',
      hoursUnit: 'පැය',
      dreamCourseLabel: 'ප්‍රධාන ඉලක්ක පාඨමාලාව',
      dreamTargetZ: 'ඉලක්ක Z-අගය',
      dreamCurrentZ: 'ඔබේ ඇස්තමේන්තු Z',
      dreamGapLabel: 'පරතරය',
      dreamStartTimer: 'අධ්‍යයන කාල ගණකය',
      dreamReviewErrors: 'වැරදුණු ප්‍රශ්න බලන්න',
      dreamEditTarget: 'Z-ලකුණු වෙනස් කරන්න',
      shareProgressBtn: 'ප්‍රගතිය බෙදාගන්න',
    },
    challenge: {
      title: 'මිතුරු අධ්‍යයන අභියෝගය (Study Buddy)',
      subtitle:
        'සතිපතා ධනාත්මක අධ්‍යයන ඉලක්කයක් තබා, මිතුරෙකුට ආරාධනා කර එකට ඉදිරියට යන්න.',
      goalTypeLabel: 'සතිපතා ඉලක්ක වර්ගය',
      typeTargetScore: 'ඉලක්ක ලකුණු',
      typePapersCompleted: 'සතියේ ප්‍රශ්න පත්‍ර',
      typeFocusHours: 'සතියේ අධ්‍යයන පැය',
      targetValueLabel: 'සතිපතා ඉලක්කය',
      ctaLabel: 'මිතුරන් දිරිගන්වන පණිවිඩය (කාඩ්පතේ සහ ආරාධනයේ පෙන්වයි)',
      ctaPlaceholder: 'උදා: මේ සතියේ 75+ ගමුද?',
      resetCtaBtn: 'ස්වයං පෙළ',
      yourProgressTitle: 'ඔබේ මෙම සතියේ ප්‍රගතිය',
      thisWeekLabel: 'සඳුදා – ඉරිදා',
      goalMetBadge: 'සතිපතා ඉලක්කය සපුරා ඇත',
      weekNoPapersHint: 'මෙම සතියේ තවම ප්‍රශ්න පත්‍ර සටහන් නැත',
      copyInviteBtn: 'ආරාධනය පිටපත් කරන්න',
      inviteCopiedBtn: 'පිටපත් කළා!',
      shareChallengeCardBtn: 'අභියෝග කාඩ්පත බෙදාගන්න',
      buddyCardTitle: 'මිතුරා සමඟ සමගාමී ප්‍රගතිය',
      buddyCardSubtitle: 'තරඟකාරී පීඩනයකින් තොරව මිතුරෙකු සමඟ අඛණ්ඩව ඉදිරියට.',
      logBuddyBtn: 'මිතුරාගේ ඉලක්කය එක් කරන්න',
      editBuddyBtn: 'යාවත්කාලීන කරන්න',
      clearBuddyBtn: 'ඉවත් කරන්න',
      buddyNameLabel: 'මිතුරාගේ නම',
      buddyNamePlaceholder: 'උදා: කසුන් / නෙත්මි',
      buddyTargetLabel: 'මිතුරාගේ ඉලක්කය',
      buddyTargetPlaceholder: 'උදා: ලකුණු 75+ / පැය 12',
      buddyProgressLabel: 'මිතුරාගේ දැනට ලකුණු / ප්‍රගතිය',
      buddyProgressPlaceholder: 'උදා: ලකුණු 72 / පැය 8.5',
      saveBuddyBtn: 'සුරකින්න',
      cancelBtn: 'අවලංගු කරන්න',
      youLabel: 'ඔබ',
      targetShort: 'ඉලක්කය',
      progressShort: 'ප්‍රගතිය',
      buddyEncouragement: 'එකිනෙකා දිරිමත් කරමින් පියවරෙන් පියවර උසස් පෙළ ජය ගනිමු.',
      buddyEmptyHint:
        'මිතුරෙකුගේ ඉලක්කයක් මෙහි සටහන් කර ඔබේ පුවරුවේ පැත්තකින් සමගාමීව බලාගන්න.',
      inviteTemplateHeading: 'LankaAL මිතුරු අධ්‍යයන අභියෝගය',
      inviteTemplateJoin: 'මාත් එක්ක එකතු වෙලා ඔබේ සතිපතා ඉලක්කය සටහන් කරන්න:',
      marksUnit: 'ලකුණු',
      papersUnit: 'පත්‍ර',
      hoursUnit: 'පැය',
    },
    papers: {
      title: 'පසුගිය ප්‍රශ්න පත්‍ර සහ ලකුණු පටිපාටි',
      subtitle:
        'අ.පො.ස. උසස් පෙළ ජාතික විභාග ප්‍රශ්න පත්‍ර, පළාත් හා ප්‍රධාන පාසල් වාර විභාග ප්‍රශ්න පත්‍ර සහ ලකුණු දීමේ පටිපාටි.',
      submitCta: 'ප්‍රශ්න පත්‍රයක් එවන්න',
      searchPlaceholder: 'නම, පාසල, වර්ෂය හෝ මාතෘකාව සොයන්න...',
      allStreams: 'සියලු අංශ',
      allSubjects: 'සියලු විෂයයන්',
      allYears: 'සියලු වර්ෂ',
      allTypes: 'සියලු වර්ග',
      clearFilters: 'පෙරහන් ඉවත් කරන්න',
      noResults: 'ඔබගේ තේරීමට ගැලපෙන ප්‍රශ්න පත්‍ර හමු නොවීය.',
      viewDownload: 'විස්තර / බාගත',
      openLink: 'සබැඳිය විවෘත කරන්න',
      closeModal: 'වසන්න',
      sourceLabel: 'මූලාශ්‍රය',
      notesLabel: 'සටහන් සහ ආවරණය',
      submitModalTitle: 'ප්‍රශ්න පත්‍රයක් ඉදිරිපත් කරන්න',
      submitModalSubtitle:
        'සිසුන් ඉදිරිපත් කරන ප්‍රශ්න පත්‍ර පරිපාලක අනුමැතියෙන් පසු ප්‍රධාන ලැයිස්තුවට එක් කෙරේ.',
      paperTitleLabel: 'ප්‍රශ්න පත්‍රයේ නම',
      paperTitlePlaceholder: 'උදා: 2024 භෞතික විද්‍යාව II - බස්නාහිර පළාත් 3වන වාරය',
      streamLabel: 'විෂය ධාරාව',
      bothStreams: 'අංශ දෙකම (භෞතික / රසායන)',
      subjectLabel: 'විෂය',
      yearLabel: 'වර්ෂය',
      typeLabel: 'ප්‍රශ්න පත්‍ර වර්ගය',
      linkLabel: 'සබැඳිය (URL / Drive Link)',
      linkPlaceholder: 'https://drive.google.com/... හෝ වෙබ් සබැඳිය',
      submitterLabel: 'ඔබේ නම හෝ පාසල (අත්‍යවශ්‍ය නොවේ)',
      submitterPlaceholder: 'උදා: කසුන් පී. — ගාල්ල',
      notesPlaceholder: 'මාධ්‍යය, කොටස (බහුවරණ / රචනා) හෝ වෙනත් සටහන්...',
      submitPaperBtn: 'අනුමැතිය සඳහා යොමු කරන්න',
      submittedSuccess: 'සාර්ථකව යොමු කරන ලදී! පරිපාලක අනුමැතියෙන් පසු දිස්වනු ඇත.',
      cancel: 'අවලංගු කරන්න',
      previewNote: 'පහත විස්තර පරීක්ෂා කරන්න හෝ අමුණා ඇති සබැඳිය හරහා ප්‍රවේශ වන්න.',
      copySummary: 'විස්තර පිටපත් කරන්න',
      copied: 'පිටපත් විය',
      featuredBadge: 'විශේෂිත',
      newBadge: 'නව',
    },
    practice: {
      title: 'විභාග කාල ගණකය, අවධානය සහ ලකුණු සටහන',
      subtitle:
        'උසස් පෙළ බහුවරණ හා රචනා විභාග කාල සීමාවන් පුහුණු වන්න, අවධාන කාල ගණකය භාවිතා කර ඔබේ ලකුණු ප්‍රගතිය බලන්න.',
      paperTimerTitle: 'ප්‍රශ්න පත්‍ර පුහුණු කාල ගණකය',
      paperTimerSubtitle: 'I වන කොටස (MCQ - පැය 2) සහ II වන කොටස (ව්‍යුහගත/රචනා - පැය 3) සඳහා.',
      mcqPreset: 'බහුවරණ (පැය 2)',
      essayPreset: 'රචනා / II (පැය 3)',
      customMinutes: 'අභිරුචි (මිනි.)',
      start: 'ආරම්භ කරන්න',
      pause: 'නවතන්න',
      resume: 'ඉදිරියට',
      reset: 'නැවත සකසන්න',
      useTimeForScore: 'ගතවූ කාලය ලකුණු පෝරමයට ගන්න',
      focusTitle: 'අධ්‍යයන අවධාන කාල ගණකය',
      focusSubtitle: 'Pomodoro සහ ගැඹුරු අධ්‍යයන කාල සැසි ස්වයංක්‍රීයව සුරැකේ.',
      pomodoro25: '25 / 5 පොමොඩෝරෝ',
      deep50: '50 / 10 ගැඹුරු අධ්‍යයනය',
      sprint90: '90 / 15 විභාග වාරය',
      focusPhase: 'අධ්‍යයන වාරය',
      breakPhase: 'විවේක කාලය',
      switchToBreak: 'විවේකයට මාරු වන්න',
      switchToFocus: 'අධ්‍යයනයට මාරු වන්න',
      logFocusNow: 'අධ්‍යයන කාලය සුරකින්න',
      focusLoggedToast: 'අධ්‍යයන කාලය ඔබේ ප්‍රගතියට එක් කරන ලදී.',
      scoreTrackerTitle: 'පසුගිය ප්‍රශ්න පත්‍ර ලකුණු සටහන',
      scoreTrackerSubtitle: 'කාලයත් සමඟ ඔබේ ලකුණු (0–100) වර්ධනය නිරීක්ෂණය කරන්න.',
      paperNameLabel: 'ප්‍රශ්න පත්‍රය / වර්ෂය',
      paperNamePlaceholder: 'උදා: 2023 උසස් පෙළ භෞතික විද්‍යාව MCQ',
      marksLabel: 'ලකුණු (0–100)',
      timeTakenLabel: 'ගතවූ කාලය (මිනි.)',
      logScoreBtn: 'ලකුණු සටහන් කරන්න',
      chartTitle: 'ලකුණු ප්‍රගති ප්‍රස්තාරය',
      chartEmpty: 'ප්‍රස්තාරය දැකීමට අවම වශයෙන් ලකුණු සටහන් දෙකක්වත් එක් කරන්න.',
      historyTitle: 'සටහන් කළ ප්‍රශ්න පත්‍ර ලකුණු',
      noScoresYet: 'තවම ලකුණු සටහන් කර නැත. ඉහත පෝරමයෙන් ඔබේ පළමු ලකුණු සටහන එක් කරන්න.',
      deleteEntry: 'මකන්න',
      minsShort: 'මි.',
    },
    vault: {
      title: 'සූත්‍ර සහ සංකල්ප එකතුව',
      subtitle:
        'ඉක්මන් පුනරීක්ෂණය සඳහා අත්‍යවශ්‍ය සමීකරණ, භෞතික නියම, රසායනික මූලධර්ම සහ ජීව විද්‍යාත්මක අර්ථ දැක්වීම්.',
      equationsMode: 'සමීකරණ සහ නියම',
      conceptsMode: 'අර්ථ දැක්වීම් සහ ප්‍රධාන සංකල්ප',
      searchPlaceholder: 'සූත්‍ර, නියම හෝ අර්ථ දැක්වීම් සොයන්න...',
      allSubjects: 'සියලු විෂයයන්',
      addCardBtn: 'නව සටහනක් එක් කරන්න',
      addCardTitle: 'නව සූත්‍රයක් හෝ සංකල්පයක් එක් කරන්න',
      categoryLabel: 'වර්ගය',
      titleLabel: 'මාතෘකාව / නියමයේ නම',
      formulaLabel: 'සමීකරණය / ප්‍රධාන කරුණ',
      explanationLabel: 'විස්තරය සහ විභාග ඉඟිය',
      topicLabel: 'ඒකකය / මාතෘකාව',
      saveCard: 'සුරකින්න',
      noMatches: 'ඔබගේ සෙවුමට ගැලපෙන සූත්‍ර හෝ සංකල්ප හමු නොවීය.',
      deleteCard: 'ඉවත් කරන්න',
    },
    admin: {
      lockTitle: 'පරිපාලක පාලන පුවරුව',
      lockSubtitle:
        'ප්‍රශ්න පත්‍ර, දැන්වීම්, සූත්‍ර එකතුව සහ විෂය නිර්දේශ ඒකක කළමනාකරණයට PIN අංකය ඇතුළත් කරන්න.',
      pinPlaceholder: 'PIN අංකය',
      unlockBtn: 'විවෘත කරන්න',
      invalidPin: 'වැරදි PIN අංකයකි. නැවත උත්සාහ කරන්න.',
      defaultPinHint: 'මුල් පෙරනිමි PIN අංකය: 1234',
      dashboardTitle: 'පරිපාලක පුවරුව',
      dashboardSubtitle:
        'ප්‍රශ්න පත්‍ර අනුමත කරන්න, සිසුන්ට දැන්වීම් පළ කරන්න, සූත්‍ර එකතුව සහ විෂය ඒකක යාවත්කාලීන කරන්න.',
      lockBtn: 'අගුළු දමන්න',
      statApproved: 'අනුමත ප්‍රශ්න පත්‍ර',
      statPending: 'අනුමැතිය බලාපොරොත්තුවෙන්',
      statVaultCards: 'සූත්‍ර සහ සංකල්ප කාඩ්පත්',
      statActiveAnnouncements: 'සක්‍රිය දැන්වීම්',
      statSessions: 'අධ්‍යයන වාර',
      statFocusMins: 'මුළු අධ්‍යයන මිනිත්තු',
      tabModeration: 'ප්‍රශ්න පත්‍ර සහ අනුමැතිය',
      tabAnnouncements: 'දැන්වීම් කළමනාකරු',
      tabVault: 'සූත්‍ර සහ සංකල්ප කළමනාකරු',
      tabSyllabus: 'විෂය ඒකක සංස්කාරකය',
      tabSecurity: 'PIN ආරක්ෂාව',
      pendingTitle: 'සිසුන්ගෙන් ලැබුණු ප්‍රශ්න පත්‍ර',
      pendingEmpty: 'දැනට අනුමැතිය සඳහා රැඳී ඇති ප්‍රශ්න පත්‍ර නොමැත.',
      approveBtn: 'අනුමත කරන්න',
      editBtn: 'සංස්කරණය',
      rejectBtn: 'ප්‍රතික්ෂේප',
      selectAll: 'සියල්ල තෝරන්න',
      selectedCount: 'තෝරා ඇත',
      bulkApproveBtn: 'තෝරාගත් ඒවා අනුමත කරන්න',
      bulkDeleteBtn: 'තෝරාගත් ඒවා මකන්න',
      bulkFeatureBtn: 'විශේෂිත තත්ත්වය මාරු කරන්න',
      bulkNewBtn: 'නව ලේබලය මාරු කරන්න',
      clearSelection: 'හිස් කරන්න',
      featuredBadge: 'විශේෂිත',
      newBadge: 'නව',
      toggleFeaturedAria: 'විශේෂිත ලේබලය මාරු කරන්න',
      toggleNewAria: 'නව ලේබලය මාරු කරන්න',
      markFeaturedLabel: 'විශේෂිත / ඉහළින් පෙන්වන්න',
      markNewLabel: 'නව ලෙස සලකුණු කරන්න',
      addDirectTitle: 'සෘජුවම ප්‍රශ්න පත්‍රයක් එක් කරන්න',
      addDirectBtn: 'ප්‍රකාශයට පත් කරන්න',
      manageTitle: 'අනුමත කළ ප්‍රශ්න පත්‍ර කළමනාකරණය',
      pinSettingsTitle: 'ආරක්ෂක PIN සැකසුම්',
      newPinLabel: 'නව PIN අංකය (ඉලක්කම් 4–8)',
      updatePinBtn: 'PIN යාවත්කාලීන කරන්න',
      pinUpdated: 'PIN අංකය යාවත්කාලීන කරන ලදී.',
      editModalTitle: 'ප්‍රශ්න පත්‍ර විස්තර සංස්කරණය',
      saveChanges: 'වෙනස්කම් සුරකින්න',
      submittedBy: 'ඉදිරිපත් කළේ',
      announcementsTitle: 'දැන්වීම් සහ නිවේදන කළමනාකරු',
      announcementsSubtitle:
        'සිසුන්ගේ ප්‍රධාන පුවරුවේ දිස්වන යාවත්කාලීන, විභාග ඉඟි හෝ හදිසි දැනුම්දීම් කළමනාකරණය කරන්න.',
      addAnnouncementBtn: 'නව දැන්වීමක්',
      editAnnouncementTitle: 'දැන්වීම සංස්කරණය කරන්න',
      createAnnouncementTitle: 'නව දැන්වීමක් සාදන්න',
      annCategoryLabel: 'වර්ගය',
      catUpdate: 'යාවත්කාලීන',
      catExamTip: 'විභාග ඉඟිය',
      catAlert: 'අවධානයට',
      annTitleEnLabel: 'මාතෘකාව (ඉංග්‍රීසි)',
      annTitleSiLabel: 'මාතෘකාව (සිංහල - අත්‍යවශ්‍ය නොවේ)',
      annMessageEnLabel: 'පණිවිඩය (ඉංග්‍රීසි)',
      annMessageSiLabel: 'පණිවිඩය (සිංහල - අත්‍යවශ්‍ය නොවේ)',
      annExpiryLabel: 'අවසන් වන දිනය (අත්‍යවශ්‍ය නොවේ)',
      annNoExpiry: 'දින සීමාවක් නැත',
      annActiveLabel: 'සක්‍රියයි (සිසුන්ට පෙන්වන්න)',
      annActiveStatus: 'සක්‍රියයි',
      annInactiveStatus: 'අක්‍රියයි',
      annExpiredStatus: 'කල් ඉකුත් වී ඇත',
      annEmpty: 'තවම දැන්වීම් කිසිවක් නිර්මාණය කර නැත.',
      dismissBanner: 'දැන්වීම ඉවත් කරන්න',
      vaultTitle: 'සූත්‍ර සහ සංකල්ප එකතු කළමනාකරු',
      vaultSubtitle:
        'සියලුම සිසුන් සඳහා පෙරනිමි සමීකරණ, නියම සහ අර්ථ දැක්වීම් එක් කරන්න, සංස්කරණය කරන්න හෝ ඉවත් කරන්න.',
      addVaultBtn: 'නව කාඩ්පතක් එක් කරන්න',
      editVaultTitle: 'කාඩ්පත සංස්කරණය කරන්න',
      createVaultTitle: 'නව සූත්‍ර / සංකල්ප කාඩ්පතක්',
      vaultCategoryLabel: 'අංශය',
      vaultSubjectLabel: 'විෂය',
      vaultTopicLabel: 'ඒකකය / මාතෘකාව',
      vaultTitleEnLabel: 'මාතෘකාව (ඉංග්‍රීසි)',
      vaultTitleSiLabel: 'මාතෘකාව (සිංහල - අත්‍යවශ්‍ය නොවේ)',
      vaultFormulaLabel: 'සමීකරණය / ප්‍රධාන කරුණ',
      vaultExplanationEnLabel: 'විස්තරය සහ ඉඟිය (ඉංග්‍රීසි)',
      vaultExplanationSiLabel: 'විස්තරය සහ ඉඟිය (සිංහල - අත්‍යවශ්‍ය නොවේ)',
      vaultEmpty: 'මෙම පෙරහනට ගැලපෙන කාඩ්පත් නොමැත.',
      syllabusTitle: 'විෂය නිර්දේශ ඒකක සංස්කාරකය',
      syllabusSubtitle:
        'ඕනෑම විෂය ධාරාවකට සහ විෂයකට අමතර ඒකක එක් කරන්න හෝ පෙරනිමි ඒකක වෙත නැවත සකසන්න.',
      syllabusStreamLabel: 'විෂය ධාරාව',
      syllabusSubjectLabel: 'විෂය',
      syllabusUnitNumLabel: 'ඒකක අංකය',
      syllabusTitleEnLabel: 'ඒකකයේ නම (ඉංග්‍රීසි)',
      syllabusTitleSiLabel: 'ඒකකයේ නම (සිංහල - අත්‍යවශ්‍ය නොවේ)',
      syllabusAddUnitBtn: 'ඒකකය එක් කරන්න',
      syllabusResetSubjectBtn: 'මෙම විෂය පෙරනිමියට ගන්න',
      syllabusResetAllBtn: 'සියලු අමතර ඒකක ඉවත් කරන්න',
      syllabusCoreBadge: 'පෙරනිමි',
      syllabusAdminBadge: 'පරිපාලක එක් කළ',
      syllabusUnitsCount: 'ඒකක',
    },
    errorLog: {
      title: 'වැරදුණු ප්‍රශ්න සටහන් පොත',
      subtitle:
        'පසුගිය විභාග හා වාර විභාගවලදී වැරදුණු අපහසු ප්‍රශ්න සටහන් කර විභාගයට පෙර ඉක්මනින් පුනරීක්ෂණය කරන්න.',
      addEntryBtn: 'වරදක් සටහන් කරන්න',
      modalTitleAdd: 'වැරදුණු ප්‍රශ්නයක් එක් කරන්න',
      modalTitleEdit: 'සටහන සංස්කරණය කරන්න',
      totalCount: 'මුළු සටහන්',
      needsReviewCount: 'පුනරීක්ෂණය අවශ්‍යයි',
      masteredCount: 'ප්‍රගුණ කර ඇත',
      filterAllStatus: 'සියලු තත්ත්ව',
      filterNeedsReview: 'පුනරීක්ෂණය අවශ්‍යයි',
      filterMastered: 'ප්‍රගුණ කළ ඒවා',
      searchPlaceholder: 'මාතෘකාව, ප්‍රශ්න පත්‍රය හෝ වරද සොයන්න...',
      subjectLabel: 'විෂය',
      topicLabel: 'ඒකකය / මාතෘකාව',
      topicPlaceholder: 'උදා: භ්‍රමණ ගතිකය / කාබනික සංස්ලේෂණය',
      sourceLabel: 'ප්‍රශ්න පත්‍රය / මූලාශ්‍රය',
      sourcePlaceholder: 'උදා: 2022 පසුගිය විභාගය Q14',
      mistakeLabel: 'මට වැරදුණු ආකාරය',
      mistakePlaceholder: 'වැරදුණු සූත්‍රය, ගණනය කිරීමේ දෝෂය හෝ උගුල විස්තර කරන්න...',
      solutionLabel: 'නිවැරදි සංකල්පය / විසඳුම',
      solutionPlaceholder: 'නිවැරදි ක්‍රමය, සූත්‍රය හෝ විසඳුම් පියවර සටහන් කරන්න...',
      masteredCheckbox: 'ප්‍රගුණ කළා / පරීක්ෂා කළා',
      statusNeedsReview: 'පුනරීක්ෂණය අවශ්‍යයි',
      statusMastered: 'ප්‍රගුණ කළා',
      saveBtn: 'සටහන් පොතට සුරකින්න',
      editBtn: 'සංස්කරණය',
      deleteBtn: 'මකන්න',
      emptyState: 'ඔබගේ පෙරහන්වලට ගැලපෙන වැරදුණු ප්‍රශ්න සටහන් හමු නොවීය.',
    },
    backup: {
      title: 'දත්ත උපස්ථ සහ ප්‍රතිසාධනය (Backup & Restore)',
      subtitle:
        'ඔබගේ සියලුම අධ්‍යයන ප්‍රගතිය JSON ගොනුවක් ලෙස බාගත කරගන්න හෝ පැරණි උපස්ථයකින් නැවත පිහිටුවන්න.',
      exportTitle: 'උපස්ථය බාගත කරන්න (.json)',
      exportDesc:
        'විෂය නිර්දේශ ප්‍රගතිය, ලකුණු සටහන්, වැරදුණු ප්‍රශ්න, අධ්‍යයන කාලය, සූත්‍ර සටහන් සහ සැකසුම් ඇතුළත් ගොනුවක් බාගත වේ.',
      exportBtn: 'උපස්ථ ගොනුව බාගන්න',
      importTitle: 'උපස්ථයකින් ප්‍රතිසාධනය කරන්න',
      importDesc:
        'පෙර බාගත කළ LankaAL .json උපස්ථ ගොනුවක් තෝරන්න. දත්ත ප්‍රතිස්ථාපනය කිරීමට පෙර සාරාංශය පරීක්ෂා කළ හැක.',
      chooseFileBtn: '.json උපස්ථ ගොනුව තෝරන්න',
      confirmTitle: 'ප්‍රතිසාධනය තහවුරු කරන්න',
      confirmSubtitle:
        'මෙමගින් දැනට ඇති බ්‍රවුසර දත්ත මෙම උපස්ථ ගොනුවේ ඇති දත්ත මගින් ප්‍රතිස්ථාපනය කෙරේ:',
      exportedOnLabel: 'උපස්ථ කළ දිනය',
      summaryLessons: 'විෂය ඒකක',
      summaryPapers: 'ප්‍රශ්න පත්‍ර',
      summaryScores: 'ලකුණු සටහන්',
      summaryErrors: 'වැරදුණු ප්‍රශ්න',
      summaryFocus: 'අධ්‍යයන වාර',
      summaryVault: 'සූත්‍ර සහ සටහන්',
      confirmRestoreBtn: 'තහවුරු කර ප්‍රතිසාධනය කරන්න',
      cancelBtn: 'අවලංගු කරන්න',
      invalidFileError:
        'වලංගු නොවන උපස්ථ ගොනුවකි. කරුණාකර නිවැරදි LankaAL Study Hub JSON ගොනුවක් තෝරන්න.',
      exportSuccessToast: 'උපස්ථ ගොනුව සාර්ථකව බාගත කරන ලදී.',
      restoreSuccessToast: 'සියලුම දත්ත උපස්ථයෙන් සාර්ථකව ප්‍රතිසාධනය කරන ලදී.',
    },
    zscore: {
      title: 'විශ්වවිද්‍යාල ඉලක්ක සහ Z-ලකුණු ඇස්තමේන්තුකරු',
      subtitle:
        'ශ්‍රී ලංකාවේ රාජ්‍ය විශ්වවිද්‍යාල උපාධි පාඨමාලා ඉලක්ක සමඟ ඔබේ ඇස්තමේන්තුගත Z-ලකුණු සංසන්දනය කර අධ්‍යයන ඉලක්ක හඹා යන්න.',
      disclaimerTitle: 'අධ්‍යයන ඉලක්ක මාර්ගෝපදේශයක් පමණි',
      disclaimerBody:
        'නිල UGC කඩඉම් Z-ලකුණු විභාගයේ දුෂ්කරතාව, දිස්ත්‍රික් ප්‍රතිඵල සහ UGC අත්පොතේ නීති මත වසරින් වසර වෙනස් වේ. මෙහි දැක්වෙන අගයන් අධ්‍යයන ඉලක්ක සඳහා වන අතර නිල UGC සහතිකයක් නොවේ.',
      profileTitle: 'ශිෂ්‍ය පැතිකඩ සහ ඉලක්ක Z-ලකුණු',
      streamLabel: 'විෂය ධාරාව',
      districtLabel: 'දිස්ත්‍රික්කය (දිස්ත්‍රික්ක 25)',
      quotaModeLabel: 'තේරීම් පදනම',
      districtQuota: 'දිස්ත්‍රික් කෝටාව',
      meritQuota: 'සමස්ත දිවයින කුසලතා',
      targetZLabel: 'ඇස්තමේන්තුගත / ඉලක්ක Z-අගය',
      marksSuggestLabel: 'සාමාන්‍ය ලකුණු (%) → ආසන්න Z-අගය',
      marksSuggestPlaceholder: 'උදා: 74',
      useLoggedAvgBtn: 'මගේ සාමාන්‍යය ගන්න',
      applySuggestedBtn: 'යොදන්න',
      suggestedBandLabel: 'ආසන්න Z-ලකුණු මට්ටම',
      coursesTitle: 'උපාධි පාඨමාලා ගැලපුම සහ පරතරය',
      coursesSubtitle:
        'නවතම UGC අත්පොතට අනුව ඕනෑම ඉලක්ක Z-අගයක් සෘජුවම සංස්කරණය කර, ඔබේ ප්‍රධාන සිහින පාඨමාලාව දළ විශ්ලේෂණයට pin කරන්න.',
      resetDefaultsBtn: 'මුල් අගයන්',
      colCourse: 'උපාධි පාඨමාලාව සහ විශ්වවිද්‍යාලය',
      colReferenceZ: 'ඉලක්ක Z',
      colYourZ: 'ඔබේ Z',
      colGap: 'පරතරය',
      colStatus: 'තත්ත්වය',
      colPin: 'ප්‍රධාන ඉලක්කය',
      statusOnTrack: 'ඉලක්කය සපුරා ඇත',
      statusClose: 'ඉතා ආසන්නයි (තව උත්සාහ කරන්න)',
      statusStretch: 'දිගු ඉලක්කයකි',
      pinnedBadge: 'Pin කළා',
      pinBtn: 'ඉලක්කය කරන්න',
      editableHint: 'නවතම කඩඉම් අගයන් අනුව ඕනෑම ඉලක්ක Z කොටුවක් ක්ලික් කර වෙනස් කළ හැක.',
      meritNote: 'සමස්ත දිවයින කුසලතා ප්‍රකාරයේදී මූලික කඩඉම් අගයට (+0.05 සිට +0.14 දක්වා) කුසලතා ගැලපුමක් එක් කෙරේ.',
    },
    shareCard: {
      modalTitle: 'ප්‍රගති කාඩ්පත බෙදාගන්න',
      modalSubtitle: 'WhatsApp Status හෝ Stories සඳහා ඔබේ උසස් පෙළ සූදානමේ පැහැදිලි PNG රූපයක් සාදන්න.',
      closeBtn: 'වසන්න',
      formatLabel: 'කාඩ්පත් ප්‍රමාණය',
      formatStory: '9:16 Story / Status',
      formatSquare: '1:1 සමචතුරස්‍රය',
      themeLabel: 'වර්ණ තේමාව',
      themeDarkNeon: 'Dark Neon',
      themeSlateMinimal: 'Slate Minimal',
      themeWarmStudy: 'Warm Study',
      badgeLabel: 'විශේෂ ලේබලය',
      badgeNone: 'සාමාන්‍ය',
      badgeWeekly: 'සතිපතා සාරාංශය',
      badgeMilestone: 'සන්ධිස්ථානය',
      badgeChallenge: 'මිතුරු අභියෝගය',
      includeChallengeLabel: 'කාඩ්පතේ මිතුරු අභියෝගය පෙන්වන්න',
      challengeCtaFieldLabel: 'අභියෝග දිරිගැන්වීමේ පෙළ',
      mottoLabel: 'පෞද්ගලික සටහන / ආදර්ශ පාඨය (විකල්ප)',
      mottoPlaceholder: 'උදා: දිනපතා ඒකකයක් බැගින් අඛණ්ඩව ඉදිරියට.',
      downloadBtn: 'PNG බාගත කරන්න',
      copyTextBtn: 'පෙළ පිටපත් කරන්න',
      copiedBtn: 'පිටපත් කළා!',
      shareBtn: 'බෙදාගන්න',
      cardEyebrow: 'අ.පො.ස. උසස් පෙළ ප්‍රගති සටහන',
      cardSyllabus: 'විෂය නිර්දේශ ප්‍රගතිය',
      cardUnits: 'ඒකක සම්පූර්ණයි',
      cardAvgScore: 'සාමාන්‍ය ලකුණු',
      cardRecentScore: 'අවසන් ලකුණු',
      cardStreak: 'අධ්‍යයන අඛණ්ඩතාව',
      cardFocus: 'මුළු අධ්‍යයන කාලය',
      cardDreamTarget: 'ඉලක්ක උපාධිය සහ Z-අගය',
      cardDaysLeft: 'විභාගයට ඉතිරි දින',
      cardFooter: 'LankaAL Study Hub',
      cardNoScore: 'තවම ලකුණු නැත',
      cardDaysUnit: 'දින',
      cardMinsUnit: 'මිනි.',
      cardWeeklyTag: 'සතිපතා සාරාංශය',
      cardMilestoneTag: 'සන්ධිස්ථානය',
      cardChallengeTag: 'මිතුරු අභියෝගය',
      cardChallengeGoal: 'සතිපතා අභියෝගය',
      cardChallengeProgress: 'ප්‍රගතිය',
      cardChallengeGoalMet: 'ඉලක්කය හරි!',
    },
    auth: {
      welcomeTitle: 'ශිෂ්‍ය පැතිකඩ සහ ගිණුම',
      welcomeSubtitle:
        'විද්‍යුත් තැපෑලක් හෝ දිගු මුරපදයක් නොමැතිව කෙටි නම, විෂය ධාරාව සහ දිස්ත්‍රික්කය පමණක් යොදා පැතිකඩක් සාදන්න හෝ මාරු වන්න.',
      tabLogin: 'පැතිකඩ / පිවිසෙන්න',
      tabSignup: 'නව පැතිකඩක්',
      tabReset: 'PIN අංකය යළි සකසන්න',
      fullNameLabel: 'කෙටි නම / සංදර්ශක නම',
      fullNamePlaceholder: 'උදා: කවිඳු පී.',
      identifierLabel: 'කෙටි නම / සංදර්ශක නම',
      identifierPlaceholder: 'උදා: කවිඳු පී.',
      streamLabel: 'උසස් පෙළ විෂය ධාරාව',
      districtLabel: 'දිස්ත්‍රික්කය',
      pinLabel: 'ඉලක්කම් 4ක PIN අංකය (අත්‍යවශ්‍ය නොවේ)',
      pinOptionalHint:
        'මෙම උපාංගයේ එක් ක්ලික් කිරීමකින් මාරු වීමට හිස්ව තබන්න, නැතහොත් ඉලක්කම් 4ක් යොදන්න (SHA-256 ලෙස සුරැකේ).',
      pinPlaceholder: 'ඉලක්කම් 4 (අත්‍යවශ්‍ය නොවේ)',
      confirmPinLabel: 'PIN තහවුරු කරන්න',
      newPinLabel: 'නව ඉලක්කම් 4ක PIN (අත්‍යවශ්‍ය නොවේ)',
      removePinHint: 'PIN ඉවත් කර එක්-ක්ලික් පිවිසුම සක්‍රිය කිරීමට හිස්ව තබන්න.',
      oneClickBadge: 'එක්-ක්ලික්',
      pinProtectedBadge: 'PIN',
      noProfilesYet: 'මෙම බ්‍රවුසරයේ තවම සුරැකි ශිෂ්‍ය පැතිකඩ නොමැත. ආරම්භ කිරීමට එකක් සාදන්න!',
      selectProfilePrompt: 'සුරැකි ශිෂ්‍ය පැතිකඩ',
      enterPinFor: 'PIN ඇතුළත් කරන්න:',
      loginSubmitBtn: 'පැතිකඩ විවෘත කරන්න',
      signupSubmitBtn: 'ශිෂ්‍ය පැතිකඩ සාදන්න',
      resetSubmitBtn: 'PIN අංකය සුරකින්න',
      forgotPinLink: 'PIN අමතකද / යළි සකසන්න?',
      backToLoginLink: 'පැතිකඩ වෙත ආපසු',
      continueAsGuestBtn: 'ආගන්තුකයෙකු ලෙස ඉදිරියට',
      guestFootnote: 'පැතිකඩක් අත්‍යවශ්‍ය නොවේ — ඕනෑම වේලාවක ඉහළ තීරුවෙන් මාරු විය හැක.',
      localIsolationHint:
        'PIN අංක SHA-256 මගින් ආරක්ෂිතව සුරැකේ. ශිෂ්‍ය පැතිකඩ පරිපාලක පුවරුවෙන් වෙන්ව පවතී.',
      errRequiredName: 'කරුණාකර කෙටි නමක් ඇතුළත් කරන්න.',
      errPinFormat: 'PIN අංකය හරියටම ඉලක්කම් 4ක් විය යුතුය (හෝ හිස්ව තබන්න).',
      errPinRequired: 'මෙම පැතිකඩ විවෘත කිරීමට PIN අංකය ඇතුළත් කරන්න.',
      errDuplicateAccount: 'මෙම නමින් පැතිකඩක් දැනටමත් මෙම බ්‍රවුසරයේ ඇත.',
      errAccountNotFound: 'එම නමින් සුරැකි ශිෂ්‍ය පැතිකඩක් හමු නොවීය.',
      errWrongPin: 'PIN අංකය වැරදියි. නැවත උත්සාහ කරන්න හෝ PIN යළි සකසන්න.',
      resetSuccessMsg: 'පැතිකඩ PIN යාවත්කාලීන කළා! දැන් පිවිසිය හැක.',
      signupSuccessToast: 'ශිෂ්‍ය පැතිකඩ සාදන ලදී! LankaAL Study Hub වෙත සාදරයෙන් පිළිගනිමු.',
      loginSuccessToast: 'නැවතත් සාදරයෙන් පිළිගනිමු!',
      logoutToast: 'ආගන්තුක ප්‍රකාරයට මාරු විය.',
      profileSavedToast: 'ශිෂ්‍ය පැතිකඩ යාවත්කාලීන කළා.',
      menuEditProfile: 'පැතිකඩ සංස්කරණය',
      menuSwitchAccount: 'පැතිකඩ මාරු කරන්න',
      menuLogout: 'ඉවත් වන්න (ආගන්තුක)',
      menuSavedAccounts: 'සුරැකි ශිෂ්‍ය පැතිකඩ',
      guestBannerTitle: 'ආගන්තුක ප්‍රකාරයෙන් භාවිතා කරයි',
      guestBannerDesc:
        'විද්‍යුත් තැපෑලක් හෝ මුරපදයක් නොමැතිව කෙටි පැතිකඩක් සාදා වෙන වෙනම ප්‍රගතිය සුරකින්න.',
      guestBannerCta: 'පැතිකඩක් සාදන්න / මාරු වන්න',
      editProfileTitle: 'ශිෂ්‍ය පැතිකඩ සංස්කරණය',
      editProfileSubtitle:
        'ඔබගේ කෙටි නම, විෂය ධාරාව, දිස්ත්‍රික්කය සහ ප්‍රධාන විශ්වවිද්‍යාල ඉලක්කය වෙනස් කරන්න.',
      targetZLabel: 'ඉලක්ක / ඇස්තමේන්තු Z-අගය',
      pinnedCourseLabel: 'ප්‍රධාන ඉලක්ක පාඨමාලාව',
      saveProfileBtn: 'සුරකින්න',
      cancelBtn: 'අවලංගු කරන්න',
      closeBtn: 'වසන්න',
    },
  },
};
