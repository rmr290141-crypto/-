import { Language } from '../types';

export interface TranslationBundle {
  appName: string;
  appTagline: string;
  languageName: string;
  switchLangLabel: string;
  nav: {
    home: string;
    chat: string;
    friends: string;
    rooms: string;
    wallet: string;
    vip: string;
    profile: string;
    owner: string;
    admin: string;
    logout: string;
  };
  auth: {
    welcomeTitle: string;
    welcomeSubtitle: string;
    loginTab: string;
    registerTab: string;
    fullNameLabel: string;
    fullNamePlaceholder: string;
    phoneOrEmailLabel: string;
    phoneOrEmailPlaceholder: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    cityLabel: string;
    cityPlaceholder: string;
    photoLabel: string;
    photoUploadBtn: string;
    photoOrPresetLabel: string;
    photoInvalidError: string;
    nameRequiredError: string;
    identifierInvalidError: string;
    passwordLengthError: string;
    loginBtn: string;
    registerBtn: string;
    demoQuickTitle: string;
    demoUserBtn: string;
    demoVipBtn: string;
    demoAdminBtn: string;
    backendNote: string;
    invalidFields: string;
    registrationDisabledNote: string;
    privilegedPortalToggle: string;
    standardPortalToggle: string;
    adminPortalTab: string;
    ownerPortalTab: string;
    adminBootstrapTitle: string;
    adminBootstrapSubtitle: string;
    adminBootstrapBtn: string;
    adminLoginTitle: string;
    adminLoginSubtitle: string;
    adminLoginBtn: string;
    ownerLoginTitle: string;
    ownerLoginSubtitle: string;
    ownerLoginBtn: string;
    adminEmailLabel: string;
    adminNameLabel: string;
    rateLimitedError: string;
    usePrivilegedPortalError: string;
    unauthorizedAdminError: string;
    unauthorizedOwnerError: string;
    accountSuspendedError: string;
    accountBannedError: string;
    accountExistsError: string;
    privilegedRegBlockedError: string;
    invalidCredentialsError: string;
    phoneFormatHint: string;
    ownerSecretNotConfiguredError: string;
    permanentOwnerEmailReservedError: string;
    newPasswordMustDifferError: string;
    mandatoryPasswordTitle: string;
    mandatoryPasswordSubtitle: string;
    mandatoryPasswordBadge: string;
    ownerApprovalRequiredError: string;
    adminApprovalNote: string;
    networkError: string;
    serverError: string;
  };
  home: {
    greetingPrefix: string;
    heroHeadline: string;
    heroBody: string;
    startRoomCta: string;
    openChatCta: string;
    onlineFriendsTitle: string;
    viewAll: string;
    liveRoomsTitle: string;
    quickActionsTitle: string;
    audioCallAction: string;
    videoCallAction: string;
    giftStoreAction: string;
    vipClubAction: string;
    listenersLabel: string;
    participantsLabel: string;
    seatsLabel: string;
    joinRoom: string;
    activeNow: string;
    profileCardTitle: string;
    recentActivityTitle: string;
    viewProfile: string;
  };
  chat: {
    title: string;
    friendsDirectoryTitle: string;
    friendsDirectorySubtitle: string;
    searchPlaceholder: string;
    filterAll: string;
    filterOnline: string;
    filterFavorites: string;
    filterRequests: string;
    acceptRequest: string;
    declineRequest: string;
    noConversationSelected: string;
    typeMessagePlaceholder: string;
    send: string;
    audioCall: string;
    videoCall: string;
    sendGift: string;
    voiceNoteSample: string;
    attachImage: string;
    attachFile: string;
    attachmentReady: string;
    removeAttachment: string;
    statusSending: string;
    statusSent: string;
    statusDelivered: string;
    statusRead: string;
    online: string;
    inRoom: string;
    busy: string;
    offline: string;
    backToList: string;
    addFriendBtn: string;
    addFriendTitle: string;
    addFriendPlaceholder: string;
    addFriendConfirm: string;
    messageAction: string;
  };
  rooms: {
    lobbyTitle: string;
    lobbySubtitle: string;
    createRoomBtn: string;
    searchPlaceholder: string;
    categories: {
      all: string;
      adda: string;
      music: string;
      poetry: string;
      gaming: string;
      tech: string;
    };
    createModalTitle: string;
    roomTitleLabel: string;
    roomTitlePlaceholder: string;
    roomCategoryLabel: string;
    seatCountLabel: string;
    privacyLabel: string;
    publicRoom: string;
    privateRoom: string;
    announcementLabel: string;
    announcementPlaceholder: string;
    launchRoomBtn: string;
    cancel: string;
    liveNow: string;
    statusFull: string;
    statusPrivate: string;
    ownerLabel: string;
    participantsLabel: string;
    emptyRooms: string;
  };
  voiceRoom: {
    leaveRoom: string;
    closeRoom: string;
    rolePreviewLabel: string;
    roles: {
      owner: string;
      admin: string;
      moderator: string;
      speaker: string;
      listener: string;
    };
    seatEmpty: string;
    seatLocked: string;
    joinSeat: string;
    stepDown: string;
    raiseHand: string;
    handRaised: string;
    muteSelf: string;
    unmuteSelf: string;
    roomChatPlaceholder: string;
    sendGiftBtn: string;
    listenersTab: string;
    chatTab: string;
    permissionsTab: string;
    manageSeatTitle: string;
    promoteAdmin: string;
    promoteMod: string;
    demoteSpeaker: string;
    muteSpeaker: string;
    unmuteSpeaker: string;
    removeFromSeat: string;
    banFromRoom: string;
    unbanUser: string;
    bannedListTitle: string;
    noBannedUsers: string;
    permissionsSummaryTitle: string;
    lockSeat: string;
    unlockSeat: string;
    inviteToSeat: string;
    youBadge: string;
    announcementPrefix: string;
    giftSentToast: string;
    noPermission: string;
    mediaStageTitle: string;
    mediaTabAudioVideo: string;
    mediaTabConverter: string;
    mediaTabYoutube: string;
    mediaTabPhoto: string;
    pickMediaBtn: string;
    shareToStageBtn: string;
    clearMediaBtn: string;
    youtubePlaceholder: string;
    youtubePlayBtn: string;
    youtubeInvalidError: string;
    convertToWavBtn: string;
    convertingLabel: string;
    downloadWavBtn: string;
    converterDesc: string;
    converterUnsupportedNote: string;
    pickPhotoBtn: string;
    sharedByLabel: string;
    recordVoiceBtn: string;
    stopRecordBtn: string;
  };
  call: {
    audioCallTitle: string;
    videoCallTitle: string;
    ringing: string;
    connected: string;
    ended: string;
    mute: string;
    unmute: string;
    speaker: string;
    cameraOn: string;
    cameraOff: string;
    switchToVideo: string;
    switchToAudio: string;
    sendGift: string;
    endCall: string;
    youLabel: string;
    hdEncrypted: string;
  };
  wallet: {
    title: string;
    subtitle: string;
    currentBalance: string;
    diamondsUnit: string;
    prototypeNoticeTitle: string;
    prototypeNoticeBody: string;
    packagesTitle: string;
    simulateSandboxGrant: string;
    giftCatalogTitle: string;
    recipientLabel: string;
    sendGiftNow: string;
    insufficientDiamonds: string;
    giftSuccess: string;
    transactionsTitle: string;
    noTransactions: string;
    bonusLabel: string;
    paymentNumbersTitle: string;
    bkashLabel: string;
    nagadLabel: string;
    whatsappSupportLabel: string;
    whatsappContactBtn: string;
    requestTopupTitle: string;
    selectPackageLabel: string;
    paymentMethodLabel: string;
    senderNumberLabel: string;
    senderNumberPlaceholder: string;
    trxIdLabel: string;
    trxIdPlaceholder: string;
    submitPaymentBtn: string;
    paymentPendingTitle: string;
    paymentPendingHint: string;
    myPaymentRequestsTitle: string;
    noPaymentRequests: string;
    statusPending: string;
    statusApproved: string;
    statusRejected: string;
    duplicateTrxError: string;
    invalidTrxError: string;
    invalidPaymentPhoneError: string;
    priceBdtUnit: string;
  };
  vip: {
    title: string;
    subtitle: string;
    currentPlanLabel: string;
    noPlan: string;
    billingMonthly: string;
    billingYearly: string;
    dailyBonus: string;
    activatePreview: string;
    activePlanBadge: string;
    cancelPreview: string;
    prototypeDisclaimer: string;
    comparisonTitle: string;
  };
  profile: {
    title: string;
    bondhuIdLabel: string;
    friendsLabel: string;
    followersLabel: string;
    giftsReceivedLabel: string;
    editProfileBtn: string;
    saveProfileBtn: string;
    nameLabel: string;
    cityLabel: string;
    bioLabel: string;
    languageSectionTitle: string;
    preferencesTitle: string;
    notifyCallsLabel: string;
    notifyRoomsLabel: string;
    privateStatusLabel: string;
    openAdminBtn: string;
    openOwnerBtn: string;
    signOutBtn: string;
    changePasswordTitle: string;
    currentPasswordLabel: string;
    newPasswordLabel: string;
    changePasswordBtn: string;
    passwordUpdatedSuccess: string;
    passwordIncorrectError: string;
    staffApplyTitle: string;
    staffApplySubtitle: string;
    staffApplyRoleLabel: string;
    staffApplyReasonLabel: string;
    staffApplyReasonPlaceholder: string;
    staffApplyBtn: string;
    staffStatusPending: string;
    staffStatusApproved: string;
    staffStatusRejected: string;
    staffStatusRevoked: string;
    staffRequestAlreadyPendingError: string;
  };
  ownerConsole: {
    title: string;
    subtitle: string;
    managedRoomsTitle: string;
    noManagedRooms: string;
    roleBadge: string;
    openRoomBtn: string;
    accessDeniedTitle: string;
    accessDeniedDesc: string;
    tabUsers: string;
    tabPayments: string;
    tabRequests: string;
    tabDiamonds: string;
    tabRooms: string;
    searchUsersPlaceholder: string;
    paymentSettingsTitle: string;
    bkashInputLabel: string;
    nagadInputLabel: string;
    whatsappInputLabel: string;
    savePaymentSettingsBtn: string;
    paymentSettingsSaved: string;
    diamondManageTitle: string;
    selectUserLabel: string;
    diamondActionLabel: string;
    actionFreeGrant: string;
    actionAddDiamonds: string;
    actionDeductDiamonds: string;
    diamondAmountLabel: string;
    diamondReasonLabel: string;
    applyDiamondBtn: string;
    packagesManageTitle: string;
    createPackageBtn: string;
    packageNameLabel: string;
    packageNameBnLabel: string;
    packageDiamondsLabel: string;
    packageBonusLabel: string;
    packagePriceLabel: string;
    packageActiveLabel: string;
    packageClosedLabel: string;
    toggleActiveBtn: string;
    toggleCloseBtn: string;
    requestsTitle: string;
    approveBtn: string;
    rejectBtn: string;
    ledgerTitle: string;
    tabAdmins: string;
    adminGovTitle: string;
    adminGovSubtitle: string;
    createAdminCardTitle: string;
    createModCardTitle: string;
    modeNewAccountLabel: string;
    modeExistingUserLabel: string;
    staffNameLabel: string;
    staffEmailLabel: string;
    staffPasswordLabel: string;
    staffRoleLabel: string;
    staffNoteLabel: string;
    createNewAdminBtn: string;
    createModeratorBtn: string;
    pendingRequestsTitle: string;
    noPendingAdminRequests: string;
    approveAdminBtn: string;
    rejectAdminBtn: string;
    allAdminsTitle: string;
    allModeratorsTitle: string;
    removeAdminBtn: string;
    removeModeratorBtn: string;
    permissionHistoryTitle: string;
    noPermissionHistory: string;
    assignedRoomsLabel: string;
  };
  admin: {
    title: string;
    subtitle: string;
    kpiUsers: string;
    kpiRooms: string;
    kpiReports: string;
    kpiDiamonds: string;
    tabUsers: string;
    tabRooms: string;
    tabReports: string;
    tabPayments: string;
    tabAuditLogs: string;
    tabSettings: string;
    tabArchitecture: string;
    searchUsers: string;
    roleColumn: string;
    statusColumn: string;
    actionsColumn: string;
    verifyUser: string;
    suspendUser: string;
    banUser: string;
    restoreUser: string;
    makeModerator: string;
    makeAdmin: string;
    makeUser: string;
    appointOwner: string;
    removeOwner: string;
    appointOwnerTitle: string;
    appointOwnerDesc: string;
    ownerPasswordLabel: string;
    confirmAppointOwner: string;
    closeRoom: string;
    roomClosedBadge: string;
    resolveReport: string;
    dismissReport: string;
    architectureTitle: string;
    architectureDesc: string;
    activeStatus: string;
    suspendedStatus: string;
    bannedStatus: string;
    auditTitle: string;
    auditSearchPlaceholder: string;
    auditAllOutcomes: string;
    auditAllowed: string;
    auditDenied: string;
    settingsTitle: string;
    settingsPublicReg: string;
    settingsStrictOwner: string;
    settingsMaxSeats: string;
    settingsBannerLabel: string;
    settingsBannerPlaceholder: string;
    saveSettingsBtn: string;
    superAdminOnlyNote: string;
    permanentOwnerLockedBadge: string;
    accessDeniedTitle: string;
    accessDeniedDesc: string;
    ownerControlledBadge: string;
    nominateAdminBtn: string;
    nominateModBtn: string;
    nominationSentToast: string;
    ownerApprovalGateNote: string;
  };
}

