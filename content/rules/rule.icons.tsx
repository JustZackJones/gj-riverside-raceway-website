export type RuleIcon = {
    /** A 160x120 crop in public/images/rules/icons/ */
    src: string;
    title: string;
    creator: string;
    /** Public domain, CC0, or CC BY. Anything stricter shouldn't be used. */
    license: string;
    licenseUrl: string | null;
    /** The page the photo came from, not the image file */
    sourceUrl: string;
};

// Small photos for the class tabs, keyed by section id from the rule set JSON. A class with the same id in two rule
// sets shares its icon, and a class without one gets a generic car. See .claude/skills/import-track-rules to add more.
export const ruleIcons: Record<string, RuleIcon | undefined> = {
    "gt12": {
        src: "/images/rules/icons/gt12.webp",
        title: "C8.R",
        creator: "MIDWST.BLUR",
        license: "CC BY 2.0",
        licenseUrl: "https://creativecommons.org/licenses/by/2.0/",
        sourceUrl: "https://www.flickr.com/photos/63142286@N04/52383763840",
    },
    "lmp12": {
        src: "/images/rules/icons/lmp12.webp",
        title: "IMG_5122",
        creator: "nabtifal",
        license: "CC BY 2.0",
        licenseUrl: "https://creativecommons.org/licenses/by/2.0/",
        sourceUrl: "https://www.flickr.com/photos/162711824@N04/52176249085",
    },
    "losi-nascar": {
        src: "/images/rules/icons/losi-nascar.webp",
        title: "2011 Nascar Sprint Cup Series",
        creator: "likeaduck",
        license: "CC BY 2.0",
        licenseUrl: "https://creativecommons.org/licenses/by/2.0/",
        sourceUrl: "https://www.flickr.com/photos/51869361@N05/6031198042",
    },
    "losi-imsa": {
        src: "/images/rules/icons/losi-imsa.webp",
        title: "Blue Chrome",
        creator: "Arturo Hurtado",
        license: "CC BY 2.0",
        licenseUrl: "https://creativecommons.org/licenses/by/2.0/",
        sourceUrl: "https://www.flickr.com/photos/63142286@N04/36619094755",
    },
    "losi-mod-nascar": {
        src: "/images/rules/icons/losi-mod-nascar.webp",
        title: "2008 NASCAR Sprint Cup Series, Atlanta.",
        creator: "Ford Racing",
        license: "CC BY 2.0",
        licenseUrl: "https://creativecommons.org/licenses/by/2.0/",
        sourceUrl: "https://www.flickr.com/photos/26429107@N03/2478150123",
    },
    "1rc-8700": {
        src: "/images/rules/icons/1rc-8700.webp",
        title: "Dcs0822",
        creator: "Dans-gt-r31 at English Wikipedia",
        license: "Public domain",
        licenseUrl: null,
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Dcs0822.jpg",
    },
    "1rc-10k-outlaw": {
        src: "/images/rules/icons/1rc-10k-outlaw.webp",
        title: "DaveBlaney40SprintCar",
        creator: "Ted Van Pelt",
        license: "CC BY 2.0",
        licenseUrl: "https://creativecommons.org/licenses/by/2.0",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:DaveBlaney40SprintCar.jpg",
    },
    "13-5-super-stock": {
        src: "/images/rules/icons/13-5-super-stock.webp",
        title: "MikeSkinner2006Truck",
        creator: "Cygnus X1 at flickr",
        license: "CC BY 2.0",
        licenseUrl: "https://creativecommons.org/licenses/by/2.0",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:MikeSkinner2006Truck.jpg",
    },
    "21-5-1-12-stock": {
        src: "/images/rules/icons/21-5-1-12-stock.webp",
        title: "2008 NASCAR Sprint Cup Series Atlanta",
        creator: "Ford Racing",
        license: "CC BY 2.0",
        licenseUrl: "https://creativecommons.org/licenses/by/2.0/",
        sourceUrl: "https://www.flickr.com/photos/26429107@N03/2478961176",
    },
    "hackfab-late-model": {
        src: "/images/rules/icons/hackfab-late-model.webp",
        title: "Jimmy Owens 'The Newport Nightmare' Dirt Late Model",
        creator: "The Freewheeling Daredevil",
        license: "CC BY 2.0",
        licenseUrl: "https://creativecommons.org/licenses/by/2.0/",
        sourceUrl: "https://www.flickr.com/photos/9944473@N04/2317180565",
    },
    "street-stock": {
        src: "/images/rules/icons/street-stock.webp",
        title: "US Army 52180 Soldier looks to make mark driving",
        creator: "Courtesy photo",
        license: "Public domain",
        licenseUrl: null,
        sourceUrl: "https://commons.wikimedia.org/wiki/File:US_Army_52180_Soldier_looks_to_make_mark_driving.jpg",
    },
};
