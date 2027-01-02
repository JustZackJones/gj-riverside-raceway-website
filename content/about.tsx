export const about = {
    name: "GJ Riverside Raceway",
    siteUrl: "https://gjriversideraceway.com",
    phoneUrl: "tel:+19702432505",
    phone: "(970) 243-2305",
    address: "801 Kimball Ave, Grand Junction, CO 81501",
    websiteBy: "Zack Jones",
    /** Opens directions from wherever the visitor is, in the maps app if they have it */
    get directionsUrl() {
        return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(about.address)}`
    },
    getPhoneAnchorTag: () => {
        return (
            <a href={about.phoneUrl} className="text-link hover:underline">{about.phone}</a>
        )
    },
    getAddressAnchorTag: () => {
        return (
            <a href={`https://www.google.com/maps/place/${about.address}`} className="text-link hover:underline" target="_blank" rel="noreferrer">
                {about.address}
            </a>
        )
    }
}