export const translations: Record<Language, TranslationBundle> = {
  bn: {
    appName: 'চ্যাট বন্ধু',
    appTagline: 'কথা, গল্প আর সুরের নিরাপদ আড্ডা',
    languageName: 'বাংলা',
    switchLangLabel: 'EN',
    nav: {
      home: 'হোম',
      chat: 'বার্তা',
      friends: 'বন্ধুরা',
      rooms: 'ভয়েস রুম',
      wallet: 'ডায়মন্ড',
      vip: 'ভিআইপি',
      profile: 'প্রোফাইল',
      owner: 'ওনার প্যানেল',
      admin: 'সুপার অ্যাডমিন',
      logout: 'লগ আউট',
    },
    auth: {
      welcomeTitle: 'চ্যাট বন্ধুতে স্বাগতম',
      welcomeSubtitle: 'পরিবার ও বন্ধুদের সাথে এইচডি অডিও-ভিডিও কল এবং লাইভ ভয়েস রুমে যুক্ত হোন।',
      loginTab: 'লগইন',
      registerTab: 'নতুন অ্যাকাউন্ট',
      fullNameLabel: 'পূর্ণ নাম',
      fullNamePlaceholder: 'যেমন: তানভীর আহমেদ',
      phoneOrEmailLabel: 'মোবাইল নম্বর অথবা ইমেইল',
      phoneOrEmailPlaceholder: '+8801712345678 বা name@example.com',
      passwordLabel: 'পাসওয়ার্ড',
      passwordPlaceholder: 'কমপক্ষে ৬ অক্ষর দিন',
      cityLabel: 'শহর',
      cityPlaceholder: 'যেমন: ঢাকা',
      photoLabel: 'প্রোফাইল ছবি',
      photoUploadBtn: 'ছবি আপলোড করুন',
      photoOrPresetLabel: 'অথবা পছন্দের অ্যাভাটার বেছে নিন',
      photoInvalidError: 'অনুগ্রহ করে ২ মেগাবাইটের কম সাইজের সঠিক ছবি ফাইল নির্বাচন করুন।',
      nameRequiredError: 'কমপক্ষে ২ অক্ষরের পূর্ণ নাম লিখুন।',
      identifierInvalidError: 'সঠিক মোবাইল নম্বর (৭+ ডিজিট) অথবা বৈধ ইমেইল লিখুন।',
      passwordLengthError: 'পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।',
      loginBtn: 'প্রবেশ করুন',
      registerBtn: 'অ্যাকাউন্ট তৈরি করুন',
      demoQuickTitle: 'দ্রুত প্রোটোটাইপ লগইন (রোল টেস্ট করুন)',
      demoUserBtn: 'সাধারণ ইউজার',
      demoVipBtn: 'রয়্যাল ভিআইপি',
      demoAdminBtn: 'সুপার অ্যাডমিন',
      backendNote: 'সুরক্ষিত সার্ভার-ভিত্তিক প্রমাণীকরণ, হ্যাশড পাসওয়ার্ড ও রোল ভিত্তিক অ্যাক্সেস নিয়ন্ত্রণ সক্রিয় রয়েছে।',
      invalidFields: 'অনুগ্রহ করে সব তথ্য সঠিকভাবে পূরণ করুন।',
      registrationDisabledNote: 'বর্তমানে সুপার অ্যাডমিন কর্তৃক নতুন সাধারণ নিবন্ধন সাময়িকভাবে বন্ধ রাখা হয়েছে।',
      privilegedPortalToggle: 'সুরক্ষিত অ্যাডমিন ও ওনার লগইন',
      standardPortalToggle: 'সাধারণ ইউজার লগইনে ফিরুন',
      adminPortalTab: 'অ্যাডমিন / সুপার অ্যাডমিন',
      ownerPortalTab: 'সুরক্ষিত ওনার লগইন',
      adminBootstrapTitle: 'প্রাথমিক সুপার অ্যাডমিন সেটআপ',
      adminBootstrapSubtitle: 'এনভায়রনমেন্ট পাসকোড সেট করা নেই। এই ফর্মের মাধ্যমে প্রথম সুরক্ষিত সুপার অ্যাডমিন অ্যাকাউন্ট তৈরি করুন (একবার তৈরি হলে এটি লক হয়ে যাবে)।',
      adminBootstrapBtn: 'সুপার অ্যাডমিন সেটআপ ও প্রবেশ',
      adminLoginTitle: 'সুরক্ষিত অ্যাডমিন পোর্টাল',
      adminLoginSubtitle: 'শুধুমাত্র অনুমোদিত সুপার অ্যাডমিন বা অ্যাডমিন অ্যাকাউন্ট থেকে সার্ভার-যাচাইকৃত পাসওয়ার্ড দিয়ে প্রবেশ করুন।',
      adminLoginBtn: 'অ্যাডমিন পোর্টালে প্রবেশ',
      ownerLoginTitle: 'স্থায়ী ওনার পোর্টাল (Rakib)',
      ownerLoginSubtitle: 'শুধুমাত্র সার্ভার-নির্ধারিত স্থায়ী ওনার ইমেইল ও পাসওয়ার্ড দিয়ে প্রবেশ করা যাবে।',
      ownerLoginBtn: 'ওনার পোর্টালে প্রবেশ',
      adminEmailLabel: 'অ্যাডমিন / ওনার ইমেইল',
      adminNameLabel: 'সুপার অ্যাডমিনের নাম',
      rateLimitedError: 'অতিরিক্ত ব্যর্থ প্রচেষ্টার কারণে লগইন সাময়িকভাবে সীমাবদ্ধ করা হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।',
      usePrivilegedPortalError: 'এই অ্যাকাউন্টের জন্য নিচের সুরক্ষিত অ্যাডমিন/ওনার পোর্টাল ব্যবহার করুন।',
      unauthorizedAdminError: 'অবৈধ অ্যাডমিন তথ্য অথবা এই অ্যাকাউন্টে অ্যাডমিন অনুমতি নেই।',
      unauthorizedOwnerError: 'অবৈধ ওনার ইমেইল অথবা পাসওয়ার্ড। শুধুমাত্র স্থায়ী ওনার প্রবেশ করতে পারবেন।',
      accountSuspendedError: 'আপনার অ্যাকাউন্ট সাময়িকভাবে স্থগিত রয়েছে।',
      accountBannedError: 'নিরাপত্তা নীতি ভঙ্গের কারণে এই অ্যাকাউন্ট স্থায়ীভাবে নিষিদ্ধ করা হয়েছে।',
      accountExistsError: 'এই ইমেইল বা মোবাইল নম্বর দিয়ে আগেই অ্যাকাউন্ট খোলা হয়েছে।',
      privilegedRegBlockedError: 'সাধারণ নিবন্ধনের মাধ্যমে অ্যাডমিন বা ওনার অ্যাকাউন্ট তৈরি করা নিষিদ্ধ।',
      invalidCredentialsError: 'ফোন/ইমেইল অথবা পাসওয়ার্ড সঠিক নয়।',
      phoneFormatHint: '০১৭..., +880 17..., বাংলা সংখ্যা অথবা ইমেইল ব্যবহার করতে পারবেন।',
      ownerSecretNotConfiguredError: 'সার্ভার এনভায়রনমেন্টে CHAT_BONDHU_OWNER_INITIAL_PASSWORD এখনো সেট করা হয়নি।',
      permanentOwnerEmailReservedError: 'এই ইমেইলটি স্থায়ী ওনার অ্যাকাউন্টের জন্য সংরক্ষিত; সাধারণ নিবন্ধন করা যাবে না।',
      newPasswordMustDifferError: 'নতুন পাসওয়ার্ড বর্তমান পাসওয়ার্ডের থেকে ভিন্ন হতে হবে।',
      mandatoryPasswordTitle: 'প্রাথমিক পাসওয়ার্ড পরিবর্তন বাধ্যতামূলক',
      mandatoryPasswordSubtitle: 'নিরাপত্তার স্বার্থে প্রথমবার ওনার লগইনের পর এনভায়রনমেন্ট পাসওয়ার্ড পরিবর্তন করে নতুন শক্তিশালী পাসওয়ার্ড সেট করুন।',
      mandatoryPasswordBadge: 'স্থায়ী ওনার লক সক্রিয়',
      ownerApprovalRequiredError: 'স্থায়ী ওনার Rakib-এর অনুমোদন ছাড়া অ্যাডমিন বা মডারেটর ক্ষমতা সক্রিয় হবে না।',
      adminApprovalNote: 'শুধুমাত্র স্থায়ী ওনার Rakib (rmr290141@gmail.com) কর্তৃক অনুমোদিত অ্যাডমিন ও সুপার অ্যাডমিনরাই এই পোর্টালে প্রবেশ করতে পারবেন।',
      networkError: 'সার্ভারের সাথে সংযোগ স্থাপন করা যায়নি। অনুগ্রহ করে ইন্টারনেট বা সার্ভার চালু আছে কিনা দেখুন।',
      serverError: 'সার্ভারে সাময়িক ত্রুটি হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।',
    },
    home: {
      greetingPrefix: 'শুভ সময়',
      heroHeadline: 'আপনার প্রিয়জনদের সাথে লাইভ ভয়েস আড্ডা ও এইচডি কল',
      heroBody: 'বাংলাদেশ ও বিশ্বজুড়ে বাংলাভাষী বন্ধুদের সাথে ভয়েস রুমে গান, কবিতা ও গল্পের আসরে যোগ দিন।',
      startRoomCta: 'নতুন ভয়েস রুম খুলুন',
      openChatCta: 'বন্ধুদের সাথে চ্যাট',
      onlineFriendsTitle: 'অনলাইন বন্ধুরা',
      viewAll: 'সব দেখুন',
      liveRoomsTitle: 'চলমান ভয়েস রুম',
      quickActionsTitle: 'দ্রুত সেবা',
      audioCallAction: 'অডিও কল',
      videoCallAction: 'ভিডিও কল',
      giftStoreAction: 'ভার্চুয়াল গিফট',
      vipClubAction: 'ভিআইপি ক্লাব',
      listenersLabel: 'শ্রোতা',
      participantsLabel: 'অংশগ্রহণকারী',
      seatsLabel: 'আসন',
      joinRoom: 'রুমে যোগ দিন',
      activeNow: 'সক্রিয়',
      profileCardTitle: 'আমার প্রোফাইল সারাংশ',
      recentActivityTitle: 'সাম্প্রতিক কার্যক্রম',
      viewProfile: 'প্রোফাইল দেখুন',
    },
    chat: {
      title: 'বার্তা ও চ্যাট',
      friendsDirectoryTitle: 'বন্ধু তালিকা ও অনুসন্ধান',
      friendsDirectorySubtitle: 'অনলাইন বন্ধুদের খুঁজুন, নতুন অনুরোধ গ্রহণ করুন অথবা সরাসরি কল করুন।',
      searchPlaceholder: 'বন্ধুর নাম বা আইডি খুঁজুন...',
      filterAll: 'সবাই',
      filterOnline: 'অনলাইন',
      filterFavorites: 'প্রিয়',
      filterRequests: 'অনুরোধ',
      acceptRequest: 'গ্রহণ করুন',
      declineRequest: 'বাতিল',
      noConversationSelected: 'কথোপকথন শুরু করতে বাম দিক থেকে একজন বন্ধু নির্বাচন করুন।',
      typeMessagePlaceholder: 'বাংলায় বা ইংরেজিতে বার্তা লিখুন...',
      send: 'পাঠান',
      audioCall: 'অডিও কল',
      videoCall: 'ভিডিও কল',
      sendGift: 'গিফট পাঠান',
      voiceNoteSample: 'ভয়েস নোট পাঠান',
      attachImage: 'ছবি যুক্ত করুন',
      attachFile: 'ফাইল যুক্ত করুন',
      attachmentReady: 'পাঠানোর জন্য প্রস্তুত (ব্যাকএন্ড আপলোড রেডি)',
      removeAttachment: 'সরান',
      statusSending: 'পাঠানো হচ্ছে',
      statusSent: 'প্রেরিত',
      statusDelivered: 'পৌঁছেছে',
      statusRead: 'পঠিত',
      online: 'অনলাইন',
      inRoom: 'ভয়েস রুমে আছেন',
      busy: 'ব্যস্ত',
      offline: 'অফলাইন',
      backToList: 'তালিকায় ফিরুন',
      addFriendBtn: 'বন্ধু যোগ করুন',
      addFriendTitle: 'নতুন বন্ধু যোগ করুন',
      addFriendPlaceholder: 'বন্ধুর নাম বা বন্ডু আইডি লিখুন',
      addFriendConfirm: 'অনুরোধ পাঠান',
      messageAction: 'বার্তা',
    },
    rooms: {
      lobbyTitle: 'ভয়েস রুম লবি',
      lobbySubtitle: 'পছন্দের বিষয়ে লাইভ ভয়েস আড্ডায় যোগ দিন অথবা নিজের রুম তৈরি করুন।',
      createRoomBtn: 'রুম তৈরি করুন',
      searchPlaceholder: 'রুমের নাম বা হোস্ট খুঁজুন...',
      categories: {
        all: 'সব রুম',
        adda: 'আড্ডা',
        music: 'গান ও সুর',
        poetry: 'কবিতা',
        gaming: 'গেমিং',
        tech: 'টেক ও ক্যারিয়ার',
      },
      createModalTitle: 'নতুন ভয়েস রুম তৈরি করুন',
      roomTitleLabel: 'রুমের শিরোনাম',
      roomTitlePlaceholder: 'যেমন: সন্ধ্যার চা ও গল্পের আসর',
      roomCategoryLabel: 'বিষয় নির্বাচন করুন',
      seatCountLabel: 'স্পিকার আসন সংখ্যা',
      privacyLabel: 'গোপনীয়তা',
      publicRoom: 'সবার জন্য উন্মুক্ত',
      privateRoom: 'বন্ধুদের জন্য (প্রাইভেট)',
      announcementLabel: 'রুমের ঘোষণা',
      announcementPlaceholder: 'সকলকে স্বাগতম! ভদ্রতা বজায় রাখুন।',
      launchRoomBtn: 'ভয়েস রুম শুরু করুন',
      cancel: 'বাতিল',
      liveNow: 'সরাসরি চলছে',
      statusFull: 'আসন পূর্ণ',
      statusPrivate: 'প্রাইভেট',
      ownerLabel: 'রুম মালিক',
      participantsLabel: 'অংশগ্রহণকারী',
      emptyRooms: 'এই বিভাগে কোনো রুম পাওয়া যায়নি। নতুন একটি রুম তৈরি করুন!',
    },
    voiceRoom: {
      leaveRoom: 'রুম ত্যাগ করুন',
      closeRoom: 'রুম বন্ধ করুন',
      rolePreviewLabel: 'আপনার রুম রোল প্রিভিউ:',
      roles: {
        owner: 'মালিক',
        admin: 'অ্যাডমিন',
        moderator: 'মডারেটর',
        speaker: 'বক্তা',
        listener: 'শ্রোতা',
      },
      seatEmpty: 'খালি আসন',
      seatLocked: 'লক করা',
      joinSeat: 'আসনে বসুন',
      stepDown: 'নিচে নামুন',
      raiseHand: 'কথা বলতে হাত তুলুন',
      handRaised: 'হাত তোলা আছে',
      muteSelf: 'মাইক মিউট',
      unmuteSelf: 'মাইক অন',
      roomChatPlaceholder: 'রুমে মন্তব্য লিখুন...',
      sendGiftBtn: 'গিফট দিন',
      listenersTab: 'শ্রোতাবৃন্দ',
      chatTab: 'রুম চ্যাট',
      permissionsTab: 'অনুমতি ও ব্যান',
      manageSeatTitle: 'আসন ও রোল নিয়ন্ত্রণ',
      promoteAdmin: 'অ্যাডমিন করুন',
      promoteMod: 'মডারেটর করুন',
      demoteSpeaker: 'সাধারণ বক্তা করুন',
      muteSpeaker: 'স্পিকার মিউট করুন',
      unmuteSpeaker: 'মিউট খুলুন',
      removeFromSeat: 'কিক করুন (আসন থেকে নামান)',
      banFromRoom: 'রুম থেকে ব্যান করুন',
      unbanUser: 'ব্যান তুলুন',
      bannedListTitle: 'ব্যান করা সদস্য তালিকা',
      noBannedUsers: 'এই রুমে কেউ ব্যান করা নেই।',
      permissionsSummaryTitle: 'রোল ভিত্তিক রুম অনুমতি',
      lockSeat: 'আসন লক করুন',
      unlockSeat: 'আসন আনলক করুন',
      inviteToSeat: 'আসনে ডাকুন',
      youBadge: 'আপনি',
      announcementPrefix: 'ঘোষণা:',
      giftSentToast: 'গিফট পাঠানো হয়েছে!',
      noPermission: 'এই কাজের জন্য আপনার রোল অনুমতি নেই।',
      mediaStageTitle: 'রুম মিডিয়া স্টেজ ও কনভার্টার',
      mediaTabAudioVideo: 'অডিও / ভিডিও',
      mediaTabConverter: 'কনভার্টার',
      mediaTabYoutube: 'ইউটিউব',
      mediaTabPhoto: 'ছবি শেয়ার',
      pickMediaBtn: 'অডিও বা ভিডিও ফাইল বাছাই করুন',
      shareToStageBtn: 'রুমে প্লে / শেয়ার করুন',
      clearMediaBtn: 'স্টেজ থেকে সরান',
      youtubePlaceholder: 'YouTube ভিডিও লিংক দিন (যেমন: https://youtu.be/...)',
      youtubePlayBtn: 'ইউটিউব ভিডিও চালান',
      youtubeInvalidError: 'অনুগ্রহ করে সঠিক YouTube ভিডিও লিংক দিন।',
      convertToWavBtn: 'WAV অডিওতে কনভার্ট করুন',
      convertingLabel: 'ব্রাউজারে কনভার্ট হচ্ছে...',
      downloadWavBtn: 'কনভার্টেড WAV ডাউনলোড',
      converterDesc: 'ব্রাউজার-সমর্থিত অডিও বা ভিডিও ফাইল থেকে সরাসরি স্ট্যান্ডার্ড .WAV অডিও তৈরি করে রুমে চালান বা ডাউনলোড করুন।',
      converterUnsupportedNote: 'যেসব বড় ভিডিও কোডেক ব্রাউজারে ডিকোড হয় না, সেগুলোর জন্য সার্ভার-সাইড FFmpeg সার্ভিস প্রয়োজন।',
      pickPhotoBtn: 'গ্যালারি থেকে ছবি বাছাই করুন',
      sharedByLabel: 'শেয়ার করেছেন:',
      recordVoiceBtn: 'মাইক রেকর্ড (WebM)',
      stopRecordBtn: 'রেকর্ডিং থামান',
    },
    call: {
      audioCallTitle: 'এইচডি ভয়েস কল',
      videoCallTitle: 'এইচডি ভিডিও কল',
      ringing: 'রিং হচ্ছে...',
      connected: 'সংযুক্ত',
      ended: 'কল সমাপ্ত হয়েছে',
      mute: 'মিউট',
      unmute: 'আনমিউট',
      speaker: 'স্পিকার',
      cameraOn: 'ক্যামেরা অন',
      cameraOff: 'ক্যামেরা বন্ধ',
      switchToVideo: 'ভিডিওতে যান',
      switchToAudio: 'অডিওতে যান',
      sendGift: 'গিফট',
      endCall: 'কল কাটুন',
      youLabel: 'আপনি',
      hdEncrypted: 'সুরক্ষিত ওয়েবআরটিসি সেশন',
    },
    wallet: {
      title: 'ডায়মন্ড ওয়ালেট ও গিফট',
      subtitle: 'ভার্চুয়াল গিফট দিয়ে বন্ধু ও প্রিয় স্পিকারদের উৎসাহিত করুন।',
      currentBalance: 'বর্তমান ডায়মন্ড ব্যালেন্স',
      diamondsUnit: 'ডায়মন্ড',
      prototypeNoticeTitle: 'নিরাপদ আর্কিটেকচার প্রিভিউ',
      prototypeNoticeBody: 'এই প্রোটোটাইপে কোনো আসল টাকার লেনদেন যুক্ত করা হয়নি। নিচের প্যাকেজগুলো ব্যাকএন্ড পেমেন্ট গেটওয়ে ইন্টিগ্রেশনের পর কার্যকর হবে।',
      packagesTitle: 'ডায়মন্ড প্যাকেজ প্রিভিউ (ডেমো স্যান্ডবক্স)',
      simulateSandboxGrant: 'ডেমো ব্যালেন্স যোগ করুন',
      giftCatalogTitle: 'ভার্চুয়াল গিফট ক্যাটালগ',
      recipientLabel: 'প্রাপক নির্বাচন করুন',
      sendGiftNow: 'গিফট পাঠান',
      insufficientDiamonds: 'পর্যাপ্ত ডায়মন্ড নেই। ডেমো স্যান্ডবক্স থেকে ডায়মন্ড সংগ্রহ করুন।',
      giftSuccess: 'গিফট সফলভাবে পাঠানো হয়েছে!',
      transactionsTitle: 'ডায়মন্ড লেনদেনের ইতিহাস',
      noTransactions: 'এখনো কোনো লেনদেন হয়নি।',
      bonusLabel: 'বোনাস',
      paymentNumbersTitle: 'অফিসিয়াল পেমেন্ট ও সাপোর্ট নম্বর',
      bkashLabel: 'বিকাশ (bKash)',
      nagadLabel: 'নগদ (Nagad)',
      whatsappSupportLabel: 'হোয়াটসঅ্যাপ সাপোর্ট',
      whatsappContactBtn: 'WhatsApp-এ যোগাযোগ করুন',
      requestTopupTitle: 'ডায়মন্ড টপ-আপ অনুরোধ পাঠান',
      selectPackageLabel: 'প্যাকেজ নির্বাচন করুন',
      paymentMethodLabel: 'পেমেন্ট মাধ্যম',
      senderNumberLabel: 'যে নম্বর থেকে টাকা পাঠিয়েছেন',
      senderNumberPlaceholder: 'যেমন: 01712345678',
      trxIdLabel: 'ট্রানজেকশন আইডি (TrxID)',
      trxIdPlaceholder: 'যেমন: 8K7A29M41B',
      submitPaymentBtn: 'যাচাইয়ের জন্য অনুরোধ পাঠান',
      paymentPendingTitle: 'অনুরোধ জমা হয়েছে (যাচাই অপেক্ষমাণ)',
      paymentPendingHint: 'টাকা পাঠানোর পর TrxID জমা দিন। শুধুমাত্র ওনার যাচাই করে অনুমোদন দিলে আপনার অ্যাকাউন্টে ডায়মন্ড যুক্ত হবে।',
      myPaymentRequestsTitle: 'আমার পেমেন্ট অনুরোধসমূহ',
      noPaymentRequests: 'এখনো কোনো পেমেন্ট অনুরোধ জমা দেওয়া হয়নি।',
      statusPending: 'অপেক্ষমাণ',
      statusApproved: 'অনুমোদিত',
      statusRejected: 'বাতিল',
      duplicateTrxError: 'এই TrxID দিয়ে আগেই একটি অনুরোধ জমা দেওয়া হয়েছে।',
      invalidTrxError: 'সঠিক TrxID দিন (কমপক্ষে ৬টি ইংরেজি অক্ষর/সংখ্যা)।',
      invalidPaymentPhoneError: 'সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন।',
      priceBdtUnit: 'টাকা',
    },
    vip: {
      title: 'চ্যাট বন্ধু ভিআইপি ক্লাব',
      subtitle: 'বিশেষ প্রোফাইল ফ্রেম, ভয়েস রুমে অগ্রাধিকার ও দৈনিক ডায়মন্ড বোনাস উপভোগ করুন।',
      currentPlanLabel: 'বর্তমান ভিআইপি স্তর',
      noPlan: 'সাধারণ সদস্য',
      billingMonthly: 'মাসিক প্রিভিউ',
      billingYearly: 'বাৎসরিক প্রিভিউ',
      dailyBonus: 'দৈনিক ডায়মন্ড বোনাস',
      activatePreview: 'প্রিভিউ চালু করুন',
      activePlanBadge: 'সক্রিয় স্তর',
      cancelPreview: 'সাধারণ স্তরে ফিরুন',
      prototypeDisclaimer: 'প্রোটোটাইপ প্রিভিউ: ভিআইপি অ্যাক্টিভেশন শুধু ইউআই ও রোল প্রদর্শনের জন্য, কোনো আসল অর্থ কাটা হবে না।',
      comparisonTitle: 'সুবিধাগুলোর তুলনা',
    },
    profile: {
      title: 'আমার প্রোফাইল',
      bondhuIdLabel: 'বন্ধু আইডি',
      friendsLabel: 'বন্ধু',
      followersLabel: 'অনুসারী',
      giftsReceivedLabel: 'প্রাপ্ত গিফট',
      editProfileBtn: 'প্রোফাইল সম্পাদনা',
      saveProfileBtn: 'পরিবর্তন সংরক্ষণ',
      nameLabel: 'আপনার নাম',
      cityLabel: 'শহর',
      bioLabel: 'পরিচিতি',
      languageSectionTitle: 'ভাষা নির্বাচন',
      preferencesTitle: 'অ্যাপ সেটিংস',
      notifyCallsLabel: 'ইনকামিং কল অ্যালার্ট',
      notifyRoomsLabel: 'বন্ধুদের লাইভ রুম নোটিফিকেশন',
      privateStatusLabel: 'অনলাইন স্ট্যাটাস প্রদর্শন করুন',
      openAdminBtn: 'সুপার অ্যাডমিন ড্যাশবোর্ড খুলুন',
      openOwnerBtn: 'ওনার কন্ট্রোল প্যানেল খুলুন',
      signOutBtn: 'সাইন আউট করুন',
      changePasswordTitle: 'অ্যাকাউন্ট পাসওয়ার্ড পরিবর্তন',
      currentPasswordLabel: 'বর্তমান পাসওয়ার্ড',
      newPasswordLabel: 'নতুন পাসওয়ার্ড (কমপক্ষে ৮ অক্ষর সুপারিশকৃত)',
      changePasswordBtn: 'পাসওয়ার্ড হালনাগাদ করুন',
      passwordUpdatedSuccess: 'পাসওয়ার্ড পরিবর্তন হয়েছে এবং পুরনো সেশন বাতিল করা হয়েছে।',
      passwordIncorrectError: 'বর্তমান পাসওয়ার্ড সঠিক নয়।',
      staffApplyTitle: 'অ্যাডমিন / মডারেটর অনুমোদনের আবেদন',
      staffApplySubtitle: 'ওনার Rakib যাচাই করে অনুমোদন না দেওয়া পর্যন্ত কোনো অ্যাডমিন বা মডারেটর ক্ষমতা চালু হবে না।',
      staffApplyRoleLabel: 'আবেদনকৃত দায়িত্ব',
      staffApplyReasonLabel: 'অভিজ্ঞতা বা কারণ (ঐচ্ছিক)',
      staffApplyReasonPlaceholder: 'কেন আপনি মডারেটর বা অ্যাডমিন হতে চান লিখুন...',
      staffApplyBtn: 'ওনারের অনুমোদনের জন্য পাঠান',
      staffStatusPending: 'ওনারের অনুমোদন অপেক্ষমাণ',
      staffStatusApproved: 'ওনার কর্তৃক অনুমোদিত',
      staffStatusRejected: 'ওনার কর্তৃক প্রত্যাখ্যাত',
      staffStatusRevoked: 'ক্ষমতা বাতিল করা হয়েছে',
      staffRequestAlreadyPendingError: 'আপনার একটি অনুরোধ ইতোমধ্যে ওনারের বিবেচনাধীন রয়েছে।',
    },
    ownerConsole: {
      title: 'সুরক্ষিত ওনার ম্যানেজমেন্ট প্যানেল',
      subtitle: 'ইউজার নিয়ন্ত্রণ, বিকাশ/নগদ/হোয়াটসঅ্যাপ নম্বর সেটিংস, ডায়মন্ড প্যাকেজ ও পেমেন্ট অনুমোদন পরিচালনা করুন।',
      managedRoomsTitle: 'আপনার নির্ধারিত ভয়েস রুমসমূহ',
      noManagedRooms: 'এই মুহূর্তে আপনার জন্য কোনো নির্ধারিত রুম নেই।',
      roleBadge: 'অনুমোদিত ওনার',
      openRoomBtn: 'রুমে প্রবেশ করুন',
      accessDeniedTitle: 'প্রবেশাধিকার সংরক্ষিত',
      accessDeniedDesc: 'এই ওনার প্যানেল শুধুমাত্র সুপার অ্যাডমিন কর্তৃক নিয়োগপ্রাপ্ত ওনারদের জন্য।',
      tabUsers: 'ইউজার ব্যবস্থাপনা',
      tabPayments: 'পেমেন্ট সেটিংস',
      tabRequests: 'পেমেন্ট অনুরোধ',
      tabDiamonds: 'ডায়মন্ড ও প্যাকেজ',
      tabRooms: 'ভয়েস রুম',
      searchUsersPlaceholder: 'নাম, বন্ধু আইডি বা ফোন/ইমেইল দিয়ে খুঁজুন...',
      paymentSettingsTitle: 'বিকাশ, নগদ ও হোয়াটসঅ্যাপ নম্বর হালনাগাদ',
      bkashInputLabel: 'বিকাশ নম্বর (bKash)',
      nagadInputLabel: 'নগদ নম্বর (Nagad)',
      whatsappInputLabel: 'হোয়াটসঅ্যাপ সাপোর্ট নম্বর',
      savePaymentSettingsBtn: 'পেমেন্ট নম্বর সংরক্ষণ করুন',
      paymentSettingsSaved: 'পেমেন্ট ও হোয়াটসঅ্যাপ নম্বর সফলভাবে আপডেট হয়েছে।',
      diamondManageTitle: 'ইউজারের ডায়মন্ড সমন্বয় (ফ্রি / যোগ / কর্তন)',
      selectUserLabel: 'ইউজার নির্বাচন করুন',
      diamondActionLabel: 'কার্যক্রম',
      actionFreeGrant: 'ফ্রি ডায়মন্ড দিন',
      actionAddDiamonds: 'ডায়মন্ড যোগ করুন',
      actionDeductDiamonds: 'ডায়মন্ড কর্তন করুন',
      diamondAmountLabel: 'ডায়মন্ড সংখ্যা',
      diamondReasonLabel: 'কারণ বা নোট (ঐচ্ছিক)',
      applyDiamondBtn: 'ডায়মন্ড আপডেট করুন',
      packagesManageTitle: 'ডায়মন্ড প্যাকেজ তৈরি ও নিয়ন্ত্রণ',
      createPackageBtn: 'নতুন প্যাকেজ যোগ করুন',
      packageNameLabel: 'প্যাকেজের নাম (English)',
      packageNameBnLabel: 'প্যাকেজের নাম (বাংলা)',
      packageDiamondsLabel: 'মূল ডায়মন্ড',
      packageBonusLabel: 'বোনাস ডায়মন্ড',
      packagePriceLabel: 'মূল্য (টাকা)',
      packageActiveLabel: 'চালু',
      packageClosedLabel: 'বন্ধ',
      toggleActiveBtn: 'চালু করুন',
      toggleCloseBtn: 'বন্ধ করুন',
      requestsTitle: 'ইউজারের ম্যানুয়াল পেমেন্ট অনুরোধ',
      approveBtn: 'অনুমোদন ও ডায়মন্ড দিন',
      rejectBtn: 'বাতিল করুন',
      ledgerTitle: 'সম্পূর্ণ ডায়মন্ড লেনদেন ইতিহাস',
      tabAdmins: 'অ্যাডমিন ও মডারেটর নিয়ন্ত্রণ',
      adminGovTitle: 'ওনার-নিয়ন্ত্রিত অ্যাডমিন ও মডারেটর অনুমতি ব্যবস্থা',
      adminGovSubtitle: 'শুধুমাত্র স্থায়ী ওনার Rakib নতুন অ্যাডমিন/সুপার অ্যাডমিন/মডারেটর তৈরি, অনুমোদন, প্রত্যাখ্যান ও অপসারণ করতে পারবেন।',
      createAdminCardTitle: 'নতুন অ্যাডমিন তৈরি করুন',
      createModCardTitle: 'মডারেটর তৈরি করুন',
      modeNewAccountLabel: 'নতুন অ্যাকাউন্ট তৈরি',
      modeExistingUserLabel: 'বিদ্যমান ইউজার নির্বাচন',
      staffNameLabel: 'পূর্ণ নাম',
      staffEmailLabel: 'ইমেইল বা মোবাইল নম্বর',
      staffPasswordLabel: 'পাসওয়ার্ড (কমপক্ষে ৮ অক্ষর)',
      staffRoleLabel: 'দায়িত্ব নির্বাচন করুন',
      staffNoteLabel: 'অনুমোদন নোট (ঐচ্ছিক)',
      createNewAdminBtn: 'নতুন অ্যাডমিন তৈরি ও অনুমোদন',
      createModeratorBtn: 'মডারেটর তৈরি ও অনুমোদন',
      pendingRequestsTitle: 'অপেক্ষমাণ অ্যাডমিন ও মডারেটর অনুরোধ',
      noPendingAdminRequests: 'কোনো অপেক্ষমাণ অ্যাডমিন বা মডারেটর অনুরোধ নেই।',
      approveAdminBtn: 'অ্যাডমিন অনুমোদন করুন',
      rejectAdminBtn: 'অনুরোধ বাতিল করুন',
      allAdminsTitle: 'সব অনুমোদিত অ্যাডমিন ও সুপার অ্যাডমিন',
      allModeratorsTitle: 'সব অনুমোদিত মডারেটর',
      removeAdminBtn: 'অ্যাডমিন অপসারণ',
      removeModeratorBtn: 'মডারেটর অপসারণ',
      permissionHistoryTitle: 'অ্যাডমিন অনুমতির সম্পূর্ণ ইতিহাস',
      noPermissionHistory: 'এখনো কোনো অনুমতি পরিবর্তন রেকর্ড হয়নি।',
      assignedRoomsLabel: 'নির্ধারিত রুমসমূহ (মডারেটরের জন্য)',
    },
    admin: {
      title: 'সুপার অ্যাডমিন কন্ট্রোল প্যানেল',
      subtitle: 'সার্ভার-যাচাইকৃত ইউজার ও রোল নিয়ন্ত্রণ, ওনার নিয়োগ, নিরাপত্তা অডিট লগ এবং সিস্টেম সেটিংস।',
      kpiUsers: 'মোট নিবন্ধিত ইউজার',
      kpiRooms: 'চলমান ভয়েস রুম',
      kpiReports: 'অমীমাংসিত রিপোর্ট',
      kpiDiamonds: 'প্রচলিত ডায়মন্ড',
      tabUsers: 'ইউজার ও রোল',
      tabRooms: 'ভয়েস রুম নিয়ন্ত্রণ',
      tabReports: 'অভিযোগ ও নিরাপত্তা',
      tabPayments: 'পেমেন্ট ও লেনদেন',
      tabAuditLogs: 'অ্যাডমিন অ্যাক্টিভিটি লগ',
      tabSettings: 'সিস্টেম সেটিংস',
      tabArchitecture: 'ব্যাকএন্ড আর্কিটেকচার',
      searchUsers: 'নাম বা বন্ধু আইডি দিয়ে খুঁজুন...',
      roleColumn: 'রোল',
      statusColumn: 'অবস্থা',
      actionsColumn: 'পদক্ষেপ',
      verifyUser: 'ভেরিফাই',
      suspendUser: 'স্থগিত করুন',
      banUser: 'নিষিদ্ধ (ব্যান)',
      restoreUser: 'পুনরুদ্ধার করুন',
      makeModerator: 'মডারেটর বানান',
      makeAdmin: 'অ্যাডমিন বানান',
      makeUser: 'সাধারণ ইউজার',
      appointOwner: 'ওনার নিয়োগ দিন',
      removeOwner: 'ওনার অপসারণ',
      appointOwnerTitle: 'সুরক্ষিত ওনার নিয়োগ দিন',
      appointOwnerDesc: 'শুধুমাত্র সুপার অ্যাডমিন ওনার নিয়োগ দিতে পারেন। ওনার লগইনের জন্য একটি শক্তিশালী পাসওয়ার্ড সেট করুন।',
      ownerPasswordLabel: 'নতুন ওনার পাসওয়ার্ড (কমপক্ষে ৮ অক্ষর)',
      confirmAppointOwner: 'ওনার হিসেবে নিয়োগ নিশ্চিত করুন',
      closeRoom: 'রুম বন্ধ করুন',
      roomClosedBadge: 'বন্ধ',
      resolveReport: 'সমাধান করুন',
      dismissReport: 'বাতিল করুন',
      architectureTitle: 'সুরক্ষিত ব্যাকএন্ড ইন্টিগ্রেশন চুক্তি',
      architectureDesc: 'চ্যাট বন্ধু অ্যাপটি সার্ভার-সাইড আরবিএসি, হ্যাশড পাসওয়ার্ড, রেট লিমিটিং ও সেশন টোকেন যাচাইকরণের মাধ্যমে সুরক্ষিত।',
      activeStatus: 'সক্রিয়',
      suspendedStatus: 'স্থগিত',
      bannedStatus: 'নিষিদ্ধ',
      auditTitle: 'নিরাপত্তা ও অ্যাডমিন অ্যাক্টিভিটি লগ',
      auditSearchPlaceholder: 'লগ, ব্যবহারকারী বা পদক্ষেপ খুঁজুন...',
      auditAllOutcomes: 'সব ফলাফল',
      auditAllowed: 'অনুমোদিত',
      auditDenied: 'প্রতিরোধকৃত',
      settingsTitle: 'প্ল্যাটফর্ম সিস্টেম ও নিরাপত্তা সেটিংস',
      settingsPublicReg: 'নতুন সাধারণ ইউজার নিবন্ধন চালু রাখুন',
      settingsStrictOwner: 'ওনার ও অ্যাডমিনের জন্য কঠোর সার্ভার যাচাইকরণ',
      settingsMaxSeats: 'ডিফল্ট সর্বোচ্চ স্পিকার আসন',
      settingsBannerLabel: 'সিস্টেম রক্ষণাবেক্ষণ বা জরুরি ঘোষণা (ঐচ্ছিক)',
      settingsBannerPlaceholder: 'যেমন: রাত ১২টায় সার্ভার রক্ষণাবেক্ষণ চলবে...',
      saveSettingsBtn: 'সিস্টেম সেটিংস সংরক্ষণ করুন',
      superAdminOnlyNote: 'রোল পরিবর্তন ও সিস্টেম সেটিংস শুধুমাত্র সুপার অ্যাডমিনের জন্য; স্থায়ী ওনার অ্যাকাউন্ট অপরিবর্তনীয়।',
      permanentOwnerLockedBadge: 'স্থায়ী ওনার (লক করা)',
      accessDeniedTitle: 'অননুমোদিত প্রবেশ প্রতিহত হয়েছে',
      accessDeniedDesc: 'সুপার অ্যাডমিন ড্যাশবোর্ড দেখার জন্য আপনার অনুমোদিত সার্ভার সেশন নেই।',
      ownerControlledBadge: 'ওনার নিয়ন্ত্রিত',
      nominateAdminBtn: 'অ্যাডমিন প্রস্তাব পাঠান',
      nominateModBtn: 'মডারেটর প্রস্তাব পাঠান',
      nominationSentToast: 'স্থায়ী ওনার Rakib-এর অনুমোদনের জন্য প্রস্তাব পাঠানো হয়েছে।',
      ownerApprovalGateNote: 'ওনার-নিয়ন্ত্রিত নীতি: সুপার অ্যাডমিন সরাসরি অ্যাডমিন বা মডারেটর নিয়োগ/অপসারণ করতে পারবেন না—শুধু ওনারের কাছে প্রস্তাব পাঠাতে পারবেন।',
    },
  },
  en: {
    appName: 'Chat Bondhu',
    appTagline: 'Warm voice rooms, chat, and HD calls',
    languageName: 'English',
    switchLangLabel: 'বাংলা',
    nav: {
      home: 'Home',
      chat: 'Messages',
      friends: 'Friends',
      rooms: 'Voice Rooms',
      wallet: 'Wallet',
      vip: 'VIP Club',
      profile: 'Profile',
      owner: 'Owner Console',
      admin: 'Super Admin',
      logout: 'Sign Out',
    },
    auth: {
      welcomeTitle: 'Welcome to Chat Bondhu',
      welcomeSubtitle: 'Connect with friends and family through HD audio-video calls and lively Bengali voice rooms.',
      loginTab: 'Sign In',
      registerTab: 'Create Account',
      fullNameLabel: 'Full Name',
      fullNamePlaceholder: 'e.g., Tanvir Ahmed',
      phoneOrEmailLabel: 'Phone Number or Email',
      phoneOrEmailPlaceholder: '+8801712345678 or name@example.com',
      passwordLabel: 'Password',
      passwordPlaceholder: 'At least 6 characters',
      cityLabel: 'City',
      cityPlaceholder: 'e.g., Dhaka',
      photoLabel: 'Profile Photo',
      photoUploadBtn: 'Upload Photo',
      photoOrPresetLabel: 'Or pick a preset avatar',
      photoInvalidError: 'Please choose a valid image file under 2MB.',
      nameRequiredError: 'Full name must be at least 2 characters.',
      identifierInvalidError: 'Enter a valid email or phone number (7+ digits).',
      passwordLengthError: 'Password must be at least 6 characters.',
      loginBtn: 'Sign In',
      registerBtn: 'Create Account',
      demoQuickTitle: 'Quick Prototype Access (Test Roles)',
      demoUserBtn: 'Standard User',
      demoVipBtn: 'Royal VIP',
      demoAdminBtn: 'Super Admin',
      backendNote: 'Protected with server-verified authentication, salted password hashing, rate limiting, and role-based access control.',
      invalidFields: 'Please review the highlighted fields and try again.',
      registrationDisabledNote: 'Public registration is currently paused by the Super Administrator.',
      privilegedPortalToggle: 'Protected Admin & Owner Portal',
      standardPortalToggle: 'Back to Standard Member Sign In',
      adminPortalTab: 'Admin / Super Admin',
      ownerPortalTab: 'Protected Owner Login',
      adminBootstrapTitle: 'Initial Super Admin Setup',
      adminBootstrapSubtitle: 'No environment passcode is configured. Claim and lock the initial Super Admin account now.',
      adminBootstrapBtn: 'Claim Super Admin & Enter',
      adminLoginTitle: 'Protected Admin Login',
      adminLoginSubtitle: 'Server-verified authentication required for authorized Admin and Super Admin accounts.',
      adminLoginBtn: 'Sign In to Admin Console',
      ownerLoginTitle: 'Permanent Owner Portal (Rakib)',
      ownerLoginSubtitle: 'Access verified strictly against the server-configured Permanent Owner email and hashed password.',
      ownerLoginBtn: 'Sign In as Permanent Owner',
      adminEmailLabel: 'Admin / Owner Email',
      adminNameLabel: 'Super Admin Display Name',
      rateLimitedError: 'Too many failed login attempts. Please wait a few minutes and try again.',
      usePrivilegedPortalError: 'Please sign in via the Protected Admin & Owner Portal below.',
      unauthorizedAdminError: 'Invalid admin credentials or account lacks admin authorization.',
      unauthorizedOwnerError: 'Invalid Permanent Owner email or password.',
      accountSuspendedError: 'This account is currently suspended.',
      accountBannedError: 'This account has been permanently banned.',
      accountExistsError: 'An account with this phone or email already exists.',
      privilegedRegBlockedError: 'Privileged roles cannot be created via public registration.',
      invalidCredentialsError: 'Incorrect phone/email or password.',
      phoneFormatHint: 'Accepts 017..., +880 17..., Bengali digits (০১৭...), or email.',
      ownerSecretNotConfiguredError: 'Server environment secret CHAT_BONDHU_OWNER_INITIAL_PASSWORD is not configured yet.',
      permanentOwnerEmailReservedError: 'This email is reserved for the Permanent Owner account.',
      newPasswordMustDifferError: 'New password must be different from your current password.',
      mandatoryPasswordTitle: 'Mandatory Password Update Required',
      mandatoryPasswordSubtitle: 'For security, update your initial environment password to a new strong password (8+ characters) before accessing the Owner Panel.',
      mandatoryPasswordBadge: 'Permanent Owner Lock Active',
      ownerApprovalRequiredError: 'Admin and Moderator authority requires explicit approval from Permanent Owner Rakib.',
      adminApprovalNote: 'Only Admins and Super Admins approved by Permanent Owner Rakib (rmr290141@gmail.com) may sign in here.',
      networkError: 'Unable to reach the server. Please check your connection or try again shortly.',
      serverError: 'A temporary server error occurred. Please try again.',
    },
    home: {
      greetingPrefix: 'Good to see you',
      heroHeadline: 'Live voice rooms & crystal-clear calls with your circle',
      heroBody: 'Join Bengali & English community rooms for evening adda, live music, poetry, and spontaneous group conversations.',
      startRoomCta: 'Start a Voice Room',
      openChatCta: 'Message Friends',
      onlineFriendsTitle: 'Online Friends',
      viewAll: 'See all',
      liveRoomsTitle: 'Live Voice Rooms',
      quickActionsTitle: 'Quick Actions',
      audioCallAction: 'Audio Call',
      videoCallAction: 'Video Call',
      giftStoreAction: 'Virtual Gifts',
      vipClubAction: 'VIP Membership',
      listenersLabel: 'listeners',
      participantsLabel: 'participants',
      seatsLabel: 'seats',
      joinRoom: 'Join Room',
      activeNow: 'Live',
      profileCardTitle: 'Your Profile Summary',
      recentActivityTitle: 'Recent Activity',
      viewProfile: 'View Profile',
    },
    chat: {
      title: 'Messages',
      friendsDirectoryTitle: 'Friends & Discovery',
      friendsDirectorySubtitle: 'Search friends, accept incoming requests, or launch a direct call.',
      searchPlaceholder: 'Search friends or Bondhu ID...',
      filterAll: 'All',
      filterOnline: 'Online',
      filterFavorites: 'Favorites',
      filterRequests: 'Requests',
      acceptRequest: 'Accept',
      declineRequest: 'Decline',
      noConversationSelected: 'Choose a friend from the list to start chatting or place a call.',
      typeMessagePlaceholder: 'Write a message...',
      send: 'Send',
      audioCall: 'Audio Call',
      videoCall: 'Video Call',
      sendGift: 'Send Gift',
      voiceNoteSample: 'Send voice note',
      attachImage: 'Attach image',
      attachFile: 'Attach file',
      attachmentReady: 'Ready to send (backend upload ready)',
      removeAttachment: 'Remove',
      statusSending: 'Sending',
      statusSent: 'Sent',
      statusDelivered: 'Delivered',
      statusRead: 'Read',
      online: 'Online',
      inRoom: 'In a voice room',
      busy: 'Busy',
      offline: 'Offline',
      backToList: 'All Friends',
      addFriendBtn: 'Add Friend',
      addFriendTitle: 'Add a New Friend',
      addFriendPlaceholder: 'Enter friend name or Bondhu ID',
      addFriendConfirm: 'Send Request',
      messageAction: 'Message',
    },
    rooms: {
      lobbyTitle: 'Voice Room Lobby',
      lobbySubtitle: 'Step into live community stages or create your own hosted room.',
      createRoomBtn: 'Create Room',
      searchPlaceholder: 'Search rooms or hosts...',
      categories: {
        all: 'All Rooms',
        adda: 'Adda',
        music: 'Music',
        poetry: 'Poetry',
        gaming: 'Gaming',
        tech: 'Tech & Career',
      },
      createModalTitle: 'Create a New Voice Room',
      roomTitleLabel: 'Room Title',
      roomTitlePlaceholder: 'e.g., Evening Tea & Stories',
      roomCategoryLabel: 'Topic Category',
      seatCountLabel: 'Speaker Seats',
      privacyLabel: 'Privacy',
      publicRoom: 'Public Room',
      privateRoom: 'Friends Only',
      announcementLabel: 'Room Announcement',
      announcementPlaceholder: 'Welcome everyone! Keep conversations respectful.',
      launchRoomBtn: 'Launch Voice Room',
      cancel: 'Cancel',
      liveNow: 'Live Now',
      statusFull: 'Full',
      statusPrivate: 'Private',
      ownerLabel: 'Owner',
      participantsLabel: 'participants',
      emptyRooms: 'No rooms match this category yet. Start one yourself!',
    },
    voiceRoom: {
      leaveRoom: 'Leave Room',
      closeRoom: 'Close Room',
      rolePreviewLabel: 'Preview Room Role:',
      roles: {
        owner: 'Owner',
        admin: 'Admin',
        moderator: 'Moderator',
        speaker: 'Speaker',
        listener: 'Listener',
      },
      seatEmpty: 'Open Seat',
      seatLocked: 'Locked',
      joinSeat: 'Take Seat',
      stepDown: 'Step Down',
      raiseHand: 'Raise Hand to Speak',
      handRaised: 'Hand Raised',
      muteSelf: 'Mute Mic',
      unmuteSelf: 'Unmute Mic',
      roomChatPlaceholder: 'Say something in the room...',
      sendGiftBtn: 'Send Gift',
      listenersTab: 'Audience',
      chatTab: 'Room Chat',
      permissionsTab: 'Permissions & Bans',
      manageSeatTitle: 'Seat & Role Controls',
      promoteAdmin: 'Promote to Admin',
      promoteMod: 'Make Moderator',
      demoteSpeaker: 'Set as Speaker',
      muteSpeaker: 'Mute Speaker',
      unmuteSpeaker: 'Unmute Speaker',
      removeFromSeat: 'Kick to Audience',
      banFromRoom: 'Ban from Room',
      unbanUser: 'Unban',
      bannedListTitle: 'Banned Members',
      noBannedUsers: 'No users are banned from this room.',
      permissionsSummaryTitle: 'Role-Based Room Permissions',
      lockSeat: 'Lock Seat',
      unlockSeat: 'Unlock Seat',
      inviteToSeat: 'Invite to Seat',
      youBadge: 'You',
      announcementPrefix: 'Notice:',
      giftSentToast: 'Gift sent to the stage!',
      noPermission: 'Your current room role does not permit this action.',
      mediaStageTitle: 'Room Media Stage & Converter',
      mediaTabAudioVideo: 'Audio / Video',
      mediaTabConverter: 'Converter',
      mediaTabYoutube: 'YouTube',
      mediaTabPhoto: 'Share Photo',
      pickMediaBtn: 'Choose Audio or Video File',
      shareToStageBtn: 'Play / Share in Room',
      clearMediaBtn: 'Remove from Stage',
      youtubePlaceholder: 'Paste YouTube link (e.g., https://youtu.be/...)',
      youtubePlayBtn: 'Play YouTube Video',
      youtubeInvalidError: 'Please enter a valid YouTube video URL.',
      convertToWavBtn: 'Convert to WAV Audio',
      convertingLabel: 'Converting in browser...',
      downloadWavBtn: 'Download Converted WAV',
      converterDesc: 'Decode browser-supported audio or video files into standard .WAV audio for room playback or download.',
      converterUnsupportedNote: 'Large or proprietary video containers not decodable by browser audio APIs require server-side FFmpeg.',
      pickPhotoBtn: 'Choose Photo from Device',
      sharedByLabel: 'Shared by:',
      recordVoiceBtn: 'Record Mic (WebM)',
      stopRecordBtn: 'Stop Recording',
    },
    call: {
      audioCallTitle: 'HD Audio Call',
      videoCallTitle: 'HD Video Call',
      ringing: 'Ringing...',
      connected: 'Connected',
      ended: 'Call Ended',
      mute: 'Mute',
      unmute: 'Unmute',
      speaker: 'Speaker',
      cameraOn: 'Camera On',
      cameraOff: 'Camera Off',
      switchToVideo: 'Switch to Video',
      switchToAudio: 'Audio Only',
      sendGift: 'Gift',
      endCall: 'End Call',
      youLabel: 'You',
      hdEncrypted: 'Encrypted WebRTC Session',
    },
    wallet: {
      title: 'Diamond Wallet & Virtual Gifts',
      subtitle: 'Appreciate friends and voice room hosts with interactive virtual gifts.',
      currentBalance: 'Current Diamond Balance',
      diamondsUnit: 'Diamonds',
      prototypeNoticeTitle: 'Safe Architecture Preview',
      prototypeNoticeBody: 'No real-money transactions are processed in this UI prototype. Top-up packages below illustrate future server-verified billing hooks.',
      packagesTitle: 'Diamond Packages (Sandbox Preview)',
      simulateSandboxGrant: 'Add Sandbox Diamonds',
      giftCatalogTitle: 'Virtual Gift Catalog',
      recipientLabel: 'Select Recipient',
      sendGiftNow: 'Send Gift',
      insufficientDiamonds: 'Insufficient diamonds. Claim sandbox diamonds above to continue testing.',
      giftSuccess: 'Gift delivered successfully!',
      transactionsTitle: 'Diamond Ledger',
      noTransactions: 'No transactions recorded yet.',
      bonusLabel: 'Bonus',
      paymentNumbersTitle: 'Official Payment & Support Numbers',
      bkashLabel: 'bKash',
      nagadLabel: 'Nagad',
      whatsappSupportLabel: 'WhatsApp Support',
      whatsappContactBtn: 'Contact on WhatsApp',
      requestTopupTitle: 'Submit Diamond Top-up Request',
      selectPackageLabel: 'Select Package',
      paymentMethodLabel: 'Payment Method',
      senderNumberLabel: 'Your Sender Number',
      senderNumberPlaceholder: 'e.g., 01712345678',
      trxIdLabel: 'Transaction ID (TrxID)',
      trxIdPlaceholder: 'e.g., 8K7A29M41B',
      submitPaymentBtn: 'Submit Request for Verification',
      paymentPendingTitle: 'Request Submitted (Pending Verification)',
      paymentPendingHint: 'After sending funds, submit your TrxID. Diamonds are credited only once the Owner verifies and approves it.',
      myPaymentRequestsTitle: 'My Payment Requests',
      noPaymentRequests: 'No payment requests submitted yet.',
      statusPending: 'Pending',
      statusApproved: 'Approved',
      statusRejected: 'Rejected',
      duplicateTrxError: 'This TrxID has already been submitted.',
      invalidTrxError: 'Enter a valid TrxID (6+ alphanumeric characters).',
      invalidPaymentPhoneError: 'Enter a valid 11-digit mobile number.',
      priceBdtUnit: 'BDT',
    },
    vip: {
      title: 'Chat Bondhu VIP Club',
      subtitle: 'Unlock signature profile frames, stage entrance banners, and daily diamond bonuses.',
      currentPlanLabel: 'Current VIP Tier',
      noPlan: 'Standard Member',
      billingMonthly: 'Monthly Preview',
      billingYearly: 'Annual Preview',
      dailyBonus: 'Daily Diamond Bonus',
      activatePreview: 'Preview Tier',
      activePlanBadge: 'Active Tier',
      cancelPreview: 'Return to Standard',
      prototypeDisclaimer: 'Prototype preview: VIP activation updates local UI state only—no real payment is collected.',
      comparisonTitle: 'Tier Benefits',
    },
    profile: {
      title: 'My Profile',
      bondhuIdLabel: 'Bondhu ID',
      friendsLabel: 'Friends',
      followersLabel: 'Followers',
      giftsReceivedLabel: 'Gifts Received',
      editProfileBtn: 'Edit Profile',
      saveProfileBtn: 'Save Changes',
      nameLabel: 'Display Name',
      cityLabel: 'City',
      bioLabel: 'Bio',
      languageSectionTitle: 'Language Preference',
      preferencesTitle: 'Preferences',
      notifyCallsLabel: 'Incoming call alerts',
      notifyRoomsLabel: 'Friend live room notifications',
      privateStatusLabel: 'Show online presence',
      openAdminBtn: 'Open Super Admin Console',
      openOwnerBtn: 'Open Owner Console',
      signOutBtn: 'Sign Out',
      changePasswordTitle: 'Change Account Password',
      currentPasswordLabel: 'Current Password',
      newPasswordLabel: 'New Password (8+ chars recommended)',
      changePasswordBtn: 'Update Password',
      passwordUpdatedSuccess: 'Password updated and previous sessions invalidated.',
      passwordIncorrectError: 'Current password is incorrect.',
      staffApplyTitle: 'Apply for Admin / Moderator Review',
      staffApplySubtitle: 'Permissions stay inactive until Permanent Owner Rakib explicitly approves your request.',
      staffApplyRoleLabel: 'Requested Role',
      staffApplyReasonLabel: 'Reason / Note (optional)',
      staffApplyReasonPlaceholder: 'Explain why you are requesting staff access...',
      staffApplyBtn: 'Submit Request to Owner',
      staffStatusPending: 'Pending Owner Approval',
      staffStatusApproved: 'Approved by Owner',
      staffStatusRejected: 'Rejected by Owner',
      staffStatusRevoked: 'Permissions Revoked',
      staffRequestAlreadyPendingError: 'You already have a pending permission request awaiting Owner review.',
    },
    ownerConsole: {
      title: 'Protected Owner Console',
      subtitle: 'Manage platform users, bKash/Nagad/WhatsApp numbers, diamond packages, and payment approvals.',
      managedRoomsTitle: 'Assigned & Hosted Voice Rooms',
      noManagedRooms: 'No rooms are currently assigned to your Owner account.',
      roleBadge: 'Verified Owner',
      openRoomBtn: 'Enter Room',
      accessDeniedTitle: 'Owner Authorization Required',
      accessDeniedDesc: 'Only Owners appointed by the Super Administrator can access this console.',
      tabUsers: 'User Management',
      tabPayments: 'Payment Settings',
      tabRequests: 'Payment Requests',
      tabDiamonds: 'Diamonds & Packages',
      tabRooms: 'Voice Rooms',
      searchUsersPlaceholder: 'Search by name, Bondhu ID, or phone/email...',
      paymentSettingsTitle: 'Update bKash, Nagad & WhatsApp Numbers',
      bkashInputLabel: 'bKash Number',
      nagadInputLabel: 'Nagad Number',
      whatsappInputLabel: 'WhatsApp Support Number',
      savePaymentSettingsBtn: 'Save Payment Numbers',
      paymentSettingsSaved: 'Payment & WhatsApp numbers saved.',
      diamondManageTitle: 'Adjust User Diamonds (Free / Add / Deduct)',
      selectUserLabel: 'Select User',
      diamondActionLabel: 'Action',
      actionFreeGrant: 'Grant Free Diamonds',
      actionAddDiamonds: 'Add Diamonds',
      actionDeductDiamonds: 'Deduct Diamonds',
      diamondAmountLabel: 'Diamond Amount',
      diamondReasonLabel: 'Reason / Note (optional)',
      applyDiamondBtn: 'Apply Diamond Update',
      packagesManageTitle: 'Diamond Packages Management',
      createPackageBtn: 'Create Package',
      packageNameLabel: 'Package Name (English)',
      packageNameBnLabel: 'Package Name (Bengali)',
      packageDiamondsLabel: 'Diamonds',
      packageBonusLabel: 'Bonus Diamonds',
      packagePriceLabel: 'Price (BDT)',
      packageActiveLabel: 'Active',
      packageClosedLabel: 'Closed',
      toggleActiveBtn: 'Enable',
      toggleCloseBtn: 'Close',
      requestsTitle: 'Manual Payment Requests',
      approveBtn: 'Approve & Credit',
      rejectBtn: 'Reject',
      ledgerTitle: 'Full Diamond Transaction History',
      tabAdmins: 'Admin & Mod Governance',
      adminGovTitle: 'Owner-Controlled Admin & Moderator Permissions',
      adminGovSubtitle: 'Only Permanent Owner Rakib can create, approve, reject, or remove Admins, Super Admins, and Moderators.',
      createAdminCardTitle: 'Create New Admin',
      createModCardTitle: 'Create Moderator',
      modeNewAccountLabel: 'Create New Account',
      modeExistingUserLabel: 'Appoint Existing User',
      staffNameLabel: 'Full Name',
      staffEmailLabel: 'Email or Mobile Number',
      staffPasswordLabel: 'Password (min 8 chars)',
      staffRoleLabel: 'Select Staff Role',
      staffNoteLabel: 'Approval Note (optional)',
      createNewAdminBtn: 'Create & Approve Admin',
      createModeratorBtn: 'Create & Approve Moderator',
      pendingRequestsTitle: 'View Pending Requests',
      noPendingAdminRequests: 'No pending Admin or Moderator approval requests.',
      approveAdminBtn: 'Approve Admin',
      rejectAdminBtn: 'Reject Admin',
      allAdminsTitle: 'View All Admins & Super Admins',
      allModeratorsTitle: 'View All Moderators',
      removeAdminBtn: 'Remove Admin',
      removeModeratorBtn: 'Remove Moderator',
      permissionHistoryTitle: 'Admin Permission History',
      noPermissionHistory: 'No permission changes recorded yet.',
      assignedRoomsLabel: 'Assigned Voice Rooms (Moderators)',
    },
    admin: {
      title: 'Super Admin Control Console',
      subtitle: 'Server-enforced user moderation, Owner appointments, immutable activity logs, and platform settings.',
      kpiUsers: 'Registered Users',
      kpiRooms: 'Active Voice Rooms',
      kpiReports: 'Open Safety Reports',
      kpiDiamonds: 'Circulating Diamonds',
      tabUsers: 'Users & Roles',
      tabRooms: 'Live Rooms',
      tabReports: 'Safety Queue',
      tabPayments: 'Payments & Ledger',
      tabAuditLogs: 'Activity Log',
      tabSettings: 'System Settings',
      tabArchitecture: 'Security Contracts',
      searchUsers: 'Search by name or Bondhu ID...',
      roleColumn: 'Role',
      statusColumn: 'Status',
      actionsColumn: 'Actions',
      verifyUser: 'Verify',
      suspendUser: 'Suspend',
      banUser: 'Ban',
      restoreUser: 'Restore',
      makeModerator: 'Make Mod',
      makeAdmin: 'Make Admin',
      makeUser: 'Set User',
      appointOwner: 'Appoint Owner',
      removeOwner: 'Remove Owner',
      appointOwnerTitle: 'Appoint Protected Owner',
      appointOwnerDesc: 'Only a Super Admin can appoint an Owner. Set a strong dedicated Owner password (8+ characters).',
      ownerPasswordLabel: 'Initial Owner Password (8+ chars)',
      confirmAppointOwner: 'Confirm Owner Appointment',
      closeRoom: 'Close Room',
      roomClosedBadge: 'Closed',
      resolveReport: 'Resolve',
      dismissReport: 'Dismiss',
      architectureTitle: 'Server-Side Security & API Contracts',
      architectureDesc: 'Chat Bondhu enforces password hashing, login rate limiting, token revocation, and server-side RBAC on every privileged route.',
      activeStatus: 'Active',
      suspendedStatus: 'Suspended',
      bannedStatus: 'Banned',
      auditTitle: 'Admin & Security Activity Log',
      auditSearchPlaceholder: 'Filter logs by actor, action, or target...',
      auditAllOutcomes: 'All Outcomes',
      auditAllowed: 'Allowed',
      auditDenied: 'Denied',
      settingsTitle: 'Platform Security & System Settings',
      settingsPublicReg: 'Allow public user registration',
      settingsStrictOwner: 'Enforce strict server verification for Owners & Admins',
      settingsMaxSeats: 'Default maximum speaker seats',
      settingsBannerLabel: 'System Maintenance Notice (optional)',
      settingsBannerPlaceholder: 'e.g., Scheduled maintenance tonight at 12 AM...',
      saveSettingsBtn: 'Save System Settings',
      superAdminOnlyNote: 'Role elevation and system settings are restricted to Super Admin; the Permanent Owner account is locked.',
      permanentOwnerLockedBadge: 'Permanent Owner (Locked)',
      accessDeniedTitle: 'Unauthorized Access Blocked',
      accessDeniedDesc: 'You do not have an authenticated Admin or Super Admin session.',
      ownerControlledBadge: 'Owner Controlled',
      nominateAdminBtn: 'Request Admin Approval',
      nominateModBtn: 'Request Mod Approval',
      nominationSentToast: 'Approval request submitted to Permanent Owner Rakib.',
      ownerApprovalGateNote: 'Owner-Controlled Policy: Super Admins cannot directly appoint or modify Admins or Moderators—submit a request to Owner Rakib instead.',
    },
  },
};
