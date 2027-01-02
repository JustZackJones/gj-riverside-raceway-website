export const about = {
    name: "GJ Riverside Raceway",
    siteUrl: "https://gjriversideraceway.com",
    address: "801 Kimball Ave, Grand Junction, CO 81501",
    websiteBy: "Zack Jones",
    /** Opens directions from wherever the visitor is, in the maps app if they have it */
    get directionsUrl() {
        return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(about.address)}`
    },
    getAddressAnchorTag: () => {
        return (
            <a href={`https://www.google.com/maps/place/${about.address}`} className="text-link hover:underline" target="_blank" rel="noreferrer">
                {about.address}
            </a>
        )
    }
}