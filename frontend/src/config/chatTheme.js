const STORAGE_KEY = "chatSettings";

export const ACCENTS = [
    { id: "teal", name: "Teal", scheme: "teal", alt: "purple" },
    { id: "purple", name: "Purple", scheme: "purple", alt: "pink" },
    { id: "blue", name: "Blue", scheme: "blue", alt: "cyan" },
    { id: "pink", name: "Pink", scheme: "pink", alt: "orange" },
    { id: "orange", name: "Orange", scheme: "orange", alt: "red" },
    { id: "green", name: "Green", scheme: "green", alt: "teal" },
];

const dots = (color) => ({
    backgroundImage: `radial-gradient(circle, ${color} 1.5px, transparent 1.5px)`,
    backgroundSize: "20px 20px",
});

const grid = (color) => ({
    backgroundImage: `linear-gradient(${color} 1px, transparent 1px), linear-gradient(90deg, ${color} 1px, transparent 1px)`,
    backgroundSize: "28px 28px",
});

// Each wallpaper has a light and a dark variant, both plain style objects.
export const WALLPAPERS = [
    { id: "none", name: "Default", light: null, dark: null },
    {
        id: "aurora",
        name: "Aurora",
        light: { backgroundImage: "linear-gradient(135deg, #a8edea, #fed6e3)" },
        dark: { backgroundImage: "linear-gradient(135deg, #1f2a44, #3b2a4d)" },
    },
    {
        id: "sunset",
        name: "Sunset",
        light: { backgroundImage: "linear-gradient(135deg, #ffecd2, #fcb69f)" },
        dark: { backgroundImage: "linear-gradient(135deg, #432a2a, #2a1f3d)" },
    },
    {
        id: "ocean",
        name: "Ocean",
        light: { backgroundImage: "linear-gradient(135deg, #c2e9fb, #a1c4fd)" },
        dark: { backgroundImage: "linear-gradient(135deg, #0f2027, #203a43)" },
    },
    {
        id: "forest",
        name: "Forest",
        light: { backgroundImage: "linear-gradient(135deg, #d4fc79, #96e6a1)" },
        dark: { backgroundImage: "linear-gradient(135deg, #11271c, #1b3a2a)" },
    },
    {
        id: "dots",
        name: "Dots",
        light: { backgroundColor: "#f4f1ea", ...dots("rgba(0,0,0,0.14)") },
        dark: { backgroundColor: "#1f2430", ...dots("rgba(255,255,255,0.12)") },
    },
    {
        id: "grid",
        name: "Grid",
        light: { backgroundColor: "#eef3f8", ...grid("rgba(0,0,0,0.07)") },
        dark: { backgroundColor: "#1a202c", ...grid("rgba(255,255,255,0.07)") },
    },
];

export const DEFAULT_SETTINGS = {
    wallpaper: "none",
    accent: "teal",
    customWallpaper: null, // data URL of an uploaded image
};

export const loadChatSettings = () => {
    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
        return { ...DEFAULT_SETTINGS, ...(saved || {}) };
    } catch (error) {
        return DEFAULT_SETTINGS;
    }
};

export const saveChatSettings = (settings) => {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
        return true;
    } catch (error) {
        // storage full or blocked; the setting still applies for this session
        return false;
    }
};

export const getAccent = (id) =>
    ACCENTS.find((a) => a.id === id) || ACCENTS[0];

// Returns the style object to apply behind the messages, or null for the default.
export const getWallpaperStyle = (settings, colorMode) => {
    if (settings.wallpaper === "custom" && settings.customWallpaper) {
        return {
            backgroundImage: `url(${settings.customWallpaper})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
        };
    }
    const wallpaper = WALLPAPERS.find((w) => w.id === settings.wallpaper);
    if (!wallpaper) return null;
    return colorMode === "dark" ? wallpaper.dark : wallpaper.light;
};

// Downscales an uploaded image so it fits comfortably in localStorage.
export const imageFileToDataUrl = (file, maxWidth = 1280, quality = 0.7) =>
    new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error("Could not read the file"));
        reader.onload = () => {
            const img = new Image();
            img.onerror = () => reject(new Error("That file is not a valid image"));
            img.onload = () => {
                const scale = Math.min(1, maxWidth / img.width);
                const canvas = document.createElement("canvas");
                canvas.width = Math.round(img.width * scale);
                canvas.height = Math.round(img.height * scale);
                canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
                resolve(canvas.toDataURL("image/jpeg", quality));
            };
            img.src = reader.result;
        };
        reader.readAsDataURL(file);
    });
