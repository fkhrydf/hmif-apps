export interface AppSettings {
  appName: string;
  version: string;
  description: string;
  socialMedia: {
    instagram: string;
    website: string;
    email: string;
    phone: string;
  };
  features: {
    maintenanceMode: boolean;
    allowRegistration: boolean;
    showBanner: boolean;
  };
  about: {
    fullName: string;
    shortName: string;
    establishment: string;
    mission: string;
    vision: string;
  };
}

// Mock settings database
let appSettings: AppSettings = {
  appName: "HMIF UMMI",
  version: "1.0.0",
  description:
    "Aplikasi resmi Himpunan Mahasiswa Informatika Universitas Muhammadiyah Sukabumi",
  socialMedia: {
    instagram: "https://instagram.com/hmif.ummi",
    website: "https://hmif.ummi.ac.id",
    email: "hmif@ummi.ac.id",
    phone: "081234567890",
  },
  features: {
    maintenanceMode: false,
    allowRegistration: true,
    showBanner: true,
  },
  about: {
    fullName: "Himpunan Mahasiswa Informatika",
    shortName: "HMIF UMMI",
    establishment: "2020",
    mission:
      "Menjadi wadah pengembangan mahasiswa informatika yang berkualitas dan berprestasi",
    vision:
      "Terwujudnya mahasiswa informatika yang profesional, kreatif, dan inovatif",
  },
};

export const getSettings = async (): Promise<AppSettings> => {
  return appSettings;
};

export const updateSettings = async (
  updates: Partial<AppSettings>
): Promise<AppSettings> => {
  appSettings = { ...appSettings, ...updates };
  return appSettings;
};

export const updateSocialMedia = async (
  socialMedia: Partial<AppSettings["socialMedia"]>
): Promise<AppSettings> => {
  appSettings.socialMedia = { ...appSettings.socialMedia, ...socialMedia };
  return appSettings;
};

export const updateFeatures = async (
  features: Partial<AppSettings["features"]>
): Promise<AppSettings> => {
  appSettings.features = { ...appSettings.features, ...features };
  return appSettings;
};

export const updateAbout = async (
  about: Partial<AppSettings["about"]>
): Promise<AppSettings> => {
  appSettings.about = { ...appSettings.about, ...about };
  return appSettings;
};

export const resetSettings = async (): Promise<AppSettings> => {
  appSettings = {
    appName: "HMIF UMMI",
    version: "1.0.0",
    description:
      "Aplikasi resmi Himpunan Mahasiswa Informatika Universitas Muhammadiyah Sukabumi",
    socialMedia: {
      instagram: "https://instagram.com/hmif.ummi",
      website: "https://hmif.ummi.ac.id",
      email: "hmif@ummi.ac.id",
      phone: "081234567890",
    },
    features: {
      maintenanceMode: false,
      allowRegistration: true,
      showBanner: true,
    },
    about: {
      fullName: "Himpunan Mahasiswa Informatika",
      shortName: "HMIF UMMI",
      establishment: "2020",
      mission:
        "Menjadi wadah pengembangan mahasiswa informatika yang berkualitas dan berprestasi",
      vision:
        "Terwujudnya mahasiswa informatika yang profesional, kreatif, dan inovatif",
    },
  };
  return appSettings;
};
