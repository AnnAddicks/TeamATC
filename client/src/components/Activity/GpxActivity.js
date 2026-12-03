// For upload GPX file
import moment from "moment";

class GpxActivity {
    gpxFile = undefined;
    activity = {};

    constructor(gpxFileToUpload) {
        this.gpxFile = gpxFileToUpload;
    }

    // Haversine formula to calculate distance between two GPS coordinates
    haversineDistance(lat1, lon1, lat2, lon2) {
        const R = 3958.8; // Earth's radius in miles
        const dLat = this.toRad(lat2 - lat1);
        const dLon = this.toRad(lon2 - lon1);
        const a =
            Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(this.toRad(lat1)) * Math.cos(this.toRad(lat2)) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    }

    toRad(deg) {
        return deg * (Math.PI / 180);
    }

    // Map GPX activity types to app activity types
    mapActivityType(gpxType) {
        if (!gpxType) return "Other";

        const type = gpxType.toLowerCase();

        // Cycling variants
        if (type.includes("ride") || type.includes("cycling") || type.includes("bike") || type.includes("virtualride")) {
            return "Bike";
        }
        // Running variants
        if (type.includes("run") || type.includes("running") || type.includes("walk") || type.includes("hike")) {
            return "Run";
        }
        // Swimming variants
        if (type.includes("swim") || type.includes("swimming")) {
            return "Swim";
        }

        return "Other";
    }

    parseGpxXml(xmlString) {
        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(xmlString, "text/xml");

        // Check for parsing errors
        const parseError = xmlDoc.querySelector("parsererror");
        if (parseError) {
            throw new Error("Invalid GPX file format");
        }

        // Get activity name
        const nameElement = xmlDoc.querySelector("trk > name") || xmlDoc.querySelector("metadata > name");
        const activityName = nameElement ? nameElement.textContent : "GPX Activity";

        // Get activity type
        const typeElement = xmlDoc.querySelector("trk > type");
        const gpxType = typeElement ? typeElement.textContent : "";
        const activityType = this.mapActivityType(gpxType);

        // Get all track points
        const trackPoints = xmlDoc.querySelectorAll("trkpt");

        if (trackPoints.length === 0) {
            throw new Error("No track points found in GPX file");
        }

        // Calculate total distance
        let totalDistance = 0;
        let prevLat = null;
        let prevLon = null;

        trackPoints.forEach((point) => {
            const lat = parseFloat(point.getAttribute("lat"));
            const lon = parseFloat(point.getAttribute("lon"));

            if (prevLat !== null && prevLon !== null) {
                totalDistance += this.haversineDistance(prevLat, prevLon, lat, lon);
            }

            prevLat = lat;
            prevLon = lon;
        });

        // Try to get duration from time elements
        let duration = 0;
        const timeElements = xmlDoc.querySelectorAll("trkpt > time");
        if (timeElements.length >= 2) {
            const startTime = new Date(timeElements[0].textContent);
            const endTime = new Date(timeElements[timeElements.length - 1].textContent);
            duration = (endTime - startTime) / 1000 / 3600; // Convert ms to hours
        }

        // Use today's date if no time data
        const activityDateTime = new Date();
        const activityDateTimeString = moment(activityDateTime).format("MM-DD-YYYY");

        // Set distance units based on activity type
        let distance = totalDistance;
        let distanceUnits = "Miles";

        if (activityType === "Swim") {
            // Convert miles to yards for swimming
            distance = totalDistance * 1760;
            distanceUnits = "Yards";
        }

        return {
            activityName: activityName,
            activityDateTime: activityDateTime,
            activityDateTimeString: activityDateTimeString,
            activityType: activityType,
            distance: Number(distance).toFixed(2),
            distanceUnits: distanceUnits,
            duration: Number(duration).toFixed(2)
        };
    }

    processGpxFile() {
        return new Promise((resolve, reject) => {
            if (this.gpxFile) {
                let reader = new FileReader();
                reader.readAsText(this.gpxFile, "UTF-8");

                reader.onload = (evt) => {
                    try {
                        const content = evt.target.result;
                        const activity = this.parseGpxXml(content);

                        if (activity) {
                            this.activity = activity;
                            console.log(`Parsed GPX activity: ${JSON.stringify(activity)}`);
                            resolve(this.activity);
                        } else {
                            reject("Error parsing GPX file - no valid activity found");
                        }
                    } catch (error) {
                        console.error(`Error parsing GPX file: ${error}`);
                        reject(`Error parsing GPX file: ${error.message}`);
                    }
                };

                reader.onerror = function (evt) {
                    console.error(`Error reading GPX file: ${evt.error}`);
                    reject(`Error reading GPX file: ${evt.error}`);
                };
            } else {
                reject("No GPX file provided");
            }
        });
    }
}

export default GpxActivity;
